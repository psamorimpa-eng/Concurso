"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { finalizarSimuladoAction } from "../actions";

interface Item {
  id: string;
  ordem: number;
  questao: {
    id: string;
    enunciado: string;
    tipo: string;
    alternativas: { id: string; texto: string }[] | null;
  };
}

function formatarTempo(segundos: number) {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function SimuladoRunner({ simuladoId, tempoMin, itens }: { simuladoId: string; tempoMin: number; itens: Item[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [respostas, setRespostas] = React.useState<Record<string, string>>({});
  const [segundosRestantes, setSegundosRestantes] = React.useState(tempoMin * 60);
  const [loading, setLoading] = React.useState(false);
  const enviandoRef = React.useRef(false);

  const enviar = React.useCallback(async () => {
    if (enviandoRef.current) return;
    enviandoRef.current = true;
    setLoading(true);
    const payload = Object.entries(respostas).map(([simuladoQuestaoId, respostaDada]) => ({ simuladoQuestaoId, respostaDada }));
    const result = await finalizarSimuladoAction(simuladoId, payload);
    setLoading(false);
    if (result.success) {
      toast({ title: result.message, variant: "success" });
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
      enviandoRef.current = false;
    }
  }, [respostas, simuladoId, router, toast]);

  React.useEffect(() => {
    if (segundosRestantes <= 0) {
      enviar();
      return;
    }
    const interval = setInterval(() => setSegundosRestantes((s) => s - 1), 1000);
    return () => clearInterval(interval);
  }, [segundosRestantes, enviar]);

  const respondidas = Object.keys(respostas).length;

  return (
    <div className="space-y-4">
      <div className="sticky top-16 z-10 flex items-center justify-between rounded-lg border border-border bg-card p-3 shadow-sm">
        <span className="text-sm text-muted-foreground">
          {respondidas}/{itens.length} respondidas
        </span>
        <span className={`font-mono text-lg font-semibold ${segundosRestantes < 60 ? "text-destructive" : ""}`} aria-live="polite">
          {formatarTempo(segundosRestantes)}
        </span>
      </div>

      {itens.map((item, i) => (
        <Card key={item.id}>
          <CardContent className="p-4">
            <p className="text-sm font-medium">
              {i + 1}. {item.questao.enunciado}
            </p>

            <div className="mt-3 space-y-1.5">
              {item.questao.tipo === "multipla" && item.questao.alternativas ? (
                item.questao.alternativas.map((alt) => (
                  <label key={alt.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={`item-${item.id}`}
                      value={alt.id}
                      checked={respostas[item.id] === alt.id}
                      onChange={() => setRespostas((r) => ({ ...r, [item.id]: alt.id }))}
                    />
                    <strong>{alt.id})</strong> {alt.texto}
                  </label>
                ))
              ) : item.questao.tipo === "certo_errado" ? (
                <div className="flex gap-4 text-sm">
                  {["Certo", "Errado"].map((op) => (
                    <label key={op} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`item-${item.id}`}
                        value={op}
                        checked={respostas[item.id] === op}
                        onChange={() => setRespostas((r) => ({ ...r, [item.id]: op }))}
                      />
                      {op}
                    </label>
                  ))}
                </div>
              ) : (
                <Textarea
                  value={respostas[item.id] ?? ""}
                  onChange={(e) => setRespostas((r) => ({ ...r, [item.id]: e.target.value }))}
                  rows={2}
                />
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      <Button onClick={enviar} loading={loading} size="lg" className="w-full">
        Finalizar simulado
      </Button>
    </div>
  );
}
