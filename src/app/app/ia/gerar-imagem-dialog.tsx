"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { gerarImagemIAAction } from "./actions";

const TIPOS = [
  "mapa_mental",
  "diagrama",
  "fluxograma",
  "linha_tempo",
  "esquema",
  "tabela_comparativa",
  "infografico",
  "ilustracao",
  "card_revisao",
];

export function GerarImagemDialog({ materias }: { materias: { id: string; nome: string }[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const topicos = String(formData.get("topicos") ?? "")
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);

    const result = await gerarImagemIAAction({
      tipo: String(formData.get("tipo") ?? "esquema") as any,
      titulo: String(formData.get("titulo") ?? ""),
      topicos,
      materiaId: String(formData.get("materiaId") ?? ""),
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      setOpen(false);
      router.push("/app/ia/imagens");
      router.refresh();
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-border px-3 py-1.5 text-xs hover:bg-muted">
        🖼️ Gerar imagem
      </button>
      <Dialog open={open} onOpenChange={setOpen} title="Gerar imagem educativa">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField label="Tipo" htmlFor="tipo">
            <Select id="tipo" name="tipo" defaultValue="esquema">
              {TIPOS.map((t) => (
                <option key={t} value={t}>
                  {t.replace(/_/g, " ")}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Título" htmlFor="titulo" required>
            <Input id="titulo" name="titulo" required placeholder="Ex: Hierarquia das normas" />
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
          <FormField label="Tópicos (um por linha)" htmlFor="topicos" required hint="Serão organizados visualmente na imagem">
            <Textarea id="topicos" name="topicos" required rows={5} placeholder={"Constituição\nLeis complementares\nLeis ordinárias\nDecretos"} />
          </FormField>
          <Button type="submit" loading={loading}>
            Gerar imagem
          </Button>
        </form>
      </Dialog>
    </>
  );
}
