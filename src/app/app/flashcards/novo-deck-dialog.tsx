"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus } from "@/components/ui/icons";
import { criarDeckAction } from "./actions";

interface MateriaOpcao {
  id: string;
  nome: string;
}

export function NovoDeckDialog({ materias }: { materias: MateriaOpcao[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarDeckAction({
      nome: String(formData.get("nome") ?? ""),
      categoria: String(formData.get("categoria") ?? ""),
      materiaId: String(formData.get("materiaId") ?? ""),
    });
    setLoading(false);
    if (result.success) {
      setOpen(false);
      router.push(`/app/flashcards/${result.deckId}`);
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <IconPlus width={16} height={16} /> Novo deck
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Criar deck de flashcards">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField label="Nome do deck" htmlFor="nome" required>
            <Input id="nome" name="nome" required placeholder="Ex: Datas importantes" />
          </FormField>
          <FormField label="Categoria" htmlFor="categoria" hint="Opcional">
            <Input id="categoria" name="categoria" placeholder="Ex: Legislação" />
          </FormField>
          <FormField label="Matéria" htmlFor="materiaId">
            <Select id="materiaId" name="materiaId" defaultValue="">
              <option value="">Não vinculado</option>
              {materias.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nome}
                </option>
              ))}
            </Select>
          </FormField>
          <Button type="submit" loading={loading}>
            Criar deck
          </Button>
        </form>
      </Dialog>
    </>
  );
}
