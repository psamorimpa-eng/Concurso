"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { iniciarTesteAction, responderTesteAction } from "./actions";
import type { QuestaoNivelamento } from "@/server/services/nivelamento-service";

const NIVEL_LABEL: Record<string, string> = {
  iniciante: "Iniciante",
  basico: "Básico",
  intermediario: "Intermediário",
  avancado: "Avançado",
  proximo_prova: "Próximo ao nível de prova",
};

interface Resultado {
  nivelGeral: string;
  percentualEstimado: number;
  niveisPorMateria: { materia: { nome: string }; nivel: string; percentualDominio: number }[];
}

export function NivelamentoRunner({ concursoId }: { concursoId?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [testeId, setTesteId] = React.useState<string | null>(null);
  const [questao, setQuestao] = React.useState<QuestaoNivelamento | null>(null);
  const [resultado, setResultado] = React.useState<Resultado | null>(null);
  const [respostaSelecionada, setRespostaSelecionada] = React.useState("");
  const [feedback, setFeedback] = React.useState<boolean | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [numRespondidas, setNumRespondidas] = React.useState(0);
  const inicioPerguntaRef = React.useRef(Date.now());

  async function iniciar() {
    setLoading(true);
    const result = await iniciarTesteAction(concursoId);
    setLoading(false);
    if (!result.success || !result.testeId || !result.questao) {
      toast({ title: result.message, variant: "error" });
      return;
    }
    setTesteId(result.testeId);
    setQuestao(result.questao);
    inicioPerguntaRef.current = Date.now();
  }

  async function responder() {
    if (!testeId || !questao || !respostaSelecionada) return;
    setLoading(true);
    const tempoMs = Date.now() - inicioPerguntaRef.current;
    const result = await responderTesteAction(testeId, questao.questaoGeradaId, respostaSelecionada, tempoMs);
    setLoading(false);
    setFeedback(result.correta);
    setNumRespondidas((n) => n + 1);

    setTimeout(() => {
      setFeedback(null);
      setRespostaSelecionada("");
      if (result.finalizado) {
        setResultado(result.resultado);
        setQuestao(null);
      } else {
        setQuestao(result.questao);
        inicioPerguntaRef.current = Date.now();
      }
      router.refresh();
    }, 900);
  }

  if (resultado) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-sm text-muted-foreground">Nível geral estimado</p>
            <p className="text-3xl font-bold">{NIVEL_LABEL[resultado.nivelGeral] ?? resultado.nivelGeral}</p>
            <p className="mt-1 text-sm text-muted-foreground">{resultado.percentualEstimado}% de domínio estimado</p>
          </CardContent>
        </Card>

        <div className="space-y-2">
          {resultado.niveisPorMateria.map((n) => (
            <Card key={n.materia.nome}>
              <CardContent className="flex items-center justify-between p-4 text-sm">
                <span>{n.materia.nome}</span>
                <Badge variant="outline">{NIVEL_LABEL[n.nivel] ?? n.nivel}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          O nivelamento representa uma estimativa baseada nas respostas apresentadas e não garante desempenho real em concurso.
        </p>

        <Link href="/app/trilhas" className={buttonVariants({ className: "w-full" })}>
          Ver trilha recomendada
        </Link>
      </div>
    );
  }

  if (!questao) {
    return (
      <Card>
        <CardContent className="space-y-4 p-6 text-center">
          <p>
            O teste adaptativo ajusta a dificuldade das questões conforme você responde, para estimar seu nível em cada matéria do
            concurso.
          </p>
          <Button onClick={iniciar} loading={loading} size="lg">
            Iniciar teste de nivelamento
          </Button>
          <p className="text-xs text-muted-foreground">
            As questões usadas neste teste são geradas por IA (modo demonstração) e não são questões oficiais de banca.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {questao.materiaNome} • Pergunta {numRespondidas + 1}
      </p>
      <Card>
        <CardContent className="p-6">
          <p className="font-medium">{questao.enunciado}</p>
          <div className="mt-4 space-y-2">
            {questao.alternativas.map((alt) => (
              <label key={alt.id} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="resposta-nivelamento"
                  value={alt.id}
                  checked={respostaSelecionada === alt.id}
                  onChange={() => setRespostaSelecionada(alt.id)}
                  disabled={feedback !== null}
                />
                <strong>{alt.id})</strong> {alt.texto}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {feedback !== null ? (
        <p className={feedback ? "text-center font-medium text-success" : "text-center font-medium text-destructive"}>
          {feedback ? "Correto!" : "Incorreto"}
        </p>
      ) : (
        <Button onClick={responder} disabled={!respostaSelecionada} loading={loading} className="w-full" size="lg">
          Confirmar resposta
        </Button>
      )}
    </div>
  );
}
