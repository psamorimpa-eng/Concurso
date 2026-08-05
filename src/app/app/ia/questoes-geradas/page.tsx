import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import { QuestaoGeradaCard } from "./questao-gerada-card";

export const metadata: Metadata = { title: "Questões geradas pela IA" };

export default async function QuestoesGeradasPage() {
  const user = await requireUser();
  const questoes = await prisma.questaoGeradaIA.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ label: "Aprova IA", href: "/app/ia" }, { label: "Questões geradas" }]} />
      <h1 className="mt-2 text-2xl font-semibold">Questões geradas pela IA</h1>
      <p className="text-muted-foreground">
        Conteúdo inédito gerado por inteligência artificial — não corresponde a questões oficiais de bancas.
      </p>

      <div className="mt-6 space-y-3">
        {questoes.length === 0 ? (
          <EmptyState title="Nenhuma questão gerada ainda" description="Use o botão “Criar questão” no chat da Aprova IA." />
        ) : (
          questoes.map((q) => <QuestaoGeradaCard key={q.id} questao={q as any} />)
        )}
      </div>
    </div>
  );
}
