"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { simuladoSchema, type SimuladoInput } from "@/schemas/simulado";
import * as simuladoService from "@/server/services/simulado-service";

export async function criarSimuladoAction(input: SimuladoInput): Promise<ActionState<SimuladoInput> & { simuladoId?: string }> {
  const user = await requireUser();
  const parsed = simuladoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos do simulado.", zodErrorsToState(parsed.error));

  try {
    const simulado = await simuladoService.criarSimulado(user.id, parsed.data);
    revalidatePath("/app/simulados");
    return { ...ok("Simulado criado!"), simuladoId: simulado.id };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível criar o simulado.");
  }
}

export async function iniciarSimuladoAction(simuladoId: string) {
  const user = await requireUser();
  await simuladoService.iniciarSimulado(user.id, simuladoId);
  revalidatePath(`/app/simulados/${simuladoId}`);
  redirect(`/app/simulados/${simuladoId}`);
}

export async function finalizarSimuladoAction(
  simuladoId: string,
  respostas: { simuladoQuestaoId: string; respostaDada: string }[],
): Promise<ActionState> {
  const user = await requireUser();
  await simuladoService.finalizarSimulado(user.id, simuladoId, respostas);
  revalidatePath(`/app/simulados/${simuladoId}`);
  revalidatePath("/app/simulados");
  revalidatePath("/app/dashboard");
  return ok("Simulado finalizado!");
}

export async function excluirSimuladoAction(simuladoId: string): Promise<ActionState> {
  const user = await requireUser();
  await simuladoService.excluirSimulado(user.id, simuladoId);
  revalidatePath("/app/simulados");
  return ok("Simulado removido.");
}
