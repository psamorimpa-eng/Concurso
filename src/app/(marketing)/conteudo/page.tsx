import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Central de Conteúdo",
  description: "Guias gratuitos sobre como montar ciclo de estudos, revisar e analisar edital.",
};

export const revalidate = 3600;

export default async function ConteudoPage() {
  const conteudos = await prisma.conteudoPublico.findMany({
    where: { publicado: true },
    orderBy: { publicadoEm: "desc" },
  });

  return (
    <div className="container py-16">
      <h1 className="text-3xl font-bold">Central de Conteúdo</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Guias gratuitos para te ajudar a estudar melhor: como montar um ciclo de estudos, como
        revisar com repetição espaçada e como analisar um edital verticalizado.
      </p>

      {conteudos.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Nenhum conteúdo publicado ainda"
            description="Em breve publicaremos guias gratuitos sobre técnicas de estudo para concursos."
          />
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {conteudos.map((c) => (
            <Link key={c.id} href={`/conteudo/${c.slug}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <Badge variant="outline" className="w-fit capitalize">
                    {c.categoria}
                  </Badge>
                  <CardTitle className="text-base">{c.titulo}</CardTitle>
                  <CardDescription>{c.resumo}</CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  {c.publicadoEm && formatDate(c.publicadoEm)}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
