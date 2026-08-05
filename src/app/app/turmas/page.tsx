import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listarTurmas } from "@/server/services/turma-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { NovaTurmaDialog } from "./nova-turma-dialog";

export const metadata: Metadata = { title: "Turmas" };

export default async function TurmasPage() {
  const user = await requireUser();

  if (user.plano !== "PROFESSOR") {
    return (
      <EmptyState
        title="Recurso do plano Professor"
        description="Turmas, alunos, metas e relatórios coletivos estão disponíveis no plano Professor."
        action={
          <Link href="/app/configuracoes" className={buttonVariants()}>
            Fazer upgrade
          </Link>
        }
      />
    );
  }

  const turmas = await listarTurmas(user.id);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Turmas</h1>
          <p className="text-muted-foreground">Acompanhe alunos, metas e relatórios de desempenho por turma.</p>
        </div>
        <NovaTurmaDialog />
      </div>

      {turmas.length === 0 ? (
        <EmptyState title="Nenhuma turma criada ainda" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {turmas.map((t) => (
            <Link key={t.id} href={`/app/turmas/${t.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-base">{t.nome}</CardTitle>
                  <p className="text-sm text-muted-foreground">{t._count.matriculas} alunos</p>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
