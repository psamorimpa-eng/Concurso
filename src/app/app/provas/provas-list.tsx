"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconTrash } from "@/components/ui/icons";
import { excluirProvaAction } from "./actions";

interface Prova {
  id: string;
  orgao: string;
  cargo: string;
  banca: string;
  ano: number;
  numQuestoes: number;
  concurso: { orgao: string } | null;
}

export function ProvasList({ provas }: { provas: Prova[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [excluir, setExcluir] = React.useState<Prova | null>(null);

  async function confirmar() {
    if (!excluir) return;
    const result = await excluirProvaAction(excluir.id);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  return (
    <div className="space-y-2">
      {provas.map((p) => (
        <Card key={p.id}>
          <CardContent className="flex items-center justify-between p-4 text-sm">
            <div>
              <p className="font-medium">
                {p.orgao} — {p.cargo}
              </p>
              <p className="text-xs text-muted-foreground">
                {p.banca} • {p.ano} • {p.numQuestoes} questões
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setExcluir(p)} aria-label="Excluir prova">
              <IconTrash width={16} height={16} />
            </Button>
          </CardContent>
        </Card>
      ))}

      <ConfirmDialog
        open={!!excluir}
        onOpenChange={(open) => !open && setExcluir(null)}
        title="Excluir prova"
        description="Esta ação não pode ser desfeita."
        onConfirm={confirmar}
      />
    </div>
  );
}
