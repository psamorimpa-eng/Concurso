"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { sessaoEstudoSchema, type SessaoEstudoInput } from "@/schemas/sessao";
import * as sessaoService from "@/server/services/sessao-service";

export async function criarSessaoAction(input: SessaoEstudoInput): Promise<ActionState<SessaoEstudoInput>> {
  const user = await requireUser();
  const parsed = sessaoEstudoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos da sessão.", zodErrorsToState(parsed.error));

  await sessaoService.criarSessao(user.id, parsed.data);
  revalidatePath("/app/sessoes");
  revalidatePath("/app/dashboard");
  revalidatePath("/app/plano");
  revalidatePath("/app/revisoes");
  return ok("Sessão registrada! Bom trabalho.");
}

export async function excluirSessaoAction(sessaoId: string): Promise<ActionState> {
  const user = await requireUser();
  await sessaoService.excluirSessao(user.id, sessaoId);
  revalidatePath("/app/sessoes");
  return ok("Sessão removida.");
}
