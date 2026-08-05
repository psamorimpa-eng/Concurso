"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { definirConsentimentoComparacaoAction } from "./actions";
import type { ComparacaoResultado } from "@/server/services/comparacao-service";

export function ComparacaoCard({ autorizado, resultado }: { autorizado: boolean; resultado: ComparacaoResultado | null }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function alternar(novoValor: boolean) {
    setLoading(true);
    const result = await definirConsentimentoComparacaoAction(novoValor);
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Comparação por percentil</h2>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={autorizado} disabled={loading} onChange={(e) => alternar(e.target.checked)} />
            Participar
          </label>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Compara dados agregados e anônimos com outros usuários que também autorizaram. Você pode desativar a qualquer momento.
        </p>

        {autorizado && resultado && (
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted-foreground">Horas de estudo (30 dias)</p>
              <p className="text-lg font-semibold">Percentil {resultado.percentilHoras}</p>
              <p className="text-xs text-muted-foreground">
                Você: {resultado.minhasHoras}h • Média: {resultado.mediaHoras}h
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Percentual de acerto</p>
              <p className="text-lg font-semibold">Percentil {resultado.percentilAcertos}</p>
              <p className="text-xs text-muted-foreground">
                Você: {resultado.meuPercentualAcerto}% • Média: {resultado.mediaPercentualAcerto}%
              </p>
            </div>
            <p className="col-span-2 text-xs text-muted-foreground">
              Comparação com {resultado.participantes} usuários que autorizaram. Não garante classificação ou aprovação.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
