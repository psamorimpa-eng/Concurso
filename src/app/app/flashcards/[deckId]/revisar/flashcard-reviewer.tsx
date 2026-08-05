"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { revisarFlashcardAction } from "../../actions";

interface Flashcard {
  id: string;
  frente: string;
  verso: string;
}

const OPCOES = [
  { label: "Errei", qualidade: 1, className: "bg-destructive text-destructive-foreground hover:bg-destructive/90" },
  { label: "Difícil", qualidade: 3, className: "bg-warning text-warning-foreground hover:bg-warning/90" },
  { label: "Bom", qualidade: 4, className: "bg-primary text-primary-foreground hover:bg-primary/90" },
  { label: "Fácil", qualidade: 5, className: "bg-success text-success-foreground hover:bg-success/90" },
];

export function FlashcardReviewer({ deckId, flashcards }: { deckId: string; flashcards: Flashcard[] }) {
  const router = useRouter();
  const [indice, setIndice] = React.useState(0);
  const [revelado, setRevelado] = React.useState(false);
  const [concluidos, setConcluidos] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  const atual = flashcards[indice];

  async function avaliar(qualidade: number) {
    if (!atual) return;
    setLoading(true);
    await revisarFlashcardAction(atual.id, qualidade);
    setLoading(false);
    setConcluidos((c) => c + 1);
    setRevelado(false);
    setIndice((i) => i + 1);
  }

  if (!atual) {
    return (
      <EmptyState
        title={concluidos > 0 ? "Revisão concluída!" : "Nada para revisar agora"}
        description={concluidos > 0 ? `Você revisou ${concluidos} cartões.` : "Volte mais tarde quando novos cartões vencerem."}
        action={
          <Link href={`/app/flashcards/${deckId}`} className={buttonVariants()}>
            Voltar ao deck
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {indice + 1} de {flashcards.length}
      </p>

      <Card>
        <CardContent className="flex min-h-[200px] flex-col items-center justify-center p-8 text-center">
          <p className="text-lg font-medium">{atual.frente}</p>
          {revelado && (
            <>
              <hr className="my-4 w-full border-border" />
              <p className="text-muted-foreground">{atual.verso}</p>
            </>
          )}
        </CardContent>
      </Card>

      {!revelado ? (
        <Button onClick={() => setRevelado(true)} size="lg" className="w-full">
          Mostrar resposta
        </Button>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {OPCOES.map((op) => (
            <Button key={op.label} onClick={() => avaliar(op.qualidade)} loading={loading} className={op.className}>
              {op.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
