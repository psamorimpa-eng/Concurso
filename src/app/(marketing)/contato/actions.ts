"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { contatoSchema, type ContatoInput } from "@/schemas/contato";
import { logger } from "@/lib/logger";

export interface EnviarContatoState {
  success: boolean;
  message: string;
  errors?: Partial<Record<keyof ContatoInput, string>>;
}

export async function enviarContato(_prev: EnviarContatoState, formData: FormData): Promise<EnviarContatoState> {
  const ip = headers().get("x-forwarded-for") ?? "desconhecido";
  const limit = rateLimit(`contato:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.success) {
    return { success: false, message: "Muitas mensagens enviadas. Tente novamente em alguns minutos." };
  }

  const raw = {
    nome: String(formData.get("nome") ?? ""),
    email: String(formData.get("email") ?? ""),
    assunto: String(formData.get("assunto") ?? ""),
    mensagem: String(formData.get("mensagem") ?? ""),
  };

  const parsed = contatoSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Partial<Record<keyof ContatoInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContatoInput;
      errors[key] = issue.message;
    }
    return { success: false, message: "Revise os campos destacados.", errors };
  }

  try {
    await prisma.mensagemContato.create({ data: parsed.data });
    return { success: true, message: "Mensagem enviada! Responderemos em breve pelo e-mail informado." };
  } catch (error) {
    logger.error("contato.erro_ao_salvar", { error: String(error) });
    return { success: false, message: "Não foi possível enviar sua mensagem agora. Tente novamente." };
  }
}
