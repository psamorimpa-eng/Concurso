"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { IconCheck } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { completarEtapaAction } from "./actions";

interface Etapa {
  id: string;
  ordem: number;
  titulo: string;
  tipo: string;
  tempoEstimadoMin: number;
  pontosExperiencia: number;
  progresso: { status: string } | null;
}

const TIPO_ICONE: Record<string, string> = { conteudo: "📘", questoes: "❓", revisao: "🔁", flashcards: "🗂️", desafio: "⚔️", avaliacao: "✅" };

export function TrilhaVisual({ etapas }: { etapas: Etapa[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loadingId, setLoadingId] = React.useState<string | null>(null);

  async function concluir(etapaId: string) {
    setLoadingId(etapaId);
    const result = await completarEtapaAction(etapaId);
    setLoadingId(null);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <div className="space-y-2">
      {etapas.map((etapa) => {
        const status = etapa.progresso?.status ?? "bloqueada";
        return (
          <Card key={etapa.id} className={cn(status === "bloqueada" && "opacity-50")}>
            <CardContent className="flex items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <span className="text-xl" aria-hidden="true">
                  {status === "concluida" ? "✅" : TIPO_ICONE[etapa.tipo] ?? "📘"}
                </span>
                <div>
                  <p className="text-sm font-medium">{etapa.titulo}</p>
                  <p className="text-xs text-muted-foreground">
                    {etapa.tempoEstimadoMin} min • {etapa.pontosExperiencia} XP
                  </p>
                </div>
              </div>

              {status === "concluida" && <Badge variant="success">Concluída</Badge>}
              {status === "bloqueada" && <Badge variant="outline">Bloqueada</Badge>}
              {status === "disponivel" && (
                <Button size="sm" onClick={() => concluir(etapa.id)} loading={loadingId === etapa.id}>
                  <IconCheck width={14} height={14} /> Concluir
                </Button>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
