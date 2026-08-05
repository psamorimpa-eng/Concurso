import { z } from "zod";

export const revisaoSchema = z.object({
  titulo: z.string().trim().min(2, "Descreva o conteúdo a revisar").max(200),
  materiaId: z.string().optional().or(z.literal("")),
  dataAgendada: z.string().min(1, "Informe a data da revisão"),
  intervaloDias: z.coerce.number().int().min(1).max(365).default(1),
});

export type RevisaoInput = z.infer<typeof revisaoSchema>;
