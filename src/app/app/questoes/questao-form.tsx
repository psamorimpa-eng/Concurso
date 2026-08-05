"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { IconPlus, IconTrash } from "@/components/ui/icons";
import { criarQuestaoAction, atualizarQuestaoAction } from "./actions";
import type { QuestaoInput } from "@/schemas/questao";

interface MateriaOpcao {
  id: string;
  nome: string;
}

interface QuestaoParaEditar {
  id: string;
  enunciado: string;
  tipo: string;
  gabarito: string;
  materiaId: string | null;
  banca: string | null;
  ano: number | null;
  tags: string[];
  comentario: string | null;
  alternativas: { id: string; texto: string }[] | null;
}

export function QuestaoFormDialog({
  materias,
  questao,
  trigger,
}: {
  materias: MateriaOpcao[];
  questao?: QuestaoParaEditar;
  trigger?: React.ReactNode;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [tipo, setTipo] = React.useState(questao?.tipo ?? "multipla");
  const [alternativas, setAlternativas] = React.useState<{ id: string; texto: string }[]>(
    questao?.alternativas ?? [
      { id: "A", texto: "" },
      { id: "B", texto: "" },
      { id: "C", texto: "" },
      { id: "D", texto: "" },
    ],
  );
  const [errors, setErrors] = React.useState<Partial<Record<keyof QuestaoInput, string>>>({});

  function adicionarAlternativa() {
    const proximaLetra = String.fromCharCode(65 + alternativas.length);
    setAlternativas([...alternativas, { id: proximaLetra, texto: "" }]);
  }

  function removerAlternativa(id: string) {
    setAlternativas(alternativas.filter((a) => a.id !== id));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    const formData = new FormData(e.currentTarget);

    const input: QuestaoInput = {
      enunciado: String(formData.get("enunciado") ?? ""),
      tipo: tipo as QuestaoInput["tipo"],
      alternativas: tipo === "multipla" ? alternativas.filter((a) => a.texto.trim()) : undefined,
      gabarito: String(formData.get("gabarito") ?? ""),
      materiaId: String(formData.get("materiaId") ?? ""),
      banca: String(formData.get("banca") ?? ""),
      ano: formData.get("ano") ? Number(formData.get("ano")) : undefined,
      tags: String(formData.get("tags") ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      comentario: String(formData.get("comentario") ?? ""),
    };

    const result = questao ? await atualizarQuestaoAction(questao.id, input) : await criarQuestaoAction(input);
    setLoading(false);

    if (!result.success) {
      setErrors(result.errors ?? {});
      toast({ title: result.message, variant: "error" });
      return;
    }

    toast({ title: result.message, variant: "success" });
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <span onClick={() => setOpen(true)}>
        {trigger ?? (
          <Button>
            <IconPlus width={16} height={16} /> Nova questão
          </Button>
        )}
      </span>

      <Dialog open={open} onOpenChange={setOpen} title={questao ? "Editar questão" : "Cadastrar questão"} className="max-w-2xl">
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1" noValidate>
          <FormField label="Enunciado" htmlFor="enunciado" required error={errors.enunciado}>
            <Textarea id="enunciado" name="enunciado" rows={4} required defaultValue={questao?.enunciado} />
          </FormField>

          <FormField label="Tipo" htmlFor="tipo">
            <Select id="tipo" name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="multipla">Múltipla escolha</option>
              <option value="certo_errado">Certo ou errado</option>
              <option value="discursiva">Discursiva</option>
            </Select>
          </FormField>

          {tipo === "multipla" && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Alternativas</p>
              {alternativas.map((alt, i) => (
                <div key={alt.id} className="flex items-center gap-2">
                  <span className="w-6 text-sm font-medium">{alt.id}</span>
                  <Input
                    value={alt.texto}
                    onChange={(e) => {
                      const novas = [...alternativas];
                      novas[i] = { ...alt, texto: e.target.value };
                      setAlternativas(novas);
                    }}
                    placeholder={`Texto da alternativa ${alt.id}`}
                  />
                  <button type="button" onClick={() => removerAlternativa(alt.id)} aria-label={`Remover alternativa ${alt.id}`}>
                    <IconTrash width={14} height={14} />
                  </button>
                </div>
              ))}
              <Button type="button" variant="ghost" size="sm" onClick={adicionarAlternativa}>
                <IconPlus width={14} height={14} /> Adicionar alternativa
              </Button>
            </div>
          )}

          <FormField
            label="Gabarito"
            htmlFor="gabarito"
            required
            error={errors.gabarito}
            hint={tipo === "multipla" ? "Informe a letra correta (ex: B)" : tipo === "certo_errado" ? "Certo ou Errado" : "Resposta esperada"}
          >
            <Input id="gabarito" name="gabarito" required defaultValue={questao?.gabarito} />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Matéria" htmlFor="materiaId">
              <Select id="materiaId" name="materiaId" defaultValue={questao?.materiaId ?? ""}>
                <option value="">Não especificada</option>
                {materias.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Banca" htmlFor="banca">
              <Input id="banca" name="banca" defaultValue={questao?.banca ?? ""} />
            </FormField>
            <FormField label="Ano" htmlFor="ano">
              <Input id="ano" name="ano" type="number" defaultValue={questao?.ano ?? undefined} />
            </FormField>
          </div>

          <FormField label="Tags" htmlFor="tags" hint="Separadas por vírgula">
            <Input id="tags" name="tags" defaultValue={questao?.tags?.join(", ")} />
          </FormField>

          <FormField label="Comentário pessoal" htmlFor="comentario">
            <Textarea id="comentario" name="comentario" rows={2} defaultValue={questao?.comentario ?? ""} />
          </FormField>

          <div className="flex gap-2">
            <Button type="submit" loading={loading}>
              Salvar
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
