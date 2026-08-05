import { prisma } from "@/lib/prisma";
import { MockAIProvider } from "@/server/services/ai/providers/mock-ai-provider";
import {
  DIFICULDADE_INICIAL,
  proximaDificuldade,
  deveEncerrarTeste,
  estimarNivelMateria,
  type RespostaAdaptativa,
} from "@/lib/domain/gamificacao";
import { criarTrilhaAutomatica } from "@/server/services/trilha-service";

const provider = new MockAIProvider();

export interface QuestaoNivelamento {
  questaoGeradaId: string;
  enunciado: string;
  alternativas: { id: string; texto: string }[];
  materiaNome: string;
  dificuldade: number;
}

async function gerarQuestaoParaMateria(
  userId: string,
  materiaNome: string,
  dificuldade: number,
  materiaId: string,
): Promise<QuestaoNivelamento> {
  const resultado = await provider.gerarQuestoes({
    materiaNome,
    assunto: materiaNome,
    dificuldade,
    quantidade: 1,
    tipo: "multipla",
    numAlternativas: 4,
  });
  const questao = resultado.questoes[0]!;

  const salva = await prisma.questaoGeradaIA.create({
    data: {
      userId,
      materiaId,
      assunto: materiaNome,
      dificuldade,
      tipo: questao.tipo,
      enunciado: questao.enunciado,
      alternativas: questao.alternativas,
      gabarito: questao.gabarito,
      explicacoes: questao.explicacoes,
    },
  });

  return {
    questaoGeradaId: salva.id,
    enunciado: questao.enunciado,
    alternativas: questao.alternativas,
    materiaNome,
    dificuldade,
  };
}

async function escolherProximaMateria(testeId: string, materias: { id: string; nome: string }[]) {
  const respostas = await prisma.respostaNivelamento.findMany({ where: { testeId } });
  const contagem = new Map(materias.map((m) => [m.nome, 0]));
  for (const r of respostas) contagem.set(r.materiaNome, (contagem.get(r.materiaNome) ?? 0) + 1);

  let escolhida = materias[0]!;
  let menor = Infinity;
  for (const m of materias) {
    const c = contagem.get(m.nome) ?? 0;
    if (c < menor) {
      menor = c;
      escolhida = m;
    }
  }

  const ultimaDaMateria = [...respostas].reverse().find((r) => r.materiaNome === escolhida.nome);
  const dificuldade = ultimaDaMateria
    ? proximaDificuldade(ultimaDaMateria.dificuldade, ultimaDaMateria.correta)
    : DIFICULDADE_INICIAL;

  return { materia: escolhida, dificuldade };
}

export async function iniciarTeste(userId: string, concursoId?: string) {
  const concurso = concursoId
    ? await prisma.concurso.findFirst({ where: { id: concursoId, userId }, include: { materias: true } })
    : await prisma.concurso.findFirst({ where: { userId }, include: { materias: true }, orderBy: { createdAt: "asc" } });

  if (!concurso) throw new Error("Cadastre um concurso com matérias antes de fazer o teste de nivelamento.");
  if (concurso.materias.length === 0) throw new Error("Cadastre ao menos uma matéria no concurso antes de fazer o teste.");

  const teste = await prisma.testeNivelamento.create({ data: { userId, concursoId: concurso.id } });
  const { materia, dificuldade } = await escolherProximaMateria(teste.id, concurso.materias);
  const questao = await gerarQuestaoParaMateria(userId, materia.nome, dificuldade, materia.id);

  return { testeId: teste.id, questao };
}

export async function responderTeste(
  userId: string,
  testeId: string,
  questaoGeradaId: string,
  respostaEscolhida: string,
  tempoRespostaMs?: number,
) {
  const teste = await prisma.testeNivelamento.findFirst({ where: { id: testeId, userId }, include: { concurso: { include: { materias: true } } } });
  if (!teste) throw new Error("Teste não encontrado.");

  const questaoGerada = await prisma.questaoGeradaIA.findUnique({ where: { id: questaoGeradaId } });
  if (!questaoGerada) throw new Error("Questão não encontrada.");

  const correta = respostaEscolhida.trim().toLowerCase() === questaoGerada.gabarito.trim().toLowerCase();

  const ordem = await prisma.respostaNivelamento.count({ where: { testeId } });
  await prisma.respostaNivelamento.create({
    data: {
      testeId,
      materiaNome: questaoGerada.assunto ?? "Geral",
      dificuldade: questaoGerada.dificuldade,
      correta,
      tempoRespostaMs,
      ordem,
    },
  });

  const materias = teste.concurso?.materias ?? [];
  const todasRespostas = await prisma.respostaNivelamento.findMany({ where: { testeId } });
  const respostasAdaptativas: RespostaAdaptativa[] = todasRespostas.map((r) => ({
    materia: r.materiaNome,
    dificuldade: r.dificuldade,
    correta: r.correta,
  }));

  const encerrar = deveEncerrarTeste(
    respostasAdaptativas,
    materias.map((m) => m.nome),
  );

  if (encerrar) {
    const resultado = await finalizarTeste(testeId, materias);
    return { finalizado: true as const, correta, resultado };
  }

  const { materia, dificuldade } = await escolherProximaMateria(testeId, materias);
  const proximaQuestao = await gerarQuestaoParaMateria(userId, materia.nome, dificuldade, materia.id);
  return { finalizado: false as const, correta, questao: proximaQuestao };
}

async function finalizarTeste(testeId: string, materias: { id: string; nome: string }[]) {
  const respostas = await prisma.respostaNivelamento.findMany({ where: { testeId } });

  const niveisPorMateria = materias.map((materia) => {
    const respostasDaMateria: RespostaAdaptativa[] = respostas
      .filter((r) => r.materiaNome === materia.nome)
      .map((r) => ({ materia: r.materiaNome, dificuldade: r.dificuldade, correta: r.correta }));
    const estimativa = estimarNivelMateria(respostasDaMateria);
    return { materia, ...estimativa };
  });

  const mediaPercentual =
    niveisPorMateria.reduce((acc, n) => acc + n.percentualDominio, 0) / Math.max(1, niveisPorMateria.length);

  const ordemNiveis = ["iniciante", "basico", "intermediario", "avancado", "proximo_prova"];
  const indiceMedio = Math.min(ordemNiveis.length - 1, Math.floor((mediaPercentual / 100) * ordemNiveis.length));
  const nivelGeral = ordemNiveis[indiceMedio]!;

  await prisma.$transaction([
    prisma.testeNivelamento.update({
      where: { id: testeId },
      data: { status: "concluido", nivelGeral, percentualEstimado: mediaPercentual, concluidoEm: new Date() },
    }),
    ...niveisPorMateria.map((n) =>
      prisma.nivelMateria.create({
        data: {
          testeId,
          materiaId: n.materia.id,
          materiaNome: n.materia.nome,
          nivel: n.nivel,
          percentualDominio: n.percentualDominio,
          pontoForte: n.percentualDominio >= 70,
          pontoFraco: n.percentualDominio < 40,
        },
      }),
    ),
  ]);

  const teste = await prisma.testeNivelamento.findUnique({ where: { id: testeId } });
  if (teste?.concursoId) {
    await criarTrilhaAutomatica(teste.userId, teste.concursoId, niveisPorMateria.map((n) => ({ materiaId: n.materia.id, materiaNome: n.materia.nome, nivel: n.nivel })));
  }

  return { nivelGeral, percentualEstimado: Math.round(mediaPercentual), niveisPorMateria };
}

export async function obterResultadoTeste(userId: string, testeId: string) {
  return prisma.testeNivelamento.findFirst({
    where: { id: testeId, userId },
    include: { niveis: true, concurso: { select: { orgao: true } } },
  });
}

export async function listarTestesAnteriores(userId: string) {
  return prisma.testeNivelamento.findMany({
    where: { userId, status: "concluido" },
    orderBy: { concluidoEm: "desc" },
    take: 10,
  });
}
