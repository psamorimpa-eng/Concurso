"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus } from "@/components/ui/icons";
import { criarTurmaAction } from "./actions";

export function NovaTurmaDialog() {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarTurmaAction(String(formData.get("nome") ?? ""), String(formData.get("descricao") ?? ""));
    setLoading(false);
    if (result.success) {
      setOpen(false);
      router.push(`/app/turmas/${result.turmaId}`);
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <IconPlus width={16} height={16} /> Nova turma
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Criar turma">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Nome da turma" htmlFor="nome" required>
            <Input id="nome" name="nome" required placeholder="Ex: Turma reta final TJ-SP" />
          </FormField>
          <FormField label="Descrição" htmlFor="descricao">
            <Textarea id="descricao" name="descricao" rows={2} />
          </FormField>
          <Button type="submit" loading={loading}>
            Criar turma
          </Button>
        </form>
      </Dialog>
    </>
  );
}
