"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { configuracaoIASchema, limitePlanoIASchema } from "@/schemas/admin";
import { registrarLogAuditoria } from "@/server/services/admin-service";

export async function salvarConfiguracaoIAAction(input: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = configuracaoIASchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos.", zodErrorsToState(parsed.error));

  const existente = await prisma.configuracaoIA.findFirst();
  if (existente) {
    await prisma.configuracaoIA.update({ where: { id: existente.id }, data: parsed.data });
  } else {
    await prisma.configuracaoIA.create({ data: parsed.data });
  }

  await registrarLogAuditoria(admin.id, "admin.configurar_ia", "ConfiguracaoIA", undefined, { ativaGlobalmente: parsed.data.ativaGlobalmente });
  revalidatePath("/admin/ia");
  revalidatePath("/app/ia");
  return ok("Configuração da IA salva.");
}

export async function salvarLimitePlanoIAAction(input: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = limitePlanoIASchema.safeParse(input);
  if (!parsed.success) return fail("Revise os limites.", zodErrorsToState(parsed.error));

  await prisma.limitePlanoIA.upsert({
    where: { plano: parsed.data.plano },
    create: parsed.data,
    update: parsed.data,
  });

  await registrarLogAuditoria(admin.id, "admin.configurar_limites_ia", "LimitePlanoIA", parsed.data.plano);
  revalidatePath("/admin/ia");
  return ok("Limites atualizados.");
}

export async function salvarPromptInternoAction(chave: string, titulo: string, conteudo: string): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!titulo.trim() || !conteudo.trim()) return fail("Preencha título e conteúdo do prompt.");

  const existente = await prisma.promptInterno.findFirst({ where: { chave } });
  if (existente) {
    await prisma.promptInterno.update({ where: { id: existente.id }, data: { titulo, conteudo, versao: { increment: 1 } } });
  } else {
    await prisma.promptInterno.create({ data: { chave, titulo, conteudo } });
  }

  await registrarLogAuditoria(admin.id, "admin.editar_prompt", "PromptInterno", chave);
  revalidatePath("/admin/ia");
  return ok("Prompt atualizado.");
}

export async function resolverDenunciaAction(id: string): Promise<ActionState> {
  const admin = await requireAdmin();
  await prisma.denuncia.update({ where: { id }, data: { status: "resolvida" } });
  await registrarLogAuditoria(admin.id, "admin.resolver_denuncia", "Denuncia", id);
  revalidatePath("/admin/ia");
  return ok("Denúncia marcada como resolvida.");
}
