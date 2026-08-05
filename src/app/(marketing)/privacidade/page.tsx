import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Como o Aprova Plano coleta, usa, armazena e protege seus dados pessoais.",
};

export default function PrivacidadePage() {
  return (
    <article className="container max-w-3xl py-16 prose-headings:font-semibold">
      <h1 className="text-3xl font-bold">Política de Privacidade</h1>
      <p className="mt-2 text-sm text-muted-foreground">Última atualização: 05 de agosto de 2026.</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-foreground/90">
        <section>
          <h2 className="text-xl font-semibold">1. Quem somos</h2>
          <p className="mt-2">
            O Aprova Plano é uma plataforma de estudos para concursos públicos. Esta política
            explica como tratamos os dados pessoais dos usuários, em conformidade com a Lei Geral
            de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">2. Dados que coletamos</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Dados de cadastro: nome, e-mail e senha (armazenada com hash seguro, nunca em texto puro).</li>
            <li>Dados de uso: concursos, matérias, sessões de estudo, questões, simulados, flashcards e progresso.</li>
            <li>Dados técnicos: endereço IP, tipo de dispositivo e navegador, apenas para segurança e diagnóstico.</li>
            <li>
              Conteúdo enviado à Aprova IA: mensagens de chat, questões próprias e, quando autorizado,
              arquivos anexados. Esses dados nunca são compartilhados com outros usuários.
            </li>
          </ul>
          <p className="mt-2">
            Seguimos o princípio de <strong>minimização de dados</strong>: coletamos apenas o
            necessário para o funcionamento da plataforma.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">3. Como usamos seus dados</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Fornecer e melhorar as funcionalidades da plataforma.</li>
            <li>Gerar suas estatísticas de desempenho, revisões e recomendações.</li>
            <li>Enviar notificações relacionadas à sua rotina de estudos (revisões, avisos do sistema).</li>
            <li>Garantir a segurança da conta e prevenir abusos (rate limiting, auditoria).</li>
            <li>Métricas agregadas e anônimas de produto (analytics respeitoso à privacidade).</li>
          </ul>
          <p className="mt-2">
            Seus dados de estudo são <strong>privados por padrão</strong>. Comparações com outros
            usuários e rankings só usam seus dados se você der consentimento explícito.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">4. Base legal</h2>
          <p className="mt-2">
            Tratamos seus dados com base na execução do contrato de uso da plataforma (art. 7º, V,
            LGPD), no seu consentimento (art. 7º, I) para funcionalidades opcionais como comparação
            entre usuários e cookies não essenciais, e no legítimo interesse (art. 7º, IX) para
            segurança e prevenção a fraudes.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">5. Compartilhamento de dados</h2>
          <p className="mt-2">
            Não vendemos dados pessoais. Podemos compartilhar dados estritamente necessários com
            provedores de infraestrutura (hospedagem, banco de dados, e-mail transacional), sempre
            sob contrato e obrigação de confidencialidade.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">6. Inteligência artificial (Aprova IA)</h2>
          <p className="mt-2">
            O conteúdo enviado à Aprova IA é processado para gerar respostas, questões, resumos e
            imagens educativas. Conversas ficam associadas apenas à sua conta e não são usadas para
            identificar você publicamente. Você pode excluir seu histórico de conversas e memórias
            da IA a qualquer momento, nas configurações da sua conta.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">7. Seus direitos (LGPD)</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Confirmar a existência de tratamento e acessar seus dados.</li>
            <li>Corrigir dados incompletos, inexatos ou desatualizados.</li>
            <li>Exportar seus dados em formato legível (disponível em Configurações → Meus dados).</li>
            <li>Excluir sua conta e os dados associados a qualquer momento.</li>
            <li>Revogar consentimentos concedidos (cookies não essenciais, comparação entre usuários).</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">8. Retenção e backups</h2>
          <p className="mt-2">
            Mantemos seus dados enquanto sua conta estiver ativa. Após a exclusão da conta, os dados
            pessoais são removidos em até 30 dias, exceto quando a lei exigir retenção por prazo
            maior (ex.: obrigações fiscais). Backups são realizados periodicamente e retidos por até
            30 dias, apenas para recuperação de desastres.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">9. Segurança</h2>
          <p className="mt-2">
            Utilizamos hash seguro de senhas, controle de acesso por função, validação de dados,
            proteção contra XSS/CSRF/SQL injection e logs de auditoria para ações administrativas.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">10. Contato</h2>
          <p className="mt-2">
            Dúvidas sobre privacidade podem ser enviadas pela nossa{" "}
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
