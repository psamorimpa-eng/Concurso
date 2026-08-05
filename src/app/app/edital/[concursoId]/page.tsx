import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { obterConcursoComEdital, calcularProgressoEdital } from "@/server/services/edital-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Progress } from "@/components/ui/progress";
import { EditalManager } from "./edital-manager";

export const metadata: Metadata = { title: "Edital verticalizado" };

export default async function EditalConcursoPage({ params }: { params: { concursoId: string } }) {
  const user = await requireUser();
  const concurso = await obterConcursoComEdital(user.id, params.concursoId);
  if (!concurso) notFound();

  const progressoGeral = calcularProgressoEdital(concurso.editalItens);

  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[{ label: "Concursos", href: "/app/concursos" }, { label: concurso.orgao, href: `/app/concursos/${concurso.id}` }, { label: "Edital verticalizado" }]} />

      <h1 className="mt-2 text-2xl font-semibold">Edital verticalizado</h1>
      <p className="text-muted-foreground">
        {concurso.orgao} — {concurso.cargo}
      </p>

      <div className="mt-4 flex items-center gap-3">
        <Progress value={progressoGeral} className="flex-1" />
        <span className="text-sm font-medium">{progressoGeral}% concluído</span>
      </div>

      <div className="mt-6">
        <EditalManager concursoId={concurso.id} materias={concurso.materias} itens={concurso.editalItens} />
      </div>
    </div>
  );
}
