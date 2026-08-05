import Link from "next/link";
import type { Metadata } from "next";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Organize seus estudos para concursos públicos",
  description:
    "Plano de estudos, ciclo, revisões espaçadas, simulados, questões, flashcards e a Aprova IA. Comece grátis e evolua no seu ritmo.",
};

const MODULOS = [
  { titulo: "Cadastro do concurso", desc: "Órgão, cargo, banca, data, edital, matérias, peso e prioridade.", icone: "📋" },
  { titulo: "Plano de estudo", desc: "Disponibilidade semanal, ciclo de estudos e metas com replanejamento automático.", icone: "🗓️" },
  { titulo: "Sessões de estudo", desc: "Cronômetro e pomodoro com registro de duração, dificuldade e observações.", icone: "⏱️" },
  { titulo: "Revisões", desc: "Fila de revisão em 24h, 7 e 30 dias — ou no intervalo que você escolher.", icone: "🔁" },
  { titulo: "Questões", desc: "Cadastro manual, importação, filtros, caderno de erros e favoritos.", icone: "❓" },
  { titulo: "Simulados", desc: "Tempo, número de questões, resultado, ranking privado e evolução por matéria.", icone: "📝" },
  { titulo: "Flashcards", desc: "Criação manual, repetição espaçada, categorias e importação em CSV.", icone: "🗂️" },
  { titulo: "Dashboard", desc: "Horas líquidas, questões, acertos, metas, atrasos e consistência.", icone: "📊" },
  { titulo: "Edital verticalizado", desc: "Itens, status, percentual concluído, prioridade e observações.", icone: "✅" },
  { titulo: "Comunidade opcional", desc: "Grupos, metas e desafios — sem exposição obrigatória.", icone: "👥" },
  { titulo: "Aprova IA", desc: "Tutor virtual: explica conteúdos, cria questões, resumos e flashcards.", icone: "🤖" },
  { titulo: "Trilhas gamificadas", desc: "Nivelamento, trilhas, XP, sequência de estudos e conquistas.", icone: "🎮" },
];

export default function LandingPage() {
  return (
    <>
      <section className="border-b border-border bg-gradient-to-b from-accent/40 to-transparent">
        <div className="container flex flex-col items-center gap-6 py-20 text-center">
          <Badge variant="outline">Grátis para começar — sem cartão de crédito</Badge>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Organize seus estudos para concursos públicos em um só lugar
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Plano de estudos, ciclo, revisões espaçadas, simulados, questões, flashcards e a{" "}
            <strong>Aprova IA</strong> para te ajudar a entender o conteúdo. Tudo pensado para quem
            estuda todos os dias, no computador ou no celular.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/registro" className={buttonVariants({ size: "lg" })}>
              Criar conta grátis
            </Link>
            <Link href="/ferramentas" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Conhecer as ferramentas
            </Link>
          </div>
          <p className="text-xs text-muted-foreground">
            Plano grátis: 1 concurso, cronômetro, metas e dashboard básico — sem prazo de teste.
          </p>
        </div>
      </section>

      <section className="container py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold">Tudo o que você precisa para estudar com constância</h2>
          <p className="mt-3 text-muted-foreground">
            Onze módulos integrados, do cadastro do concurso à reta final.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULOS.map((m) => (
            <Card key={m.titulo}>
              <CardHeader>
                <span className="text-2xl" aria-hidden="true">{m.icone}</span>
                <CardTitle className="text-base">{m.titulo}</CardTitle>
                <CardDescription>{m.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/30 py-16">
        <div className="container grid items-center gap-10 lg:grid-cols-2">
          <div>
            <Badge>Aprova IA</Badge>
            <h2 className="mt-3 text-3xl font-semibold">
              Um tutor virtual para explicar, corrigir e criar exercícios com você
            </h2>
            <p className="mt-3 text-muted-foreground">
              A Aprova IA explica conteúdos em linguagem simples, cria questões inéditas para
              treino, analisa seus erros e ajuda a montar seu plano de estudos. Todo conteúdo
              gerado é identificado claramente como produzido por inteligência artificial.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>• Modos: explicação, professor, questões, correção, resumo, mapa mental e mais</li>
              <li>• Adapta a explicação ao seu nível de conhecimento</li>
              <li>• Transforma respostas em flashcards, revisões ou anotações</li>
              <li>• Funciona mesmo quando a IA está indisponível — o resto da plataforma continua ativo</li>
            </ul>
          </div>
          <Card>
            <CardContent className="p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Aviso obrigatório
              </p>
              <p className="mt-2 text-sm">
                “Este conteúdo foi gerado por inteligência artificial e pode conter erros. Sempre
                confirme informações importantes em fontes oficiais. A plataforma não garante
                aprovação em concursos públicos.”
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="container py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Card>
            <CardContent className="space-y-3 p-6">
              <div className="flex items-center justify-between text-sm">
                <span>Nível estimado — Direito Constitucional</span>
                <Badge variant="success">Intermediário</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Sequência de estudos</span>
                <span className="font-semibold">🔥 12 dias</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Trilha &ldquo;Reta final&rdquo;</span>
                <span className="font-semibold">68% concluída</span>
              </div>
            </CardContent>
          </Card>
          <div>
            <Badge>Trilhas e gamificação</Badge>
            <h2 className="mt-3 text-3xl font-semibold">
              Descubra seu ponto de partida e siga uma trilha feita para você
            </h2>
            <p className="mt-3 text-muted-foreground">
              Faça um teste de nivelamento adaptativo, avance por trilhas com pré-requisitos,
              ganhe pontos de experiência e mantenha sua sequência diária — com rankings e
              comparações sempre opcionais e privados por padrão.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-primary py-16 text-primary-foreground">
        <div className="container flex flex-col items-center gap-4 text-center">
          <h2 className="text-3xl font-semibold">Comece a organizar seus estudos hoje</h2>
          <p className="max-w-xl text-primary-foreground/90">
            Crie sua conta gratuita em menos de um minuto. Sem cartão de crédito.
          </p>
          <Link href="/registro" className={buttonVariants({ variant: "secondary", size: "lg" })}>
            Criar conta grátis
          </Link>
        </div>
      </section>
    </>
  );
}
