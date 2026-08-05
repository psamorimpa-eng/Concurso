import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { obterPlanoDoConcurso } from "@/server/services/plano-service";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { IconPlan } from "@/components/ui/icons";
import { DisponibilidadeEditor } from "./disponibilidade-editor";
import { CicloView } from "./ciclo-view";
import { MetasManager } from "./metas-manager";

export const metadata: Metadata = { title: "Plano de estudo" };

export default async function PlanoPage({ searchParams }: { searchParams: { concursoId?: string } }) {
  const user = await requireUser();

  const concursos = await prisma.concurso.findMany({
    where: { userId: user.id, ativo: true },
    orderBy: { createdAt: "asc" },
    select: { id: true, orgao: true },
  });

  if (concursos.length === 0) {
    return (
      <EmptyState
        icon={<IconPlan width={40} height={40} />}
        title="Cadastre um concurso primeiro"
        description="O plano de estudos e o ciclo são organizados por concurso."
        action={
          <Link href="/app/concursos/novo" className={buttonVariants()}>
            Cadastrar concurso
          </Link>
        }
      />
    );
  }

  const concursoId = searchParams.concursoId ?? concursos[0]!.id;
  const dados = await obterPlanoDoConcurso(user.id, concursoId);
  if (!dados) {
    return <EmptyState title="Concurso não encontrado" description="Selecione outro concurso." />;
  }

  const { plano, cicloAtual } = dados;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Plano de estudo</h1>
        <p className="text-muted-foreground">{dados.concurso.orgao}</p>
      </div>

      {concursos.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {concursos.map((c) => (
            <Link
              key={c.id}
              href={`/app/plano?concursoId=${c.id}`}
              className={buttonVariants({ variant: c.id === concursoId ? "default" : "outline", size: "sm" })}
            >
              {c.orgao}
            </Link>
          ))}
        </div>
      )}

      <DisponibilidadeEditor planoId={plano.id} disponibilidades={plano.disponibilidades} />

      <CicloView planoId={plano.id} numero={cicloAtual?.numero ?? null} itens={cicloAtual?.itens ?? []} />

      <div>
        <h2 className="mb-3 font-medium">Metas</h2>
        <MetasManager planoId={plano.id} metas={plano.metas} />
      </div>
    </div>
  );
}
