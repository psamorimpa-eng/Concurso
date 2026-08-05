import Link from "next/link";
import { Logo } from "@/components/layout/logo";

const COLUNAS = [
  {
    titulo: "Produto",
    links: [
      { href: "/planos", label: "Planos" },
      { href: "/ferramentas", label: "Ferramentas gratuitas" },
      { href: "/conteudo", label: "Central de conteúdo" },
      { href: "/ajuda", label: "Ajuda" },
    ],
  },
  {
    titulo: "Ferramentas",
    links: [
      { href: "/ferramentas/cronograma-de-estudos", label: "Cronograma de estudos" },
      { href: "/ferramentas/ciclo-de-estudos", label: "Ciclo de estudos" },
      { href: "/ferramentas/calculadora-de-horas", label: "Calculadora de horas" },
      { href: "/ferramentas/edital-verticalizado", label: "Edital verticalizado" },
    ],
  },
  {
    titulo: "Institucional",
    links: [
      { href: "/contato", label: "Contato" },
      { href: "/privacidade", label: "Política de privacidade" },
      { href: "/termos", label: "Termos de uso" },
      { href: "/cookies", label: "Cookies" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container grid gap-10 py-12 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Plataforma de estudos para concursos públicos: matérias, metas, revisões, simulados,
            questões e a Aprova IA para te ajudar todos os dias.
          </p>
        </div>

        {COLUNAS.map((coluna) => (
          <div key={coluna.titulo}>
            <h3 className="text-sm font-semibold">{coluna.titulo}</h3>
            <ul className="mt-3 space-y-2">
              {coluna.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border py-6">
        <div className="container flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Aprova Plano. Todos os direitos reservados.</p>
          <p>Feito para quem estuda para concursos públicos no Brasil.</p>
        </div>
      </div>
    </footer>
  );
}
