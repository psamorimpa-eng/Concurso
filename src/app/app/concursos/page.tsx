import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listarConcursos } from "@/server/services/concurso-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { IconExam, IconPlus } from "@/components/ui/icons";
import { formatDate } from "@/lib/utils";
import { limitsFor } from "@/lib/plan-limits";

export const metadata: Metadata = { title: "Concursos" };

export default async function ConcursosPage() {
  const user = await requireUser();
  const concursos = await listarConcursos(user.id);
  const limite = limitsFor(user.plano as any).maxConcursos;
  const podeAdicionar = concursos.length < limite;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Concursos</h1>
          <p className="text-muted-foreground">
            {concursos.length} de {Number.isFinite(limite) ? limite : "∞"} concursos utilizados
          </p>
        </div>
        {podeAdicionar ? (
          <Link href="/app/concursos/novo" className={buttonVariants()}>
            <IconPlus width={16} height={16} /> Novo concurso
          </Link>
        ) : (
          <Link href="/planos" className={buttonVariants({ variant: "outline" })}>
            Fazer upgrade para adicionar mais
          </Link>
        )}
      </div>

      {concursos.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<IconExam width={40} height={40} />}
            title="Nenhum concurso cadastrado"
            description="Cadastre o órgão, cargo, banca e matérias do concurso que você está estudando."
            action={
              <Link href="/app/concursos/novo" className={buttonVariants()}>
                Cadastrar concurso
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {concursos.map((c) => (
            <Link key={c.id} href={`/app/concursos/${c.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant={c.ativo ? "success" : "outline"}>{c.ativo ? "Ativo" : "Arquivado"}</Badge>
                    {c.dataProva && (
                      <span className="text-xs text-muted-foreground">Prova em {formatDate(c.dataProva)}</span>
                    )}
                  </div>
                  <CardTitle className="text-base">{c.orgao}</CardTitle>
                  <p className="text-sm text-muted-foreground">{c.cargo}</p>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{c.banca || "Banca não informada"}</span>
                  <span>{c._count.materias} matérias</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
