import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listarNotasCorte, listarSimulacoes } from "@/server/services/provas-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";
import { NotaCorteForm } from "./nota-corte-form";
import { SimuladorForm } from "./simulador-form";

export const metadata: Metadata = { title: "Simulador de posição" };

export default async function SimuladorPosicaoPage() {
  const user = await requireUser();
  const concurso = await prisma.concurso.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    include: { materias: true },
  });

  if (!concurso) {
    return <EmptyState title="Cadastre um concurso com matérias primeiro" />;
  }

  const [notasCorte, simulacoes] = await Promise.all([listarNotasCorte(concurso.id), listarSimulacoes(user.id)]);

  return (
    <div className="max-w-2xl space-y-6">
      <Breadcrumbs items={[{ label: "Provas anteriores", href: "/app/provas" }, { label: "Simulador de posição" }]} />
      <div>
        <h1 className="mt-2 text-2xl font-semibold">Simulador de posição</h1>
        <p className="text-muted-foreground">{concurso.orgao}</p>
      </div>

      <div>
        <h2 className="mb-2 font-medium">Notas de corte cadastradas</h2>
        <div className="space-y-2">
          {notasCorte.map((n) => (
            <Card key={n.id}>
              <CardContent className="p-3 text-sm">
                {n.cargo} — {n.ano} • Corte: {n.notaCorte ?? "—"} • Médio: {n.notaMedia ?? "—"}
              </CardContent>
            </Card>
          ))}
          <NotaCorteForm concursoId={concurso.id} />
        </div>
      </div>

      <SimuladorForm materias={concurso.materias} notasCorte={notasCorte.filter((n) => n.notaCorte !== null) as any} />

      {simulacoes.length > 0 && (
        <div>
          <h2 className="mb-2 font-medium">Simulações salvas</h2>
          <div className="space-y-2">
            {simulacoes.map((s) => (
              <Card key={s.id}>
                <CardContent className="flex items-center justify-between p-3 text-sm">
                  <span>{s.nome}</span>
                  <span className="text-muted-foreground">
                    Nota {s.notaFinal} • {formatDate(s.createdAt)}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
