"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { provaAnteriorSchema, notaCorteSchema, simulacaoPosicaoSchema } from "@/schemas/gamificacao";
import * as provasService from "@/server/services/provas-service";

export async function criarProvaAction(input: unknown): Promise<ActionState> {
  const user = await requireUser();
  const parsed = provaAnteriorSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos da prova.", zodErrorsToState(parsed.error));

  await provasService.criarProva(user.id, parsed.data);
  revalidatePath("/app/provas");
  return ok("Prova cadastrada.");
}

export async function excluirProvaAction(provaId: string): Promise<ActionState> {
  const user = await requireUser();
  await provasService.excluirProva(user.id, provaId);
  revalidatePath("/app/provas");
  return ok("Prova removida.");
}

export async function criarNotaCorteAction(input: unknown): Promise<ActionState> {
  const user = await requireUser();
  const parsed = notaCorteSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos da nota de corte.", zodErrorsToState(parsed.error));

  try {
    await provasService.criarNotaCorte(user.id, parsed.data);
    revalidatePath("/app/provas/simulador");
    return ok("Nota de corte cadastrada.");
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Não foi possível cadastrar.");
  }
}

export async function simularPosicaoAction(input: unknown): Promise<ActionState & { resultado?: any }> {
  const user = await requireUser();
  const parsed = simulacaoPosicaoSchema.safeParse(input);
  if (!parsed.success) return fail("Revise os campos da simulação.", zodErrorsToState(parsed.error));

  const materias = await prisma.materia.findMany({
    where: { id: { in: Object.keys(parsed.data.acertosPorMateria) } },
    select: { id: true, peso: true },
  });

  const resultado = await provasService.simularPosicao(
    user.id,
    parsed.data,
    materias.map((m) => ({ materiaId: m.id, peso: m.peso })),
  );

  revalidatePath("/app/provas/simulador");
  return { ...ok("Simulação calculada."), resultado };
}

export async function excluirSimulacaoAction(simulacaoId: string): Promise<ActionState> {
  const user = await requireUser();
  await provasService.excluirSimulacao(user.id, simulacaoId);
  revalidatePath("/app/provas/simulador");
  return ok("Simulação removida.");
}
