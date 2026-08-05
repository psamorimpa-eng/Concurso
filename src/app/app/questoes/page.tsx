import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listarQuestoes } from "@/server/services/questao-service";
import { listarMateriasDoUsuario } from "@/server/services/sessao-service";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { IconQuestion } from "@/components/ui/icons";
import { FiltrosQuestoes } from "./filtros";
import { QuestaoFormDialog } from "./questao-form";
import { QuestaoCard } from "./questao-card";
import { ImportarDialog } from "./importar-dialog";

export const metadata: Metadata = { title: "Questões" };

interface SearchParams {
  materiaId?: string;
  banca?: string;
  ano?: string;
  favorita?: string;
  busca?: string;
}

export default async function QuestoesPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const materias = await listarMateriasDoUsuario(user.id);
  const questoes = await listarQuestoes(user.id, {
    materiaId: searchParams.materiaId || undefined,
    banca: searchParams.banca || undefined,
    ano: searchParams.ano ? Number(searchParams.ano) : undefined,
    favorita: searchParams.favorita === "1",
    busca: searchParams.busca || undefined,
  });

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Questões</h1>
          <p className="text-muted-foreground">{questoes.length} questões cadastradas</p>
        </div>
        <div className="flex gap-2">
          <Link href="/app/questoes/erros" className={buttonVariants({ variant: "outline" })}>
            Caderno de erros
          </Link>
          <ImportarDialog />
          <QuestaoFormDialog materias={materias} />
        </div>
      </div>

      <FiltrosQuestoes materias={materias} valores={searchParams} />

      {questoes.length === 0 ? (
        <EmptyState
          icon={<IconQuestion width={36} height={36} />}
          title="Nenhuma questão encontrada"
          description="Cadastre manualmente ou importe questões via CSV."
        />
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
