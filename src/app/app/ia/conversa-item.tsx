"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconStar, IconTrash } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { arquivarConversaAction, excluirConversaAction, favoritarConversaAction } from "./actions";

interface Conversa {
  id: string;
  titulo: string;
  favorita: boolean;
  _count: { mensagens: number };
}

export function ConversaItem({ conversa, ativa }: { conversa: Conversa; ativa: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [excluindo, setExcluindo] = React.useState(false);

  async function favoritar(e: React.MouseEvent) {
    e.preventDefault();
    await favoritarConversaAction(conversa.id, !conversa.favorita);
    router.refresh();
  }

  async function arquivar(e: React.MouseEvent) {
    e.preventDefault();
    await arquivarConversaAction(conversa.id, true);
    router.refresh();
  }

  async function confirmarExclusao() {
    const result = await excluirConversaAction(conversa.id);
    if (result.success) {
      router.push("/app/ia");
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <div className={cn("group flex items-center gap-1 rounded-lg px-2 py-1.5", ativa ? "bg-primary/10" : "hover:bg-muted")}>
      <Link href={`/app/ia?c=${conversa.id}`} className="min-w-0 flex-1">
        <p className="truncate text-sm">{conversa.titulo}</p>
        <p className="text-xs text-muted-foreground">{conversa._count.mensagens} mensagens</p>
      </Link>
      <button
        type="button"
        onClick={favoritar}
        aria-label={conversa.favorita ? "Remover dos favoritos" : "Favoritar"}
        className={cn("opacity-0 group-hover:opacity-100", conversa.favorita && "opacity-100 text-warning")}
      >
        <IconStar width={14} height={14} fill={conversa.favorita ? "currentColor" : "none"} />
      </button>
      <button type="button" onClick={arquivar} aria-label="Arquivar conversa" className="opacity-0 group-hover:opacity-100" title="Arquivar">
        📥
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          setExcluindo(true);
        }}
        aria-label="Excluir conversa"
        className="opacity-0 text-destructive group-hover:opacity-100"
      >
        <IconTrash width={14} height={14} />
      </button>

      <ConfirmDialog
        open={excluindo}
        onOpenChange={setExcluindo}
        title="Excluir conversa"
        description="Todas as mensagens desta conversa serão apagadas permanentemente."
        onConfirm={confirmarExclusao}
      />
    </div>
  );
}
