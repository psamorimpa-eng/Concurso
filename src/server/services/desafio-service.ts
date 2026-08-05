import { prisma } from "@/lib/prisma";
import { registrarAtividade } from "@/server/services/gamificacao-service";
import type { CriarDesafioInput } from "@/schemas/gamificacao";

export async function criarDesafio(userId: string, input: CriarDesafioInput) {
  const encerraEm = new Date();
  encerraEm.setDate(encerraEm.getDate() + 7);

  const desafio = await prisma.desafioUsuario.create({
    data: {
      criadorId: userId,
      tipo: input.tipo,
      titulo: input.titulo,
      materiaFiltro: input.materiaFiltro || null,
      comTempo: input.comTempo,
      tempoMin: input.tempoMin,
      numQuestoes: input.numQuestoes,
      anonimo: input.anonimo,
      encerraEm,
      participantes: { create: { userId } },
    },
  });
  return desafio;
}

export async function listarDesafiosAbertos(userId: string) {
  return prisma.desafioUsuario.findMany({
    where: { status: "aberto" },
    include: { _count: { select: { participantes: true } }, participantes: { where: { userId } } },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
}

export async function listarMeusDesafios(userId: string) {
  return prisma.desafioUsuario.findMany({
    where: { participantes: { some: { userId } } },
    include: { _count: { select: { participantes: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function obterDesafio(userId: string, desafioId: string) {
  const desafio = await prisma.desafioUsuario.findUnique({
    where: { id: desafioId },
    include: {
      participantes: { orderBy: [{ acertos: "desc" }, { tempoTotalS: "asc" }] },
    },
  });
  if (!desafio) return null;
  const souParticipante = desafio.participantes.some((p) => p.userId === userId);
  return { ...desafio, souParticipante };
}

export async function entrarDesafio(userId: string, desafioId: string) {
  const desafio = await prisma.desafioUsuario.findUnique({ where: { id: desafioId } });
  if (!desafio) throw new Error("Desafio não encontrado.");
  await prisma.participanteDesafio.upsert({
    where: { desafioId_userId: { desafioId, userId } },
    create: { desafioId, userId },
    update: {},
  });
}

export async function registrarResultadoDesafio(userId: string, desafioId: string, acertos: number, erros: number, tempoTotalS: number) {
  const participante = await prisma.participanteDesafio.findFirst({ where: { desafioId, userId } });
  if (!participante) throw new Error("Você precisa entrar no desafio antes de registrar um resultado.");

  const atualizado = await prisma.participanteDesafio.update({
    where: { id: participante.id },
    data: { acertos, erros, tempoTotalS },
  });

  await registrarAtividade(userId, 10 + acertos);
  return atualizado;
}
