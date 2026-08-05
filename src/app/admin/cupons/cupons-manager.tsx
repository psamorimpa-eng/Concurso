"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { criarCupomAction, alternarCupomAction } from "./actions";

interface Cupom {
  id: string;
  codigo: string;
  percentualOff: number;
  usosAtuais: number;
  usosMax: number | null;
  ativo: boolean;
}

export function CuponsManager({ cupons }: { cupons: Cupom[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarCupomAction({
      codigo: String(formData.get("codigo") ?? "").toUpperCase(),
      descricao: String(formData.get("descricao") ?? ""),
      percentualOff: Number(formData.get("percentualOff") ?? 10),
      usosMax: formData.get("usosMax") ? Number(formData.get("usosMax")) : undefined,
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      (e.target as HTMLFormElement).reset();
      router.refresh();
    }
  }

  return (
    <div className="space-y-3">
      {cupons.map((c) => (
        <Card key={c.id}>
          <CardContent className="flex items-center justify-between p-3 text-sm">
            <span>
              <strong>{c.codigo}</strong> — {c.percentualOff}% off • {c.usosAtuais}/{c.usosMax ?? "∞"} usos
            </span>
            <div className="flex items-center gap-2">
              <Badge variant={c.ativo ? "success" : "outline"}>{c.ativo ? "Ativo" : "Inativo"}</Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await alternarCupomAction(c.id, !c.ativo);
                  router.refresh();
                }}
              >
                {c.ativo ? "Desativar" : "Ativar"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardContent className="p-4">
          <form onSubmit={criar} className="grid gap-2 sm:grid-cols-4">
            <Input name="codigo" placeholder="CODIGO10" required className="uppercase" />
            <Input name="descricao" placeholder="Descrição" />
            <Input name="percentualOff" type="number" min={1} max={100} placeholder="% off" required defaultValue={10} />
            <Input name="usosMax" type="number" min={1} placeholder="Usos máximos (opcional)" />
            <Button type="submit" loading={loading} className="sm:col-span-4">
              Criar cupom
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
