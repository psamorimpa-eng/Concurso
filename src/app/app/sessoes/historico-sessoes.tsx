"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import { IconTrash } from "@/components/ui/icons";
import { formatDateTime, formatMinutes } from "@/lib/utils";
import { excluirSessaoAction } from "./actions";

interface Sessao {
  id: string;
  inicio: Date;
  tipo: string;
  duracaoMin: number;
  pausasMin: number;
  dificuldade: number;
  topicoNome: string | null;
  observacoes: string | null;
  materia: { nome: string; cor: string } | null;
}

export function HistoricoSessoes({ sessoes }: { sessoes: Sessao[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [excluir, setExcluir] = React.useState<Sessao | null>(null);

  async function confirmar() {
    if (!excluir) return;
    const result = await excluirSessaoAction(excluir.id);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  if (sessoes.length === 0) {
    return <EmptyState title="Nenhuma sessão registrada ainda" description="Suas sessões de estudo aparecerão aqui." />;
  }

  return (
    <div className="space-y-2">
      {sessoes.map((s) => (
        <Card key={s.id}>
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {s.materia && (
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.materia.cor }} aria-hidden="true" />
                    {s.materia.nome}
                  </span>
                )}
                {s.topicoNome && <span className="text-sm text-muted-foreground">— {s.topicoNome}</span>}
                <Badge variant="outline">{s.tipo === "pomodoro" ? "Pomodoro" : "Cronômetro"}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatDateTime(s.inicio)} • {formatMinutes(s.duracaoMin)} ({formatMinutes(Math.max(0, s.duracaoMin - s.pausasMin))} líquidos) • Dificuldade {s.dificuldade}/5
              </p>
              {s.observacoes && <p className="mt-1 text-sm">{s.observacoes}</p>}
            </div>
            <Button variant="ghost" size="sm" onClick={() => setExcluir(s)} aria-label="Excluir sessão">
              <IconTrash width={16} height={16} />
            </Button>
          </CardContent>
        </Card>
      ))}

      <ConfirmDialog
        open={!!excluir}
        onOpenChange={(open) => !open && setExcluir(null)}
        title="Excluir sessão"
        description="Esta ação não pode ser desfeita."
        onConfirm={confirmar}
      />
    </div>
  );
}
