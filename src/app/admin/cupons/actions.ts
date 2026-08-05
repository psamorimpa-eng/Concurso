"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { cupomSchema } from "@/schemas/admin";
import { registrarLogAuditoria } from "@/server/services/admin-service";

export async function criarCupomAction(input: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = cupomSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos do cupom.", zodErrorsToState(parsed.error));

  try {
    await prisma.cupom.create({
      data: {
        codigo: parsed.data.codigo,
        descricao: parsed.data.descricao || null,
        percentualOff: parsed.data.percentualOff,
        validoAte: parsed.data.validoAte ? new Date(parsed.data.validoAte) : null,
        usosMax: parsed.data.usosMax,
      },
    });
    await registrarLogAuditoria(admin.id, "admin.criar_cupom", "Cupom");
    revalidatePath("/admin/cupons");
    return ok("Cupom criado.");
  } catch {
    return fail("Já existe um cupom com esse código.");
  }
}

export async function alternarCupomAction(id: string, ativo: boolean): Promise<ActionState> {
  await requireAdmin();
  await prisma.cupom.update({ where: { id }, data: { ativo } });
  revalidatePath("/admin/cupons");
  return ok("Cupom atualizado.");
}
