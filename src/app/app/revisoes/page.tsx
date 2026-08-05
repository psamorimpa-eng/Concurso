import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { listarFilaRevisoes, listarHistoricoRevisoes } from "@/server/services/revisao-service";
import { listarMateriasDoUsuario } from "@/server/services/sessao-service";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";
import { FilaRevisoes } from "./fila-revisoes";
import { NovaRevisaoForm } from "./nova-revisao-form";

export const metadata: Metadata = { title: "Revisões" };

export default async function RevisoesPage() {
  const user = await requireUser();
  const [fila, historico, materias] = await Promise.all([
    listarFilaRevisoes(user.id),
    listarHistoricoRevisoes(user.id),
    listarMateriasDoUsuario(user.id),
  ]);

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Revisões</h1>
        <p className="text-muted-foreground">Repetição espaçada em 24 horas, 7 dias e 30 dias — ou no intervalo que você escolher.</p>
      </div>

      <div>
        <h2 className="mb-3 font-medium">Fila de revisões ({fila.length})</h2>
        <FilaRevisoes revisoes={fila} />
      </div>

      <NovaRevisaoForm materias={materias} />

      <div>
        <h2 className="mb-3 font-medium">Histórico</h2>
        {historico.length === 0 ? (
          <EmptyState title="Nenhuma revisão concluída ainda" />
        ) : (
          <div className="space-y-2">
            {historico.map((r) => (
              <Card key={r.id}>
                <CardContent className="flex items-center justify-between p-4 text-sm">
                  <span>{r.titulo}</span>
                  <span className="text-muted-foreground">{r.dataConcluida && formatDate(r.dataConcluida)}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
