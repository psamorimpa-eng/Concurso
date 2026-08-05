import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { obterDesafio } from "@/server/services/desafio-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { EntrarDesafioButton } from "../entrar-desafio-button";
import { ResultadoForm } from "./resultado-form";

export const metadata: Metadata = { title: "Desafio" };

export default async function DesafioDetalhePage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const desafio = await obterDesafio(user.id, params.id);
  if (!desafio) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <Breadcrumbs items={[{ label: "Desafios", href: "/app/desafios" }, { label: desafio.titulo }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="mt-2 text-2xl font-semibold">{desafio.titulo}</h1>
          <p className="text-muted-foreground">
            {desafio.numQuestoes} questões {desafio.materiaFiltro && `• ${desafio.materiaFiltro}`}
            {desafio.encerraEm && ` • encerra em ${formatDate(desafio.encerraEm)}`}
          </p>
        </div>
        {!desafio.souParticipante && <EntrarDesafioButton desafioId={desafio.id} />}
      </div>

      {desafio.souParticipante && <ResultadoForm desafioId={desafio.id} />}

      <div>
        <h2 className="mb-3 font-medium">Ranking</h2>
        <Card>
          <CardContent className="divide-y divide-border p-0">
            {desafio.participantes.map((p, i) => (
              <div key={p.id} className="flex items-center justify-between p-4 text-sm">
                <span>
                  <span className="mr-2 text-muted-foreground">#{i + 1}</span>
                  {desafio.anonimo ? `Participante ${i + 1}` : p.userId === user.id ? "Você" : `Participante ${i + 1}`}
                  {p.userId === user.id && <Badge className="ml-2" variant="outline">Você</Badge>}
                </span>
                <span className="text-muted-foreground">
                  {p.acertos} acertos • {p.erros} erros
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
        <p className="mt-2 text-xs text-muted-foreground">
          Nomes reais não são exibidos publicamente neste ranking — apenas sua própria posição é destacada.
        </p>
      </div>
    </div>
  );
}
