"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { criarDesafioSchema, type CriarDesafioInput } from "@/schemas/gamificacao";
import * as desafioService from "@/server/services/desafio-service";
import * as comparacaoService from "@/server/services/comparacao-service";

export async function criarDesafioAction(input: CriarDesafioInput): Promise<ActionState<CriarDesafioInput> & { desafioId?: string }> {
  const user = await requireUser();
  const parsed = criarDesafioSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos do desafio.", zodErrorsToState(parsed.error));

  const desafio = await desafioService.criarDesafio(user.id, parsed.data);
  revalidatePath("/app/desafios");
  return { ...ok("Desafio criado!"), desafioId: desafio.id };
}

export async function entrarDesafioAction(desafioId: string): Promise<ActionState> {
  const user = await requireUser();
  try {
    await desafioService.entrarDesafio(user.id, desafioId);
    revalidatePath("/app/desafios");
    revalidatePath(`/app/desafios/${desafioId}`);
    return ok("Você entrou no desafio!");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível entrar no desafio.");
  }
}

export async function registrarResultadoAction(desafioId: string, acertos: number, erros: number, tempoTotalS: number): Promise<ActionState> {
  const user = await requireUser();
  try {
    await desafioService.registrarResultadoDesafio(user.id, desafioId, acertos, erros, tempoTotalS);
    revalidatePath(`/app/desafios/${desafioId}`);
    return ok("Resultado registrado!");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível registrar o resultado.");
  }
}

export async function definirConsentimentoComparacaoAction(autorizado: boolean): Promise<ActionState> {
  const user = await requireUser();
  await comparacaoService.definirConsentimento(user.id, autorizado);
  revalidatePath("/app/desafios");
  return ok(autorizado ? "Comparação ativada." : "Comparação desativada.");
}
