import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description: "Quais cookies o Aprova Plano utiliza e como você pode controlá-los.",
};

const COOKIES = [
  {
    nome: "aprova-plano-theme",
    tipo: "Essencial",
    finalidade: "Lembrar sua preferência de modo claro/escuro.",
    duracao: "Permanente (até ser alterado)",
  },
  {
    nome: "aprova-plano-cookie-consent",
    tipo: "Essencial",
    finalidade: "Registrar sua escolha de consentimento de cookies.",
    duracao: "Permanente (até ser alterado)",
  },
  {
    nome: "next-auth.session-token",
    tipo: "Essencial",
    finalidade: "Manter você autenticado com segurança.",
    duracao: "30 dias ou até logout",
  },
  {
    nome: "Analytics (opcional)",
    tipo: "Analítico",
    finalidade: "Entender uso agregado da plataforma para melhorá-la (respeitoso à privacidade, sem venda de dados).",
    duracao: "Conforme provedor configurado",
  },
];

export default function CookiesPage() {
  return (
    <article className="container max-w-3xl py-16">
      <h1 className="text-3xl font-bold">Política de Cookies</h1>
      <p className="mt-2 text-sm text-muted-foreground">Última atualização: 05 de agosto de 2026.</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/90">
        <p>
          Cookies são pequenos arquivos armazenados no seu navegador. Usamos cookies essenciais para
          o funcionamento da plataforma e, com sua permissão, cookies analíticos para entender como
          a plataforma é usada de forma agregada.
        </p>

        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="p-3">Cookie</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Finalidade</th>
                <th className="p-3">Duração</th>
              </tr>
            </thead>
            <tbody>
              {COOKIES.map((c) => (
                <tr key={c.nome} className="border-t border-border">
                  <td className="p-3 font-mono text-xs">{c.nome}</td>
                  <td className="p-3">{c.tipo}</td>
                  <td className="p-3">{c.finalidade}</td>
                  <td className="p-3">{c.duracao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p>
          Você pode gerenciar sua escolha a qualquer momento limpando os dados de navegação do seu
          navegador, o que fará com que o banner de consentimento apareça novamente. Cookies
          essenciais não podem ser desativados, pois são necessários para o funcionamento básico e
          seguro da plataforma (por exemplo, manter sua sessão autenticada).
        </p>
      </div>
    </article>
  );
}
