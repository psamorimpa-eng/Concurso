"use server";

import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { avisoSchema } from "@/schemas/admin";
import { registrarLogAuditoria } from "@/server/services/admin-service";

export async function enviarAvisoAction(input: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = avisoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos do aviso.", zodErrorsToState(parsed.error));

  const usuarios = await prisma.user.findMany({
    where: parsed.data.destinatario === "todos" ? {} : { plano: parsed.data.destinatario.toUpperCase() as any },
    select: { id: true },
  });

  await prisma.notificacao.createMany({
    data: usuarios.map((u) => ({ userId: u.id, titulo: parsed.data.titulo, mensagem: parsed.data.mensagem, tipo: "admin" })),
  });

  await registrarLogAuditoria(admin.id, "admin.enviar_aviso", "Notificacao", undefined, { destinatarios: usuarios.length });
  return ok(`Aviso enviado para ${usuarios.length} usuário(s).`);
}
