import { z } from "zod";

export const concursoSchema = z.object({
  orgao: z.string().trim().min(2, "Informe o órgão").max(150),
  cargo: z.string().trim().min(2, "Informe o cargo").max(150),
  banca: z.string().trim().max(100).optional().or(z.literal("")),
  dataProva: z.string().optional().or(z.literal("")),
  editalUrl: z.string().trim().url("Informe uma URL válida").max(500).optional().or(z.literal("")),
});

export type ConcursoInput = z.infer<typeof concursoSchema>;

export const materiaSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome da matéria").max(120),
  peso: z.coerce.number().int().min(1).max(10),
  prioridade: z.coerce.number().int().min(1).max(3),
  cor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Informe uma cor hexadecimal válida")
    .default("#6366f1"),
});

export type MateriaInput = z.infer<typeof materiaSchema>;

export const topicoSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome do tópico").max(180),
});

export type TopicoInput = z.infer<typeof topicoSchema>;

export const editalItemSchema = z.object({
  descricao: z.string().trim().min(2, "Descreva o item do edital").max(300),
  materiaId: z.string().optional(),
  topicoId: z.string().optional(),
  prioridade: z.coerce.number().int().min(1).max(3).default(2),
  status: z.enum(["nao_iniciado", "estudando", "revisado", "dominado"]).default("nao_iniciado"),
  percentual: z.coerce.number().int().min(0).max(100).default(0),
  observacoes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type EditalItemInput = z.infer<typeof editalItemSchema>;
