import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listarDecks } from "@/server/services/flashcard-service";
import { listarMateriasDoUsuario } from "@/server/services/sessao-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { IconFlashcard } from "@/components/ui/icons";
import { NovoDeckDialog } from "./novo-deck-dialog";

export const metadata: Metadata = { title: "Flashcards" };

export default async function FlashcardsPage() {
  const user = await requireUser();
  const [decks, materias] = await Promise.all([listarDecks(user.id), listarMateriasDoUsuario(user.id)]);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Flashcards</h1>
          <p className="text-muted-foreground">Repetição espaçada (SM-2) para memorização.</p>
        </div>
        <NovoDeckDialog materias={materias} />
      </div>

      {decks.length === 0 ? (
        <EmptyState
          icon={<IconFlashcard width={36} height={36} />}
          title="Nenhum deck criado"
          description="Crie um deck para começar a adicionar flashcards."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {decks.map((deck) => (
            <Card key={deck.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{deck.nome}</CardTitle>
                  {deck.pendentes > 0 && <Badge variant="warning">{deck.pendentes} para revisar</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">
                  {deck._count.flashcards} cartões {deck.categoria && `• ${deck.categoria}`}
                </p>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Link href={`/app/flashcards/${deck.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Gerenciar
                </Link>
                {deck.pendentes > 0 && (
                  <Link href={`/app/flashcards/${deck.id}/revisar`} className={buttonVariants({ size: "sm" })}>
                    Revisar agora
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
