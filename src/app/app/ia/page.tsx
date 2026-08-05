import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listarConversas, obterConversa } from "@/server/services/ai/ai-service";
import { listarMateriasDoUsuario } from "@/server/services/sessao-service";
import { limitsFor } from "@/lib/plan-limits";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { IconAi } from "@/components/ui/icons";
import { formatDateTime } from "@/lib/utils";
import { ConversaItem } from "./conversa-item";
import { MessageActions } from "./message-actions";
import { Composer } from "./composer";

export const metadata: Metadata = { title: "Aprova IA" };

export default async function IaPage({ searchParams }: { searchParams: { c?: string } }) {
  const user = await requireUser();
  const [conversas, materias, config] = await Promise.all([
    listarConversas(user.id),
    listarMateriasDoUsuario(user.id),
    prisma.configuracaoIA.findFirst(),
  ]);

  const conversaAtiva = searchParams.c ? await obterConversa(user.id, searchParams.c) : null;
  const limites = limitsFor(user.plano as any).ia;

  if (config && !config.ativaGlobalmente) {
    return (
      <EmptyState
        icon={<IconAi width={40} height={40} />}
        title="Aprova IA temporariamente indisponível"
        description={config.mensagemIndisponivel}
      />
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4 lg:h-[calc(100vh-5rem)]">
      <aside className="hidden w-64 shrink-0 flex-col rounded-xl border border-border sm:flex">
        <div className="border-b border-border p-3">
          <Link href="/app/ia" className={buttonVariants({ size: "sm", className: "w-full" })}>
            + Nova conversa
          </Link>
        </div>
        <div className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {conversas.length === 0 ? (
            <p className="p-2 text-xs text-muted-foreground">Nenhuma conversa ainda.</p>
          ) : (
            conversas.map((c) => <ConversaItem key={c.id} conversa={c} ativa={c.id === searchParams.c} />)
          )}
        </div>
        <div className="flex flex-col gap-1 border-t border-border p-2 text-center text-xs text-muted-foreground">
          <Link href="/app/ia/questoes-geradas" className="underline">
            Questões geradas
          </Link>
          <Link href="/app/ia/imagens" className="underline">
            Imagens geradas
          </Link>
          <Link href="/app/ia/memoria" className="underline">
            Memória e privacidade
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-border">
        <div className="flex items-center justify-between border-b border-border p-3">
          <div>
            <h1 className="font-medium">{conversaAtiva?.titulo ?? "Aprova IA"}</h1>
            <p className="text-xs text-muted-foreground">Tutor virtual — conteúdo gerado por IA (modo demonstração)</p>
          </div>
          <p className="text-xs text-muted-foreground">Limite diário: {limites.mensagensPorDia} mensagens</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {!conversaAtiva ? (
            <EmptyState
              icon={<IconAi width={36} height={36} />}
              title="Como posso ajudar nos seus estudos hoje?"
              description="Peça uma explicação, um resumo, exercícios ou tire uma dúvida sobre uma questão."
            />
          ) : (
            <div className="space-y-4">
              {conversaAtiva.mensagens.map((m) => (
                <div key={m.id} className={m.papel === "user" ? "ml-auto max-w-[85%] sm:max-w-[70%]" : "max-w-[85%] sm:max-w-[70%]"}>
                  <div
                    className={
                      m.papel === "user"
                        ? "rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground"
                        : "rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 text-sm"
                    }
                  >
                    <p className="whitespace-pre-wrap">{m.conteudo}</p>
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">{formatDateTime(m.createdAt)}</p>
                  {m.papel === "assistant" && <MessageActions mensagemId={m.id} conteudo={m.conteudo} avaliacaoAtual={m.avaliacao?.nota} />}
                </div>
              ))}
            </div>
          )}
        </div>

        <Composer conversaId={conversaAtiva?.id} materias={materias} />
      </div>
    </div>
  );
}
