"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { sairGrupoAction, excluirGrupoAction } from "../actions";

export function GrupoActions({ grupoId, souCriador }: { grupoId: string; souCriador: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [confirmando, setConfirmando] = React.useState(false);

  async function confirmar() {
    const result = souCriador ? await excluirGrupoAction(grupoId) : await sairGrupoAction(grupoId);
    if (result.success) {
      router.push("/app/comunidade");
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" className="text-destructive" onClick={() => setConfirmando(true)}>
        {souCriador ? "Excluir grupo" : "Sair do grupo"}
      </Button>
      <ConfirmDialog
        open={confirmando}
        onOpenChange={setConfirmando}
        title={souCriador ? "Excluir grupo" : "Sair do grupo"}
        description={souCriador ? "Isso removerá o grupo e todos os desafios permanentemente." : "Você pode entrar novamente depois, se o grupo for público."}
        onConfirm={confirmar}
      />
    </>
  );
}
