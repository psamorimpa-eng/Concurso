"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, type ActionState } from "@/lib/action-state";

export async function marcarNotificacaoLidaAction(id: string): Promise<ActionState> {
  const user = await requireUser();
  await prisma.notificacao.updateMany({ where: { id, userId: user.id }, data: { lida: true } });
  revalidatePath("/app/notificacoes");
  return ok("Notificação marcada como lida.");
}

export async function marcarTodasLidasAction(): Promise<ActionState> {
  const user = await requireUser();
  await prisma.notificacao.updateMany({ where: { userId: user.id, lida: false }, data: { lida: true } });
  revalidatePath("/app/notificacoes");
  return ok("Todas as notificações foram marcadas como lidas.");
}
