"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, type ActionState } from "@/lib/action-state";
import * as trilhaService from "@/server/services/trilha-service";

export async function completarEtapaAction(etapaId: string): Promise<ActionState> {
  const user = await requireUser();
  try {
    await trilhaService.completarEtapa(user.id, etapaId);
    revalidatePath("/app/trilhas");
    revalidatePath("/app/dashboard");
    return ok("Etapa concluída! XP adicionado.");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível concluir a etapa.");
  }
}

export async function atualizarPreferenciasGamificacaoAction(input: {
  competitivoAtivo: boolean;
  notificacoesAtivas: boolean;
  metaDiariaMin: number;
}): Promise<ActionState> {
  const user = await requireUser();
  await prisma.perfilGamificacao.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...input },
    update: input,
  });
  revalidatePath("/app/trilhas");
  return ok("Preferências salvas.");
}
