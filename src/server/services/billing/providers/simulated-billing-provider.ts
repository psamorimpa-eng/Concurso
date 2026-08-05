import { prisma } from "@/lib/prisma";
import type { Plano } from "@prisma/client";
import type { AssinaturaAtual, BillingProvider } from "../billing-provider.interface";

export class CupomInvalidoError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "CupomInvalidoError";
  }
}

/**
 * Provedor simulado: não processa nenhum pagamento real. Atualiza plano e
 * assinatura diretamente no banco, para permitir testar toda a jornada de
 * upgrade/downgrade sem depender de nenhum serviço pago.
 */
export class SimulatedBillingProvider implements BillingProvider {
  readonly nome = "simulado";

  async assinar(userId: string, plano: Plano, cupomCodigo?: string): Promise<AssinaturaAtual> {
    let cupomId: string | undefined;

    if (cupomCodigo) {
      const cupom = await prisma.cupom.findUnique({ where: { codigo: cupomCodigo.trim().toUpperCase() } });
      if (!cupom || !cupom.ativo) throw new CupomInvalidoError("Cupom inválido ou inativo.");
      if (cupom.validoAte && cupom.validoAte < new Date()) throw new CupomInvalidoError("Cupom expirado.");
      if (cupom.usosMax && cupom.usosAtuais >= cupom.usosMax) throw new CupomInvalidoError("Cupom esgotado.");

      await prisma.cupom.update({ where: { id: cupom.id }, data: { usosAtuais: { increment: 1 } } });
      cupomId = cupom.id;
    }

    const renovaEm = new Date();
    renovaEm.setMonth(renovaEm.getMonth() + 1);

    await prisma.$transaction([
      prisma.user.update({ where: { id: userId }, data: { plano } }),
      prisma.assinatura.upsert({
        where: { userId },
        create: { userId, plano, status: "ativa", provedor: this.nome, cupomId, renovaEm },
        update: { plano, status: "ativa", provedor: this.nome, cupomId, renovaEm, canceladaEm: null },
      }),
    ]);

    return { plano, status: "ativa", provedor: this.nome, renovaEm };
  }

  async cancelar(userId: string): Promise<AssinaturaAtual> {
    await prisma.$transaction([
      prisma.user.update({ where: { id: userId }, data: { plano: "GRATIS" } }),
      prisma.assinatura.upsert({
        where: { userId },
        create: { userId, plano: "GRATIS", status: "cancelada", provedor: this.nome, canceladaEm: new Date() },
        update: { plano: "GRATIS", status: "cancelada", canceladaEm: new Date() },
      }),
    ]);

    return { plano: "GRATIS", status: "cancelada", provedor: this.nome, renovaEm: null };
  }

  async obterAssinatura(userId: string): Promise<AssinaturaAtual | null> {
    const assinatura = await prisma.assinatura.findUnique({ where: { userId } });
    if (!assinatura) return null;
    return { plano: assinatura.plano, status: assinatura.status, provedor: assinatura.provedor, renovaEm: assinatura.renovaEm };
  }
}
