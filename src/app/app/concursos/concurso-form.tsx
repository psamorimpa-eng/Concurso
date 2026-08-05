"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FormField, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { ConcursoInput } from "@/schemas/concurso";
import type { ActionState } from "@/lib/action-state";

export function ConcursoForm({
  defaultValues,
  action,
  submitLabel,
  onSuccess,
}: {
  defaultValues?: Partial<ConcursoInput>;
  action: (input: ConcursoInput) => Promise<ActionState<ConcursoInput> & { concursoId?: string }>;
  submitLabel: string;
  /** Chamado após sucesso. Se o resultado tiver concursoId (criação), navega para o detalhe automaticamente. */
  onSuccess?: (concursoId?: string) => void;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);
  const [errors, setErrors] = React.useState<Partial<Record<keyof ConcursoInput, string>>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    const formData = new FormData(e.currentTarget);
    const input: ConcursoInput = {
      orgao: String(formData.get("orgao") ?? ""),
      cargo: String(formData.get("cargo") ?? ""),
      banca: String(formData.get("banca") ?? ""),
      dataProva: String(formData.get("dataProva") ?? ""),
      editalUrl: String(formData.get("editalUrl") ?? ""),
    };

    const result = await action(input);
    setLoading(false);

    if (!result.success) {
      setErrors(result.errors ?? {});
      toast({ title: result.message, variant: "error" });
      return;
    }

    toast({ title: result.message, variant: "success" });
    if (result.concursoId) {
      router.push(`/app/concursos/${result.concursoId}`);
    }
    router.refresh();
    onSuccess?.(result.concursoId);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <FormField label="Órgão" htmlFor="orgao" required error={errors.orgao}>
        <Input id="orgao" name="orgao" required defaultValue={defaultValues?.orgao} placeholder="Ex: Tribunal de Justiça de SP" />
      </FormField>
      <FormField label="Cargo" htmlFor="cargo" required error={errors.cargo}>
        <Input id="cargo" name="cargo" required defaultValue={defaultValues?.cargo} placeholder="Ex: Analista Judiciário" />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Banca" htmlFor="banca" error={errors.banca}>
          <Input id="banca" name="banca" defaultValue={defaultValues?.banca} placeholder="Ex: FGV" />
        </FormField>
        <FormField label="Data da prova" htmlFor="dataProva" error={errors.dataProva}>
          <Input id="dataProva" name="dataProva" type="date" defaultValue={defaultValues?.dataProva} />
        </FormField>
      </div>
      <FormField label="Link do edital" htmlFor="editalUrl" error={errors.editalUrl} hint="Opcional">
        <Input id="editalUrl" name="editalUrl" type="url" defaultValue={defaultValues?.editalUrl} placeholder="https://..." />
      </FormField>

      <Button type="submit" loading={loading}>
        {submitLabel}
      </Button>
    </form>
  );
}
