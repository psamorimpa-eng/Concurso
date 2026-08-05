"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { revisaoSchema, type RevisaoInput } from "@/schemas/revisao";
import * as revisaoService from "@/server/services/revisao-service";

export async function criarRevisaoAction(input: RevisaoInput): Promise<ActionState<RevisaoInput>> {
  const user = await requireUser();
  const parsed = revisaoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos.", zodErrorsToState(parsed.error));

  await revisaoService.criarRevisaoManual(user.id, parsed.data);
  revalidatePath("/app/revisoes");
  return ok("Revisão agendada.");
}

export async function concluirRevisaoAction(revisaoId: string, agendarProxima: boolean): Promise<ActionState> {
  const user = await requireUser();
  await revisaoService.concluirRevisao(user.id, revisaoId, agendarProxima);
  revalidatePath("/app/revisoes");
  revalidatePath("/app/dashboard");
  return ok(agendarProxima ? "Revisão concluída! Próxima etapa agendada." : "Revisão concluída.");
}

export async function excluirRevisaoAction(revisaoId: string): Promise<ActionState> {
  const user = await requireUser();
  await revisaoService.excluirRevisao(user.id, revisaoId);
  revalidatePath("/app/revisoes");
  return ok("Revisão removida.");
}
