"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { explicarQuestaoPropriaAction } from "./actions";

export function ExplicarQuestaoDialog() {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await explicarQuestaoPropriaAction({
      enunciado: String(formData.get("enunciado") ?? ""),
      alternativas: String(formData.get("alternativas") ?? ""),
      respostaMarcada: String(formData.get("respostaMarcada") ?? ""),
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      setOpen(false);
      router.push(`/app/ia?c=${result.conversaId}`);
      router.refresh();
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-muted">
        📄 Explicar questão própria
      </button>
      <Dialog open={open} onOpenChange={setOpen} title="Explicar uma questão que você já respondeu">
        <p className="mb-3 text-xs text-muted-foreground">
          Não envie conteúdos protegidos por direitos autorais sem autorização.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField label="Enunciado" htmlFor="enunciado" required>
            <Textarea id="enunciado" name="enunciado" required rows={4} placeholder="Cole o enunciado da questão" />
          </FormField>
          <FormField label="Alternativas" htmlFor="alternativas" hint="Opcional">
            <Textarea id="alternativas" name="alternativas" rows={3} placeholder={"A) ...\nB) ...\nC) ..."} />
          </FormField>
          <FormField label="Alternativa que você marcou" htmlFor="respostaMarcada" hint="Opcional">
            <Input id="respostaMarcada" name="respostaMarcada" />
          </FormField>
          <Button type="submit" loading={loading}>
            Solicitar explicação
          </Button>
        </form>
      </Dialog>
    </>
  );
}
