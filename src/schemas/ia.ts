import { z } from "zod";

export const MODOS_IA = [
  "explicacao",
  "professor",
  "questoes",
  "correcao",
  "revisao",
  "simulado_oral",
  "resumo",
  "mapa_mental",
  "flashcards",
  "caderno_erros",
  "planejador",
] as const;

export const NIVEIS_IA = [
  "iniciante",
  "intermediario",
  "avancado",
  "resumida",
  "detalhada",
  "exemplo",
  "analogia",
  "passo_a_passo",
  "foco_prova",
  "foco_memorizacao",
] as const;

export const enviarMensagemSchema = z.object({
  conversaId: z.string().optional(),
  conteudo: z
    .string()
    .trim()
    .min(1, "Escreva uma mensagem")
    .max(4000, "Mensagem muito longa (máximo 4000 caracteres)"),
  modo: z.enum(MODOS_IA).default("explicacao"),
  nivel: z.enum(NIVEIS_IA).default("intermediario"),
  materiaId: z.string().optional().or(z.literal("")),
  assunto: z.string().trim().max(200).optional().or(z.literal("")),
});

export type EnviarMensagemInput = z.infer<typeof enviarMensagemSchema>;

export const gerarQuestoesIASchema = z.object({
  materiaId: z.string().optional().or(z.literal("")),
  assunto: z.string().trim().min(1, "Informe o assunto").max(200),
  dificuldade: z.coerce.number().int().min(1).max(5).default(3),
  quantidade: z.coerce.number().int().min(1).max(10).default(3),
  tipo: z.enum(["multipla", "certo_errado"]).default("multipla"),
  numAlternativas: z.coerce.number().int().min(2).max(6).default(4),
  perfilBanca: z.string().trim().max(100).optional().or(z.literal("")),
});

export type GerarQuestoesIAInput = z.infer<typeof gerarQuestoesIASchema>;

export const gerarImagemIASchema = z.object({
  tipo: z.enum([
    "mapa_mental",
    "diagrama",
    "fluxograma",
    "linha_tempo",
    "esquema",
    "tabela_comparativa",
    "infografico",
    "ilustracao",
    "card_revisao",
  ]),
  titulo: z.string().trim().min(1, "Informe um título").max(150),
  topicos: z.array(z.string().trim().max(200)).min(1, "Informe ao menos um tópico").max(12),
  materiaId: z.string().optional().or(z.literal("")),
});

export type GerarImagemIAInput = z.infer<typeof gerarImagemIASchema>;

export const avaliarRespostaSchema = z.object({
  mensagemId: z.string(),
  nota: z.enum(["util", "nao_util", "confusa", "incorreta", "incompleta", "inadequada", "outro"]),
  comentario: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const explicarQuestaoPropriaSchema = z.object({
  enunciado: z.string().trim().min(5).max(5000),
  alternativas: z.string().trim().max(3000).optional().or(z.literal("")),
  respostaMarcada: z.string().trim().max(500).optional().or(z.literal("")),
});

export type ExplicarQuestaoPropriaInput = z.infer<typeof explicarQuestaoPropriaSchema>;

export const memoriaSchema = z.object({
  chave: z.string().trim().min(1).max(80),
  valor: z.string().trim().min(1).max(500),
});

export const denunciaIASchema = z.object({
  mensagemId: z.string().optional(),
  motivo: z.string().trim().min(2).max(200),
  detalhes: z.string().trim().max(2000).optional().or(z.literal("")),
});
