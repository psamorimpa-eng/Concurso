"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { ok, fail, zodErrorsToState, type ActionState } from "@/lib/action-state";
import { perfilSchema, assinarPlanoSchema, excluirContaSchema } from "@/schemas/conta";
import * as contaService from "@/server/services/conta-service";
import { obterBillingProvider } from "@/server/services/billing/billing-service";
import { CupomInvalidoError } from "@/server/services/billing/providers/simulated-billing-provider";

export async function atualizarPerfilAction(input: unknown): Promise<ActionState> {
  const user = await requireUser();
  const parsed = perfilSchema.safeParse(input);
  if (!parsed.success) return fail("Informe um nome válido.", zodErrorsToState(parsed.error));

  await contaService.atualizarPerfil(user.id, parsed.data.name);
  revalidatePath("/app/configuracoes");
  return ok("Perfil atualizado.");
}

export async function assinarPlanoAction(input: unknown): Promise<ActionState> {
  const user = await requireUser();
  const parsed = assinarPlanoSchema.safeParse(input);
  if (!parsed.success) return fail("Selecione um plano válido.");

  try {
    const provider = obterBillingProvider();
    await provider.assinar(user.id, parsed.data.plano, parsed.data.cupomCodigo || undefined);
    revalidatePath("/app/configuracoes");
    return ok(`Plano ${parsed.data.plano === "PREMIUM" ? "Premium" : "Professor"} ativado (cobrança simulada).`);
  } catch (error) {
    if (error instanceof CupomInvalidoError) return fail(error.message);
    return fail("Não foi possível ativar o plano agora.");
  }
}

export async function cancelarAssinaturaAction(): Promise<ActionState> {
  const user = await requireUser();
  const provider = obterBillingProvider();
  await provider.cancelar(user.id);
  revalidatePath("/app/configuracoes");
  return ok("Assinatura cancelada. Você voltou para o plano Grátis.");
}

export async function excluirContaAction(input: unknown): Promise<ActionState> {
  const user = await requireUser();
  const parsed = excluirContaSchema.safeParse(input);
  if (!parsed.success) return fail("Confirme sua senha e a exclusão.");

  try {
    await contaService.excluirConta(user.id, parsed.data.senha);
    return ok("Conta excluída com sucesso.");
  } catch {
    return fail("Senha incorreta.");
  }
}
