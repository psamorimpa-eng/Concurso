import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ToolCta } from "@/components/feature/tool-cta";

export const metadata: Metadata = {
  title: "Edital verticalizado: o que é e como montar",
  description: "Aprenda o que é edital verticalizado e como usá-lo para acompanhar seu progresso item por item.",
  alternates: { canonical: "/ferramentas/edital-verticalizado" },
};

export default function EditalVerticalizadoPage() {
  return (
    <article className="container max-w-3xl py-12">
      <Breadcrumbs items={[{ label: "Ferramentas", href: "/ferramentas" }, { label: "Edital verticalizado" }]} />
      <h1 className="mt-4 text-3xl font-bold">O que é edital verticalizado e como montar o seu</h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/90">
        <p>
          Edital verticalizado é o conteúdo programático do edital reorganizado item por item, em
          formato de lista ou tabela, para que você consiga marcar o progresso de cada tópico
          individualmente — em vez de enxergar apenas o &ldquo;bloco&rdquo; da matéria inteira.
        </p>

        <h2 className="text-xl font-semibold">Por que verticalizar o edital?</h2>
        <p>
          Um edital tradicional lista &ldquo;Direito Administrativo: atos administrativos, licitações,
          contratos...&rdquo; como um bloco só. Verticalizado, cada um desses vira um item separado, com
          seu próprio status de progresso — o que deixa muito mais claro o que falta estudar.
        </p>

        <h2 className="text-xl font-semibold">Como montar o seu</h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>Copie o conteúdo programático do edital, matéria por matéria.</li>
          <li>Quebre cada linha do edital em itens individuais (um tópico por linha).</li>
          <li>Para cada item, defina uma prioridade (alta, média, baixa).</li>
          <li>Ao estudar, marque o status: não iniciado, estudando, revisado ou dominado.</li>
          <li>Acompanhe o percentual concluído por matéria e no edital como um todo.</li>
        </ol>

        <h2 className="text-xl font-semibold">Dica</h2>
        <p>
          Use o campo de observações para anotar fontes específicas (lei, artigo, página do livro)
          usadas em cada item — isso ajuda muito na hora da revisão.
        </p>
      </div>

      <ToolCta>
        Cadastre seu concurso no Aprova Plano e monte o edital verticalizado com status, percentual
        e prioridade por item.
      </ToolCta>
    </article>
  );
}
