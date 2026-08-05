import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Planos",
  description: "Conheça os planos Grátis, Premium e Professor do Aprova Plano.",
};

const PLANOS = [
  {
    id: "GRATIS",
    nome: "Grátis",
    preco: "R$ 0",
    periodo: "para sempre",
    destaque: false,
    descricao: "Para começar a organizar seus estudos sem custo algum.",
    recursos: [
      "1 concurso cadastrado",
      "Cronômetro e pomodoro",
      "Metas e dashboard básico",
      "Edital verticalizado",
      "Aprova IA com limite diário",
    ],
    cta: "Criar conta grátis",
    href: "/registro",
  },
  {
    id: "PREMIUM",
    nome: "Premium",
    preco: "R$ 19,90",
    periodo: "/mês (simulado)",
    destaque: true,
    descricao: "Para quem quer usar todos os recursos de estudo sem limites.",
    recursos: [
      "Concursos ilimitados",
      "Simulados completos",
      "Revisões avançadas e flashcards",
      "Relatórios de desempenho",
      "Aprova IA com limites ampliados e geração de imagens",
      "Trilhas gamificadas completas",
    ],
    cta: "Assinar Premium",
    href: "/registro?plano=premium",
  },
  {
    id: "PROFESSOR",
    nome: "Professor",
    preco: "R$ 49,90",
    periodo: "/mês (simulado)",
    destaque: false,
    descricao: "Para professores acompanharem turmas de alunos.",
    recursos: [
      "Tudo do plano Premium",
      "Turmas e alunos",
      "Metas e relatórios por turma",
      "Geração de materiais e listas de exercícios com IA",
      "Análise coletiva de desempenho",
    ],
    cta: "Assinar Professor",
    href: "/registro?plano=professor",
  },
];

export default function PlanosPage() {
  return (
    <div className="container py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold">Planos para todo momento dos seus estudos</h1>
        <p className="mt-3 text-muted-foreground">
          Comece grátis. Evolua para o Premium quando precisar de simulados, revisões avançadas e
          flashcards ilimitados.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {PLANOS.map((plano) => (
          <Card key={plano.id} className={plano.destaque ? "border-primary shadow-md" : undefined}>
            <CardHeader>
              {plano.destaque && <Badge className="w-fit">Mais popular</Badge>}
              <CardTitle>{plano.nome}</CardTitle>
              <CardDescription>{plano.descricao}</CardDescription>
              <p className="pt-2">
                <span className="text-3xl font-bold">{plano.preco}</span>{" "}
                <span className="text-sm text-muted-foreground">{plano.periodo}</span>
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {plano.recursos.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <span aria-hidden="true">✓</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Link
                href={plano.href}
                className={buttonVariants({ className: "w-full", variant: plano.destaque ? "default" : "outline" })}
              >
                {plano.cta}
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-muted-foreground">
        Nesta versão, a cobrança dos planos Premium e Professor é <strong>simulada</strong> — nenhum
        pagamento real é processado. A camada de billing já está preparada para integração futura
        com Mercado Pago, Stripe, Asaas ou outro provedor, sem custo obrigatório enquanto isso não
        acontecer.
      </p>
    </div>
  );
}
