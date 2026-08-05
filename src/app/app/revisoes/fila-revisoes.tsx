"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import { IconCheck, IconReview, IconTrash } from "@/components/ui/icons";
import { formatDate } from "@/lib/utils";
import { concluirRevisaoAction, excluirRevisaoAction } from "./actions";

interface Revisao {
  id: string;
  titulo: string;
  status: string;
  etapa: number;
  dataAgendada: Date;
  materia: { nome: string; cor: string } | null;
}

const ETAPA_LABEL: Record<number, string> = { 1: "24 horas", 2: "7 dias", 3: "30 dias" };

export function FilaRevisoes({ revisoes }: { revisoes: Revisao[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [excluir, setExcluir] = React.useState<Revisao | null>(null);
  const [loadingId, setLoadingId] = React.useState<string | null>(null);

  async function concluir(id: string, agendarProxima: boolean) {
    setLoadingId(id);
    const result = await concluirRevisaoAction(id, agendarProxima);
    setLoadingId(null);
    if (result.success) {
      toast({ title: result.message, variant: "success" });
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  async function confirmarExclusao() {
    if (!excluir) return;
    const result = await excluirRevisaoAction(excluir.id);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  if (revisoes.length === 0) {
    return (
      <EmptyState
        icon={<IconReview width={36} height={36} />}
        title="Nenhuma revisão pendente"
        description="Quando você registrar sessões de estudo, revisões serão agendadas automaticamente aqui."
      />
    );
  }

  return (
    <div className="space-y-2">
      {revisoes.map((r) => (
        <Card key={r.id}>
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{r.titulo}</span>
                {r.materia && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.materia.cor }} aria-hidden="true" />
                    {r.materia.nome}
                  </span>
                )}
                {r.status === "atrasada" ? (
                  <Badge variant="warning">Atrasada</Badge>
                ) : (
                  <Badge variant="outline">{ETAPA_LABEL[r.etapa] ?? `Etapa ${r.etapa}`}</Badge>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Agendada para {formatDate(r.dataAgendada)}</p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                onClick={() => concluir(r.id, true)}
                loading={loadingId === r.id}
                aria-label={`Concluir revisão de ${r.titulo}`}
              >
                <IconCheck width={16} height={16} /> Concluir
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setExcluir(r)} aria-label={`Remover revisão ${r.titulo}`}>
                <IconTrash width={16} height={16} />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <ConfirmDialog
        open={!!excluir}
        onOpenChange={(open) => !open && setExcluir(null)}
        title="Remover revisão"
        description={`Remover "${excluir?.titulo}" da fila de revisões?`}
        onConfirm={confirmarExclusao}
      />
    </div>
  );
}
