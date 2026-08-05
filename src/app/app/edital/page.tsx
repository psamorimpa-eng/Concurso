import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { IconTarget } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Edital verticalizado" };

export default async function EditalIndexPage() {
  const user = await requireUser();
  const concursos = await prisma.concurso.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    select: { id: true, orgao: true, cargo: true, _count: { select: { editalItens: true } } },
  });

  if (concursos.length === 0) {
    return (
      <EmptyState
        icon={<IconTarget width={40} height={40} />}
        title="Cadastre um concurso primeiro"
        description="O edital verticalizado é organizado por concurso."
        action={
          <Link href="/app/concursos/novo" className={buttonVariants()}>
            Cadastrar concurso
          </Link>
        }
      />
    );
  }

  if (concursos.length === 1) {
    redirect(`/app/edital/${concursos[0]!.id}`);
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Edital verticalizado</h1>
      <p className="text-muted-foreground">Escolha o concurso para ver o edital.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {concursos.map((c) => (
          <Link key={c.id} href={`/app/edital/${c.id}`}>
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader>
                <CardTitle className="text-base">{c.orgao}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {c.cargo} • {c._count.editalItens} itens
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
