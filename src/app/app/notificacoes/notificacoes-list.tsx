"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { marcarNotificacaoLidaAction, marcarTodasLidasAction } from "./actions";

interface Notificacao {
  id: string;
  titulo: string;
  mensagem: string;
  lida: boolean;
  tipo: string;
  createdAt: Date;
}

export function NotificacoesList({ notificacoes }: { notificacoes: Notificacao[] }) {
  const router = useRouter();
  const temNaoLidas = notificacoes.some((n) => !n.lida);

  async function marcarTodas() {
    await marcarTodasLidasAction();
    router.refresh();
  }

  async function marcar(id: string) {
    await marcarNotificacaoLidaAction(id);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {temNaoLidas && (
        <Button variant="outline" size="sm" onClick={marcarTodas}>
          Marcar todas como lidas
        </Button>
      )}
      {notificacoes.map((n) => (
        <Card key={n.id} className={!n.lida ? "border-primary/40" : undefined}>
          <CardContent className="flex items-start justify-between gap-3 p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{n.titulo}</span>
                {!n.lida && <Badge>Nova</Badge>}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{n.mensagem}</p>
              <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</p>
            </div>
            {!n.lida && (
              <Button variant="ghost" size="sm" onClick={() => marcar(n.id)}>
                Marcar como lida
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
