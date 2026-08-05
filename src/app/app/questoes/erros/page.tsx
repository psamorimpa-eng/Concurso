import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { listarCadernoDeErros } from "@/server/services/questao-service";
import { listarMateriasDoUsuario } from "@/server/services/sessao-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import { QuestaoCard } from "../questao-card";

export const metadata: Metadata = { title: "Caderno de erros" };

export default async function CadernoDeErrosPage() {
  const user = await requireUser();
  const [questoes, materias] = await Promise.all([listarCadernoDeErros(user.id), listarMateriasDoUsuario(user.id)]);

  return (
    <div className="max-w-3xl space-y-6">
      <Breadcrumbs items={[{ label: "Questões", href: "/app/questoes" }, { label: "Caderno de erros" }]} />
      <div>
        <h1 className="mt-2 text-2xl font-semibold">Caderno de erros</h1>
        <p className="text-muted-foreground">Questões em que você já errou ao menos uma vez.</p>
      </div>

      {questoes.length === 0 ? (
        <EmptyState title="Nenhum erro registrado" description="Ótimo sinal! Continue respondendo questões para acompanhar seu progresso." />
      ) : (
        <div className="space-y-3">
          {questoes.map((q) => (
            <QuestaoCard key={q.id} questao={q as any} materias={materias} />
          ))}
        </div>
      )}
    </div>
  );
}
