import { prisma } from "@/lib/prisma";
import type { Plano } from "@prisma/client";
import { MockAIProvider } from "./providers/mock-ai-provider";
import type { AIProvider } from "./ai-provider.interface";
import { moderarOuFalhar, sanitizarTexto, ConteudoBloqueadoError } from "./safety/moderation";
import { verificarEIncrementarConsumo, registrarTokens, LimiteIAError } from "./usage/limits";
import { registrarAtividade } from "@/server/services/gamificacao-service";
import type { EnviarMensagemInput, GerarQuestoesIAInput, GerarImagemIAInput, ExplicarQuestaoPropriaInput } from "@/schemas/ia";

export class IAIndisponivelError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "IAIndisponivelError";
  }
}

function obterProvider(): AIProvider {
  // Ponto único de extensão: troque por LocalAIProvider/ExternalAIProvider
  // conforme ConfiguracaoIA.provedorAtivo, sem alterar o restante da aplicação.
  return new MockAIProvider();
}

async function garantirDisponibilidade() {
  const config =
    (await prisma.configuracaoIA.findFirst()) ?? (await prisma.configuracaoIA.create({ data: {} }));
  if (!config.ativaGlobalmente) {
    throw new IAIndisponivelError(config.mensagemIndisponivel);
  }
  return config;
}

async function obterPromptInterno(chave: string): Promise<string | undefined> {
  const prompt = await prisma.promptInterno.findFirst({ where: { chave, ativo: true } });
  return prompt?.conteudo;
}

export async function listarConversas(userId: string, opts: { arquivadas?: boolean; busca?: string } = {}) {
  return prisma.conversa.findMany({
    where: {
      userId,
      arquivada: opts.arquivadas ?? false,
      ...(opts.busca ? { titulo: { contains: opts.busca, mode: "insensitive" } } : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { mensagens: true } } },
  });
}

export async function obterConversa(userId: string, conversaId: string) {
  return prisma.conversa.findFirst({
    where: { id: conversaId, userId },
    include: {
      mensagens: {
        orderBy: { createdAt: "asc" },
        include: { avaliacao: true, imagens: true, questoesIA: true },
      },
    },
  });
}

export async function enviarMensagem(userId: string, plano: Plano, input: EnviarMensagemInput) {
  await garantirDisponibilidade();
  const provider = obterProvider();

  const conteudo = sanitizarTexto(input.conteudo);
  await moderarOuFalhar(provider, userId, conteudo);
  await verificarEIncrementarConsumo(userId, plano, "mensagens");

  const conversa = input.conversaId
    ? await prisma.conversa.findFirst({ where: { id: input.conversaId, userId } })
    : await prisma.conversa.create({
        data: {
          userId,
          titulo: conteudo.slice(0, 60),
          modo: input.modo,
          nivel: input.nivel,
          materiaId: input.materiaId || null,
          assunto: input.assunto || null,
        },
      });

  if (!conversa) throw new Error("Conversa não encontrada.");

  await prisma.mensagem.create({ data: { conversaId: conversa.id, papel: "user", conteudo } });

  const historicoRecente = await prisma.mensagem.findMany({
    where: { conversaId: conversa.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const materia = input.materiaId ? await prisma.materia.findUnique({ where: { id: input.materiaId } }) : null;
  const systemPrompt = await obterPromptInterno(mapModoParaPrompt(input.modo));

  const resultado = await provider.gerarTexto({
    modo: input.modo,
    nivel: input.nivel,
    mensagem: conteudo,
    materiaNome: materia?.nome,
    assunto: input.assunto || conversa.assunto || undefined,
    systemPrompt,
    historico: historicoRecente.reverse().map((m) => ({ papel: m.papel as "user" | "assistant", conteudo: m.conteudo })),
  });

  const mensagemAssistente = await prisma.mensagem.create({
    data: {
      conversaId: conversa.id,
      papel: "assistant",
      conteudo: resultado.texto,
      provedor: provider.nome,
      tokensEntrada: resultado.tokensEntrada,
      tokensSaida: resultado.tokensSaida,
      tempoRespostaMs: resultado.tempoRespostaMs,
    },
  });

  await prisma.conversa.update({ where: { id: conversa.id }, data: { updatedAt: new Date() } });
  await registrarTokens(userId, resultado.tokensEntrada + resultado.tokensSaida);
  await registrarAtividade(userId, 2);

  return { conversaId: conversa.id, mensagem: mensagemAssistente };
}

function mapModoParaPrompt(modo: string): string {
  const mapa: Record<string, string> = {
    explicacao: "tutor_geral",
    professor: "tutor_geral",
    questoes: "gerador_questoes",
    correcao: "corretor",
    revisao: "criador_resumos",
    simulado_oral: "gerador_simulados",
    resumo: "criador_resumos",
    mapa_mental: "criador_mapas_mentais",
    flashcards: "criador_flashcards",
    caderno_erros: "explicador_questoes",
    planejador: "planejador",
  };
  return mapa[modo] ?? "tutor_geral";
}

export async function gerarQuestoes(userId: string, plano: Plano, input: GerarQuestoesIAInput) {
  await garantirDisponibilidade();
  const provider = obterProvider();

  await moderarOuFalhar(provider, userId, input.assunto);
  await verificarEIncrementarConsumo(userId, plano, "questoesIA");

  const materia = input.materiaId ? await prisma.materia.findUnique({ where: { id: input.materiaId } }) : null;

  const resultado = await provider.gerarQuestoes({
    materiaNome: materia?.nome,
    assunto: input.assunto,
    dificuldade: input.dificuldade,
    quantidade: input.quantidade,
    tipo: input.tipo,
    numAlternativas: input.numAlternativas,
    perfilBanca: input.perfilBanca,
  });

  const salvas = await Promise.all(
    resultado.questoes.map((q) =>
      prisma.questaoGeradaIA.create({
        data: {
          userId,
          materiaId: input.materiaId || null,
          assunto: input.assunto,
          dificuldade: input.dificuldade,
          tipo: q.tipo,
          enunciado: q.enunciado,
          alternativas: q.alternativas,
          gabarito: q.gabarito,
          explicacoes: q.explicacoes,
          perfilBanca: input.perfilBanca || null,
        },
      }),
    ),
  );

  await registrarTokens(userId, resultado.tokensEntrada + resultado.tokensSaida);
  await registrarAtividade(userId, 3);

  return salvas;
}

export async function salvarQuestaoGeradaComoQuestao(userId: string, questaoGeradaId: string) {
  const gerada = await prisma.questaoGeradaIA.findFirst({ where: { id: questaoGeradaId, userId } });
  if (!gerada) throw new Error("Questão gerada não encontrada.");
  if (gerada.salvaEmQuestoes && gerada.questaoId) return gerada.questaoId;

  const questao = await prisma.questao.create({
    data: {
      userId,
      enunciado: gerada.enunciado,
      tipo: gerada.tipo,
      alternativas: gerada.alternativas ?? undefined,
      gabarito: gerada.gabarito,
      materiaId: gerada.materiaId,
      fonte: "ia",
      comentario: "Questão gerada pela Aprova IA — conteúdo inédito, não oficial de banca.",
    },
  });

  await prisma.questaoGeradaIA.update({ where: { id: gerada.id }, data: { salvaEmQuestoes: true, questaoId: questao.id } });
  return questao.id;
}

export async function gerarImagem(userId: string, plano: Plano, input: GerarImagemIAInput) {
  await garantirDisponibilidade();
  const provider = obterProvider();

  await moderarOuFalhar(provider, userId, input.titulo);
  await verificarEIncrementarConsumo(userId, plano, "imagensIA");

  const resultado = await provider.gerarImagem({ tipo: input.tipo, titulo: input.titulo, topicos: input.topicos });

  const imagem = await prisma.imagemGerada.create({
    data: {
      userId,
      tipo: input.tipo,
      titulo: input.titulo,
      svgConteudo: resultado.svg,
      materiaId: input.materiaId || null,
    },
  });

  await registrarAtividade(userId, 3);
  return imagem;
}

export async function explicarQuestaoPropria(userId: string, plano: Plano, input: ExplicarQuestaoPropriaInput) {
  await garantirDisponibilidade();
  const provider = obterProvider();

  const conteudo = sanitizarTexto(input.enunciado);
  await moderarOuFalhar(provider, userId, conteudo);
  await verificarEIncrementarConsumo(userId, plano, "mensagens");

  const resultado = await provider.explicarQuestao({
    enunciado: conteudo,
    alternativas: input.alternativas,
    respostaMarcada: input.respostaMarcada,
  });

  const conversa = await prisma.conversa.create({
    data: { userId, titulo: `Explicação: ${conteudo.slice(0, 50)}`, modo: "correcao" },
  });
  await prisma.mensagem.create({ data: { conversaId: conversa.id, papel: "user", conteudo } });
  const mensagemAssistente = await prisma.mensagem.create({
    data: { conversaId: conversa.id, papel: "assistant", conteudo: resultado.texto, provedor: provider.nome },
  });

  await registrarAtividade(userId, 2);
  return { conversaId: conversa.id, mensagem: mensagemAssistente };
}

export { IAIndisponivelError as IAErroIndisponivel, ConteudoBloqueadoError, LimiteIAError };
