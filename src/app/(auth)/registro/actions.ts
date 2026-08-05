"use server";

import { headers } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";
import { registroSchema, type RegistroInput } from "@/schemas/auth";
import { registrarUsuario, EmailJaCadastradoError } from "@/server/services/auth-service";
import { logger } from "@/lib/logger";

export interface RegistroState {
  success: boolean;
  message: string;
  errors?: Partial<Record<keyof RegistroInput, string>>;
}

export async function registrarUsuarioAction(input: {
  name: string;
  email: string;
  password: string;
  aceitaTermos: boolean;
}): Promise<RegistroState> {
  const ip = headers().get("x-forwarded-for") ?? "desconhecido";
  const limit = rateLimit(`registro:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.success) {
    return { success: false, message: "Muitas tentativas de cadastro. Aguarde alguns minutos." };
  }

  const parsed = registroSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Partial<Record<keyof RegistroInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof RegistroInput;
      errors[key] = issue.message;
    }
    return { success: false, message: "Revise os campos destacados.", errors };
  }

  try {
    await registrarUsuario(parsed.data);
    return { success: true, message: "Conta criada com sucesso!" };
  } catch (error) {
    if (error instanceof EmailJaCadastradoError) {
      return { success: false, message: error.message, errors: { email: error.message } };
    }
    logger.error("registro.erro", { error: String(error) });
    return { success: false, message: "Não foi possível criar sua conta agora. Tente novamente." };
  }
}
