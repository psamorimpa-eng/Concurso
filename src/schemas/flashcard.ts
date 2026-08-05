import { z } from "zod";

export const deckSchema = z.object({
  nome: z.string().trim().min(1, "Dê um nome ao deck").max(120),
  categoria: z.string().trim().max(80).optional().or(z.literal("")),
  materiaId: z.string().optional().or(z.literal("")),
});

export type DeckInput = z.infer<typeof deckSchema>;

export const flashcardSchema = z.object({
  frente: z.string().trim().min(1, "Informe a pergunta/frente").max(1000),
  verso: z.string().trim().min(1, "Informe a resposta/verso").max(2000),
});

export type FlashcardInput = z.infer<typeof flashcardSchema>;

export const revisarFlashcardSchema = z.object({
  flashcardId: z.string(),
  qualidade: z.coerce.number().int().min(0).max(5),
});

export const importarFlashcardsCsvSchema = z.object({
  deckId: z.string(),
  csv: z.string().min(1, "Cole o CSV para importar (frente;verso por linha)"),
});
