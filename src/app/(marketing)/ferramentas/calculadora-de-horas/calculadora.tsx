"use client";

import * as React from "react";
import { distribuirCiclo, type MateriaParaCiclo } from "@/lib/domain/ciclo";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { formatMinutes } from "@/lib/utils";

interface LinhaMateria extends MateriaParaCiclo {
  nome: string;
}

const PADRAO: LinhaMateria[] = [
  { id: "1", nome: "Língua Portuguesa", peso: 3, prioridade: 1 },
  { id: "2", nome: "Direito Constitucional", peso: 3, prioridade: 2 },
  { id: "3", nome: "Raciocínio Lógico", peso: 2, prioridade: 3 },
];

export function CalculadoraHoras() {
  const [horasSemanais, setHorasSemanais] = React.useState(20);
  const [materias, setMaterias] = React.useState<LinhaMateria[]>(PADRAO);

  function atualizar(id: string, campo: "nome" | "peso" | "prioridade", valor: string) {
    setMaterias((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, [campo]: campo === "nome" ? valor : Number(valor) || 0 }
          : m,
      ),
    );
  }

  function adicionar() {
    setMaterias((prev) => [
      ...prev,
      { id: crypto.randomUUID(), nome: "Nova matéria", peso: 1, prioridade: 2 },
    ]);
  }

  function remover(id: string) {
    setMaterias((prev) => prev.filter((m) => m.id !== id));
  }

  const resultado = distribuirCiclo(materias, horasSemanais);

  return (
    <div className="rounded-xl border border-border p-6">
      <div className="max-w-xs">
        <Label htmlFor="horas-semanais">Horas disponíveis por semana</Label>
        <Input
          id="horas-semanais"
          type="number"
          min={1}
          max={100}
          value={horasSemanais}
          onChange={(e) => setHorasSemanais(Number(e.target.value) || 0)}
          className="mt-1"
        />
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[500px] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2 pr-2">Matéria</th>
              <th className="py-2 pr-2">Peso (1-10)</th>
              <th className="py-2 pr-2">Prioridade</th>
              <th className="py-2 pr-2">Horas/semana</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {materias.map((m) => {
              const item = resultado.find((r) => r.materiaId === m.id);
              return (
                <tr key={m.id} className="border-b border-border">
                  <td className="py-2 pr-2">
                    <Input value={m.nome} onChange={(e) => atualizar(m.id, "nome", e.target.value)} />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      className="w-20"
                      value={m.peso}
                      onChange={(e) => atualizar(m.id, "peso", e.target.value)}
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <select
                      className="h-10 rounded-lg border border-input bg-background px-2 text-sm"
                      value={m.prioridade}
                      onChange={(e) => atualizar(m.id, "prioridade", e.target.value)}
                    >
                      <option value={1}>Alta</option>
                      <option value={2}>Média</option>
                      <option value={3}>Baixa</option>
                    </select>
                  </td>
                  <td className="py-2 pr-2 font-semibold">
                    {item ? formatMinutes(item.horasPlanejadas * 60) : "-"}
                  </td>
                  <td>
                    <Button variant="ghost" size="sm" onClick={() => remover(m.id)} aria-label={`Remover ${m.nome}`}>
                      Remover
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Button variant="outline" size="sm" className="mt-4" onClick={adicionar}>
        + Adicionar matéria
      </Button>
    </div>
  );
}
