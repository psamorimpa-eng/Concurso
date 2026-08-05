"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { formatMinutes } from "@/lib/utils";
import { gerarCicloAction, replanejarAction } from "./actions";

interface ItemCiclo {
  id: string;
  horasPlanejadas: number;
  horasRealizadas: number;
  concluido: boolean;
  materia: { id: string; nome: string; cor: string };
}

export function CicloView({
  planoId,
  numero,
  itens,
}: {
  planoId: string;
  numero: number | null;
  itens: ItemCiclo[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState<"gerar" | "replanejar" | null>(null);

  async function gerar() {
    setLoading("gerar");
    const result = await gerarCicloAction(planoId);
    setLoading(null);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  async function replanejar() {
    setLoading("replanejar");
    const result = await replanejarAction(planoId);
    setLoading(null);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  const temAtraso = itens.some((i) => i.horasRealizadas < i.horasPlanejadas);

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-medium">{numero ? `Ciclo #${numero}` : "Ciclo de estudos"}</h2>
          <div className="flex gap-2">
            {itens.length > 0 && temAtraso && (
              <Button variant="outline" size="sm" onClick={replanejar} loading={loading === "replanejar"}>
                Replanejar por atraso
              </Button>
            )}
            <Button size="sm" onClick={gerar} loading={loading === "gerar"}>
              {itens.length > 0 ? "Gerar novo ciclo" : "Gerar ciclo"}
            </Button>
          </div>
        </div>

        {itens.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="Nenhum ciclo gerado ainda"
              description="Defina sua disponibilidade semanal e clique em 'Gerar ciclo' para distribuir automaticamente as horas entre suas matérias."
            />
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {itens.map((item) => {
              const pct = item.horasPlanejadas > 0 ? Math.min(100, (item.horasRealizadas / item.horasPlanejadas) * 100) : 0;
              return (
                <div key={item.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.materia.cor }} aria-hidden="true" />
                      {item.materia.nome}
                    </span>
                    <span className={item.concluido ? "text-success" : "text-muted-foreground"}>
                      {formatMinutes(item.horasRealizadas * 60)} / {formatMinutes(item.horasPlanejadas * 60)}
                    </span>
                  </div>
                  <Progress value={pct} className="mt-1" />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
