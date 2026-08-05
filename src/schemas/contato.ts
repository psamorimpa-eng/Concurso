import { z } from "zod";

export const contatoSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(120),
  email: z.string().trim().email("Informe um e-mail válido"),
  assunto: z.string().trim().min(2, "Informe o assunto").max(150),
  mensagem: z.string().trim().min(10, "Escreva uma mensagem com pelo menos 10 caracteres").max(3000),
});

export type ContatoInput = z.infer<typeof contatoSchema>;
