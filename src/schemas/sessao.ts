import { z } from "zod";

export const sessaoEstudoSchema = z.object({
  materiaId: z.string().optional().or(z.literal("")),
  topicoNome: z.string().trim().max(180).optional().or(z.literal("")),
  tipo: z.enum(["cronometro", "pomodoro"]).default("cronometro"),
  duracaoMin: z.coerce.number().int().min(1, "Duração mínima de 1 minuto").max(720),
  pausasMin: z.coerce.number().int().min(0).max(720).default(0),
  dificuldade: z.coerce.number().int().min(1).max(5).default(2),
  observacoes: z.string().trim().max(2000).optional().or(z.literal("")),
  criarRevisao: z.boolean().default(true),
});

export type SessaoEstudoInput = z.infer<typeof sessaoEstudoSchema>;
