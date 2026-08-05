import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { obterPainelRetaFinal } from "@/server/services/reta-final-service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { StatCard } from "@/components/feature/stat-card";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Reta final" };

const CHECKLIST_DIA_PROVA = [
  "Separe o documento oficial com foto exigido no edital",
  "Confira o local e horário da prova com antecedência",
  "Leve caneta esferográfica de tinta preta (verifique o edital)",
  "Planeje o trajeto para chegar com folga — considere trânsito e filas",
  "Durma bem na noite anterior, evite revisar até tarde",
  "Leve um lanche leve e água, se permitido",
  "Revise apenas resumos rápidos na manhã da prova, evite conteúdo novo",
  "Leia o edital sobre itens proibidos na sala (celular, relógio, etc.)",
];

const DICAS_ANSIEDADE = [
  "Respire fundo por alguns segundos antes de começar a prova — isso ajuda a reduzir a ansiedade inicial.",
  "Leia o enunciado com calma antes de responder; questões de concurso costumam ter pegadinhas de leitura.",
  "Se travar em uma questão difícil, pule e volte depois — não gaste tempo demais em uma única questão.",
  "Lembre-se: um resultado ruim em uma prova não define sua capacidade. Há sempre outras oportunidades.",
];

export default async function RetaFinalPage() {
  const user = await requireUser();
  const concurso = await prisma.concurso.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });

  if (!concurso) {
    return (
      <EmptyState
        title="Cadastre um concurso primeiro"
        action={
          <Link href="/app/concursos/novo" className={buttonVariants()}>
            Cadastrar concurso
          </Link>
        }
      />
    );
  }

  const painel = await obterPainelRetaFinal(user.id, concurso.id);
  if (!painel) return null;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Modo reta final</h1>
        <p className="text-muted-foreground">{concurso.orgao} — {concurso.cargo}</p>
      </div>

      {painel.diasRestantes === null ? (
        <Card>
          <CardContent className="p-4 text-sm text-muted-foreground">
            Informe a data da prova no cadastro do concurso para ver a contagem regressiva.{" "}
            <Link href={`/app/concursos/${concurso.id}`} className="underline">
              Editar concurso
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Dias restantes" value={Math.max(0, painel.diasRestantes)} tone={painel.diasRestantes <= 14 ? "warning" : "default"} />
          <StatCard label="Edital concluído" value={`${painel.percentualEditalGeral}%`} />
          <StatCard label="Revisões atrasadas" value={painel.revisoesAtrasadas.length} tone={painel.revisoesAtrasadas.length > 0 ? "warning" : "success"} />
          <StatCard label="Questões no caderno de erros" value={painel.totalErrosCadernoErros} />
        </div>
      )}

      <div>
        <h2 className="mb-3 font-medium">Prioridade por matéria</h2>
        <div className="space-y-2">
          {painel.prioridades.map((p, i) => (
            <Card key={p.materiaId}>
              <CardContent className="flex items-center justify-between p-4 text-sm">
                <span>
                  <span className="mr-2 text-muted-foreground">#{i + 1}</span>
                  {p.nome}
                </span>
                <span className="flex gap-2">
                  <Badge variant="outline">Peso {p.peso}</Badge>
                  <Badge variant={p.percentualAcerto < 60 ? "warning" : "success"}>{p.percentualAcerto}% acerto</Badge>
                  <Badge variant="outline">{p.percentualEdital}% edital</Badge>
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/app/revisoes" className={buttonVariants({ variant: "outline" })}>
          Fazer revisões rápidas
        </Link>
        <Link href="/app/questoes/erros" className={buttonVariants({ variant: "outline" })}>
          Revisar caderno de erros
        </Link>
        <Link href="/app/simulados" className={buttonVariants({ variant: "outline" })}>
          Fazer simulado completo
        </Link>
      </div>

      {painel.revisoesAtrasadas.length > 0 && (
        <div>
          <h2 className="mb-3 font-medium">Revisões atrasadas mais antigas</h2>
          <div className="space-y-2">
            {painel.revisoesAtrasadas.map((r) => (
              <Card key={r.id}>
                <CardContent className="flex items-center justify-between p-3 text-sm">
                  <span>{r.titulo}</span>
                  <span className="text-muted-foreground">desde {formatDate(r.dataAgendada)}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="p-4">
            <h2 className="font-medium">Checklist para o dia da prova</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {CHECKLIST_DIA_PROVA.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <input type="checkbox" className="mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <h2 className="font-medium">Controle de ansiedade</h2>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              {DICAS_ANSIEDADE.map((dica) => (
                <li key={dica}>• {dica}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
