import { z } from "zod";

export const iniciarNivelamentoSchema = z.object({
  concursoId: z.string().optional().or(z.literal("")),
});

export const responderNivelamentoSchema = z.object({
  testeId: z.string(),
  materiaNome: z.string().trim().min(1).max(120),
  dificuldade: z.coerce.number().int().min(1).max(5),
  correta: z.boolean(),
  tempoRespostaMs: z.coerce.number().int().min(0).max(600000).optional(),
});

export const criarDesafioSchema = z.object({
  tipo: z.enum(["individual", "amigos", "materia", "banca", "concurso", "duelo"]).default("individual"),
  titulo: z.string().trim().min(2).max(150),
  materiaFiltro: z.string().trim().max(120).optional().or(z.literal("")),
  comTempo: z.boolean().default(true),
  tempoMin: z.coerce.number().int().min(1).max(180).optional(),
  numQuestoes: z.coerce.number().int().min(1).max(50).default(10),
  anonimo: z.boolean().default(false),
});

export type CriarDesafioInput = z.infer<typeof criarDesafioSchema>;

export const consentimentoComparacaoSchema = z.object({
  autorizado: z.boolean(),
});

export const provaAnteriorSchema = z.object({
  orgao: z.string().trim().min(2).max(150),
  cargo: z.string().trim().min(2).max(150),
  banca: z.string().trim().min(2).max(100),
  ano: z.coerce.number().int().min(1950).max(2100),
  numQuestoes: z.coerce.number().int().min(1).max(500),
  concursoId: z.string().optional().or(z.literal("")),
});

export type ProvaAnteriorInput = z.infer<typeof provaAnteriorSchema>;

export const notaCorteSchema = z.object({
  concursoId: z.string(),
  cargo: z.string().trim().min(2).max(150),
  ano: z.coerce.number().int().min(1950).max(2100),
  notaCorte: z.coerce.number().optional(),
  notaUltimoClassificado: z.coerce.number().optional(),
  notaMedia: z.coerce.number().optional(),
  numVagas: z.coerce.number().int().optional(),
  numInscritos: z.coerce.number().int().optional(),
  fonte: z.enum(["usuario", "publica", "oficial"]).default("usuario"),
});

export type NotaCorteInput = z.infer<typeof notaCorteSchema>;

export const simulacaoPosicaoSchema = z.object({
  nome: z.string().trim().min(1).max(100).default("Cenário 1"),
  notaCorteId: z.string().optional().or(z.literal("")),
  acertosPorMateria: z.record(z.string(), z.coerce.number().int().min(0)),
  notaRedacao: z.coerce.number().min(0).max(10).optional(),
  pontosTitulos: z.coerce.number().min(0).max(100).optional(),
});

export type SimulacaoPosicaoInput = z.infer<typeof simulacaoPosicaoSchema>;
