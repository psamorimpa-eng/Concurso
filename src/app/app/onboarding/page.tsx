import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = { title: "Bem-vindo(a)" };

const OPCOES = [
  {
    href: "/app/concursos/novo",
    titulo: "Começar do zero",
    desc: "Cadastre seu concurso e matérias — vamos organizar uma sequência recomendada de estudos, começando pelos fundamentos.",
    icone: "🌱",
  },
  {
    href: "/app/nivelamento",
    titulo: "Fazer teste de nivelamento",
    desc: "Responda um teste adaptativo para estimarmos seu nível em cada matéria e sugerirmos por onde começar.",
    icone: "🎯",
  },
  {
    href: "/app/concursos",
    titulo: "Selecionar um concurso específico",
    desc: "Já sabe qual concurso vai prestar? Cadastre os dados e o edital verticalizado.",
    icone: "📋",
  },
  {
    href: "/app/dashboard",
    titulo: "Estudar sem concurso definido",
    desc: "Explore a plataforma livremente. Você pode cadastrar um concurso quando quiser.",
    icone: "🧭",
  },
];

export default async function OnboardingPage() {
  const user = await requireUser();
  const temConcurso = (await prisma.concurso.count({ where: { userId: user.id } })) > 0;
  if (temConcurso) redirect("/app/dashboard");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold">Bem-vindo(a) ao Aprova Plano!</h1>
      <p className="mt-1 text-muted-foreground">Como você quer começar seus estudos?</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {OPCOES.map((opcao) => (
          <Link key={opcao.href} href={opcao.href}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader>
                <span className="text-2xl" aria-hidden="true">
                  {opcao.icone}
                </span>
                <CardTitle className="text-base">{opcao.titulo}</CardTitle>
                <CardDescription>{opcao.desc}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/app/dashboard" className="underline">
          Pular por enquanto
        </Link>
      </p>
    </div>
  );
}
