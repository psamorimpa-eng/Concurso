import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listarDesafiosAbertos, listarMeusDesafios } from "@/server/services/desafio-service";
import { obterConsentimento, obterComparacao } from "@/server/services/comparacao-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { NovoDesafioDialog } from "./novo-desafio-dialog";
import { EntrarDesafioButton } from "./entrar-desafio-button";
import { ComparacaoCard } from "./comparacao-card";

export const metadata: Metadata = { title: "Desafios" };

export default async function DesafiosPage() {
  const user = await requireUser();
  const [abertos, meus, consentimento, comparacao] = await Promise.all([
    listarDesafiosAbertos(user.id),
    listarMeusDesafios(user.id),
    obterConsentimento(user.id),
    obterComparacao(user.id),
  ]);

  const meusIds = new Set(meus.map((d) => d.id));

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Desafios</h1>
          <p className="text-muted-foreground">Desafios opcionais entre usuários — participação e exposição sempre por escolha sua.</p>
        </div>
        <NovoDesafioDialog />
      </div>

      <ComparacaoCard autorizado={consentimento?.autorizado ?? false} resultado={comparacao} />

      <div>
        <h2 className="mb-3 font-medium">Meus desafios</h2>
        {meus.length === 0 ? (
          <EmptyState title="Você ainda não participa de nenhum desafio" />
        ) : (
          <div className="space-y-2">
            {meus.map((d) => (
              <Link key={d.id} href={`/app/desafios/${d.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center justify-between p-4 text-sm">
                    <span>{d.titulo}</span>
                    <Badge variant="outline">{d._count.participantes} participantes</Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 font-medium">Desafios abertos</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {abertos
            .filter((d) => !meusIds.has(d.id))
            .map((d) => (
              <Card key={d.id}>
                <CardHeader>
                  <CardTitle className="text-base">{d.titulo}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {d.numQuestoes} questões {d.materiaFiltro && `• ${d.materiaFiltro}`} • {d._count.participantes} participantes
                  </p>
                </CardHeader>
                <CardContent>
                  <EntrarDesafioButton desafioId={d.id} />
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
    </div>
  );
}
