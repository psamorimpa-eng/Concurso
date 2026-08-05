"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { salvarTextoAction } from "./actions";

interface Texto {
  chave: string;
  titulo: string;
  conteudo: string;
}

const CHAVES_SUGERIDAS = ["sobre", "aviso_ia", "mensagem_boas_vindas", "faq_intro"];

export function TextosManager({ textos }: { textos: Texto[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [novaChave, setNovaChave] = React.useState("");

  async function salvar(e: React.FormEvent<HTMLFormElement>, chaveExistente?: string) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const result = await salvarTextoAction({
      chave: chaveExistente ?? String(formData.get("chave") ?? ""),
      titulo: String(formData.get("titulo") ?? ""),
      conteudo: String(formData.get("conteudo") ?? ""),
    });
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <div className="space-y-4">
      {textos.map((t) => (
        <Card key={t.chave}>
          <CardContent className="p-4">
            <p className="mb-2 text-xs font-mono text-muted-foreground">{t.chave}</p>
            <form onSubmit={(e) => salvar(e, t.chave)} className="space-y-2">
              <Input name="titulo" defaultValue={t.titulo} required />
              <Textarea name="conteudo" defaultValue={t.conteudo} rows={4} required />
              <Button type="submit" size="sm">
                Salvar
              </Button>
            </form>
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardContent className="p-4">
          <p className="mb-2 text-sm font-medium">Novo texto institucional</p>
          <form onSubmit={(e) => salvar(e)} className="space-y-2">
            <Input
              name="chave"
              placeholder="chave (ex: sobre)"
              list="chaves-sugeridas"
              value={novaChave}
              onChange={(e) => setNovaChave(e.target.value)}
              required
            />
            <datalist id="chaves-sugeridas">
              {CHAVES_SUGERIDAS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <Input name="titulo" placeholder="Título" required />
            <Textarea name="conteudo" placeholder="Conteúdo" rows={4} required />
            <Button type="submit" size="sm">
              Criar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
