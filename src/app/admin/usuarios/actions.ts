"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { ok, fail, type ActionState } from "@/lib/action-state";
import { alterarPlanoSchema, bloquearUsuarioSchema } from "@/schemas/admin";
import * as adminService from "@/server/services/admin-service";

export async function alterarPlanoAction(input: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = alterarPlanoSchema.safeParse(input);
  if (!parsed.success) return fail("Dados inválidos.");

  await adminService.alterarPlanoUsuario(admin.id, parsed.data.userId, parsed.data.plano);
  revalidatePath("/admin/usuarios");
  return ok("Plano atualizado.");
}

export async function alternarBloqueioAction(input: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = bloquearUsuarioSchema.safeParse(input);
  if (!parsed.success) return fail("Dados inválidos.");

  await adminService.alternarBloqueioUsuario(admin.id, parsed.data.userId, parsed.data.bloqueado);
  revalidatePath("/admin/usuarios");
  return ok(parsed.data.bloqueado ? "Usuário bloqueado." : "Usuário reativado.");
}
