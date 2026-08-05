"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Label } from "@/components/ui/input";
import { StatCard } from "@/components/feature/stat-card";
import { useToast } from "@/components/ui/toast";
import { simularPosicaoAction } from "../actions";

interface Materia {
  id: string;
  nome: string;
  peso: number;
}

interface NotaCorte {
  id: string;
  cargo: string;
  ano: number;
  notaCorte: number | null;
}

export function SimuladorForm({ materias, notasCorte }: { materias: Materia[]; notasCorte: NotaCorte[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [percentuais, setPercentuais] = React.useState<Record<string, number>>(
    Object.fromEntries(materias.map((m) => [m.id, 50])),
  );
  const [loading, setLoading] = React.useState(false);
  const [resultado, setResultado] = React.useState<any>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const result = await simularPosicaoAction({
      nome: String(formData.get("nome") ?? "Cenário 1"),
      notaCorteId: String(formData.get("notaCorteId") ?? ""),
      acertosPorMateria: percentuais,
      notaRedacao: formData.get("notaRedacao") ? Number(formData.get("notaRedacao")) : undefined,
      pontosTitulos: formData.get("pontosTitulos") ? Number(formData.get("pontosTitulos")) : undefined,
    });

    setLoading(false);
    if (!result.success) {
      toast({ title: result.message, variant: "error" });
      return;
    }
    setResultado(result.resultado);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input name="nome" placeholder="Nome do cenário" defaultValue="Cenário 1" aria-label="Nome do cenário" />

            <div className="space-y-2">
              <p className="text-sm font-medium">Percentual de acerto estimado por matéria</p>
              {materias.map((m) => (
                <div key={m.id} className="flex items-center gap-3">
                  <span className="w-40 truncate text-sm">{m.nome}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={percentuais[m.id] ?? 50}
                    onChange={(e) => setPercentuais((p) => ({ ...p, [m.id]: Number(e.target.value) }))}
                    className="flex-1"
                    aria-label={`Percentual de acerto em ${m.nome}`}
                  />
                  <span className="w-10 text-right text-sm">{percentuais[m.id] ?? 50}%</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="notaRedacao">Nota redação (0-10)</Label>
                <Input id="notaRedacao" name="notaRedacao" type="number" step="0.1" min={0} max={10} />
              </div>
              <div>
                <Label htmlFor="pontosTitulos">Pontos de títulos</Label>
                <Input id="pontosTitulos" name="pontosTitulos" type="number" step="0.1" min={0} />
              </div>
              <div>
                <Label htmlFor="notaCorteId">Comparar com</Label>
                <Select id="notaCorteId" name="notaCorteId" defaultValue="">
                  <option value="">Nenhuma nota de corte</option>
                  {notasCorte.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.cargo} — {n.ano}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <Button type="submit" loading={loading}>
              Simular
            </Button>
          </form>
        </CardContent>
      </Card>

      {resultado && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Nota final" value={resultado.resultado.notaFinal} />
            <StatCard label="Cenário conservador" value={resultado.cenarios.conservador} />
            <StatCard label="Cenário otimista" value={resultado.cenarios.otimista} />
            {resultado.distancia !== null && (
              <StatCard
                label="Distância da nota de corte"
                value={resultado.distancia}
                tone={resultado.distancia >= 0 ? "success" : "warning"}
              />
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Simulação estatística — não garante classificação ou aprovação. Notas de corte podem variar entre concursos,
            regiões, cargos, modalidades e anos.
          </p>
        </div>
      )}
    </div>
  );
}
