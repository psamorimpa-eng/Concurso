"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus } from "@/components/ui/icons";
import { criarDesafioGrupoAction } from "../actions";

export function NovoDesafioForm({ grupoId }: { grupoId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [aberto, setAberto] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarDesafioGrupoAction(grupoId, {
      titulo: String(formData.get("titulo") ?? ""),
      metaHoras: Number(formData.get("metaHoras") ?? 0) || undefined,
      dataInicio: String(formData.get("dataInicio") ?? ""),
      dataFim: String(formData.get("dataFim") ?? ""),
    });
    setLoading(false);
    if (result.success) {
      setAberto(false);
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  if (!aberto) {
    return (
      <Button variant="outline" onClick={() => setAberto(true)}>
        <IconPlus width={16} height={16} /> Novo desafio
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
          <Input name="titulo" placeholder="Ex: Semana de 20 horas" required aria-label="Título do desafio" />
          <Input name="metaHoras" type="number" min={0} placeholder="Meta (h)" aria-label="Meta de horas" />
          <Input name="dataInicio" type="date" required aria-label="Data início" />
          <Input name="dataFim" type="date" required aria-label="Data fim" />
          <div className="flex gap-2">
            <Button type="submit" loading={loading}>
              Criar
            </Button>
            <Button type="button" variant="ghost" onClick={() => setAberto(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
