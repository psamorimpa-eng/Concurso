import { prisma } from "@/lib/prisma";
import { registrarAtividade } from "@/server/services/gamificacao-service";
import type { SimuladoInput } from "@/schemas/simulado";

export async function listarSimulados(userId: string) {
  return prisma.simulado.findMany({
    where: { userId },
    include: { concurso: { select: { orgao: true } }, _count: { select: { itens: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function criarSimulado(userId: string, input: SimuladoInput) {
  const where: any = { userId };
  if (input.concursoId) where.concursoId = input.concursoId;
  if (input.materiaIds && input.materiaIds.length > 0) where.materiaId = { in: input.materiaIds };

  const questoesDisponiveis = await prisma.questao.findMany({ where, select: { id: true } });
  if (questoesDisponiveis.length === 0) {
    throw new Error("Você ainda não tem questões cadastradas para gerar este simulado. Cadastre ou importe questões primeiro.");
  }

  const embaralhadas = [...questoesDisponiveis].sort(() => Math.random() - 0.5);
  const selecionadas = embaralhadas.slice(0, Math.min(input.numQuestoes, embaralhadas.length));

  return prisma.simulado.create({
    data: {
      userId,
      concursoId: input.concursoId || null,
      titulo: input.titulo,
      tempoMin: input.tempoMin,
      numQuestoes: selecionadas.length,
      itens: {
        create: selecionadas.map((q, i) => ({ questaoId: q.id, ordem: i })),
      },
    },
  });
}

export async function obterSimulado(userId: string, simuladoId: string) {
  return prisma.simulado.findFirst({
    where: { id: simuladoId, userId },
    include: {
      itens: { include: { questao: true }, orderBy: { ordem: "asc" } },
      concurso: { select: { orgao: true } },
    },
  });
}

export async function iniciarSimulado(userId: string, simuladoId: string) {
  const simulado = await prisma.simulado.findFirst({ where: { id: simuladoId, userId } });
  if (!simulado) throw new Error("Simulado não encontrado.");
  if (simulado.status === "pendente") {
    await prisma.simulado.update({ where: { id: simuladoId }, data: { status: "em_andamento", iniciadoEm: new Date() } });
  }
}

export async function finalizarSimulado(
  userId: string,
  simuladoId: string,
  respostas: { simuladoQuestaoId: string; respostaDada: string }[],
) {
  const simulado = await prisma.simulado.findFirst({
    where: { id: simuladoId, userId },
    include: { itens: { include: { questao: true } } },
  });
  if (!simulado) throw new Error("Simulado não encontrado.");

  const respostaPorItem = new Map(respostas.map((r) => [r.simuladoQuestaoId, r.respostaDada]));

  let acertos = 0;
  let erros = 0;
  let emBranco = 0;

  await Promise.all(
    simulado.itens.map((item) => {
      const respostaDada = respostaPorItem.get(item.id);
      if (!respostaDada) {
        emBranco += 1;
        return prisma.simuladoQuestao.update({ where: { id: item.id }, data: { respostaDada: null, correta: null } });
      }
      const correta = respostaDada.trim().toLowerCase() === item.questao.gabarito.trim().toLowerCase();
      if (correta) acertos += 1;
      else erros += 1;
      return prisma.simuladoQuestao.update({ where: { id: item.id }, data: { respostaDada, correta } });
    }),
  );

  const notaFinal = simulado.numQuestoes > 0 ? Math.round((acertos / simulado.numQuestoes) * 1000) / 100 : 0;

  await prisma.simulado.update({
    where: { id: simuladoId },
    data: { status: "finalizado", finalizadoEm: new Date(), acertos, erros, emBranco, notaFinal },
  });

  // Cada resposta em simulado também alimenta o caderno de erros / histórico de respostas.
  await Promise.all(
    simulado.itens.map((item) => {
      const respostaDada = respostaPorItem.get(item.id);
      if (!respostaDada) return null;
      const correta = respostaDada.trim().toLowerCase() === item.questao.gabarito.trim().toLowerCase();
      return prisma.respostaQuestao.create({
        data: { userId, questaoId: item.questaoId, respostaDada, correta, origem: "simulado" },
      });
    }),
  );

  await registrarAtividade(userId, 15 + acertos * 2);

  return { acertos, erros, emBranco, notaFinal };
}

export async function evolucaoPorMateria(userId: string) {
  const itens = await prisma.simuladoQuestao.findMany({
    where: { simulado: { userId, status: "finalizado" }, correta: { not: null } },
    include: { questao: { include: { materia: true } } },
  });

  const porMateria = new Map<string, { nome: string; acertos: number; total: number }>();
  for (const item of itens) {
    const nome = item.questao.materia?.nome ?? "Sem matéria";
    const atual = porMateria.get(nome) ?? { nome, acertos: 0, total: 0 };
    atual.total += 1;
    if (item.correta) atual.acertos += 1;
    porMateria.set(nome, atual);
  }

  return [...porMateria.values()]
    .map((m) => ({ ...m, percentual: m.total > 0 ? Math.round((m.acertos / m.total) * 100) : 0 }))
    .sort((a, b) => b.total - a.total);
}

export async function rankingPessoal(userId: string) {
  return prisma.simulado.findMany({
    where: { userId, status: "finalizado" },
    orderBy: { notaFinal: "desc" },
    take: 10,
    select: { id: true, titulo: true, notaFinal: true, acertos: true, numQuestoes: true, finalizadoEm: true },
  });
}

export async function excluirSimulado(userId: string, simuladoId: string) {
  const simulado = await prisma.simulado.findFirst({ where: { id: simuladoId, userId } });
  if (!simulado) throw new Error("Simulado não encontrado.");
  await prisma.simulado.delete({ where: { id: simuladoId } });
}
