import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { TextosManager } from "./textos-manager";

export const metadata: Metadata = { title: "Textos institucionais — Admin" };

export default async function AdminTextosPage() {
  const textos = await prisma.textoInstitucional.findMany({ orderBy: { chave: "asc" } });

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Textos institucionais</h1>
      <p className="text-muted-foreground text-sm">
        Textos editáveis exibidos em pontos da plataforma (referencie a chave onde for exibir).
      </p>
      <TextosManager textos={textos} />
    </div>
  );
}
