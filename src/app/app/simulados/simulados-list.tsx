"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconTrash } from "@/components/ui/icons";
import { formatDate } from "@/lib/utils";
import { excluirSimuladoAction } from "./actions";

interface Simulado {
  id: string;
  titulo: string;
  status: string;
  tempoMin: number;
  numQuestoes: number;
  notaFinal: number | null;
  acertos: number;
  createdAt: Date;
  concurso: { orgao: string } | null;
}

const STATUS_LABEL: Record<string, string> = { pendente: "Pendente", em_andamento: "Em andamento", finalizado: "Finalizado" };
const STATUS_VARIANT: Record<string, "outline" | "warning" | "success"> = {
  pendente: "outline",
  em_andamento: "warning",
  finalizado: "success",
};

export function SimuladosList({ simulados }: { simulados: Simulado[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [excluir, setExcluir] = React.useState<Simulado | null>(null);

  async function confirmar() {
    if (!excluir) return;
    const result = await excluirSimuladoAction(excluir.id);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  return (
    <div className="space-y-2">
      {simulados.map((s) => (
        <Card key={s.id}>
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <Link href={`/app/simulados/${s.id}`} className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{s.titulo}</span>
                <Badge variant={STATUS_VARIANT[s.status]}>{STATUS_LABEL[s.status]}</Badge>
                {s.notaFinal !== null && <Badge variant="outline">Nota {s.notaFinal}</Badge>}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {s.numQuestoes} questões • {s.tempoMin} min {s.concurso && `• ${s.concurso.orgao}`} • {formatDate(s.createdAt)}
              </p>
            </Link>
            <Button variant="ghost" size="sm" onClick={() => setExcluir(s)} aria-label={`Excluir simulado ${s.titulo}`}>
              <IconTrash width={16} height={16} />
            </Button>
          </CardContent>
        </Card>
      ))}

      <ConfirmDialog
        open={!!excluir}
        onOpenChange={(open) => !open && setExcluir(null)}
        title="Excluir simulado"
        description={`Remover o simulado "${excluir?.titulo}"?`}
        onConfirm={confirmar}
      />
    </div>
  );
}
