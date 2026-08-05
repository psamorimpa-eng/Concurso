import { z } from "zod";

export const grupoSchema = z.object({
  nome: z.string().trim().min(2, "Dê um nome ao grupo").max(120),
  descricao: z.string().trim().max(500).optional().or(z.literal("")),
  privado: z.boolean().default(false),
});

export type GrupoInput = z.infer<typeof grupoSchema>;

export const desafioGrupoSchema = z.object({
  titulo: z.string().trim().min(2).max(150),
  descricao: z.string().trim().max(500).optional().or(z.literal("")),
  metaHoras: z.coerce.number().min(0).max(200).optional(),
  dataInicio: z.string().min(1),
  dataFim: z.string().min(1),
});

export type DesafioGrupoInput = z.infer<typeof desafioGrupoSchema>;
