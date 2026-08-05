import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { NivelamentoRunner } from "./nivelamento-runner";

export const metadata: Metadata = { title: "Teste de nivelamento" };

export default async function NivelamentoPage() {
  const user = await requireUser();
  const concurso = await prisma.concurso.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    select: { id: true, orgao: true, materias: { select: { id: true } } },
  });

  if (!concurso || concurso.materias.length === 0) {
    return (
      <EmptyState
        title="Cadastre um concurso com matérias primeiro"
        description="O teste de nivelamento avalia seu conhecimento nas matérias do seu concurso."
        action={
          <Link href="/app/concursos/novo" className={buttonVariants()}>
            Cadastrar concurso
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-semibold">Teste de nivelamento</h1>
      <p className="text-muted-foreground">{concurso.orgao}</p>

      <div className="mt-6">
        <NivelamentoRunner concursoId={concurso.id} />
      </div>
    </div>
  );
}
