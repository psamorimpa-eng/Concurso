import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { obterSimulado, iniciarSimulado } from "@/server/services/simulado-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { iniciarSimuladoAction } from "../actions";
import { SimuladoRunner } from "./simulado-runner";
import { Resultado } from "./resultado";

export const metadata: Metadata = { title: "Simulado" };

export default async function SimuladoDetalhePage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const simulado = await obterSimulado(user.id, params.id);
  if (!simulado) notFound();

  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[{ label: "Simulados", href: "/app/simulados" }, { label: simulado.titulo }]} />
      <h1 className="mt-2 text-2xl font-semibold">{simulado.titulo}</h1>
      <p className="text-muted-foreground">
        {simulado.numQuestoes} questões • {simulado.tempoMin} minutos
      </p>

      <div className="mt-6">
        {simulado.status === "pendente" && (
          <form action={iniciarSimuladoAction.bind(null, simulado.id)}>
            <Button type="submit" size="lg">
              Iniciar simulado
            </Button>
          </form>
        )}

        {simulado.status === "em_andamento" && (
          <SimuladoRunner simuladoId={simulado.id} tempoMin={simulado.tempoMin} itens={simulado.itens as any} />
        )}

        {simulado.status === "finalizado" && (
          <Resultado
            acertos={simulado.acertos}
            erros={simulado.erros}
            emBranco={simulado.emBranco}
            notaFinal={simulado.notaFinal}
            itens={simulado.itens as any}
          />
        )}
      </div>
    </div>
  );
}
