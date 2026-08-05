"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus } from "@/components/ui/icons";
import { criarDesafioAction } from "./actions";

export function NovoDesafioDialog() {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [anonimo, setAnonimo] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarDesafioAction({
      titulo: String(formData.get("titulo") ?? ""),
      tipo: String(formData.get("tipo") ?? "individual") as any,
      materiaFiltro: String(formData.get("materiaFiltro") ?? ""),
      comTempo: formData.get("comTempo") === "on",
      tempoMin: Number(formData.get("tempoMin") ?? 30),
      numQuestoes: Number(formData.get("numQuestoes") ?? 10),
      anonimo,
    });
    setLoading(false);
    if (result.success) {
      setOpen(false);
      router.push(`/app/desafios/${result.desafioId}`);
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <IconPlus width={16} height={16} /> Criar desafio
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Criar desafio">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField label="Título" htmlFor="titulo" required>
            <Input id="titulo" name="titulo" required placeholder="Ex: Duelo de Direito Constitucional" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Tipo" htmlFor="tipo">
              <Select id="tipo" name="tipo" defaultValue="individual">
                <option value="individual">Individual</option>
                <option value="amigos">Entre amigos</option>
                <option value="materia">Por matéria</option>
                <option value="duelo">Duelo</option>
              </Select>
            </FormField>
            <FormField label="Matéria (opcional)" htmlFor="materiaFiltro">
              <Input id="materiaFiltro" name="materiaFiltro" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Tempo (min)" htmlFor="tempoMin">
              <Input id="tempoMin" name="tempoMin" type="number" min={1} defaultValue={30} />
            </FormField>
            <FormField label="Nº de questões" htmlFor="numQuestoes">
              <Input id="numQuestoes" name="numQuestoes" type="number" min={1} defaultValue={10} />
            </FormField>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={anonimo} onChange={(e) => setAnonimo(e.target.checked)} />
            Participar de forma anônima (seu nome não aparece no ranking)
          </label>
          <p className="text-xs text-muted-foreground">A participação em desafios é sempre opcional.</p>
          <Button type="submit" loading={loading}>
            Criar desafio
          </Button>
        </form>
      </Dialog>
    </>
  );
}
