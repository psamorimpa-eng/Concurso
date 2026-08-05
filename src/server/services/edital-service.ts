import { prisma } from "@/lib/prisma";
import type { EditalItemInput } from "@/schemas/concurso";

const STATUS_PERCENTUAL: Record<string, number> = {
  nao_iniciado: 0,
  estudando: 40,
  revisado: 75,
  dominado: 100,
};

export async function obterConcursoComEdital(userId: string, concursoId: string) {
  return prisma.concurso.findFirst({
    where: { id: concursoId, userId },
    include: {
      materias: { orderBy: { ordem: "asc" } },
      editalItens: { orderBy: [{ ordem: "asc" }, { prioridade: "asc" }] },
    },
  });
}

export function calcularProgressoEdital(itens: { percentual: number }[]): number {
  if (itens.length === 0) return 0;
  const soma = itens.reduce((acc, i) => acc + i.percentual, 0);
  return Math.round(soma / itens.length);
}

export async function criarItemEdital(userId: string, concursoId: string, input: EditalItemInput) {
  const concurso = await prisma.concurso.findFirst({ where: { id: concursoId, userId } });
  if (!concurso) throw new Error("Concurso não encontrado.");

  const total = await prisma.editalItem.count({ where: { concursoId } });
  return prisma.editalItem.create({
    data: {
      concursoId,
      materiaId: input.materiaId || null,
      descricao: input.descricao,
      prioridade: input.prioridade,
      status: input.status,
      percentual: input.percentual,
      observacoes: input.observacoes || null,
      ordem: total,
    },
  });
}

export async function atualizarStatusItem(userId: string, itemId: string, status: string) {
  const item = await prisma.editalItem.findFirst({ where: { id: itemId, concurso: { userId } } });
  if (!item) throw new Error("Item não encontrado.");
  return prisma.editalItem.update({
    where: { id: itemId },
    data: { status, percentual: STATUS_PERCENTUAL[status] ?? item.percentual },
  });
}

export async function atualizarPercentualItem(userId: string, itemId: string, percentual: number) {
  const item = await prisma.editalItem.findFirst({ where: { id: itemId, concurso: { userId } } });
  if (!item) throw new Error("Item não encontrado.");
  return prisma.editalItem.update({ where: { id: itemId }, data: { percentual: Math.min(100, Math.max(0, percentual)) } });
}

export async function atualizarObservacoesItem(userId: string, itemId: string, observacoes: string) {
  const item = await prisma.editalItem.findFirst({ where: { id: itemId, concurso: { userId } } });
  if (!item) throw new Error("Item não encontrado.");
  return prisma.editalItem.update({ where: { id: itemId }, data: { observacoes: observacoes || null } });
}

export async function excluirItemEdital(userId: string, itemId: string) {
  const item = await prisma.editalItem.findFirst({ where: { id: itemId, concurso: { userId } } });
  if (!item) throw new Error("Item não encontrado.");
  await prisma.editalItem.delete({ where: { id: itemId } });
}
