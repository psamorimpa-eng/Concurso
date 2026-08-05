"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus } from "@/components/ui/icons";
import { criarRevisaoAction } from "./actions";

interface MateriaOpcao {
  id: string;
  nome: string;
}

export function NovaRevisaoForm({ materias }: { materias: MateriaOpcao[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [aberto, setAberto] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarRevisaoAction({
      titulo: String(formData.get("titulo") ?? ""),
      materiaId: String(formData.get("materiaId") ?? ""),
      dataAgendada: String(formData.get("dataAgendada") ?? ""),
      intervaloDias: Number(formData.get("intervaloDias") ?? 1),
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
        <IconPlus width={16} height={16} /> Agendar revisão manual
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
          <Input name="titulo" placeholder="O que revisar?" required aria-label="Título da revisão" />
          <Select name="materiaId" defaultValue="" aria-label="Matéria">
            <option value="">Sem matéria</option>
            {materias.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </Select>
          <Input name="dataAgendada" type="date" required aria-label="Data agendada" />
          <div className="flex gap-2">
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
