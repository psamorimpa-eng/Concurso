"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { editalItemSchema, type EditalItemInput } from "@/schemas/concurso";
import * as editalService from "@/server/services/edital-service";

export async function criarItemEditalAction(concursoId: string, input: EditalItemInput): Promise<ActionState<EditalItemInput>> {
  const user = await requireUser();
  const parsed = editalItemSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos destacados.", zodErrorsToState(parsed.error));

  await editalService.criarItemEdital(user.id, concursoId, parsed.data);
  revalidatePath(`/app/edital/${concursoId}`);
  return ok("Item adicionado ao edital.");
}

export async function atualizarStatusItemAction(concursoId: string, itemId: string, status: string): Promise<ActionState> {
  const user = await requireUser();
  await editalService.atualizarStatusItem(user.id, itemId, status);
  revalidatePath(`/app/edital/${concursoId}`);
  return ok("Status atualizado.");
}

export async function atualizarPercentualItemAction(concursoId: string, itemId: string, percentual: number): Promise<ActionState> {
  const user = await requireUser();
  await editalService.atualizarPercentualItem(user.id, itemId, percentual);
  revalidatePath(`/app/edital/${concursoId}`);
  return ok("Percentual atualizado.");
}

export async function atualizarObservacoesItemAction(concursoId: string, itemId: string, observacoes: string): Promise<ActionState> {
  const user = await requireUser();
  await editalService.atualizarObservacoesItem(user.id, itemId, observacoes);
  revalidatePath(`/app/edital/${concursoId}`);
  return ok("Observações salvas.");
}

export async function excluirItemEditalAction(concursoId: string, itemId: string): Promise<ActionState> {
  const user = await requireUser();
  await editalService.excluirItemEdital(user.id, itemId);
  revalidatePath(`/app/edital/${concursoId}`);
  return ok("Item removido.");
}
