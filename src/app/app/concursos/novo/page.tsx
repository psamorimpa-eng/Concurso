import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ConcursoForm } from "../concurso-form";
import { criarConcursoAction } from "../actions";

export const metadata: Metadata = { title: "Novo concurso" };

export default function NovoConcursoPage() {
  return (
    <div className="max-w-xl">
      <Breadcrumbs items={[{ label: "Concursos", href: "/app/concursos" }, { label: "Novo" }]} />
      <h1 className="mt-2 text-2xl font-semibold">Cadastrar concurso</h1>
      <p className="mt-1 text-muted-foreground">Informe os dados básicos. Você poderá adicionar matérias em seguida.</p>

      <div className="mt-6">
        <ConcursoForm action={criarConcursoAction} submitLabel="Cadastrar e continuar" />
      </div>
    </div>
  );
}
