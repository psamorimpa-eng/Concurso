import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listarProvas } from "@/server/services/provas-service";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { NovaProvaDialog } from "./nova-prova-dialog";
import { ProvasList } from "./provas-list";

export const metadata: Metadata = { title: "Provas anteriores" };

export default async function ProvasPage() {
  const user = await requireUser();
  const [provas, concursos] = await Promise.all([
    listarProvas(user.id),
    prisma.concurso.findMany({ where: { userId: user.id }, select: { id: true, orgao: true } }),
  ]);

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Provas anteriores</h1>
          <p className="text-muted-foreground">Cadastre provas já aplicadas para acompanhar incidência de assuntos ao longo do tempo.</p>
        </div>
        <NovaProvaDialog concursos={concursos} />
      </div>

      <Link href="/app/provas/simulador" className={buttonVariants({ variant: "outline" })}>
        Simulador de posição e nota de corte →
      </Link>

      {provas.length === 0 ? (
        <EmptyState title="Nenhuma prova cadastrada ainda" />
      ) : (
        <ProvasList provas={provas as any} />
      )}
    </div>
  );
}
