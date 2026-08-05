"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, type ActionState } from "@/lib/action-state";
import * as turmaService from "@/server/services/turma-service";

export async function criarTurmaAction(nome: string, descricao?: string): Promise<ActionState & { turmaId?: string }> {
  const user = await requireUser();
  if (!nome.trim()) return fail("Informe o nome da turma.");
  const turma = await turmaService.criarTurma(user.id, nome, descricao);
  revalidatePath("/app/turmas");
  return { ...ok("Turma criada."), turmaId: turma.id };
}

export async function matricularAlunoAction(turmaId: string, email: string): Promise<ActionState> {
  const user = await requireUser();
  try {
    await turmaService.matricularAlunoPorEmail(user.id, turmaId, email);
    revalidatePath(`/app/turmas/${turmaId}`);
    return ok("Aluno matriculado.");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível matricular o aluno.");
  }
}

export async function removerMatriculaAction(turmaId: string, alunoId: string): Promise<ActionState> {
  const user = await requireUser();
  await turmaService.removerMatricula(user.id, turmaId, alunoId);
  revalidatePath(`/app/turmas/${turmaId}`);
  return ok("Aluno removido da turma.");
}

export async function excluirTurmaAction(turmaId: string): Promise<ActionState> {
  const user = await requireUser();
  await turmaService.excluirTurma(user.id, turmaId);
  revalidatePath("/app/turmas");
  return ok("Turma excluída.");
}
