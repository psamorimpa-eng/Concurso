"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ConcursoForm } from "../concurso-form";
import { atualizarConcursoAction, arquivarConcursoAction, excluirConcursoAction } from "../actions";
import type { ConcursoInput } from "@/schemas/concurso";

export function ConcursoActions({
  concursoId,
  ativo,
  defaultValues,
}: {
  concursoId: string;
  ativo: boolean;
  defaultValues: ConcursoInput;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [editando, setEditando] = React.useState(false);
  const [excluindo, setExcluindo] = React.useState(false);

  async function toggleArquivar() {
    const result = await arquivarConcursoAction(concursoId, !ativo);
    if (result.success) {
      toast({ title: result.message, variant: "success" });
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  async function confirmarExclusao() {
    const result = await excluirConcursoAction(concursoId);
    if (result.success) {
      toast({ title: result.message, variant: "success" });
      router.push("/app/concursos");
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={() => setEditando(true)}>
        Editar
      </Button>
      <Button variant="outline" size="sm" onClick={toggleArquivar}>
        {ativo ? "Arquivar" : "Reativar"}
      </Button>
      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setExcluindo(true)}>
        Excluir
      </Button>

      <Dialog open={editando} onOpenChange={setEditando} title="Editar concurso">
        <ConcursoForm
          defaultValues={defaultValues}
          submitLabel="Salvar alterações"
          action={(input) => atualizarConcursoAction(concursoId, input)}
          onSuccess={() => setEditando(false)}
        />
      </Dialog>

      <ConfirmDialog
        open={excluindo}
        onOpenChange={setExcluindo}
        title="Excluir concurso"
        description="Esta ação é permanente e removerá matérias, edital, sessões e demais dados vinculados a este concurso."
        onConfirm={confirmarExclusao}
      />
    </div>
  );
}
