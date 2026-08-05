"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { planoEstudoSchema, metaSchema, type PlanoEstudoInput, type MetaInput } from "@/schemas/plano";
import * as planoService from "@/server/services/plano-service";

export async function salvarDisponibilidadeAction(planoId: string, input: PlanoEstudoInput): Promise<ActionState> {
  const user = await requireUser();
  const parsed = planoEstudoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise a disponibilidade informada.", zodErrorsToState(parsed.error));

  const horasSemanais = parsed.data.disponibilidades.reduce((acc, d) => acc + d.horasDisponiveis, 0);
  await planoService.atualizarDisponibilidade(user.id, planoId, parsed.data.disponibilidades, horasSemanais || parsed.data.horasSemanais);
  revalidatePath("/app/plano");
  return ok("Disponibilidade salva.");
}

export async function gerarCicloAction(planoId: string): Promise<ActionState> {
  const user = await requireUser();
  try {
    await planoService.gerarCiclo(user.id, planoId);
    revalidatePath("/app/plano");
    return ok("Novo ciclo gerado a partir da sua disponibilidade e prioridades.");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível gerar o ciclo.");
  }
}

export async function replanejarAction(planoId: string): Promise<ActionState> {
  const user = await requireUser();
  try {
    await planoService.replanejarPorAtrasoAction(user.id, planoId);
    revalidatePath("/app/plano");
    return ok("Ciclo replanejado priorizando as matérias mais atrasadas e de maior prioridade.");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível replanejar.");
  }
}

export async function criarMetaAction(planoId: string, input: MetaInput): Promise<ActionState<MetaInput>> {
  const user = await requireUser();
  const parsed = metaSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos da meta.", zodErrorsToState(parsed.error));

  await planoService.criarMeta(user.id, planoId, parsed.data);
  revalidatePath("/app/plano");
  return ok("Meta criada.");
}

export async function excluirMetaAction(metaId: string): Promise<ActionState> {
  const user = await requireUser();
  await planoService.excluirMeta(user.id, metaId);
  revalidatePath("/app/plano");
  return ok("Meta removida.");
}

export async function recalcularProgressoMetaAction(metaId: string): Promise<ActionState> {
  const user = await requireUser();
  await planoService.recalcularProgressoMeta(user.id, metaId);
  revalidatePath("/app/plano");
  return ok("Progresso atualizado.");
}
