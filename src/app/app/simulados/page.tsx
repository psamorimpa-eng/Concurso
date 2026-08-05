import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listarSimulados, evolucaoPorMateria, rankingPessoal } from "@/server/services/simulado-service";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { IconSimulado } from "@/components/ui/icons";
import { formatDate } from "@/lib/utils";
import { NovoSimuladoDialog } from "./novo-simulado-dialog";
import { SimuladosList } from "./simulados-list";

export const metadata: Metadata = { title: "Simulados" };

export default async function SimuladosPage() {
  const user = await requireUser();
  const [simulados, evolucao, ranking, concursos] = await Promise.all([
    listarSimulados(user.id),
    evolucaoPorMateria(user.id),
    rankingPessoal(user.id),
    prisma.concurso.findMany({ where: { userId: user.id }, select: { id: true, orgao: true } }),
  ]);

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Simulados</h1>
          <p className="text-muted-foreground">Tempo, número de questões, resultado e evolução por matéria.</p>
        </div>
        <NovoSimuladoDialog concursos={concursos} />
      </div>

      {simulados.length === 0 ? (
        <EmptyState
          icon={<IconSimulado width={36} height={36} />}
          title="Nenhum simulado ainda"
          description="Crie um simulado a partir das questões que você já cadastrou."
        />
      ) : (
        <SimuladosList simulados={simulados} />
      )}

      {evolucao.length > 0 && (
        <div>
          <h2 className="mb-3 font-medium">Evolução por matéria</h2>
          <Card>
            <CardContent className="space-y-3 p-4">
              {evolucao.map((m) => (
                <div key={m.nome}>
                  <div className="flex justify-between text-sm">
                    <span>{m.nome}</span>
                    <span className="text-muted-foreground">
                      {m.acertos}/{m.total} ({m.percentual}%)
                    </span>
                  </div>
                  <Progress value={m.percentual} className="mt-1" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {ranking.length > 0 && (
        <div>
          <h2 className="mb-3 font-medium">Seu ranking privado (melhores notas)</h2>
          <Card>
            <CardContent className="divide-y divide-border p-0">
              {ranking.map((s, i) => (
                <div key={s.id} className="flex items-center justify-between p-4 text-sm">
                  <span>
                    <span className="mr-2 text-muted-foreground">#{i + 1}</span>
                    {s.titulo}
                  </span>
                  <span className="font-medium">
                    {s.notaFinal} ({s.acertos}/{s.numQuestoes}) {s.finalizadoEm && `• ${formatDate(s.finalizadoEm)}`}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
          <p className="mt-2 text-xs text-muted-foreground">
            Este ranking é privado e compara apenas seus próprios simulados. Comparações com outros usuários ficam no
            módulo Comunidade/Desafios, sempre com consentimento.
          </p>
        </div>
      )}
    </div>
  );
}
