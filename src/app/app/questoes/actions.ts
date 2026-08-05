"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { questaoSchema, importarQuestoesSchema, type QuestaoInput } from "@/schemas/questao";
import * as questaoService from "@/server/services/questao-service";

export async function criarQuestaoAction(input: QuestaoInput): Promise<ActionState<QuestaoInput>> {
  const user = await requireUser();
  const parsed = questaoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos da questão.", zodErrorsToState(parsed.error));

  await questaoService.criarQuestao(user.id, parsed.data);
  revalidatePath("/app/questoes");
  return ok("Questão cadastrada.");
}

export async function atualizarQuestaoAction(questaoId: string, input: QuestaoInput): Promise<ActionState<QuestaoInput>> {
  const user = await requireUser();
  const parsed = questaoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos da questão.", zodErrorsToState(parsed.error));

  await questaoService.atualizarQuestao(user.id, questaoId, parsed.data);
  revalidatePath("/app/questoes");
  return ok("Questão atualizada.");
}

export async function excluirQuestaoAction(questaoId: string): Promise<ActionState> {
  const user = await requireUser();
  await questaoService.excluirQuestao(user.id, questaoId);
  revalidatePath("/app/questoes");
  revalidatePath("/app/questoes/erros");
  return ok("Questão removida.");
}

export async function alternarFavoritaAction(questaoId: string): Promise<ActionState> {
  const user = await requireUser();
  await questaoService.alternarFavorita(user.id, questaoId);
  revalidatePath("/app/questoes");
  return ok("Favorito atualizado.");
}

export async function salvarComentarioAction(questaoId: string, comentario: string): Promise<ActionState> {
  const user = await requireUser();
  await questaoService.salvarComentario(user.id, questaoId, comentario);
  revalidatePath("/app/questoes");
  revalidatePath("/app/questoes/erros");
  return ok("Comentário salvo.");
}

export async function responderQuestaoAction(
  questaoId: string,
  respostaDada: string,
): Promise<ActionState & { correta?: boolean }> {
  const user = await requireUser();
  const { correta } = await questaoService.responderQuestao(user.id, questaoId, respostaDada);
  revalidatePath("/app/questoes");
  revalidatePath("/app/questoes/erros");
  revalidatePath("/app/dashboard");
  return { ...ok(correta ? "Resposta correta!" : "Resposta incorreta."), correta };
}

export async function importarQuestoesAction(input: { conteudo: string; formato: "csv" | "json" }): Promise<ActionState> {
  const user = await requireUser();
  const parsed = importarQuestoesSchema.safeParse(input);
  if (!parsed.success) return fail("Cole o conteúdo para importar.");

  try {
    const linhas = questaoService.parseCsvQuestoes(parsed.data.conteudo);
    if (linhas.length === 0) return fail("Nenhuma questão válida encontrada no conteúdo informado.");
    const total = await questaoService.importarQuestoes(user.id, linhas);
    revalidatePath("/app/questoes");
    return ok(`${total} questões importadas com sucesso.`);
  } catch {
    return fail("Não foi possível importar. Verifique o formato do conteúdo.");
  }
}
