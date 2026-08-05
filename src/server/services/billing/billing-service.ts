import type { BillingProvider } from "./billing-provider.interface";
import { SimulatedBillingProvider } from "./providers/simulated-billing-provider";

/**
 * Ponto único de extensão: quando quiser ativar cobrança real, configure
 * BILLING_PROVIDER=stripe|mercadopago|asaas no .env e implemente o provider
 * correspondente em ./providers, sem tocar em nenhum outro ponto do app.
 */
export function obterBillingProvider(): BillingProvider {
  const provedor = process.env.BILLING_PROVIDER ?? "simulado";

  switch (provedor) {
    case "stripe":
    case "mercadopago":
    case "asaas":
      // Ainda não implementado — cai para o simulado para nunca cobrar sem integração real.
      return new SimulatedBillingProvider();
    default:
      return new SimulatedBillingProvider();
  }
}
