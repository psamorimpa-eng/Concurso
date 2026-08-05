import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ToolCta } from "@/components/feature/tool-cta";

export const metadata: Metadata = {
  title: "Plano de revisão: repetição espaçada em 24h, 7 e 30 dias",
  description: "Como funciona a repetição espaçada e por que revisar em 24 horas, 7 dias e 30 dias.",
  alternates: { canonical: "/ferramentas/plano-de-revisao" },
};

export default function PlanoRevisaoPage() {
  return (
    <article className="container max-w-3xl py-12">
      <Breadcrumbs items={[{ label: "Ferramentas", href: "/ferramentas" }, { label: "Plano de revisão" }]} />
      <h1 className="mt-4 text-3xl font-bold">Como montar um plano de revisão eficiente</h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/90">
        <p>
          A curva do esquecimento mostra que, sem revisão, esquecemos a maior parte do que
          estudamos em poucos dias. A repetição espaçada combate isso revisando o conteúdo em
          intervalos crescentes, exatamente quando estamos prestes a esquecê-lo.
        </p>

        <h2 className="text-xl font-semibold">O modelo 24h / 7 dias / 30 dias</h2>
        <p>Um plano simples e eficaz de revisão segue três etapas:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>24 horas depois:</strong> primeira revisão, ainda com o conteúdo fresco na memória.</li>
          <li><strong>7 dias depois:</strong> segunda revisão, reforçando o que ficou.</li>
          <li><strong>30 dias depois:</strong> terceira revisão, consolidando o conteúdo em memória de longo prazo.</li>
        </ul>
        <p>
          Depois da terceira etapa, você pode configurar intervalos próprios (60, 90, 120 dias) para
          conteúdos que já domina bem.
        </p>

        <h2 className="text-xl font-semibold">Fila de revisões</h2>
        <p>
          Em vez de decorar quando revisar cada assunto, use uma fila organizada por data: toda vez
          que você estuda algo novo, ele entra automaticamente na fila com a próxima data de
          revisão calculada.
        </p>

        <h2 className="text-xl font-semibold">O que fazer com revisões atrasadas</h2>
        <p>
          Revisões atrasadas não devem ser ignoradas — mas também não precisam travar seu
          cronograma. Priorize revisar o conteúdo mais antigo primeiro e, se o acúmulo for grande,
          concentre-se nas matérias de maior peso no edital.
        </p>

        <h2 className="text-xl font-semibold">Flashcards e repetição espaçada avançada</h2>
        <p>
          Para memorização de detalhes (datas, artigos de lei, fórmulas), flashcards com repetição
          espaçada adaptativa (algoritmo SM-2) ajustam automaticamente o intervalo de cada cartão
          conforme você acerta ou erra.
        </p>
      </div>

      <ToolCta>
        No Aprova Plano, cada sessão de estudo pode gerar automaticamente sua fila de revisões em
        24h, 7 e 30 dias.
      </ToolCta>
    </article>
  );
}
