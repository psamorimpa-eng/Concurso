import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Termos e condições de uso da plataforma Aprova Plano.",
};

export default function TermosPage() {
  return (
    <article className="container max-w-3xl py-16">
      <h1 className="text-3xl font-bold">Termos de Uso</h1>
      <p className="mt-2 text-sm text-muted-foreground">Última atualização: 05 de agosto de 2026.</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-foreground/90">
        <section>
          <h2 className="text-xl font-semibold">1. Aceitação dos termos</h2>
          <p className="mt-2">
            Ao criar uma conta no Aprova Plano, você concorda com estes Termos de Uso e com a nossa
            Política de Privacidade. Se você não concordar, não utilize a plataforma.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">2. Descrição do serviço</h2>
          <p className="mt-2">
            O Aprova Plano é uma ferramenta de organização de estudos para concursos públicos.{" "}
            <strong>A plataforma não garante aprovação em concursos públicos</strong> e não substitui
            professores, cursos preparatórios, livros ou fontes oficiais.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">3. Conta de usuário</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Você é responsável por manter a confidencialidade da sua senha.</li>
            <li>Informações de cadastro devem ser verdadeiras e atualizadas.</li>
            <li>É proibido compartilhar sua conta com terceiros ou criar contas falsas.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">4. Conteúdo do usuário e direitos autorais</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Você mantém a titularidade sobre questões, anotações e materiais que cadastrar.</li>
            <li>
              É proibido reproduzir bancos de questões protegidos por direitos autorais sem
              autorização da banca ou instituição responsável.
            </li>
            <li>Você é responsável por garantir que possui autorização para enviar qualquer material.</li>
            <li>Não compartilhamos seus materiais privados com outros usuários.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">5. Uso da Aprova IA</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Conteúdos gerados por inteligência artificial podem conter erros e devem ser conferidos em fontes oficiais.</li>
            <li>Questões geradas pela IA são inéditas e não correspondem a questões oficiais de bancas examinadoras.</li>
            <li>É proibido usar a Aprova IA para fraude acadêmica, cola em provas em andamento ou geração de conteúdo ilegal, ofensivo ou enganoso.</li>
            <li>O uso da IA está sujeito a limites diários conforme o plano contratado.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">6. Planos e cobrança</h2>
          <p className="mt-2">
            O plano Grátis é permanente e gratuito. Os planos Premium e Professor, quando cobrados,
            terão preço e condições informados antes da contratação. Nesta versão inicial, a
            cobrança está <strong>simulada</strong> e nenhum valor é debitado automaticamente sem
            sua autorização explícita.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">7. Uso aceitável</h2>
          <p className="mt-2">É proibido usar a plataforma para:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Violar leis ou direitos de terceiros;</li>
            <li>Tentar acessar dados de outros usuários sem autorização;</li>
            <li>Sobrecarregar deliberadamente a infraestrutura (ataques de negação de serviço, scraping abusivo);</li>
            <li>Distribuir malware ou conteúdo malicioso.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">8. Cancelamento e exclusão de conta</h2>
          <p className="mt-2">
            Você pode excluir sua conta a qualquer momento nas configurações. A exclusão remove seus
            dados pessoais conforme descrito na Política de Privacidade.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">9. Limitação de responsabilidade</h2>
          <p className="mt-2">
            A plataforma é fornecida &ldquo;como está&rdquo;. Não garantimos resultados específicos em
            concursos, disponibilidade ininterrupta do serviço ou ausência total de erros no
            conteúdo gerado por IA.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">10. Alterações destes termos</h2>
          <p className="mt-2">
            Podemos atualizar estes termos periodicamente. Mudanças relevantes serão comunicadas
            dentro da plataforma.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">11. Contato</h2>
          <p className="mt-2">
            Dúvidas sobre estes termos podem ser enviadas pela nossa{" "}
            <a className="underline" href="/contato">
              página de contato
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
