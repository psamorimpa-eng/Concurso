"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconPlus, IconTrash } from "@/components/ui/icons";
import { criarFlashcardAction, excluirFlashcardAction, importarFlashcardsAction } from "../actions";

interface Flashcard {
  id: string;
  frente: string;
  verso: string;
  proximaRevisao: Date;
}

function NovoFlashcardForm({ deckId }: { deckId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await criarFlashcardAction(deckId, {
      frente: String(formData.get("frente") ?? ""),
      verso: String(formData.get("verso") ?? ""),
    });
    setLoading(false);
    if (result.success) {
      formRef.current?.reset();
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form ref={formRef} onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Textarea name="frente" placeholder="Frente (pergunta)" required rows={2} aria-label="Frente do flashcard" />
          <Textarea name="verso" placeholder="Verso (resposta)" required rows={2} aria-label="Verso do flashcard" />
          <Button type="submit" loading={loading}>
            <IconPlus width={16} height={16} /> Adicionar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function ImportarCsvDialog({ deckId }: { deckId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [csv, setCsv] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function importar() {
    setLoading(true);
    const result = await importarFlashcardsAction(deckId, csv);
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      setOpen(false);
      setCsv("");
      router.refresh();
    }
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Importar CSV
      </Button>
      <Dialog open={open} onOpenChange={setOpen} title="Importar flashcards (CSV)" description="Uma linha por cartão: frente;verso">
        <Textarea value={csv} onChange={(e) => setCsv(e.target.value)} rows={8} placeholder={"Art. 5º da CF trata de que?;Direitos e garantias fundamentais"} />
        <div className="mt-3 flex gap-2">
          <Button onClick={importar} loading={loading} disabled={!csv.trim()}>
            Importar
          </Button>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
        </div>
      </Dialog>
    </>
  );
}

export function FlashcardsManager({ deckId, flashcards }: { deckId: string; flashcards: Flashcard[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [excluir, setExcluir] = React.useState<Flashcard | null>(null);
  const [revelados, setRevelados] = React.useState<Set<string>>(new Set());

  function alternarRevelado(id: string) {
    setRevelados((prev) => {
      const novo = new Set(prev);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  }

  async function confirmarExclusao() {
    if (!excluir) return;
    const result = await excluirFlashcardAction(deckId, excluir.id);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <ImportarCsvDialog deckId={deckId} />
      </div>

      <NovoFlashcardForm deckId={deckId} />

      <div className="space-y-2">
        {flashcards.map((fc) => (
          <Card key={fc.id}>
            <CardContent className="flex items-start justify-between gap-3 p-4">
              <button type="button" className="flex-1 text-left" onClick={() => alternarRevelado(fc.id)}>
                <p className="text-sm font-medium">{fc.frente}</p>
                {revelados.has(fc.id) && <p className="mt-1 text-sm text-muted-foreground">{fc.verso}</p>}
              </button>
              <Button variant="ghost" size="sm" onClick={() => setExcluir(fc)} aria-label="Excluir flashcard">
                <IconTrash width={16} height={16} />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={!!excluir}
        onOpenChange={(open) => !open && setExcluir(null)}
        title="Excluir flashcard"
        description="Esta ação não pode ser desfeita."
        onConfirm={confirmarExclusao}
      />
    </div>
  );
}
