"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, type ActionState } from "@/lib/action-state";
import { primeiraRevisao } from "@/lib/domain/spaced-repetition";
import {
  enviarMensagemSchema,
  gerarQuestoesIASchema,
  gerarImagemIASchema,
  avaliarRespostaSchema,
  explicarQuestaoPropriaSchema,
  memoriaSchema,
  denunciaIASchema,
  type EnviarMensagemInput,
  type GerarQuestoesIAInput,
  type GerarImagemIAInput,
  type ExplicarQuestaoPropriaInput,
} from "@/schemas/ia";
import * as aiService from "@/server/services/ai/ai-service";
import * as historyService from "@/server/services/ai/ai-history-service";
import { IAIndisponivelError } from "@/server/services/ai/ai-service";
import { ConteudoBloqueadoError } from "@/server/services/ai/safety/moderation";
import { LimiteIAError } from "@/server/services/ai/usage/limits";

function tratarErro(error: unknown): ActionState {
  if (error instanceof IAIndisponivelError || error instanceof ConteudoBloqueadoError || error instanceof LimiteIAError) {
    return fail(error.message);
  }
  return fail(error instanceof Error ? error.message : "Não foi possível processar sua solicitação.");
}

export async function enviarMensagemAction(input: EnviarMensagemInput): Promise<ActionState & { conversaId?: string }> {
  const user = await requireUser();
  const parsed = enviarMensagemSchema.safeParse(input);
  if (!parsed.success) return fail("Escreva uma mensagem válida.");

  try {
    const resultado = await aiService.enviarMensagem(user.id, user.plano as any, parsed.data);
    revalidatePath("/app/ia");
    return { ...ok("Resposta gerada."), conversaId: resultado.conversaId };
  } catch (error) {
    return tratarErro(error);
  }
}

export async function gerarQuestoesIAAction(input: GerarQuestoesIAInput): Promise<ActionState> {
  const user = await requireUser();
  const parsed = gerarQuestoesIASchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos.");

  try {
    await aiService.gerarQuestoes(user.id, user.plano as any, parsed.data);
    revalidatePath("/app/ia");
    return ok("Questões geradas.");
  } catch (error) {
    return tratarErro(error);
  }
}

export async function salvarQuestaoGeradaAction(questaoGeradaId: string): Promise<ActionState> {
  const user = await requireUser();
  try {
    await aiService.salvarQuestaoGeradaComoQuestao(user.id, questaoGeradaId);
    revalidatePath("/app/ia");
    revalidatePath("/app/questoes");
    return ok("Questão salva no seu banco de questões.");
  } catch (error) {
    return tratarErro(error);
  }
}

export async function gerarImagemIAAction(input: GerarImagemIAInput): Promise<ActionState> {
  const user = await requireUser();
  const parsed = gerarImagemIASchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos da imagem.");

  try {
    await aiService.gerarImagem(user.id, user.plano as any, parsed.data);
    revalidatePath("/app/ia");
    return ok("Imagem gerada.");
  } catch (error) {
    return tratarErro(error);
  }
}

export async function explicarQuestaoPropriaAction(input: ExplicarQuestaoPropriaInput): Promise<ActionState & { conversaId?: string }> {
  const user = await requireUser();
  const parsed = explicarQuestaoPropriaSchema.safeParse(input);
  if (!parsed.success) return fail("Cole o enunciado da questão.");

  try {
    const resultado = await aiService.explicarQuestaoPropria(user.id, user.plano as any, parsed.data);
    revalidatePath("/app/ia");
    return { ...ok("Explicação gerada."), conversaId: resultado.conversaId };
  } catch (error) {
    return tratarErro(error);
  }
}

export async function avaliarRespostaIAAction(input: { mensagemId: string; nota: string; comentario?: string }): Promise<ActionState> {
  const user = await requireUser();
  const parsed = avaliarRespostaSchema.safeParse(input);
  if (!parsed.success) return fail("Selecione uma avaliação válida.");

  await historyService.avaliarResposta(user.id, parsed.data.mensagemId, parsed.data.nota, parsed.data.comentario);
  revalidatePath("/app/ia");
  return ok("Obrigado pelo seu feedback!");
}

export async function denunciarConteudoIAAction(input: { mensagemId?: string; motivo: string; detalhes?: string }): Promise<ActionState> {
  const user = await requireUser();
  const parsed = denunciaIASchema.safeParse(input);
  if (!parsed.success) return fail("Descreva o motivo da denúncia.");

  await historyService.denunciarConteudo(user.id, parsed.data.mensagemId, parsed.data.motivo, parsed.data.detalhes);
  return ok("Denúncia registrada. Nossa equipe irá revisar.");
}

export async function arquivarConversaAction(conversaId: string, arquivada: boolean): Promise<ActionState> {
  const user = await requireUser();
  await historyService.arquivarConversa(user.id, conversaId, arquivada);
  revalidatePath("/app/ia");
  return ok(arquivada ? "Conversa arquivada." : "Conversa restaurada.");
}

export async function favoritarConversaAction(conversaId: string, favorita: boolean): Promise<ActionState> {
  const user = await requireUser();
  await historyService.favoritarConversa(user.id, conversaId, favorita);
  revalidatePath("/app/ia");
  return ok(favorita ? "Conversa salva nos favoritos." : "Removida dos favoritos.");
}

export async function renomearConversaAction(conversaId: string, titulo: string): Promise<ActionState> {
  const user = await requireUser();
  if (!titulo.trim()) return fail("Informe um título.");
  await historyService.renomearConversa(user.id, conversaId, titulo.trim());
  revalidatePath("/app/ia");
  return ok("Conversa renomeada.");
}

export async function excluirConversaAction(conversaId: string): Promise<ActionState> {
  const user = await requireUser();
  await historyService.excluirConversa(user.id, conversaId);
  revalidatePath("/app/ia");
  return ok("Conversa excluída.");
}

// ------------------------------------------------------------------
// Transformações
// ------------------------------------------------------------------

export async function transformarEmFlashcardAction(mensagemId: string): Promise<ActionState> {
  const user = await requireUser();
  const mensagem = await prisma.mensagem.findFirst({
    where: { id: mensagemId, conversa: { userId: user.id } },
    include: { conversa: true },
  });
  if (!mensagem) return fail("Mensagem não encontrada.");

  const perguntaAnterior = await prisma.mensagem.findFirst({
    where: { conversaId: mensagem.conversaId, papel: "user", createdAt: { lt: mensagem.createdAt } },
    orderBy: { createdAt: "desc" },
  });

  let deck = await prisma.deckFlashcard.findFirst({ where: { userId: user.id, nome: "Aprova IA" } });
  if (!deck) {
    deck = await prisma.deckFlashcard.create({ data: { userId: user.id, nome: "Aprova IA", categoria: "Gerado por IA" } });
  }

  await prisma.flashcard.create({
    data: {
      deckId: deck.id,
      frente: (perguntaAnterior?.conteudo || mensagem.conversa.assunto || mensagem.conversa.titulo).slice(0, 500),
      verso: mensagem.conteudo.slice(0, 1000),
    },
  });

  revalidatePath("/app/flashcards");
  return ok('Flashcard criado no deck "Aprova IA".');
}

export async function agendarRevisaoDeMensagemAction(mensagemId: string): Promise<ActionState> {
  const user = await requireUser();
  const mensagem = await prisma.mensagem.findFirst({
    where: { id: mensagemId, conversa: { userId: user.id } },
    include: { conversa: true },
  });
  if (!mensagem) return fail("Mensagem não encontrada.");

  const primeira = primeiraRevisao(new Date());
  await prisma.revisao.create({
    data: {
      userId: user.id,
      titulo: mensagem.conversa.assunto || mensagem.conversa.titulo,
      materiaId: mensagem.conversa.materiaId,
      origem: "ia",
      etapa: primeira.etapa,
      intervaloDias: primeira.intervaloDias,
      dataAgendada: primeira.dataAgendada,
    },
  });

  revalidatePath("/app/revisoes");
  return ok("Revisão agendada para amanhã.");
}

export async function adicionarAoCadernoDeErrosAction(mensagemId: string): Promise<ActionState> {
  const user = await requireUser();
  const mensagem = await prisma.mensagem.findFirst({
    where: { id: mensagemId, conversa: { userId: user.id } },
    include: { conversa: true },
  });
  if (!mensagem) return fail("Mensagem não encontrada.");

  const perguntaAnterior = await prisma.mensagem.findFirst({
    where: { conversaId: mensagem.conversaId, papel: "user", createdAt: { lt: mensagem.createdAt } },
    orderBy: { createdAt: "desc" },
  });

  const questao = await prisma.questao.create({
    data: {
      userId: user.id,
      enunciado: (perguntaAnterior?.conteudo || mensagem.conversa.titulo).slice(0, 2000),
      tipo: "discursiva",
      gabarito: "Ver explicação nos comentários",
      materiaId: mensagem.conversa.materiaId,
      fonte: "ia",
      comentario: mensagem.conteudo.slice(0, 3000),
    },
  });

  await prisma.respostaQuestao.create({
    data: { userId: user.id, questaoId: questao.id, respostaDada: "(adicionado via Aprova IA para revisão)", correta: false, origem: "caderno" },
  });

  revalidatePath("/app/questoes/erros");
  return ok("Adicionado ao caderno de erros.");
}

// ------------------------------------------------------------------
// Memória
// ------------------------------------------------------------------

export async function salvarMemoriaAction(input: { chave: string; valor: string }): Promise<ActionState> {
  const user = await requireUser();
  const parsed = memoriaSchema.safeParse(input);
  if (!parsed.success) return fail("Preencha a chave e o valor da memória.");

  await historyService.salvarMemoria(user.id, parsed.data.chave, parsed.data.valor);
  revalidatePath("/app/ia/memoria");
  return ok("Memória salva.");
}

export async function excluirMemoriaAction(memoriaId: string): Promise<ActionState> {
  const user = await requireUser();
  await historyService.excluirMemoria(user.id, memoriaId);
  revalidatePath("/app/ia/memoria");
  return ok("Memória excluída.");
}

export async function excluirTodasMemoriasAction(): Promise<ActionState> {
  const user = await requireUser();
  await historyService.excluirTodasMemorias(user.id);
  revalidatePath("/app/ia/memoria");
  return ok("Todas as memórias foram apagadas.");
}

export async function excluirTodoHistoricoIAAction(): Promise<ActionState> {
  const user = await requireUser();
  await historyService.excluirTodoHistoricoConversas(user.id);
  revalidatePath("/app/ia");
  return ok("Histórico de conversas apagado.");
}
