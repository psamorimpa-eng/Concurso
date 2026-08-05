import { prisma } from "@/lib/prisma";
import { calcularProximaRevisao, primeiraRevisao } from "@/lib/domain/spaced-repetition";
import { registrarAtividade } from "@/server/services/gamificacao-service";
import type { RevisaoInput } from "@/schemas/revisao";

/** Atualiza o status de revisões vencidas e gera notificações in-app (idempotente). */
export async function sincronizarRevisoes(userId: string) {
  const agora = new Date();

  const vencidas = await prisma.revisao.findMany({
    where: { userId, status: "pendente", dataAgendada: { lt: agora } },
  });

  if (vencidas.length === 0) return;

  await prisma.$transaction([
    prisma.revisao.updateMany({
      where: { id: { in: vencidas.map((v) => v.id) } },
      data: { status: "atrasada" },
    }),
    ...vencidas
      .filter((v) => !v.notificado)
      .map((v) =>
        prisma.notificacao.create({
          data: {
            userId,
            titulo: "Revisão atrasada",
            mensagem: `A revisão "${v.titulo}" está atrasada. Que tal revisar hoje?`,
            tipo: "revisao",
          },
        }),
      ),
    prisma.revisao.updateMany({
      where: { id: { in: vencidas.filter((v) => !v.notificado).map((v) => v.id) } },
      data: { notificado: true },
    }),
  ]);
}

export async function listarFilaRevisoes(userId: string) {
  await sincronizarRevisoes(userId);
  return prisma.revisao.findMany({
    where: { userId, status: { in: ["pendente", "atrasada"] } },
    include: { materia: { select: { nome: true, cor: true } } },
    orderBy: { dataAgendada: "asc" },
  });
}

export async function listarHistoricoRevisoes(userId: string, take = 30) {
  return prisma.revisao.findMany({
    where: { userId, status: "concluida" },
    orderBy: { dataConcluida: "desc" },
    take,
  });
}

export async function criarRevisaoManual(userId: string, input: RevisaoInput) {
  return prisma.revisao.create({
    data: {
      userId,
      titulo: input.titulo,
      materiaId: input.materiaId || null,
      dataAgendada: new Date(input.dataAgendada),
      intervaloDias: input.intervaloDias,
      etapa: 1,
      origem: "manual",
    },
  });
}

export async function concluirRevisao(userId: string, revisaoId: string, agendarProxima: boolean, intervaloCustom?: number) {
  const revisao = await prisma.revisao.findFirst({ where: { id: revisaoId, userId } });
  if (!revisao) throw new Error("Revisão não encontrada.");

  const agora = new Date();
  await prisma.revisao.update({ where: { id: revisaoId }, data: { status: "concluida", dataConcluida: agora } });

  if (agendarProxima) {
    const proxima =
      revisao.etapa === 0 ? primeiraRevisao(agora) : calcularProximaRevisao(revisao.etapa, agora, intervaloCustom);
    await prisma.revisao.create({
      data: {
        userId,
        titulo: revisao.titulo,
        materiaId: revisao.materiaId,
        origem: revisao.origem,
        etapa: proxima.etapa,
        intervaloDias: proxima.intervaloDias,
        dataAgendada: proxima.dataAgendada,
      },
    });
  }

  await registrarAtividade(userId, 5);
}

export async function excluirRevisao(userId: string, revisaoId: string) {
  const revisao = await prisma.revisao.findFirst({ where: { id: revisaoId, userId } });
  if (!revisao) throw new Error("Revisão não encontrada.");
  await prisma.revisao.delete({ where: { id: revisaoId } });
}
