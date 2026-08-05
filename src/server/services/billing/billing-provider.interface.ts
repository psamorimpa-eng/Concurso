import type { Plano } from "@prisma/client";

/**
 * Contrato para provedores de cobrança. A aplicação nunca fala diretamente
 * com Stripe/Mercado Pago/Asaas — sempre por esta interface, o que permite
 * trocar (ou ligar de verdade) o provedor sem alterar o restante do código.
 */
export interface AssinaturaAtual {
  plano: Plano;
  status: string;
  provedor: string;
  renovaEm: Date | null;
}

export interface BillingProvider {
  readonly nome: string;
  assinar(userId: string, plano: Plano, cupomCodigo?: string): Promise<AssinaturaAtual>;
  cancelar(userId: string): Promise<AssinaturaAtual>;
  obterAssinatura(userId: string): Promise<AssinaturaAtual | null>;
}
