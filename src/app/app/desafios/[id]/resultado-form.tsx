"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { registrarResultadoAction } from "../actions";

export function ResultadoForm({ desafioId }: { desafioId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await registrarResultadoAction(
      desafioId,
      Number(formData.get("acertos") ?? 0),
      Number(formData.get("erros") ?? 0),
      Number(formData.get("tempoMin") ?? 0) * 60,
    );
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-4">
        <h2 className="font-medium">Registrar meu resultado</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Resolva as questões do desafio por conta própria (ex: em um simulado) e registre seu resultado aqui.
        </p>
        <form onSubmit={handleSubmit} className="mt-3 grid gap-3 sm:grid-cols-4">
          <div>
            <Label htmlFor="acertos">Acertos</Label>
            <Input id="acertos" name="acertos" type="number" min={0} required />
          </div>
          <div>
            <Label htmlFor="erros">Erros</Label>
            <Input id="erros" name="erros" type="number" min={0} required />
          </div>
          <div>
            <Label htmlFor="tempoMin">Tempo (min)</Label>
            <Input id="tempoMin" name="tempoMin" type="number" min={0} required />
          </div>
          <div className="flex items-end">
            <Button type="submit" loading={loading} className="w-full">
              Salvar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
