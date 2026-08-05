import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ToolCta } from "@/components/feature/tool-cta";

export const metadata: Metadata = {
  title: "Cronograma de estudos para concursos",
  description: "Como montar um cronograma de estudos realista para concursos públicos, passo a passo.",
  alternates: { canonical: "/ferramentas/cronograma-de-estudos" },
};

export default function CronogramaPage() {
  return (
    <article className="container max-w-3xl py-12">
      <Breadcrumbs items={[{ label: "Ferramentas", href: "/ferramentas" }, { label: "Cronograma de estudos" }]} />
      <h1 className="mt-4 text-3xl font-bold">Como montar um cronograma de estudos para concursos</h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/90">
        <p>
          Um cronograma de estudos organiza <strong>quando</strong> você vai estudar cada matéria.
          Ele é diferente do ciclo de estudos (que organiza a <strong>ordem</strong> e o{" "}
          <strong>tempo por matéria</strong>) — os dois trabalham juntos.
        </p>

        <h2 className="text-xl font-semibold">Passo 1 — Mapeie sua disponibilidade real</h2>
        <p>
          Liste os dias da semana e quantas horas você realmente tem disponíveis em cada um,
          considerando trabalho, deslocamento e descanso. Cronogramas otimistas demais são a
          principal causa de atraso.
        </p>

        <h2 className="text-xl font-semibold">Passo 2 — Defina blocos de estudo</h2>
        <p>
          Blocos de 25 a 50 minutos com pausas curtas (técnica pomodoro) costumam manter o foco
          melhor do que sessões muito longas sem pausa.
        </p>

        <h2 className="text-xl font-semibold">Passo 3 — Reserve tempo para revisão</h2>
        <p>
          Sem revisão, o conteúdo estudado é esquecido rapidamente. Reserve pelo menos 20% do seu
          tempo semanal só para revisar o que já foi estudado.
        </p>

        <h2 className="text-xl font-semibold">Passo 4 — Deixe espaço para imprevistos</h2>
        <p>
          Um cronograma 100% ocupado quebra no primeiro imprevisto. Deixe folgas propositais que
          podem ser usadas para recuperar atrasos.
        </p>

        <h2 className="text-xl font-semibold">Passo 5 — Revise e ajuste toda semana</h2>
        <p>
          Cronograma não é estático. Toda semana, compare o planejado com o realizado e ajuste o
          próximo ciclo — de preferência priorizando as matérias de maior peso e prioridade no
          edital.
        </p>
      </div>

      <ToolCta>
        O Aprova Plano gera seu ciclo de estudos automaticamente a partir da sua disponibilidade
        semanal e replaneja sozinho quando você atrasa.
      </ToolCta>
    </article>
  );
}
