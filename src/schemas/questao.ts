import { z } from "zod";

export const alternativaSchema = z.object({
  id: z.string(),
  texto: z.string().trim().min(1).max(500),
});

export const questaoSchema = z
  .object({
    enunciado: z.string().trim().min(5, "Informe o enunciado").max(5000),
    tipo: z.enum(["multipla", "certo_errado", "discursiva"]).default("multipla"),
    alternativas: z.array(alternativaSchema).optional(),
    gabarito: z.string().trim().min(1, "Informe o gabarito").max(500),
    materiaId: z.string().optional().or(z.literal("")),
    topicoId: z.string().optional().or(z.literal("")),
    concursoId: z.string().optional().or(z.literal("")),
    banca: z.string().trim().max(100).optional().or(z.literal("")),
    ano: z.coerce.number().int().min(1950).max(2100).optional(),
    tags: z.array(z.string().trim().max(40)).max(20).default([]),
    comentario: z.string().trim().max(3000).optional().or(z.literal("")),
  })
  .refine(
    (data) => data.tipo !== "multipla" || (data.alternativas && data.alternativas.length >= 2),
    { message: "Questões de múltipla escolha precisam de ao menos 2 alternativas", path: ["alternativas"] },
  );

export type QuestaoInput = z.infer<typeof questaoSchema>;

export const respostaQuestaoSchema = z.object({
  questaoId: z.string(),
  respostaDada: z.string().trim().min(1).max(500),
});

export const importarQuestoesSchema = z.object({
  conteudo: z.string().min(1, "Cole o conteúdo CSV ou JSON para importar"),
  formato: z.enum(["csv", "json"]).default("csv"),
});
