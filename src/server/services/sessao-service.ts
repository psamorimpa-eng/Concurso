import { prisma } from "@/lib/prisma";
import { primeiraRevisao } from "@/lib/domain/spaced-repetition";
import { registrarAtividade } from "@/server/services/gamificacao-service";
import type { SessaoEstudoInput } from "@/schemas/sessao";

export async function listarMateriasDoUsuario(userId: string) {
  return prisma.materia.findMany({
    where: { concurso: { userId, ativo: true } },
    include: { concurso: { select: { orgao: true } } },
    orderBy: { nome: "asc" },
  });
}

export async function listarSessoes(userId: string, take = 20) {
  return prisma.sessaoEstudo.findMany({
    where: { userId },
    include: { materia: true },
    orderBy: { inicio: "desc" },
    take,
  });
}

function calcularXpSessao(duracaoMin: number): number {
  return Math.round(10 + duracaoMin / 5);
}

export async function criarSessao(userId: string, input: SessaoEstudoInput) {
  const sessao = await prisma.sessaoEstudo.create({
    data: {
      userId,
      materiaId: input.materiaId || null,
      topicoNome: input.topicoNome || null,
      tipo: input.tipo,
      duracaoMin: input.duracaoMin,
      pausasMin: input.pausasMin,
      dificuldade: input.dificuldade,
      observacoes: input.observacoes || null,
    },
    include: { materia: true },
  });

  if (input.criarRevisao) {
    const primeira = primeiraRevisao(new Date());
    const titulo = input.topicoNome?.trim() || sessao.materia?.nome || "Conteúdo estudado";
    await prisma.revisao.create({
      data: {
        userId,
        titulo,
        materiaId: input.materiaId || null,
        origem: "sessao",
        intervaloDias: primeira.intervaloDias,
        dataAgendada: primeira.dataAgendada,
        etapa: primeira.etapa,
      },
    });
  }

  await registrarAtividade(userId, calcularXpSessao(input.duracaoMin));

  return sessao;
}

export async function excluirSessao(userId: string, sessaoId: string) {
  const sessao = await prisma.sessaoEstudo.findFirst({ where: { id: sessaoId, userId } });
  if (!sessao) throw new Error("Sessão não encontrada.");
  await prisma.sessaoEstudo.delete({ where: { id: sessaoId } });
}
