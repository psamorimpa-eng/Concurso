"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { gerarQuestoesIAAction } from "./actions";

export function GerarQuestoesDialog({ materias }: { materias: { id: string; nome: string }[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const result = await gerarQuestoesIAAction({
      assunto: String(formData.get("assunto") ?? ""),
      materiaId: String(formData.get("materiaId") ?? ""),
      dificuldade: Number(formData.get("dificuldade") ?? 3),
      quantidade: Number(formData.get("quantidade") ?? 3),
      tipo: String(formData.get("tipo") ?? "multipla") as any,
      numAlternativas: Number(formData.get("numAlternativas") ?? 4),
      perfilBanca: String(formData.get("perfilBanca") ?? ""),
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      setOpen(false);
      router.push("/app/ia/questoes-geradas");
      router.refresh();
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-muted">
        ❓ Criar questão
      </button>
      <Dialog open={open} onOpenChange={setOpen} title="Gerar questões inéditas">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField label="Assunto" htmlFor="assunto" required>
            <Input id="assunto" name="assunto" required placeholder="Ex: Princípios da Administração Pública" />
          </FormField>
          <FormField label="Matéria" htmlFor="materiaId">
            <Select id="materiaId" name="materiaId" defaultValue="">
              <option value="">Não vinculada</option>
              {materias.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Tipo" htmlFor="tipo">
              <Select id="tipo" name="tipo" defaultValue="multipla">
                <option value="multipla">Múltipla escolha</option>
                <option value="certo_errado">Certo ou errado</option>
              </Select>
            </FormField>
            <FormField label="Dificuldade" htmlFor="dificuldade">
              <Select id="dificuldade" name="dificuldade" defaultValue={3}>
                {[1, 2, 3, 4, 5].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Quantidade" htmlFor="quantidade">
              <Input id="quantidade" name="quantidade" type="number" min={1} max={10} defaultValue={3} />
            </FormField>
            <FormField label="Alternativas" htmlFor="numAlternativas">
              <Input id="numAlternativas" name="numAlternativas" type="number" min={2} max={6} defaultValue={4} />
            </FormField>
          </div>
          <FormField label="Perfil de banca" htmlFor="perfilBanca" hint="Opcional, ex: CESPE, FGV, FCC">
            <Input id="perfilBanca" name="perfilBanca" />
          </FormField>
          <Button type="submit" loading={loading}>
            Gerar questões
          </Button>
        </form>
      </Dialog>
    </>
  );
}
