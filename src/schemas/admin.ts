import { z } from "zod";

export const alterarPlanoSchema = z.object({
  userId: z.string(),
  plano: z.enum(["GRATIS", "PREMIUM", "PROFESSOR"]),
});

export const bloquearUsuarioSchema = z.object({
  userId: z.string(),
  bloqueado: z.boolean(),
});

export const cupomSchema = z.object({
  codigo: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[A-Z0-9_-]+$/, "Use apenas letras maiúsculas, números, - e _"),
  descricao: z.string().trim().max(200).optional().or(z.literal("")),
  percentualOff: z.coerce.number().int().min(1).max(100),
  validoAte: z.string().optional().or(z.literal("")),
  usosMax: z.coerce.number().int().min(1).optional(),
});

export type CupomInput = z.infer<typeof cupomSchema>;

export const bannerSchema = z.object({
  titulo: z.string().trim().min(2).max(150),
  imagemUrl: z.string().trim().url().max(500).optional().or(z.literal("")),
  linkUrl: z.string().trim().url().max(500).optional().or(z.literal("")),
  posicao: z.string().trim().min(1).max(60).default("dashboard_topo"),
});

export const textoInstitucionalSchema = z.object({
  chave: z.string().trim().min(1).max(80),
  titulo: z.string().trim().min(1).max(200),
  conteudo: z.string().trim().min(1).max(20000),
});

export const avisoSchema = z.object({
  titulo: z.string().trim().min(2).max(150),
  mensagem: z.string().trim().min(2).max(1000),
  destinatario: z.enum(["todos", "gratis", "premium", "professor"]).default("todos"),
});

export const configuracaoIASchema = z.object({
  ativaGlobalmente: z.boolean(),
  provedorAtivo: z.enum(["mock", "local", "externo"]).default("mock"),
  mensagemIndisponivel: z.string().trim().min(1).max(500),
  termosProibidos: z.array(z.string().trim().max(80)).max(200).default([]),
});

export const limitePlanoIASchema = z.object({
  plano: z.enum(["GRATIS", "PREMIUM", "PROFESSOR"]),
  mensagensPorDia: z.coerce.number().int().min(0).max(10000),
  questoesPorDia: z.coerce.number().int().min(0).max(10000),
  imagensPorDia: z.coerce.number().int().min(0).max(10000),
  historicoDias: z.coerce.number().int().min(1).max(3650),
});
