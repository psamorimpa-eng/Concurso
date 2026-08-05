import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ConteudoManager } from "./conteudo-manager";

export const metadata: Metadata = { title: "Conteúdo — Admin" };

export default async function AdminConteudoPage() {
  const conteudos = await prisma.conteudoPublico.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Conteúdo público</h1>
      <ConteudoManager conteudos={conteudos} />
    </div>
  );
}
