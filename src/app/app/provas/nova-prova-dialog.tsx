"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus } from "@/components/ui/icons";
import { criarProvaAction } from "./actions";

export function NovaProvaDialog({ concursos }: { concursos: { id: string; orgao: string }[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarProvaAction({
      orgao: String(formData.get("orgao") ?? ""),
      cargo: String(formData.get("cargo") ?? ""),
      banca: String(formData.get("banca") ?? ""),
      ano: Number(formData.get("ano") ?? new Date().getFullYear()),
      numQuestoes: Number(formData.get("numQuestoes") ?? 0),
      concursoId: String(formData.get("concursoId") ?? ""),
    });
    setLoading(false);
    if (result.success) {
      setOpen(false);
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <IconPlus width={16} height={16} /> Cadastrar prova
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Cadastrar prova anterior">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Órgão" htmlFor="orgao" required>
              <Input id="orgao" name="orgao" required />
            </FormField>
            <FormField label="Cargo" htmlFor="cargo" required>
              <Input id="cargo" name="cargo" required />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Banca" htmlFor="banca" required>
              <Input id="banca" name="banca" required />
            </FormField>
            <FormField label="Ano" htmlFor="ano" required>
              <Input id="ano" name="ano" type="number" required defaultValue={new Date().getFullYear()} />
            </FormField>
            <FormField label="Nº questões" htmlFor="numQuestoes" required>
              <Input id="numQuestoes" name="numQuestoes" type="number" required defaultValue={100} />
            </FormField>
          </div>
          <FormField label="Concurso relacionado" htmlFor="concursoId">
            <Select id="concursoId" name="concursoId" defaultValue="">
              <option value="">Não vinculado</option>
              {concursos.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.orgao}
                </option>
              ))}
            </Select>
          </FormField>
          <Button type="submit" loading={loading}>
            Cadastrar
          </Button>
        </form>
      </Dialog>
    </>
  );
}
