"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, type ActionState } from "@/lib/action-state";
import { registrarLogAuditoria } from "@/server/services/admin-service";

export async function criarConquistaAction(input: {
  codigo: string;
  nome: string;
  descricao: string;
  xpBonus: number;
}): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!input.codigo.trim() || !input.nome.trim()) return fail("Preencha código e nome da conquista.");

  await prisma.conquista.upsert({
    where: { codigo: input.codigo },
    create: { ...input, criterio: "manual", icone: "star" },
    update: { nome: input.nome, descricao: input.descricao, xpBonus: input.xpBonus },
  });

  await registrarLogAuditoria(admin.id, "admin.criar_conquista", "Conquista", input.codigo);
  revalidatePath("/admin/gamificacao");
  return ok("Conquista salva.");
}

export async function excluirDesafioAction(desafioId: string): Promise<ActionState> {
  const admin = await requireAdmin();
  await prisma.desafioUsuario.delete({ where: { id: desafioId } });
  await registrarLogAuditoria(admin.id, "admin.moderar_desafio", "DesafioUsuario", desafioId);
  revalidatePath("/admin/gamificacao");
  return ok("Desafio removido.");
}
