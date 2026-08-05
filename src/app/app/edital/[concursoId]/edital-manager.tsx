"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconPlus, IconTrash } from "@/components/ui/icons";
import {
  criarItemEditalAction,
  atualizarStatusItemAction,
  atualizarPercentualItemAction,
  atualizarObservacoesItemAction,
  excluirItemEditalAction,
} from "../actions";

interface Materia {
  id: string;
  nome: string;
  cor: string;
}

interface EditalItem {
  id: string;
  materiaId: string | null;
  descricao: string;
  status: string;
  prioridade: number;
  percentual: number;
  observacoes: string | null;
}

const STATUS_OPTIONS = [
  { value: "nao_iniciado", label: "Não iniciado" },
  { value: "estudando", label: "Estudando" },
  { value: "revisado", label: "Revisado" },
  { value: "dominado", label: "Dominado" },
];

function ItemRow({ concursoId, item }: { concursoId: string; item: EditalItem }) {
  const router = useRouter();
  const { toast } = useToast();
  const [excluindo, setExcluindo] = React.useState(false);
  const [observacoes, setObservacoes] = React.useState(item.observacoes ?? "");
  const [percentual, setPercentual] = React.useState(item.percentual);

  async function mudarStatus(status: string) {
    const result = await atualizarStatusItemAction(concursoId, item.id, status);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  async function salvarPercentual() {
    const result = await atualizarPercentualItemAction(concursoId, item.id, percentual);
    if (!result.success) toast({ title: result.message, variant: "error" });
    else router.refresh();
  }

  async function salvarObservacoes() {
    const result = await atualizarObservacoesItemAction(concursoId, item.id, observacoes);
    if (!result.success) toast({ title: result.message, variant: "error" });
  }

  async function confirmarExclusao() {
    const result = await excluirItemEditalAction(concursoId, item.id);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  return (
    <div className="space-y-2 border-b border-border py-3 last:border-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm">{item.descricao}</span>
          {item.prioridade === 1 && <Badge variant="destructive">Alta prioridade</Badge>}
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={item.status}
            onChange={(e) => mudarStatus(e.target.value)}
            className="h-8 text-xs"
            aria-label={`Status de ${item.descricao}`}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
          <Button variant="ghost" size="sm" onClick={() => setExcluindo(true)} aria-label={`Excluir item ${item.descricao}`}>
            <IconTrash width={14} height={14} />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Progress value={percentual} className="flex-1" />
        <input
          type="number"
          min={0}
          max={100}
          value={percentual}
          onChange={(e) => setPercentual(Number(e.target.value))}
          onBlur={salvarPercentual}
          aria-label={`Percentual concluído de ${item.descricao}`}
          className="h-8 w-16 rounded-md border border-input bg-background px-2 text-xs"
        />
        <span className="text-xs text-muted-foreground">%</span>
      </div>

      <Textarea
        value={observacoes}
        onChange={(e) => setObservacoes(e.target.value)}
        onBlur={salvarObservacoes}
        placeholder="Observações (fonte, artigo, página...)"
        rows={1}
        className="text-xs"
        aria-label={`Observações de ${item.descricao}`}
      />

      <ConfirmDialog
        open={excluindo}
        onOpenChange={setExcluindo}
        title="Excluir item do edital"
        description={`Remover "${item.descricao}" do edital verticalizado?`}
        onConfirm={confirmarExclusao}
      />
    </div>
  );
}

function NovoItemForm({ concursoId, materias }: { concursoId: string; materias: Materia[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [aberto, setAberto] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarItemEditalAction(concursoId, {
      descricao: String(formData.get("descricao") ?? ""),
      materiaId: String(formData.get("materiaId") ?? "") || undefined,
      prioridade: Number(formData.get("prioridade") ?? 2),
      status: "nao_iniciado",
      percentual: 0,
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
        <IconPlus width={16} height={16} /> Adicionar item
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
          <Input name="descricao" placeholder="Ex: Atos administrativos: conceito e atributos" required aria-label="Descrição do item" />
          <Select name="materiaId" defaultValue="" aria-label="Matéria">
            <option value="">Sem matéria</option>
            {materias.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </Select>
          <Select name="prioridade" defaultValue={2} aria-label="Prioridade">
            <option value={1}>Alta</option>
            <option value={2}>Média</option>
            <option value={3}>Baixa</option>
          </Select>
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

export function EditalManager({
  concursoId,
  materias,
  itens,
}: {
  concursoId: string;
  materias: Materia[];
  itens: EditalItem[];
}) {
  const semMateria = itens.filter((i) => !i.materiaId);
  const grupos = materias
    .map((m) => ({ materia: m, itens: itens.filter((i) => i.materiaId === m.id) }))
    .filter((g) => g.itens.length > 0);

  return (
    <div className="space-y-6">
      {grupos.map(({ materia, itens: itensMateria }) => {
        const progresso = itensMateria.length
          ? Math.round(itensMateria.reduce((acc, i) => acc + i.percentual, 0) / itensMateria.length)
          : 0;
        return (
          <Card key={materia.id}>
            <CardContent className="p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: materia.cor }} aria-hidden="true" />
                  <h3 className="font-medium">{materia.nome}</h3>
                </div>
                <span className="text-sm text-muted-foreground">{progresso}% concluído</span>
              </div>
              <Progress value={progresso} className="mb-3" />
              <div>
                {itensMateria.map((item) => (
                  <ItemRow key={item.id} concursoId={concursoId} item={item} />
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {semMateria.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="mb-2 font-medium text-muted-foreground">Sem matéria vinculada</h3>
            <div>
              {semMateria.map((item) => (
                <ItemRow key={item.id} concursoId={concursoId} item={item} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <NovoItemForm concursoId={concursoId} materias={materias} />
    </div>
  );
}
