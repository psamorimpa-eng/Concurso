import type { Metadata } from "next";
import Link from "next/link";
import { requireCurrentUserRecord } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { PerfilForm } from "./perfil-form";
import { PlanoBilling } from "./plano-billing";
import { ExcluirConta } from "./excluir-conta";

export const metadata: Metadata = { title: "Configurações" };

export default async function ConfiguracoesPage() {
  const user = await requireCurrentUserRecord();
  const assinatura = await prisma.assinatura.findUnique({ where: { userId: user.id } });

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Configurações</h1>

      <PerfilForm name={user.name ?? ""} email={user.email} />

      <PlanoBilling plano={user.plano} renovaEm={assinatura?.renovaEm ?? null} />

      <Card>
        <CardContent className="space-y-3 p-4">
          <h2 className="font-medium">Meus dados e privacidade</h2>
          <div className="flex flex-wrap gap-2">
            <a href="/api/conta/exportar" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Exportar meus dados
            </a>
            <Link href="/app/ia/memoria" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Memória da Aprova IA
            </Link>
            <Link href="/app/desafios" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Comparação por percentil
            </Link>
          </div>
        </CardContent>
      </Card>

      <ExcluirConta />
    </div>
  );
}
