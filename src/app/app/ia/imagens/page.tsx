import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Imagens geradas" };

export default async function ImagensGeradasPage() {
  const user = await requireUser();
  const imagens = await prisma.imagemGerada.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 40,
  });

  return (
    <div className="max-w-4xl">
      <Breadcrumbs items={[{ label: "Aprova IA", href: "/app/ia" }, { label: "Imagens geradas" }]} />
      <h1 className="mt-2 text-2xl font-semibold">Imagens educativas geradas</h1>
      <p className="text-muted-foreground">Diagramas e esquemas gerados por IA — sempre identificados como conteúdo de IA.</p>

      {imagens.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="Nenhuma imagem gerada ainda" description="Use o botão “Gerar imagem” no chat da Aprova IA." />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {imagens.map((img) => (
            <Card key={img.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{img.titulo}</p>
                  <Badge variant="outline">{img.tipo.replace(/_/g, " ")}</Badge>
                </div>
                <div
                  className="mt-2 overflow-hidden rounded-lg border border-border bg-white"
                  // eslint-disable-next-line react/no-danger
                  dangerouslySetInnerHTML={{ __html: img.svgConteudo }}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
