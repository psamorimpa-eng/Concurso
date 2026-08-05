import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { obterDeck, obterFilaRevisao } from "@/server/services/flashcard-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { FlashcardReviewer } from "./flashcard-reviewer";

export const metadata: Metadata = { title: "Revisar flashcards" };

export default async function RevisarFlashcardsPage({ params }: { params: { deckId: string } }) {
  const user = await requireUser();
  const deck = await obterDeck(user.id, params.deckId);
  if (!deck) notFound();

  const flashcards = await obterFilaRevisao(user.id, params.deckId);

  return (
    <div className="max-w-xl">
      <Breadcrumbs items={[{ label: "Flashcards", href: "/app/flashcards" }, { label: deck.nome, href: `/app/flashcards/${deck.id}` }, { label: "Revisar" }]} />
      <h1 className="mt-2 text-2xl font-semibold">Revisar — {deck.nome}</h1>

      <div className="mt-6">
        <FlashcardReviewer deckId={deck.id} flashcards={flashcards} />
      </div>
    </div>
  );
}
