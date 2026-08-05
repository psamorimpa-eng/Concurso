"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus } from "@/components/ui/icons";
import { criarNotaCorteAction } from "../actions";

export function NotaCorteForm({ concursoId }: { concursoId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [aberto, setAberto] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarNotaCorteAction({
      concursoId,
      cargo: String(formData.get("cargo") ?? ""),
      ano: Number(formData.get("ano") ?? new Date().getFullYear()),
      notaCorte: formData.get("notaCorte") ? Number(formData.get("notaCorte")) : undefined,
      notaUltimoClassificado: formData.get("notaUltimoClassificado") ? Number(formData.get("notaUltimoClassificado")) : undefined,
      notaMedia: formData.get("notaMedia") ? Number(formData.get("notaMedia")) : undefined,
      numVagas: formData.get("numVagas") ? Number(formData.get("numVagas")) : undefined,
      numInscritos: formData.get("numInscritos") ? Number(formData.get("numInscritos")) : undefined,
      fonte: "usuario",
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
      <Button variant="outline" size="sm" onClick={() => setAberto(true)}>
        <IconPlus width={14} height={14} /> Cadastrar nota de corte
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-3">
          <Input name="cargo" placeholder="Cargo" required aria-label="Cargo" />
          <Input name="ano" type="number" placeholder="Ano" required defaultValue={new Date().getFullYear()} aria-label="Ano" />
          <Input name="notaCorte" type="number" step="0.01" placeholder="Nota de corte" aria-label="Nota de corte" />
          <Input name="notaUltimoClassificado" type="number" step="0.01" placeholder="Nota último classificado" aria-label="Nota último classificado" />
          <Input name="numVagas" type="number" placeholder="Nº vagas" aria-label="Número de vagas" />
          <Input name="numInscritos" type="number" placeholder="Nº inscritos" aria-label="Número de inscritos" />
          <div className="col-span-full flex gap-2">
            <Button type="submit" loading={loading}>
              Salvar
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
