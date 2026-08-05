"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { textoInstitucionalSchema } from "@/schemas/admin";
import { registrarLogAuditoria } from "@/server/services/admin-service";

export async function salvarTextoAction(input: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = textoInstitucionalSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos.", zodErrorsToState(parsed.error));

  await prisma.textoInstitucional.upsert({
    where: { chave: parsed.data.chave },
    create: parsed.data,
    update: { titulo: parsed.data.titulo, conteudo: parsed.data.conteudo },
  });
  await registrarLogAuditoria(admin.id, "admin.salvar_texto", "TextoInstitucional", parsed.data.chave);
  revalidatePath("/admin/textos");
  return ok("Texto salvo.");
}
