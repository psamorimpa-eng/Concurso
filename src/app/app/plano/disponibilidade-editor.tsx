"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { salvarDisponibilidadeAction } from "./actions";

const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export function DisponibilidadeEditor({
  planoId,
  disponibilidades,
}: {
  planoId: string;
  disponibilidades: { diaSemana: number; horasDisponiveis: number }[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [horas, setHoras] = React.useState<number[]>(() => {
    const base = Array(7).fill(0);
    for (const d of disponibilidades) base[d.diaSemana] = d.horasDisponiveis;
    return base;
  });
  const [loading, setLoading] = React.useState(false);

  const total = horas.reduce((a, b) => a + b, 0);

  async function salvar() {
    setLoading(true);
    const result = await salvarDisponibilidadeAction(planoId, {
      horasSemanais: total,
      disponibilidades: horas.map((h, diaSemana) => ({ diaSemana, horasDisponiveis: h })),
    });
    setLoading(false);
    if (result.success) {
      toast({ title: result.message, variant: "success" });
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <Card>
      <CardContent className="p-4">
        <h2 className="font-medium">Disponibilidade semanal</h2>
        <p className="text-sm text-muted-foreground">Quantas horas você tem disponíveis para estudar em cada dia?</p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {DIAS.map((dia, i) => (
            <div key={dia}>
              <label htmlFor={`dia-${i}`} className="text-xs text-muted-foreground">
                {dia}
              </label>
              <input
                id={`dia-${i}`}
                type="number"
                min={0}
                max={16}
                step={0.5}
                value={horas[i]}
                onChange={(e) => {
                  const novo = [...horas];
                  novo[i] = Number(e.target.value) || 0;
                  setHoras(novo);
                }}
                className="mt-1 h-10 w-full rounded-lg border border-input bg-background px-2 text-sm"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm font-medium">Total: {total}h por semana</p>
          <Button onClick={salvar} loading={loading} size="sm">
            Salvar disponibilidade
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
