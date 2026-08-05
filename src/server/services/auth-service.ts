import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import type { RegistroInput } from "@/schemas/auth";

export class EmailJaCadastradoError extends Error {
  constructor() {
    super("Este e-mail já está cadastrado.");
    this.name = "EmailJaCadastradoError";
  }
}

export async function registrarUsuario(input: RegistroInput) {
  const email = input.email.trim().toLowerCase();

  const existente = await prisma.user.findUnique({ where: { email } });
  if (existente) throw new EmailJaCadastradoError();

  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash,
        role: "ALUNO",
        plano: "GRATIS",
      },
    });

    await tx.assinatura.create({
      data: { userId: created.id, plano: "GRATIS", status: "ativa", provedor: "simulado" },
    });

    await tx.perfilGamificacao.create({ data: { userId: created.id } });
    await tx.consentimentoComparacao.create({ data: { userId: created.id, autorizado: false } });

    await tx.logAuditoria.create({
      data: { userId: created.id, acao: "usuario.registrado", entidade: "User", entidadeId: created.id },
    });

    return created;
  });

  logger.info("auth.registro_concluido", { userId: user.id });
  return user;
}
