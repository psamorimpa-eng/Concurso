"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconPlus, IconTrash } from "@/components/ui/icons";
import { salvarConteudoAction, alternarPublicacaoAction, excluirConteudoAction } from "./actions";

interface Conteudo {
  id: string;
  titulo: string;
  resumo: string;
  corpoMdx: string;
  categoria: string;
  publicado: boolean;
  slug: string;
}

function ConteudoForm({ conteudo, onClose }: { conteudo?: Conteudo; onClose: () => void }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await salvarConteudoAction({
      id: conteudo?.id,
      titulo: String(formData.get("titulo") ?? ""),
      resumo: String(formData.get("resumo") ?? ""),
      corpoMdx: String(formData.get("corpoMdx") ?? ""),
      categoria: String(formData.get("categoria") ?? "guia"),
      publicado: formData.get("publicado") === "on",
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      onClose();
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
      <FormField label="Título" htmlFor="titulo" required>
        <Input id="titulo" name="titulo" required defaultValue={conteudo?.titulo} />
      </FormField>
      <FormField label="Resumo" htmlFor="resumo" required>
        <Textarea id="resumo" name="resumo" required rows={2} defaultValue={conteudo?.resumo} />
      </FormField>
      <FormField label="Categoria" htmlFor="categoria">
        <Select id="categoria" name="categoria" defaultValue={conteudo?.categoria ?? "guia"}>
          <option value="guia">Guia</option>
          <option value="noticia">Notícia</option>
          <option value="dica">Dica</option>
        </Select>
      </FormField>
      <FormField label="Corpo (títulos com ## e listas com -)" htmlFor="corpoMdx" required>
        <Textarea id="corpoMdx" name="corpoMdx" required rows={10} defaultValue={conteudo?.corpoMdx} />
      </FormField>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="publicado" defaultChecked={conteudo?.publicado} />
        Publicado
      </label>
      <Button type="submit" loading={loading}>
        Salvar
      </Button>
    </form>
  );
}

export function ConteudoManager({ conteudos }: { conteudos: Conteudo[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editando, setEditando] = React.useState<Conteudo | null | undefined>(undefined);
  const [excluir, setExcluir] = React.useState<Conteudo | null>(null);

  async function publicar(c: Conteudo) {
    const result = await alternarPublicacaoAction(c.id, !c.publicado);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  async function confirmarExclusao() {
    if (!excluir) return;
    const result = await excluirConteudoAction(excluir.id);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <Button onClick={() => setEditando(null)}>
        <IconPlus width={16} height={16} /> Novo conteúdo
      </Button>

      {conteudos.map((c) => (
        <Card key={c.id}>
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{c.titulo}</span>
                <Badge variant={c.publicado ? "success" : "outline"}>{c.publicado ? "Publicado" : "Rascunho"}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">/conteudo/{c.slug}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setEditando(c)}>
                Editar
              </Button>
              <Button size="sm" variant="outline" onClick={() => publicar(c)}>
                {c.publicado ? "Despublicar" : "Publicar"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setExcluir(c)} aria-label="Excluir">
                <IconTrash width={16} height={16} />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <Dialog open={editando !== undefined} onOpenChange={(open) => !open && setEditando(undefined)} title={editando ? "Editar conteúdo" : "Novo conteúdo"}>
        <ConteudoForm conteudo={editando ?? undefined} onClose={() => setEditando(undefined)} />
      </Dialog>

      <ConfirmDialog
        open={!!excluir}
        onOpenChange={(open) => !open && setExcluir(null)}
        title="Excluir conteúdo"
        description={`Excluir "${excluir?.titulo}" permanentemente?`}
        onConfirm={confirmarExclusao}
      />
    </div>
  );
}
