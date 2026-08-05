"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { grupoSchema, desafioGrupoSchema, type GrupoInput, type DesafioGrupoInput } from "@/schemas/comunidade";
import * as comunidadeService from "@/server/services/comunidade-service";

export async function criarGrupoAction(input: GrupoInput): Promise<ActionState<GrupoInput> & { grupoId?: string }> {
  const user = await requireUser();
  const parsed = grupoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos do grupo.", zodErrorsToState(parsed.error));

  const grupo = await comunidadeService.criarGrupo(user.id, parsed.data);
  revalidatePath("/app/comunidade");
  return { ...ok("Grupo criado!"), grupoId: grupo.id };
}

export async function entrarGrupoAction(grupoId: string): Promise<ActionState> {
  const user = await requireUser();
  try {
    await comunidadeService.entrarGrupo(user.id, grupoId);
    revalidatePath("/app/comunidade");
    revalidatePath(`/app/comunidade/${grupoId}`);
    return ok("Você entrou no grupo!");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível entrar no grupo.");
  }
}

export async function sairGrupoAction(grupoId: string): Promise<ActionState> {
  const user = await requireUser();
  try {
    await comunidadeService.sairGrupo(user.id, grupoId);
    revalidatePath("/app/comunidade");
    return ok("Você saiu do grupo.");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível sair do grupo.");
  }
}

export async function excluirGrupoAction(grupoId: string): Promise<ActionState> {
  const user = await requireUser();
  try {
    await comunidadeService.excluirGrupo(user.id, grupoId);
    revalidatePath("/app/comunidade");
    return ok("Grupo excluído.");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível excluir o grupo.");
  }
}

export async function criarDesafioGrupoAction(grupoId: string, input: DesafioGrupoInput): Promise<ActionState<DesafioGrupoInput>> {
  const user = await requireUser();
  const parsed = desafioGrupoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos do desafio.", zodErrorsToState(parsed.error));

  await comunidadeService.criarDesafioGrupo(user.id, grupoId, parsed.data);
  revalidatePath(`/app/comunidade/${grupoId}`);
  return ok("Desafio criado.");
}
