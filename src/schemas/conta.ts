import { z } from "zod";

export const perfilSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(120),
});

export const assinarPlanoSchema = z.object({
  plano: z.enum(["PREMIUM", "PROFESSOR"]),
  cupomCodigo: z.string().trim().max(30).optional().or(z.literal("")),
});

export const excluirContaSchema = z.object({
  senha: z.string().min(1, "Informe sua senha"),
  confirmacao: z.literal(true, { errorMap: () => ({ message: "Confirme que deseja excluir a conta" }) }),
});
