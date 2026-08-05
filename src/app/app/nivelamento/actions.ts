"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, type ActionState } from "@/lib/action-state";
import * as nivelamentoService from "@/server/services/nivelamento-service";

export async function iniciarTesteAction(concursoId?: string): Promise<
  ActionState & { testeId?: string; questao?: nivelamentoService.QuestaoNivelamento }
> {
  const user = await requireUser();
  try {
    const resultado = await nivelamentoService.iniciarTeste(user.id, concursoId);
    return { ...ok("Teste iniciado."), testeId: resultado.testeId, questao: resultado.questao };
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível iniciar o teste.");
  }
}

export async function responderTesteAction(
  testeId: string,
  questaoGeradaId: string,
  respostaEscolhida: string,
  tempoRespostaMs?: number,
) {
  const user = await requireUser();
  const resultado = await nivelamentoService.responderTeste(user.id, testeId, questaoGeradaId, respostaEscolhida, tempoRespostaMs);
  revalidatePath("/app/trilhas");
  revalidatePath("/app/dashboard");
  return resultado;
}
