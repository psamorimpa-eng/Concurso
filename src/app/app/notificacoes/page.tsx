import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/empty-state";
import { IconBell } from "@/components/ui/icons";
import { NotificacoesList } from "./notificacoes-list";

export const metadata: Metadata = { title: "Notificações" };

export default async function NotificacoesPage() {
  const user = await requireUser();
  const notificacoes = await prisma.notificacao.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold">Notificações</h1>
      <div className="mt-6">
        {notificacoes.length === 0 ? (
          <EmptyState icon={<IconBell width={36} height={36} />} title="Nenhuma notificação" />
        ) : (
          <NotificacoesList notificacoes={notificacoes} />
        )}
      </div>
    </div>
  );
}
