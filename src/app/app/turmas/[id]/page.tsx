import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { obterTurma } from "@/server/services/turma-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { TurmaManager, ExcluirTurmaButton } from "./turma-manager";

export const metadata: Metadata = { title: "Turma" };

export default async function TurmaDetalhePage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const turma = await obterTurma(user.id, params.id);
  if (!turma) notFound();

  const alunos = turma.matriculas.map((m) => {
    const horasLiquidas = m.aluno.sessoesEstudo.reduce((acc, s) => acc + Math.max(0, s.duracaoMin - s.pausasMin), 0) / 60;
    const total = m.aluno.respostasQuestao.length;
    const acertos = m.aluno.respostasQuestao.filter((r) => r.correta).length;
    return {
      id: m.aluno.id,
      name: m.aluno.name,
      email: m.aluno.email,
      horasLiquidas,
      percentualAcerto: total > 0 ? Math.round((acertos / total) * 100) : 0,
    };
  });

  return (
    <div className="max-w-3xl space-y-6">
      <Breadcrumbs items={[{ label: "Turmas", href: "/app/turmas" }, { label: turma.nome }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="mt-2 text-2xl font-semibold">{turma.nome}</h1>
          {turma.descricao && <p className="text-muted-foreground">{turma.descricao}</p>}
        </div>
        <ExcluirTurmaButton turmaId={turma.id} />
      </div>

      <TurmaManager turmaId={turma.id} alunos={alunos} />
    </div>
  );
}
