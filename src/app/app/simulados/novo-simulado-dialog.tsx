"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus } from "@/components/ui/icons";
import { criarSimuladoAction } from "./actions";

interface Concurso {
  id: string;
  orgao: string;
}

export function NovoSimuladoDialog({ concursos }: { concursos: Concurso[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    const formData = new FormData(e.currentTarget);

    const result = await criarSimuladoAction({
      titulo: String(formData.get("titulo") ?? ""),
      concursoId: String(formData.get("concursoId") ?? ""),
      tempoMin: Number(formData.get("tempoMin") ?? 60),
      numQuestoes: Number(formData.get("numQuestoes") ?? 20),
    });

    setLoading(false);

    if (!result.success) {
      setErrors(result.errors ?? {});
      toast({ title: result.message, variant: "error" });
      return;
    }

    toast({ title: result.message, variant: "success" });
    setOpen(false);
    router.push(`/app/simulados/${result.simuladoId}`);
    router.refresh();
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <IconPlus width={16} height={16} /> Novo simulado
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Criar simulado">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField label="Título" htmlFor="titulo" required error={errors.titulo}>
            <Input id="titulo" name="titulo" required placeholder="Ex: Simulado geral — 1ª fase" />
          </FormField>
          <FormField label="Concurso" htmlFor="concursoId">
            <Select id="concursoId" name="concursoId" defaultValue="">
              <option value="">Todos os concursos</option>
              {concursos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.orgao}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Tempo (minutos)" htmlFor="tempoMin" required error={errors.tempoMin}>
              <Input id="tempoMin" name="tempoMin" type="number" min={5} defaultValue={60} required />
            </FormField>
            <FormField label="Número de questões" htmlFor="numQuestoes" required error={errors.numQuestoes}>
              <Input id="numQuestoes" name="numQuestoes" type="number" min={1} defaultValue={20} required />
            </FormField>
          </div>
          <p className="text-xs text-muted-foreground">
            As questões são selecionadas aleatoriamente do seu banco de questões cadastradas.
          </p>
          <Button type="submit" loading={loading}>
            Criar simulado
          </Button>
        </form>
      </Dialog>
    </>
  );
}
