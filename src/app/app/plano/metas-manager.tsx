"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconPlus, IconTrash } from "@/components/ui/icons";
import { criarMetaAction, excluirMetaAction, recalcularProgressoMetaAction } from "./actions";

interface Meta {
  id: string;
  titulo: string;
  tipo: string;
  alvo: number;
  progresso: number;
  status: string;
  dataFim: Date | null;
}

const STATUS_VARIANT: Record<string, "success" | "warning" | "outline" | "default"> = {
  ativa: "default",
  concluida: "success",
  atrasada: "warning",
  cancelada: "outline",
};

const TIPO_LABEL: Record<string, string> = { horas: "horas", questoes: "questões", topicos: "tópicos" };

function NovaMetaForm({ planoId }: { planoId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [aberto, setAberto] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarMetaAction(planoId, {
      titulo: String(formData.get("titulo") ?? ""),
      tipo: String(formData.get("tipo") ?? "horas") as "horas" | "questoes" | "topicos",
      alvo: Number(formData.get("alvo") ?? 0),
      dataFim: String(formData.get("dataFim") ?? ""),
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
        <IconPlus width={16} height={16} /> Nova meta
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
          <Input name="titulo" placeholder="Ex: Resolver 200 questões de Português" required aria-label="Título da meta" />
          <Select name="tipo" defaultValue="horas" aria-label="Tipo de meta">
            <option value="horas">Horas</option>
            <option value="questoes">Questões</option>
            <option value="topicos">Tópicos</option>
          </Select>
          <Input name="alvo" type="number" min={1} placeholder="Alvo" required aria-label="Valor alvo" />
          <Input name="dataFim" type="date" aria-label="Data limite" />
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

export function MetasManager({ planoId, metas }: { planoId: string; metas: Meta[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [excluir, setExcluir] = React.useState<Meta | null>(null);

  async function atualizar(metaId: string) {
    const result = await recalcularProgressoMetaAction(metaId);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  async function confirmarExclusao() {
    if (!excluir) return;
    const result = await excluirMetaAction(excluir.id);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  return (
    <div className="space-y-3">
      {metas.map((meta) => (
        <Card key={meta.id}>
          <CardContent className="space-y-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{meta.titulo}</span>
              <div className="flex items-center gap-2">
                <Badge variant={STATUS_VARIANT[meta.status] ?? "outline"}>{meta.status}</Badge>
                <Button variant="ghost" size="sm" onClick={() => setExcluir(meta)} aria-label={`Excluir meta ${meta.titulo}`}>
                  <IconTrash width={14} height={14} />
                </Button>
              </div>
            </div>
            <Progress value={Math.min(100, (meta.progresso / meta.alvo) * 100)} />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {Math.round(meta.progresso * 100) / 100} / {meta.alvo} {TIPO_LABEL[meta.tipo]}
              </span>
              <button type="button" onClick={() => atualizar(meta.id)} className="underline underline-offset-2">
                Atualizar progresso
              </button>
            </div>
          </CardContent>
        </Card>
      ))}

      <NovaMetaForm planoId={planoId} />

      <ConfirmDialog
        open={!!excluir}
        onOpenChange={(open) => !open && setExcluir(null)}
        title="Excluir meta"
        description={`Remover a meta "${excluir?.titulo}"?`}
        onConfirm={confirmarExclusao}
      />
    </div>
  );
}
