import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { listarMemorias } from "@/server/services/ai/ai-history-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { MemoriaManager } from "./memoria-manager";

export const metadata: Metadata = { title: "Memória da Aprova IA" };

export default async function MemoriaPage() {
  const user = await requireUser();
  const memorias = await listarMemorias(user.id);

  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ label: "Aprova IA", href: "/app/ia" }, { label: "Memória" }]} />
      <h1 className="mt-2 text-2xl font-semibold">Memória e privacidade</h1>
      <p className="text-muted-foreground">
        A Aprova IA pode lembrar preferências e dificuldades para personalizar suas respostas. Você está sempre no controle.
      </p>

      <div className="mt-6">
        <MemoriaManager memorias={memorias} />
      </div>
    </div>
  );
}
