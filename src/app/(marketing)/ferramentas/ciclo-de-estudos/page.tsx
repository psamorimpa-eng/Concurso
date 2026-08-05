import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ToolCta } from "@/components/feature/tool-cta";

export const metadata: Metadata = {
  title: "Ciclo de estudos: o que é e como montar",
  description: "Entenda o método de ciclo de estudos e como distribuir matérias por peso e prioridade.",
  alternates: { canonical: "/ferramentas/ciclo-de-estudos" },
};

export default function CicloPage() {
  return (
    <article className="container max-w-3xl py-12">
      <Breadcrumbs items={[{ label: "Ferramentas", href: "/ferramentas" }, { label: "Ciclo de estudos" }]} />
      <h1 className="mt-4 text-3xl font-bold">O que é o ciclo de estudos e como montar o seu</h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/90">
        <p>
          O ciclo de estudos é uma sequência de matérias que se repete, em vez de um cronograma
          fixo por dia da semana. Você estuda a matéria 1 pelo tempo definido, depois passa para a
          matéria 2, e assim por diante — ao terminar a última, recomeça o ciclo.
        </p>

        <h2 className="text-xl font-semibold">Por que usar ciclo em vez de cronograma fixo?</h2>
        <p>
          O ciclo se adapta melhor a imprevistos: se você não conseguiu estudar em um dia, o ciclo
          simplesmente continua de onde parou, sem &ldquo;furos&rdquo; no cronograma.
        </p>

        <h2 className="text-xl font-semibold">Como definir o tempo de cada matéria</h2>
        <p>Duas variáveis principais decidem quanto tempo cada matéria recebe:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Peso:</strong> o quanto a matéria vale no edital (número de questões ou peso na
            nota final).
          </li>
          <li>
            <strong>Prioridade:</strong> o quanto você precisa evoluir nela (matérias mais fracas
            recebem prioridade mais alta).
          </li>
        </ul>
        <p>
          Matérias com peso alto e prioridade alta devem receber a maior fatia do seu tempo
          semanal. Matérias de peso baixo e que você já domina recebem menos tempo — mas nunca
          zero, para não esquecer o conteúdo.
        </p>

        <h2 className="text-xl font-semibold">Exemplo simples</h2>
        <p>
          Com 20 horas semanais, uma matéria de peso 3 e prioridade alta pode receber cerca de 8
          horas, enquanto uma de peso 1 e prioridade baixa recebe cerca de 2 horas — e assim por
          diante, proporcionalmente.
        </p>

        <h2 className="text-xl font-semibold">Replanejamento automático</h2>
        <p>
          Quando você atrasa em relação ao ciclo planejado, o ideal é redistribuir as horas
          pendentes priorizando primeiro as matérias de prioridade mais alta, para não perder o
          que é mais importante para a prova.
        </p>
      </div>

      <ToolCta>
        Use a calculadora de horas para simular a distribuição do seu ciclo, ou crie uma conta para
        gerar e acompanhar seu ciclo automaticamente.
      </ToolCta>
    </article>
  );
}
