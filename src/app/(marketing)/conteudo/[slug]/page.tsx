import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { SimpleMarkdown } from "@/components/feature/simple-markdown";
import { formatDate } from "@/lib/utils";

export const revalidate = 3600;

export async function generateStaticParams() {
  // Se o banco não estiver acessível durante o build (ex: primeiro deploy),
  // as páginas são geradas sob demanda em vez de falhar o build inteiro.
  try {
    const conteudos = await prisma.conteudoPublico.findMany({
      where: { publicado: true },
      select: { slug: true },
    });
    return conteudos.map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

async function getConteudo(slug: string) {
  return prisma.conteudoPublico.findFirst({ where: { slug, publicado: true } });
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const conteudo = await getConteudo(params.slug);
  if (!conteudo) return {};
  return {
    title: conteudo.titulo,
    description: conteudo.resumo,
    alternates: { canonical: `/conteudo/${conteudo.slug}` },
    openGraph: { type: "article", title: conteudo.titulo, description: conteudo.resumo },
  };
}

export default async function ConteudoDetalhePage({ params }: { params: { slug: string } }) {
  const conteudo = await getConteudo(params.slug);
  if (!conteudo) notFound();

  return (
    <article className="container max-w-3xl py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: conteudo.titulo,
            description: conteudo.resumo,
            datePublished: conteudo.publicadoEm?.toISOString(),
            dateModified: conteudo.updatedAt.toISOString(),
          }),
        }}
      />

      <Breadcrumbs items={[{ label: "Conteúdo", href: "/conteudo" }, { label: conteudo.titulo }]} />

      <h1 className="mt-4 text-3xl font-bold">{conteudo.titulo}</h1>
      {conteudo.publicadoEm && (
        <p className="mt-2 text-sm text-muted-foreground">Publicado em {formatDate(conteudo.publicadoEm)}</p>
      )}

      <div className="mt-8">
        <SimpleMarkdown content={conteudo.corpoMdx} />
      </div>
    </article>
  );
}
