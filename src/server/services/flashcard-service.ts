import { prisma } from "@/lib/prisma";
import { aplicarSM2 } from "@/lib/domain/spaced-repetition";
import { registrarAtividade } from "@/server/services/gamificacao-service";
import type { DeckInput, FlashcardInput } from "@/schemas/flashcard";

export async function listarDecks(userId: string) {
  const decks = await prisma.deckFlashcard.findMany({
    where: { userId },
    include: { materia: true, _count: { select: { flashcards: true } } },
    orderBy: { createdAt: "desc" },
  });

  const agora = new Date();
  const pendentesPorDeck = await prisma.flashcard.groupBy({
    by: ["deckId"],
    where: { deck: { userId }, proximaRevisao: { lte: agora } },
    _count: { id: true },
  });
  const mapaPendentes = new Map(pendentesPorDeck.map((p) => [p.deckId, p._count.id]));

  return decks.map((d) => ({ ...d, pendentes: mapaPendentes.get(d.id) ?? 0 }));
}

export async function obterDeck(userId: string, deckId: string) {
  return prisma.deckFlashcard.findFirst({
    where: { id: deckId, userId },
    include: { flashcards: { orderBy: { createdAt: "desc" } } },
  });
}

export async function criarDeck(userId: string, input: DeckInput) {
  return prisma.deckFlashcard.create({
    data: { userId, nome: input.nome, categoria: input.categoria || null, materiaId: input.materiaId || null },
  });
}

export async function excluirDeck(userId: string, deckId: string) {
  const deck = await prisma.deckFlashcard.findFirst({ where: { id: deckId, userId } });
  if (!deck) throw new Error("Deck não encontrado.");
  await prisma.deckFlashcard.delete({ where: { id: deckId } });
}

export async function criarFlashcard(userId: string, deckId: string, input: FlashcardInput) {
  const deck = await prisma.deckFlashcard.findFirst({ where: { id: deckId, userId } });
  if (!deck) throw new Error("Deck não encontrado.");
  return prisma.flashcard.create({ data: { deckId, frente: input.frente, verso: input.verso } });
}

export async function excluirFlashcard(userId: string, flashcardId: string) {
  const flashcard = await prisma.flashcard.findFirst({ where: { id: flashcardId, deck: { userId } } });
  if (!flashcard) throw new Error("Flashcard não encontrado.");
  await prisma.flashcard.delete({ where: { id: flashcardId } });
}

export async function obterFilaRevisao(userId: string, deckId: string) {
  return prisma.flashcard.findMany({
    where: { deckId, deck: { userId }, proximaRevisao: { lte: new Date() } },
    orderBy: { proximaRevisao: "asc" },
  });
}

export async function revisarFlashcard(userId: string, flashcardId: string, qualidade: number) {
  const flashcard = await prisma.flashcard.findFirst({ where: { id: flashcardId, deck: { userId } } });
  if (!flashcard) throw new Error("Flashcard não encontrado.");

  const resultado = aplicarSM2(
    { facilidade: flashcard.facilidade, intervaloDias: flashcard.intervaloDias, repeticoes: flashcard.repeticoes },
    qualidade,
  );

  const atualizado = await prisma.flashcard.update({
    where: { id: flashcardId },
    data: {
      facilidade: resultado.facilidade,
      intervaloDias: resultado.intervaloDias,
      repeticoes: resultado.repeticoes,
      proximaRevisao: resultado.proximaRevisao,
      ultimaRevisao: new Date(),
    },
  });

  await registrarAtividade(userId, qualidade >= 3 ? 4 : 1);
  return atualizado;
}

export function parseCsvFlashcards(conteudo: string): { frente: string; verso: string }[] {
  return conteudo
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((linha) => linha.split(";").map((p) => p.trim()))
    .filter((partes) => partes.length >= 2 && partes[0]!.toLowerCase() !== "frente")
    .map((partes) => ({ frente: partes[0]!, verso: partes[1]! }));
}

export async function importarFlashcards(userId: string, deckId: string, linhas: { frente: string; verso: string }[]) {
  const deck = await prisma.deckFlashcard.findFirst({ where: { id: deckId, userId } });
  if (!deck) throw new Error("Deck não encontrado.");

  const validas = linhas.filter((l) => l.frente && l.verso);
  await prisma.flashcard.createMany({ data: validas.map((l) => ({ deckId, frente: l.frente, verso: l.verso })) });
  return validas.length;
}
