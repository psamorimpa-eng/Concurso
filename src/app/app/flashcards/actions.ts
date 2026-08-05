"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { deckSchema, flashcardSchema, type DeckInput, type FlashcardInput } from "@/schemas/flashcard";
import * as flashcardService from "@/server/services/flashcard-service";

export async function criarDeckAction(input: DeckInput): Promise<ActionState<DeckInput> & { deckId?: string }> {
  const user = await requireUser();
  const parsed = deckSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos do deck.", zodErrorsToState(parsed.error));

  const deck = await flashcardService.criarDeck(user.id, parsed.data);
  revalidatePath("/app/flashcards");
  return { ...ok("Deck criado."), deckId: deck.id };
}

export async function excluirDeckAction(deckId: string): Promise<ActionState> {
  const user = await requireUser();
  await flashcardService.excluirDeck(user.id, deckId);
  revalidatePath("/app/flashcards");
  return ok("Deck removido.");
}

export async function criarFlashcardAction(deckId: string, input: FlashcardInput): Promise<ActionState<FlashcardInput>> {
  const user = await requireUser();
  const parsed = flashcardSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos.", zodErrorsToState(parsed.error));

  await flashcardService.criarFlashcard(user.id, deckId, parsed.data);
  revalidatePath(`/app/flashcards/${deckId}`);
  return ok("Flashcard adicionado.");
}

export async function excluirFlashcardAction(deckId: string, flashcardId: string): Promise<ActionState> {
  const user = await requireUser();
  await flashcardService.excluirFlashcard(user.id, flashcardId);
  revalidatePath(`/app/flashcards/${deckId}`);
  return ok("Flashcard removido.");
}

export async function revisarFlashcardAction(flashcardId: string, qualidade: number): Promise<ActionState> {
  const user = await requireUser();
  await flashcardService.revisarFlashcard(user.id, flashcardId, qualidade);
  revalidatePath("/app/flashcards");
  return ok("Revisado.");
}

export async function importarFlashcardsAction(deckId: string, csv: string): Promise<ActionState> {
  const user = await requireUser();
  const linhas = flashcardService.parseCsvFlashcards(csv);
  if (linhas.length === 0) return fail("Nenhum flashcard válido encontrado. Use o formato frente;verso por linha.");

  const total = await flashcardService.importarFlashcards(user.id, deckId, linhas);
  revalidatePath(`/app/flashcards/${deckId}`);
  return ok(`${total} flashcards importados.`);
}
