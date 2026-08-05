import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { obterDeck } from "@/server/services/flashcard-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";
import { FlashcardsManager } from "./flashcards-manager";

export const metadata: Metadata = { title: "Deck de flashcards" };

export default async function DeckDetalhePage({ params }: { params: { deckId: string } }) {
  const user = await requireUser();
  const deck = await obterDeck(user.id, params.deckId);
  if (!deck) notFound();

  return (
    <div className="max-w-2xl">
      <Breadcrumbs items={[{ label: "Flashcards", href: "/app/flashcards" }, { label: deck.nome }]} />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{deck.nome}</h1>
          <p className="text-muted-foreground">{deck.flashcards.length} cartões</p>
        </div>
        <Link href={`/app/flashcards/${deck.id}/revisar`} className={buttonVariants()}>
          Revisar
        </Link>
      </div>

      <div className="mt-6">
        <FlashcardsManager deckId={deck.id} flashcards={deck.flashcards} />
      </div>
    </div>
  );
}
