import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const ROTAS_ESTATICAS = [
  "",
  "/planos",
  "/ajuda",
  "/contato",
  "/privacidade",
  "/termos",
  "/cookies",
  "/conteudo",
  "/ferramentas",
  "/ferramentas/cronograma-de-estudos",
  "/ferramentas/ciclo-de-estudos",
  "/ferramentas/calculadora-de-horas",
  "/ferramentas/plano-de-revisao",
  "/ferramentas/edital-verticalizado",
  "/ferramentas/simulador-de-desempenho",
  "/login",
  "/registro",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const estaticas: MetadataRoute.Sitemap = ROTAS_ESTATICAS.map((rota) => ({
    url: `${APP_URL}${rota}`,
    lastModified: new Date(),
    changeFrequency: rota === "" ? "weekly" : "monthly",
    priority: rota === "" ? 1 : 0.7,
  }));

  let conteudos: MetadataRoute.Sitemap = [];
  try {
    const publicados = await prisma.conteudoPublico.findMany({
      where: { publicado: true },
      select: { slug: true, updatedAt: true },
    });
    conteudos = publicados.map((c) => ({
      url: `${APP_URL}/conteudo/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    }));
  } catch {
    // Banco pode estar indisponível durante o build; o sitemap ainda é gerado com as rotas estáticas.
  }

  return [...estaticas, ...conteudos];
}
