import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ajuda e Perguntas Frequentes",
  description: "Tire suas dúvidas sobre o Aprova Plano: planos, revisões, simulados, Aprova IA e mais.",
};

const FAQ = [
  {
    pergunta: "O Aprova Plano é gratuito?",
    resposta:
      "Sim. O plano Grátis permite cadastrar 1 concurso, usar o cronômetro, metas e o dashboard básico, sem prazo de teste e sem exigir cartão de crédito.",
  },
  {
    pergunta: "Como funciona o sistema de revisões?",
    resposta:
      "Ao concluir uma sessão de estudo, você pode agendar revisões automáticas em 24 horas, 7 dias e 30 dias — ou definir um intervalo próprio. As revisões pendentes aparecem em uma fila organizada por data.",
  },
  {
    pergunta: "O que é o ciclo de estudos?",
    resposta:
      "É a distribuição das suas horas semanais disponíveis entre as matérias do seu concurso, considerando o peso (importância no edital) e a prioridade que você definir. Se você atrasar, o sistema pode replanejar automaticamente as horas restantes.",
  },
  {
    pergunta: "A Aprova IA substitui um professor?",
    resposta:
      "Não. A Aprova IA é um apoio para explicar conteúdos, criar questões de treino e organizar resumos, mas não substitui professores, cursos ou fontes oficiais. Sempre confira informações importantes em fontes oficiais.",
  },
  {
    pergunta: "As questões geradas pela IA são questões oficiais de banca?",
    resposta:
      "Não. As questões criadas pela Aprova IA são inéditas, geradas para fins de treino, e são identificadas claramente como conteúdo produzido por inteligência artificial.",
  },
  {
    pergunta: "Meus dados de estudo são visíveis para outras pessoas?",
    resposta:
      "Não. Seus dados de estudo são privados por padrão. Rankings, desafios e comparações entre usuários são opcionais e exigem seu consentimento explícito.",
  },
  {
    pergunta: "Como excluo minha conta?",
    resposta:
      "Acesse Configurações → Minha conta → Excluir conta. A exclusão remove seus dados pessoais conforme nossa Política de Privacidade.",
  },
  {
    pergunta: "Posso exportar meus dados?",
    resposta:
      "Sim. Em Configurações → Meus dados, você pode exportar um arquivo com todos os seus dados de estudo a qualquer momento.",
  },
  {
    pergunta: "O que acontece se eu ficar atrasado no meu plano de estudos?",
    resposta:
      "O sistema identifica o atraso e redistribui automaticamente as horas pendentes entre as matérias, priorizando as de maior prioridade, para ajudar você a recuperar o ritmo.",
  },
  {
    pergunta: "Como funciona o plano Professor?",
    resposta:
      "O plano Professor permite criar turmas, acompanhar alunos, definir metas coletivas e gerar relatórios de desempenho, além de todos os recursos do plano Premium.",
  },
];

export default function AjudaPage() {
  return (
    <div className="container max-w-3xl py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map((item) => ({
              "@type": "Question",
              name: item.pergunta,
              acceptedAnswer: { "@type": "Answer", text: item.resposta },
            })),
          }),
        }}
      />

      <h1 className="text-3xl font-bold">Ajuda e Perguntas Frequentes</h1>
      <p className="mt-2 text-muted-foreground">
        Não encontrou o que precisa? Fale com a gente na{" "}
        <a href="/contato" className="underline">
          página de contato
        </a>
        .
      </p>

      <div className="mt-8 space-y-3">
        {FAQ.map((item) => (
          <details key={item.pergunta} className="rounded-lg border border-border p-4">
            <summary className="cursor-pointer font-medium">{item.pergunta}</summary>
            <p className="mt-2 text-sm text-muted-foreground">{item.resposta}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
