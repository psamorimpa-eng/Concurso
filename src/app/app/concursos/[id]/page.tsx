import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { obterConcurso } from "@/server/services/concurso-service";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { MateriasManager } from "./materias-manager";
import { ConcursoActions } from "./concurso-actions";

export const metadata: Metadata = { title: "Detalhes do concurso" };

export default async function ConcursoDetalhePage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const concurso = await obterConcurso(user.id, params.id);
  if (!concurso) notFound();

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant={concurso.ativo ? "success" : "outline"}>{concurso.ativo ? "Ativo" : "Arquivado"}</Badge>
            {concurso.dataProva && <span className="text-xs text-muted-foreground">Prova em {formatDate(concurso.dataProva)}</span>}
          </div>
          <h1 className="mt-1 text-2xl font-semibold">{concurso.orgao}</h1>
          <p className="text-muted-foreground">
            {concurso.cargo} {concurso.banca && `• ${concurso.banca}`}
          </p>
        </div>
        <ConcursoActions
          concursoId={concurso.id}
          ativo={concurso.ativo}
          defaultValues={{
            orgao: concurso.orgao,
            cargo: concurso.cargo,
            banca: concurso.banca ?? "",
            dataProva: concurso.dataProva ? concurso.dataProva.toISOString().slice(0, 10) : "",
            editalUrl: concurso.editalUrl ?? "",
          }}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={`/app/edital/${concurso.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Ver edital verticalizado
        </Link>
        <Link href={`/app/plano?concursoId=${concurso.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Configurar plano de estudos
        </Link>
        {concurso.editalUrl && (
          <a href={concurso.editalUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Abrir edital original
          </a>
        )}
      </div>

      <h2 className="mt-8 text-lg font-semibold">Matérias e tópicos</h2>
      <p className="text-sm text-muted-foreground">
        O peso e a prioridade definem como o ciclo de estudos distribui suas horas semanais entre as matérias.
      </p>
      <div className="mt-4">
        <MateriasManager concursoId={concurso.id} materias={concurso.materias} />
      </div>
    </div>
  );
}
