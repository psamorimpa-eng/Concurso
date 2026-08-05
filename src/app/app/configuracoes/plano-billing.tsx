"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { assinarPlanoAction, cancelarAssinaturaAction } from "./actions";

const PLANO_LABEL: Record<string, string> = { GRATIS: "Grátis", PREMIUM: "Premium", PROFESSOR: "Professor" };

export function PlanoBilling({ plano, renovaEm }: { plano: string; renovaEm: Date | null }) {
  const router = useRouter();
  const { toast } = useToast();
  const [cupom, setCupom] = React.useState("");
  const [loading, setLoading] = React.useState<string | null>(null);
  const [cancelando, setCancelando] = React.useState(false);

  async function assinar(alvo: "PREMIUM" | "PROFESSOR") {
    setLoading(alvo);
    const result = await assinarPlanoAction({ plano: alvo, cupomCodigo: cupom });
    setLoading(null);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  async function cancelar() {
    const result = await cancelarAssinaturaAction();
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Plano e cobrança</h2>
          <Badge>{PLANO_LABEL[plano] ?? plano}</Badge>
        </div>

        {renovaEm && <p className="text-xs text-muted-foreground">Renovação simulada em {renovaEm.toLocaleDateString("pt-BR")}</p>}

        <div>
          <Label htmlFor="cupom">Cupom de desconto (opcional)</Label>
          <Input id="cupom" value={cupom} onChange={(e) => setCupom(e.target.value)} placeholder="CODIGO10" className="max-w-xs" />
        </div>

        <div className="flex flex-wrap gap-2">
          {plano !== "PREMIUM" && (
            <Button size="sm" onClick={() => assinar("PREMIUM")} loading={loading === "PREMIUM"}>
              Assinar Premium
            </Button>
          )}
          {plano !== "PROFESSOR" && (
            <Button size="sm" variant="outline" onClick={() => assinar("PROFESSOR")} loading={loading === "PROFESSOR"}>
              Assinar Professor
            </Button>
          )}
          {plano !== "GRATIS" && (
            <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setCancelando(true)}>
              Cancelar assinatura
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          Cobrança simulada — nenhum pagamento real é processado nesta versão.
        </p>
      </CardContent>

      <ConfirmDialog
        open={cancelando}
        onOpenChange={setCancelando}
        title="Cancelar assinatura"
        description="Você voltará ao plano Grátis imediatamente."
        onConfirm={cancelar}
      />
    </Card>
  );
}
