import { requireCurrentUserRecord } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";
import { AppBottomNav } from "@/components/layout/app-bottom-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireCurrentUserRecord();
  const notificacoesNaoLidas = await prisma.notificacao.count({ where: { userId: user.id, lida: false } });

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopbar userName={user.name ?? user.email} plano={user.plano} notificacoesNaoLidas={notificacoesNaoLidas} />
        <main id="conteudo-principal" className="flex-1 p-4 pb-24 lg:p-6 lg:pb-6">
          {children}
        </main>
      </div>
      <AppBottomNav />
    </div>
  );
}
