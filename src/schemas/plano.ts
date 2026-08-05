import { z } from "zod";

export const disponibilidadeSchema = z.object({
  diaSemana: z.coerce.number().int().min(0).max(6),
  horasDisponiveis: z.coerce.number().min(0).max(24),
});

export const planoEstudoSchema = z.object({
  nome: z.string().trim().min(1).max(120).default("Plano principal"),
  horasSemanais: z.coerce.number().min(1, "Informe ao menos 1 hora semanal").max(120),
  metodoCiclo: z.enum(["horas", "questoes", "topicos"]).default("horas"),
  disponibilidades: z.array(disponibilidadeSchema).min(1, "Informe ao menos um dia disponível"),
});

export type PlanoEstudoInput = z.infer<typeof planoEstudoSchema>;

export const metaSchema = z.object({
  titulo: z.string().trim().min(2, "Descreva a meta").max(150),
  tipo: z.enum(["horas", "questoes", "topicos"]).default("horas"),
  alvo: z.coerce.number().positive("Informe um valor alvo maior que zero"),
  dataFim: z.string().optional().or(z.literal("")),
});

export type MetaInput = z.infer<typeof metaSchema>;
