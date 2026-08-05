import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Ferramentas gratuitas para concurseiros",
  description: "Cronograma de estudos, ciclo de estudos, calculadora de horas, plano de revisão, edital verticalizado e simulador de desempenho.",
};

const FERRAMENTAS = [
  { href: "/ferramentas/cronograma-de-estudos", titulo: "Cronograma de estudos", desc: "Como montar um cronograma realista para seu concurso." },
  { href: "/ferramentas/ciclo-de-estudos", titulo: "Ciclo de estudos", desc: "Entenda o método de ciclo e como distribuir matérias por peso e prioridade." },
  { href: "/ferramentas/calculadora-de-horas", titulo: "Calculadora de horas", desc: "Calcule como distribuir suas horas semanais entre as matérias." },
  { href: "/ferramentas/plano-de-revisao", titulo: "Plano de revisão", desc: "Como funciona a repetição espaçada em 24h, 7 e 30 dias." },
  { href: "/ferramentas/edital-verticalizado", titulo: "Edital verticalizado", desc: "O que é e como montar o seu edital verticalizado." },
  { href: "/ferramentas/simulador-de-desempenho", titulo: "Simulador de desempenho", desc: "Como simular sua nota final e distância da nota de corte." },
];

export default function FerramentasPage() {
  return (
    <div className="container py-16">
      <h1 className="text-3xl font-bold">Ferramentas gratuitas para concurseiros</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Conteúdo e calculadoras gratuitas — sem necessidade de cadastro — para te ajudar a planejar
        seus estudos.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FERRAMENTAS.map((f) => (
          <Link key={f.href} href={f.href}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader>
                <CardTitle className="text-base">{f.titulo}</CardTitle>
                <CardDescription>{f.desc}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
