"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { importarQuestoesAction } from "./actions";

export function ImportarDialog() {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [conteudo, setConteudo] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function importar() {
    setLoading(true);
    const result = await importarQuestoesAction({ conteudo, formato: "csv" });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      setOpen(false);
      setConteudo("");
      router.refresh();
    }
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Importar
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Importar questões (CSV)"
        description="Uma questão por linha, campos separados por ponto e vírgula: enunciado;gabarito;matéria;banca;ano"
      >
        <Textarea
          value={conteudo}
          onChange={(e) => setConteudo(e.target.value)}
          rows={8}
          placeholder={"Qual o prazo para recurso administrativo?;10 dias;Direito Administrativo;CESPE;2023"}
        />
        <div className="mt-3 flex gap-2">
          <Button onClick={importar} loading={loading} disabled={!conteudo.trim()}>
            Importar
          </Button>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
        </div>
      </Dialog>
    </>
  );
}
