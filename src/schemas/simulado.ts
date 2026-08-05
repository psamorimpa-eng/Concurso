import { z } from "zod";

export const simuladoSchema = z.object({
  titulo: z.string().trim().min(2, "Dê um nome ao simulado").max(150),
  concursoId: z.string().optional().or(z.literal("")),
  tempoMin: z.coerce.number().int().min(5, "Tempo mínimo de 5 minutos").max(600),
  numQuestoes: z.coerce.number().int().min(1, "Informe ao menos 1 questão").max(200),
  materiaIds: z.array(z.string()).optional(),
});

export type SimuladoInput = z.infer<typeof simuladoSchema>;

export const responderSimuladoSchema = z.object({
  respostas: z.array(
    z.object({
      simuladoQuestaoId: z.string(),
      respostaDada: z.string().max(500),
    }),
  ),
});
