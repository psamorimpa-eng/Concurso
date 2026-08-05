import { prisma } from "@/lib/prisma";
import type { GrupoInput, DesafioGrupoInput } from "@/schemas/comunidade";

export async function listarMeusGrupos(userId: string) {
  return prisma.grupo.findMany({
    where: { membros: { some: { userId } } },
    include: { _count: { select: { membros: true, desafios: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function listarGruposPublicos(userId: string) {
  return prisma.grupo.findMany({
    where: { privado: false, membros: { none: { userId } } },
    include: { _count: { select: { membros: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}

export async function criarGrupo(userId: string, input: GrupoInput) {
  return prisma.grupo.create({
    data: {
      nome: input.nome,
      descricao: input.descricao || null,
      privado: input.privado,
      criadorId: userId,
      membros: { create: { userId, papel: "admin" } },
    },
  });
}

export async function obterGrupo(userId: string, grupoId: string) {
  const grupo = await prisma.grupo.findFirst({
    where: { id: grupoId, OR: [{ privado: false }, { membros: { some: { userId } } }] },
    include: {
      membros: { include: { user: { select: { name: true, email: true } } }, orderBy: { entrouEm: "asc" } },
      desafios: { orderBy: { dataInicio: "desc" } },
    },
  });
  if (!grupo) return null;
  const souMembro = grupo.membros.some((m) => m.userId === userId);
  return { ...grupo, souMembro, souCriador: grupo.criadorId === userId };
}

export async function entrarGrupo(userId: string, grupoId: string) {
  const grupo = await prisma.grupo.findFirst({ where: { id: grupoId, privado: false } });
  if (!grupo) throw new Error("Grupo não encontrado ou é privado.");
  await prisma.grupoMembro.upsert({
    where: { grupoId_userId: { grupoId, userId } },
    create: { grupoId, userId, papel: "membro" },
    update: {},
  });
}

export async function sairGrupo(userId: string, grupoId: string) {
  const grupo = await prisma.grupo.findFirst({ where: { id: grupoId } });
  if (!grupo) throw new Error("Grupo não encontrado.");
  if (grupo.criadorId === userId) throw new Error("O criador não pode sair do grupo. Você pode excluí-lo.");
  await prisma.grupoMembro.deleteMany({ where: { grupoId, userId } });
}

export async function excluirGrupo(userId: string, grupoId: string) {
  const grupo = await prisma.grupo.findFirst({ where: { id: grupoId, criadorId: userId } });
  if (!grupo) throw new Error("Apenas o criador pode excluir o grupo.");
  await prisma.grupo.delete({ where: { id: grupoId } });
}

export async function criarDesafioGrupo(userId: string, grupoId: string, input: DesafioGrupoInput) {
  const membro = await prisma.grupoMembro.findFirst({ where: { grupoId, userId } });
  if (!membro) throw new Error("Você precisa ser membro do grupo para criar um desafio.");

  return prisma.desafio.create({
    data: {
      grupoId,
      criadorId: userId,
      titulo: input.titulo,
      descricao: input.descricao || null,
      metaHoras: input.metaHoras,
      dataInicio: new Date(input.dataInicio),
      dataFim: new Date(input.dataFim),
    },
  });
}
