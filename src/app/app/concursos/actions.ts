"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { concursoSchema, materiaSchema, topicoSchema, type ConcursoInput, type MateriaInput } from "@/schemas/concurso";
import * as concursoService from "@/server/services/concurso-service";
import { LimiteDoPlanoError } from "@/server/services/concurso-service";

export async function criarConcursoAction(input: ConcursoInput): Promise<ActionState<ConcursoInput> & { concursoId?: string }> {
  const user = await requireUser();
  const parsed = concursoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos destacados.", zodErrorsToState(parsed.error));

  try {
    const concurso = await concursoService.criarConcurso(user.id, user.plano as any, parsed.data);
    revalidatePath("/app/concursos");
    return { ...ok("Concurso cadastrado com sucesso!"), concursoId: concurso.id };
  } catch (error) {
    if (error instanceof LimiteDoPlanoError) return fail(error.message);
    return fail("Não foi possível cadastrar o concurso agora.");
  }
}

export async function atualizarConcursoAction(concursoId: string, input: ConcursoInput): Promise<ActionState<ConcursoInput>> {
  const user = await requireUser();
  const parsed = concursoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos destacados.", zodErrorsToState(parsed.error));

  await concursoService.atualizarConcurso(user.id, concursoId, parsed.data);
  revalidatePath(`/app/concursos/${concursoId}`);
  return ok("Concurso atualizado.");
}

export async function arquivarConcursoAction(concursoId: string, ativo: boolean): Promise<ActionState> {
  const user = await requireUser();
  await concursoService.arquivarConcurso(user.id, concursoId, ativo);
  revalidatePath("/app/concursos");
  return ok(ativo ? "Concurso reativado." : "Concurso arquivado.");
}

export async function excluirConcursoAction(concursoId: string): Promise<ActionState> {
  const user = await requireUser();
  await concursoService.excluirConcurso(user.id, concursoId);
  revalidatePath("/app/concursos");
  return ok("Concurso excluído.");
}

export async function criarMateriaAction(concursoId: string, input: MateriaInput): Promise<ActionState<MateriaInput>> {
  const user = await requireUser();
  const parsed = materiaSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos destacados.", zodErrorsToState(parsed.error));

  await concursoService.criarMateria(user.id, concursoId, parsed.data);
  revalidatePath(`/app/concursos/${concursoId}`);
  return ok("Matéria adicionada.");
}

export async function atualizarMateriaAction(materiaId: string, input: MateriaInput): Promise<ActionState<MateriaInput>> {
  const user = await requireUser();
  const parsed = materiaSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos destacados.", zodErrorsToState(parsed.error));

  const materia = await concursoService.atualizarMateria(user.id, materiaId, parsed.data);
  revalidatePath(`/app/concursos/${materia.concursoId}`);
  return ok("Matéria atualizada.");
}

export async function excluirMateriaAction(materiaId: string): Promise<ActionState> {
  const user = await requireUser();
  const materia = await prisma.materia.findFirst({ where: { id: materiaId, concurso: { userId: user.id } } });
  await concursoService.excluirMateria(user.id, materiaId);
  if (materia) revalidatePath(`/app/concursos/${materia.concursoId}`);
  return ok("Matéria removida.");
}

export async function criarTopicoAction(materiaId: string, nome: string): Promise<ActionState> {
  const user = await requireUser();
  const parsed = topicoSchema.safeParse({ nome });
  if (!parsed.success) return fail("Informe o nome do tópico.");

  const topico = await concursoService.criarTopico(user.id, materiaId, parsed.data);
  const materia = await prisma.materia.findUnique({ where: { id: materiaId } });
  if (materia) revalidatePath(`/app/concursos/${materia.concursoId}`);
  return ok("Tópico adicionado.");
}

export async function excluirTopicoAction(topicoId: string): Promise<ActionState> {
  const user = await requireUser();
  const topico = await prisma.topico.findFirst({ where: { id: topicoId }, include: { materia: true } });
  await concursoService.excluirTopico(user.id, topicoId);
  if (topico) revalidatePath(`/app/concursos/${topico.materia.concursoId}`);
  return ok("Tópico removido.");
}
