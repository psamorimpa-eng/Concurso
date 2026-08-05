import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ToolCta } from "@/components/feature/tool-cta";

export const metadata: Metadata = {
  title: "Simulador de desempenho e nota de corte",
  description: "Entenda como simular sua nota final, aplicar pesos e critérios eliminatórios, e comparar com notas de corte históricas.",
  alternates: { canonical: "/ferramentas/simulador-de-desempenho" },
};

export default function SimuladorDesempenhoPage() {
  return (
    <article className="container max-w-3xl py-12">
      <Breadcrumbs items={[{ label: "Ferramentas", href: "/ferramentas" }, { label: "Simulador de desempenho" }]} />
      <h1 className="mt-4 text-3xl font-bold">Como simular seu desempenho e sua distância da nota de corte</h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/90">
        <p>
          Um simulador de desempenho estima sua nota final a partir do seu número de acertos por
          matéria, aplicando os pesos definidos no edital, critérios eliminatórios e, quando
          houver, notas de redação ou títulos.
        </p>

        <h2 className="text-xl font-semibold">Como o cálculo funciona</h2>
        <p>
          Para cada matéria, calcula-se o percentual de acerto multiplicado pelo peso da matéria.
          A soma de todas as matérias, mais redação e títulos quando aplicável, forma a nota final
          estimada.
        </p>

        <h2 className="text-xl font-semibold">Critérios eliminatórios</h2>
        <p>
          Muitos concursos exigem um número mínimo de acertos em determinadas matérias
          (frequentemente Português e a matéria específica do cargo). Errar abaixo desse mínimo
          elimina o candidato, independentemente da nota total — por isso o simulador deve
          verificar isso separadamente da nota final.
        </p>

        <h2 className="text-xl font-semibold">Comparando com a nota de corte</h2>
        <p>
          Notas de corte variam entre concursos, regiões, cargos e anos — elas nunca são garantidas
          para a próxima edição. Ainda assim, comparar sua nota simulada com cortes históricos
          ajuda a entender se você está perto ou longe do patamar necessário.
        </p>

        <h2 className="text-xl font-semibold">Cenários conservador, provável e otimista</h2>
        <p>
          Em vez de confiar em um único número, é mais realista simular três cenários com variação
          para cima e para baixo da sua nota estimada — isso dá uma ideia de faixa, não de certeza.
        </p>

        <p className="rounded-lg border border-warning/30 bg-warning/10 p-4 text-warning">
          Toda simulação é uma estimativa estatística e não garante classificação ou aprovação.
          Notas de corte podem variar entre concursos, regiões, cargos, modalidades e anos.
        </p>
      </div>

      <ToolCta>
        No Aprova Plano você pode simular cenários, salvar comparações e ver o impacto de melhorar
        cada matéria na sua nota final.
      </ToolCta>
    </article>
  );
}
