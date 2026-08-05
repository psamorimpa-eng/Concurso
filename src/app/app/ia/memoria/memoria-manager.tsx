"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconTrash } from "@/components/ui/icons";
import { salvarMemoriaAction, excluirMemoriaAction, excluirTodasMemoriasAction, excluirTodoHistoricoIAAction } from "../actions";

interface Memoria {
  id: string;
  chave: string;
  valor: string;
  updatedAt: Date;
}

export function MemoriaManager({ memorias }: { memorias: Memoria[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [confirmando, setConfirmando] = React.useState<"memorias" | "historico" | null>(null);

  async function adicionar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const result = await salvarMemoriaAction({
      chave: String(formData.get("chave") ?? ""),
      valor: String(formData.get("valor") ?? ""),
    });
    if (result.success) {
      (e.target as HTMLFormElement).reset();
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  async function remover(id: string) {
    await excluirMemoriaAction(id);
    router.refresh();
  }

  async function confirmarLimpeza() {
    const result = confirmando === "memorias" ? await excluirTodasMemoriasAction() : await excluirTodoHistoricoIAAction();
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-4">
          <h2 className="font-medium">O que a IA lembra sobre você</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Você pode visualizar, editar e excluir cada memória individualmente.
          </p>

          <div className="mt-4 space-y-2">
            {memorias.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma memória salva ainda.</p>}
            {memorias.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                <div>
                  <p className="font-medium">{m.chave}</p>
                  <p className="text-muted-foreground">{m.valor}</p>
                </div>
                <button type="button" onClick={() => remover(m.id)} aria-label={`Excluir memória ${m.chave}`}>
                  <IconTrash width={16} height={16} />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={adicionar} className="mt-4 grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
            <Input name="chave" placeholder="Chave (ex: preferencia_explicacao)" required />
            <Input name="valor" placeholder="Valor (ex: exemplos práticos)" required />
            <Button type="submit">Adicionar</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-4">
          <h2 className="font-medium">Privacidade e dados</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setConfirmando("memorias")}>
              Apagar todas as memórias
            </Button>
            <Button variant="outline" size="sm" onClick={() => setConfirmando("historico")}>
              Apagar todo o histórico de conversas
            </Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!confirmando}
        onOpenChange={(open) => !open && setConfirmando(null)}
        title={confirmando === "memorias" ? "Apagar todas as memórias" : "Apagar todo o histórico"}
        description="Esta ação não pode ser desfeita."
        onConfirm={confirmarLimpeza}
      />
    </div>
  );
}
