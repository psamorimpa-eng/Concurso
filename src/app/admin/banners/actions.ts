"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { bannerSchema } from "@/schemas/admin";
import { registrarLogAuditoria } from "@/server/services/admin-service";

export async function criarBannerAction(input: unknown): Promise<ActionState> {
  const admin = await requireAdmin();
  const parsed = bannerSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos do banner.", zodErrorsToState(parsed.error));

  await prisma.banner.create({ data: { ...parsed.data, imagemUrl: parsed.data.imagemUrl || null, linkUrl: parsed.data.linkUrl || null } });
  await registrarLogAuditoria(admin.id, "admin.criar_banner", "Banner");
  revalidatePath("/admin/banners");
  return ok("Banner criado.");
}

export async function alternarBannerAction(id: string, ativo: boolean): Promise<ActionState> {
  await requireAdmin();
  await prisma.banner.update({ where: { id }, data: { ativo } });
  revalidatePath("/admin/banners");
  return ok("Banner atualizado.");
}

export async function excluirBannerAction(id: string): Promise<ActionState> {
  await requireAdmin();
  await prisma.banner.delete({ where: { id } });
  revalidatePath("/admin/banners");
  return ok("Banner removido.");
}

export async function criarAnuncioAction(input: { nome: string; slot: string }): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!input.nome.trim() || !input.slot.trim()) return fail("Informe nome e slot do anúncio.");
  await prisma.anuncio.create({ data: input });
  await registrarLogAuditoria(admin.id, "admin.criar_anuncio", "Anuncio");
  revalidatePath("/admin/banners");
  return ok("Anúncio criado.");
}

export async function alternarAnuncioAction(id: string, ativo: boolean): Promise<ActionState> {
  await requireAdmin();
  await prisma.anuncio.update({ where: { id }, data: { ativo } });
  revalidatePath("/admin/banners");
  return ok("Anúncio atualizado.");
}
