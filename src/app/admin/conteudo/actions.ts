"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, type ActionState } from "@/lib/action-state";
import { slugify } from "@/lib/utils";
import { registrarLogAuditoria } from "@/server/services/admin-service";

interface ConteudoInput {
  id?: string;
  titulo: string;
  resumo: string;
  corpoMdx: string;
  categoria: string;
  publicado: boolean;
}

export async function salvarConteudoAction(input: ConteudoInput): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!input.titulo.trim() || !input.resumo.trim() || !input.corpoMdx.trim()) {
    return fail("Preencha título, resumo e corpo do conteúdo.");
  }

  const slug = slugify(input.titulo);
  const data = {
    titulo: input.titulo,
    resumo: input.resumo,
    corpoMdx: input.corpoMdx,
    categoria: input.categoria || "guia",
    publicado: input.publicado,
    publicadoEm: input.publicado ? new Date() : null,
    slug,
    autorId: admin.id,
  };

  if (input.id) {
    await prisma.conteudoPublico.update({ where: { id: input.id }, data });
  } else {
    await prisma.conteudoPublico.create({ data });
  }

  await registrarLogAuditoria(admin.id, "admin.salvar_conteudo", "ConteudoPublico", input.id);
  revalidatePath("/admin/conteudo");
  revalidatePath("/conteudo");
  return ok("Conteúdo salvo.");
}

export async function alternarPublicacaoAction(id: string, publicado: boolean): Promise<ActionState> {
  const admin = await requireAdmin();
  await prisma.conteudoPublico.update({ where: { id }, data: { publicado, publicadoEm: publicado ? new Date() : null } });
  await registrarLogAuditoria(admin.id, "admin.publicar_conteudo", "ConteudoPublico", id, { publicado });
  revalidatePath("/admin/conteudo");
  revalidatePath("/conteudo");
  return ok(publicado ? "Conteúdo publicado." : "Conteúdo despublicado.");
}

export async function excluirConteudoAction(id: string): Promise<ActionState> {
  const admin = await requireAdmin();
  await prisma.conteudoPublico.delete({ where: { id } });
  await registrarLogAuditoria(admin.id, "admin.excluir_conteudo", "ConteudoPublico", id);
  revalidatePath("/admin/conteudo");
  revalidatePath("/conteudo");
  return ok("Conteúdo excluído.");
}
