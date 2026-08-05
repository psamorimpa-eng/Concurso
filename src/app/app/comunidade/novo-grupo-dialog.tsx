"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus } from "@/components/ui/icons";
import { criarGrupoAction } from "./actions";

export function NovoGrupoDialog() {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [privado, setPrivado] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarGrupoAction({
      nome: String(formData.get("nome") ?? ""),
      descricao: String(formData.get("descricao") ?? ""),
      privado,
    });
    setLoading(false);
    if (result.success) {
      setOpen(false);
      router.push(`/app/comunidade/${result.grupoId}`);
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <IconPlus width={16} height={16} /> Criar grupo
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Criar grupo de estudos">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField label="Nome do grupo" htmlFor="nome" required>
            <Input id="nome" name="nome" required placeholder="Ex: Reta final TJ-SP 2026" />
          </FormField>
          <FormField label="Descrição" htmlFor="descricao">
            <Textarea id="descricao" name="descricao" rows={2} />
          </FormField>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={privado} onChange={(e) => setPrivado(e.target.checked)} />
            Grupo privado (não aparece na lista pública)
          </label>
          <p className="text-xs text-muted-foreground">
            A participação em grupos e desafios é sempre opcional. Seus dados de estudo continuam privados.
          </p>
          <Button type="submit" loading={loading}>
            Criar grupo
          </Button>
        </form>
      </Dialog>
    </>
  );
}
