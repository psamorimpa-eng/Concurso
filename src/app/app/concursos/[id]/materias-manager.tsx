"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconPlus, IconTrash } from "@/components/ui/icons";
import {
  criarMateriaAction,
  excluirMateriaAction,
  criarTopicoAction,
  excluirTopicoAction,
} from "../actions";

interface Topico {
  id: string;
  nome: string;
}

interface Materia {
  id: string;
  nome: string;
  peso: number;
  prioridade: number;
  cor: string;
  topicos: Topico[];
}

const PRIORIDADE_LABEL: Record<number, string> = { 1: "Alta", 2: "Média", 3: "Baixa" };

function TopicosList({ materiaId, topicos }: { materiaId: string; topicos: Topico[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [novoTopico, setNovoTopico] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!novoTopico.trim()) return;
    setLoading(true);
    const result = await criarTopicoAction(materiaId, novoTopico);
    setLoading(false);
    if (result.success) {
      setNovoTopico("");
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  async function remover(topicoId: string) {
    const result = await excluirTopicoAction(topicoId);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  return (
    <div className="mt-3 space-y-2 border-t border-border pt-3">
      {topicos.length === 0 && <p className="text-xs text-muted-foreground">Nenhum tópico cadastrado.</p>}
      <ul className="space-y-1">
        {topicos.map((t) => (
          <li key={t.id} className="flex items-center justify-between rounded-md px-2 py-1 text-sm hover:bg-muted">
            <span>{t.nome}</span>
            <button
              type="button"
              onClick={() => remover(t.id)}
              aria-label={`Remover tópico ${t.nome}`}
              className="text-muted-foreground hover:text-destructive"
            >
              <IconTrash width={14} height={14} />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={adicionar} className="flex gap-2">
        <Input
          value={novoTopico}
          onChange={(e) => setNovoTopico(e.target.value)}
          placeholder="Novo tópico"
          aria-label="Nome do novo tópico"
          className="h-8 text-sm"
        />
        <Button type="submit" size="sm" variant="outline" loading={loading}>
          Adicionar
        </Button>
      </form>
    </div>
  );
}

function NovaMateriaForm({ concursoId }: { concursoId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [aberto, setAberto] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarMateriaAction(concursoId, {
      nome: String(formData.get("nome") ?? ""),
      peso: Number(formData.get("peso") ?? 1),
      prioridade: Number(formData.get("prioridade") ?? 2),
      cor: "#6366f1",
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
        <IconPlus width={16} height={16} /> Adicionar matéria
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
          <Input name="nome" placeholder="Nome da matéria" required aria-label="Nome da matéria" />
          <Input name="peso" type="number" min={1} max={10} defaultValue={1} className="w-20" aria-label="Peso" />
          <Select name="prioridade" defaultValue={2} className="w-32" aria-label="Prioridade">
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

export function MateriasManager({ concursoId, materias }: { concursoId: string; materias: Materia[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [excluir, setExcluir] = React.useState<Materia | null>(null);

  async function confirmarExclusao() {
    if (!excluir) return;
    const result = await excluirMateriaAction(excluir.id);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  return (
    <div className="space-y-3">
      {materias.map((materia) => (
        <Card key={materia.id}>
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: materia.cor }} aria-hidden="true" />
                <span className="font-medium">{materia.nome}</span>
                <Badge variant="outline">Peso {materia.peso}</Badge>
                <Badge variant={materia.prioridade === 1 ? "destructive" : materia.prioridade === 2 ? "warning" : "outline"}>
                  Prioridade {PRIORIDADE_LABEL[materia.prioridade]}
                </Badge>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setExcluir(materia)} aria-label={`Excluir ${materia.nome}`}>
                <IconTrash width={16} height={16} />
              </Button>
            </div>
            <TopicosList materiaId={materia.id} topicos={materia.topicos} />
          </CardContent>
        </Card>
      ))}

      <NovaMateriaForm concursoId={concursoId} />

      <ConfirmDialog
        open={!!excluir}
        onOpenChange={(open) => !open && setExcluir(null)}
        title="Excluir matéria"
        description={`Tem certeza que deseja excluir "${excluir?.nome}"? Tópicos, questões e sessões vinculados a ela perderão essa referência.`}
        onConfirm={confirmarExclusao}
      />
    </div>
  );
}
