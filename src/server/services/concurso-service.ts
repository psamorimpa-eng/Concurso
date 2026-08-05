import { prisma } from "@/lib/prisma";
import { limitsFor } from "@/lib/plan-limits";
import type { Plano } from "@prisma/client";
import type { ConcursoInput, MateriaInput, TopicoInput } from "@/schemas/concurso";

export class LimiteDoPlanoError extends Error {
  constructor() {
    super("Você atingiu o limite de concursos do seu plano. Faça upgrade para o Premium para cadastrar concursos ilimitados.");
    this.name = "LimiteDoPlanoError";
  }
}

export async function listarConcursos(userId: string) {
  return prisma.concurso.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { materias: true, _count: { select: { materias: true, editalItens: true } } },
  });
}

export async function obterConcurso(userId: string, concursoId: string) {
  return prisma.concurso.findFirst({
    where: { id: concursoId, userId },
    include: {
      materias: { orderBy: { ordem: "asc" }, include: { topicos: { orderBy: { ordem: "asc" } } } },
    },
  });
}

export async function criarConcurso(userId: string, plano: Plano, input: ConcursoInput) {
  const total = await prisma.concurso.count({ where: { userId } });
  if (total >= limitsFor(plano).maxConcursos) {
    throw new LimiteDoPlanoError();
  }

  return prisma.concurso.create({
    data: {
      userId,
      orgao: input.orgao,
      cargo: input.cargo,
      banca: input.banca || null,
      dataProva: input.dataProva ? new Date(input.dataProva) : null,
      editalUrl: input.editalUrl || null,
    },
  });
}

export async function atualizarConcurso(userId: string, concursoId: string, input: ConcursoInput) {
  const concurso = await prisma.concurso.findFirst({ where: { id: concursoId, userId } });
  if (!concurso) throw new Error("Concurso não encontrado.");

  return prisma.concurso.update({
    where: { id: concursoId },
    data: {
      orgao: input.orgao,
      cargo: input.cargo,
      banca: input.banca || null,
      dataProva: input.dataProva ? new Date(input.dataProva) : null,
      editalUrl: input.editalUrl || null,
    },
  });
}

export async function arquivarConcurso(userId: string, concursoId: string, ativo: boolean) {
  const concurso = await prisma.concurso.findFirst({ where: { id: concursoId, userId } });
  if (!concurso) throw new Error("Concurso não encontrado.");
  return prisma.concurso.update({ where: { id: concursoId }, data: { ativo, status: ativo ? "estudando" : "arquivado" } });
}

export async function excluirConcurso(userId: string, concursoId: string) {
  const concurso = await prisma.concurso.findFirst({ where: { id: concursoId, userId } });
  if (!concurso) throw new Error("Concurso não encontrado.");
  await prisma.concurso.delete({ where: { id: concursoId } });
}

export async function criarMateria(userId: string, concursoId: string, input: MateriaInput) {
  const concurso = await prisma.concurso.findFirst({ where: { id: concursoId, userId } });
  if (!concurso) throw new Error("Concurso não encontrado.");
  const ultima = await prisma.materia.count({ where: { concursoId } });
  return prisma.materia.create({
    data: { concursoId, nome: input.nome, peso: input.peso, prioridade: input.prioridade, cor: input.cor, ordem: ultima },
  });
}

export async function atualizarMateria(userId: string, materiaId: string, input: MateriaInput) {
  const materia = await prisma.materia.findFirst({ where: { id: materiaId, concurso: { userId } } });
  if (!materia) throw new Error("Matéria não encontrada.");
  return prisma.materia.update({
    where: { id: materiaId },
    data: { nome: input.nome, peso: input.peso, prioridade: input.prioridade, cor: input.cor },
  });
}

export async function excluirMateria(userId: string, materiaId: string) {
  const materia = await prisma.materia.findFirst({ where: { id: materiaId, concurso: { userId } } });
  if (!materia) throw new Error("Matéria não encontrada.");
  await prisma.materia.delete({ where: { id: materiaId } });
}

export async function criarTopico(userId: string, materiaId: string, input: TopicoInput) {
  const materia = await prisma.materia.findFirst({ where: { id: materiaId, concurso: { userId } } });
  if (!materia) throw new Error("Matéria não encontrada.");
  const total = await prisma.topico.count({ where: { materiaId } });
  return prisma.topico.create({ data: { materiaId, nome: input.nome, ordem: total } });
}

export async function excluirTopico(userId: string, topicoId: string) {
  const topico = await prisma.topico.findFirst({ where: { id: topicoId, materia: { concurso: { userId } } } });
  if (!topico) throw new Error("Tópico não encontrado.");
  await prisma.topico.delete({ where: { id: topicoId } });
}
