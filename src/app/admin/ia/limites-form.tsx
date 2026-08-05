"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { salvarLimitePlanoIAAction } from "./actions";

interface Limite {
  plano: string;
  mensagensPorDia: number;
  questoesPorDia: number;
  imagensPorDia: number;
  historicoDias: number;
}

export function LimitesForm({ limite }: { limite: Limite }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await salvarLimitePlanoIAAction({
      plano: limite.plano,
      mensagensPorDia: Number(formData.get("mensagensPorDia")),
      questoesPorDia: Number(formData.get("questoesPorDia")),
      imagensPorDia: Number(formData.get("imagensPorDia")),
      historicoDias: Number(formData.get("historicoDias")),
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-4">
        <h3 className="font-medium">{limite.plano}</h3>
        <form onSubmit={handleSubmit} className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <Label htmlFor={`msg-${limite.plano}`}>Mensagens/dia</Label>
            <Input id={`msg-${limite.plano}`} name="mensagensPorDia" type="number" min={0} defaultValue={limite.mensagensPorDia} />
          </div>
          <div>
            <Label htmlFor={`q-${limite.plano}`}>Questões/dia</Label>
            <Input id={`q-${limite.plano}`} name="questoesPorDia" type="number" min={0} defaultValue={limite.questoesPorDia} />
          </div>
          <div>
            <Label htmlFor={`img-${limite.plano}`}>Imagens/dia</Label>
            <Input id={`img-${limite.plano}`} name="imagensPorDia" type="number" min={0} defaultValue={limite.imagensPorDia} />
          </div>
          <div>
            <Label htmlFor={`hist-${limite.plano}`}>Histórico (dias)</Label>
            <Input id={`hist-${limite.plano}`} name="historicoDias" type="number" min={1} defaultValue={limite.historicoDias} />
          </div>
          <Button type="submit" size="sm" loading={loading} className="col-span-2 sm:col-span-4">
            Salvar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
