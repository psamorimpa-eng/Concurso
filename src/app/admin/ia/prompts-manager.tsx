"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { salvarPromptInternoAction } from "./actions";

interface Prompt {
  chave: string;
  titulo: string;
  conteudo: string;
  versao: number;
}

function PromptItem({ prompt }: { prompt: Prompt }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await salvarPromptInternoAction(prompt.chave, String(formData.get("titulo")), String(formData.get("conteudo")));
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-mono text-xs text-muted-foreground">{prompt.chave}</p>
          <Badge variant="outline">v{prompt.versao}</Badge>
        </div>
        <form onSubmit={handleSubmit} className="space-y-2">
          <Input name="titulo" defaultValue={prompt.titulo} required />
          <Textarea name="conteudo" defaultValue={prompt.conteudo} rows={3} required />
          <Button type="submit" size="sm" loading={loading}>
            Salvar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function PromptsManager({ prompts }: { prompts: Prompt[] }) {
  return (
    <div className="space-y-3">
      {prompts.map((p) => (
        <PromptItem key={p.chave} prompt={p} />
      ))}
    </div>
  );
}
