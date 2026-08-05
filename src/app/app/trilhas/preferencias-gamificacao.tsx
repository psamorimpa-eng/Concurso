"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { atualizarPreferenciasGamificacaoAction } from "./actions";

export function PreferenciasGamificacao({
  competitivoAtivo,
  notificacoesAtivas,
  metaDiariaMin,
}: {
  competitivoAtivo: boolean;
  notificacoesAtivas: boolean;
  metaDiariaMin: number;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [competitivo, setCompetitivo] = React.useState(competitivoAtivo);
  const [notificacoes, setNotificacoes] = React.useState(notificacoesAtivas);
  const [meta, setMeta] = React.useState(metaDiariaMin);
  const [loading, setLoading] = React.useState(false);

  async function salvar() {
    setLoading(true);
    const result = await atualizarPreferenciasGamificacaoAction({
      competitivoAtivo: competitivo,
      notificacoesAtivas: notificacoes,
      metaDiariaMin: meta,
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <h2 className="font-medium">Preferências</h2>
        <label className="flex items-center justify-between text-sm">
          <span>Rankings e elementos competitivos</span>
          <input type="checkbox" checked={competitivo} onChange={(e) => setCompetitivo(e.target.checked)} />
        </label>
        <label className="flex items-center justify-between text-sm">
          <span>Notificações de sequência e metas</span>
          <input type="checkbox" checked={notificacoes} onChange={(e) => setNotificacoes(e.target.checked)} />
        </label>
        <label className="flex items-center justify-between text-sm">
          <span>Meta diária (minutos)</span>
          <Input type="number" min={5} value={meta} onChange={(e) => setMeta(Number(e.target.value))} className="w-24" />
        </label>
        <Button size="sm" onClick={salvar} loading={loading}>
          Salvar preferências
        </Button>
      </CardContent>
    </Card>
  );
}
