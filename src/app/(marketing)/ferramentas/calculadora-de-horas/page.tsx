import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ToolCta } from "@/components/feature/tool-cta";
import { CalculadoraHoras } from "./calculadora";

export const metadata: Metadata = {
  title: "Calculadora de horas de estudo",
  description: "Calcule gratuitamente como distribuir suas horas semanais de estudo entre as matérias do seu concurso.",
  alternates: { canonical: "/ferramentas/calculadora-de-horas" },
};

export default function CalculadoraPage() {
  return (
    <article className="container max-w-3xl py-12">
      <Breadcrumbs items={[{ label: "Ferramentas", href: "/ferramentas" }, { label: "Calculadora de horas" }]} />
      <h1 className="mt-4 text-3xl font-bold">Calculadora de horas de estudo</h1>
      <p className="mt-2 text-muted-foreground">
        Informe suas horas disponíveis por semana e o peso/prioridade de cada matéria. A
        calculadora distribui o tempo automaticamente — o mesmo algoritmo usado no ciclo de
        estudos do Aprova Plano.
      </p>

      <div className="mt-8">
        <CalculadoraHoras />
      </div>

      <ToolCta>
        Crie uma conta para salvar essa distribuição, registrar suas sessões de estudo e acompanhar
        o quanto você realmente cumpriu do planejado.
      </ToolCta>
    </article>
  );
}
