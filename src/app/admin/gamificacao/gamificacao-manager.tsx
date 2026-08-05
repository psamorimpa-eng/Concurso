"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { criarConquistaAction, excluirDesafioAction } from "./actions";

interface Conquista {
  codigo: string;
  nome: string;
  descricao: string;
  xpBonus: number;
}

interface Desafio {
  id: string;
  titulo: string;
  tipo: string;
}

export function GamificacaoManager({ conquistas, desafios }: { conquistas: Conquista[]; desafios: Desafio[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarConquistaAction({
      codigo: String(formData.get("codigo") ?? ""),
      nome: String(formData.get("nome") ?? ""),
      descricao: String(formData.get("descricao") ?? ""),
      xpBonus: Number(formData.get("xpBonus") ?? 10),
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      (e.target as HTMLFormElement).reset();
      router.refresh();
    }
  }

  async function excluirDesafio(id: string) {
    const result = await excluirDesafioAction(id);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-3 font-medium">Conquistas</h2>
        <div className="space-y-2">
          {conquistas.map((c) => (
            <Card key={c.codigo}>
              <CardContent className="p-3 text-sm">
                🏆 <strong>{c.nome}</strong> ({c.xpBonus} XP) — {c.descricao}
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="mt-2">
          <CardContent className="p-4">
            <form onSubmit={criar} className="grid gap-2 sm:grid-cols-2">
              <Input name="codigo" placeholder="Código único (ex: cem_questoes)" required />
              <Input name="nome" placeholder="Nome" required />
              <Textarea name="descricao" placeholder="Descrição" className="sm:col-span-2" rows={2} required />
              <Input name="xpBonus" type="number" min={0} placeholder="XP bônus" defaultValue={10} />
              <Button type="submit" loading={loading}>
                Criar conquista
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 font-medium">Moderar desafios entre usuários</h2>
        <div className="space-y-2">
          {desafios.length === 0 && <p className="text-sm text-muted-foreground">Nenhum desafio ativo.</p>}
          {desafios.map((d) => (
            <Card key={d.id}>
              <CardContent className="flex items-center justify-between p-3 text-sm">
                <span>
                  {d.titulo} <span className="text-muted-foreground">({d.tipo})</span>
                </span>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => excluirDesafio(d.id)}>
                  Remover
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
