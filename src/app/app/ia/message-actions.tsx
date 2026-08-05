"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import {
  avaliarRespostaIAAction,
  transformarEmFlashcardAction,
  agendarRevisaoDeMensagemAction,
  adicionarAoCadernoDeErrosAction,
} from "./actions";

const AVALIACOES = [
  { valor: "util", label: "👍 Útil" },
  { valor: "nao_util", label: "👎 Não útil" },
  { valor: "confusa", label: "😕 Confusa" },
  { valor: "incorreta", label: "⚠️ Incorreta" },
];

export function MessageActions({ mensagemId, conteudo, avaliacaoAtual }: { mensagemId: string; conteudo: string; avaliacaoAtual?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState<string | null>(null);

  async function executar(acao: string, fn: () => Promise<{ success: boolean; message: string }>) {
    setLoading(acao);
    const result = await fn();
    setLoading(null);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  function copiar() {
    navigator.clipboard?.writeText(conteudo);
    toast({ title: "Copiado para a área de transferência.", variant: "success" });
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <button type="button" onClick={copiar} className="hover:text-foreground">
        Copiar
      </button>
      <button
        type="button"
        disabled={loading === "flashcard"}
        onClick={() => executar("flashcard", () => transformarEmFlashcardAction(mensagemId))}
        className="hover:text-foreground"
      >
        Transformar em flashcard
      </button>
      <button
        type="button"
        disabled={loading === "revisao"}
        onClick={() => executar("revisao", () => agendarRevisaoDeMensagemAction(mensagemId))}
        className="hover:text-foreground"
      >
        Agendar revisão
      </button>
      <button
        type="button"
        disabled={loading === "erro"}
        onClick={() => executar("erro", () => adicionarAoCadernoDeErrosAction(mensagemId))}
        className="hover:text-foreground"
      >
        Caderno de erros
      </button>
      <span className="ml-auto flex items-center gap-1">
        {AVALIACOES.map((a) => (
          <button
            key={a.valor}
            type="button"
            aria-pressed={avaliacaoAtual === a.valor}
            onClick={() => executar(a.valor, () => avaliarRespostaIAAction({ mensagemId, nota: a.valor }))}
            className={avaliacaoAtual === a.valor ? "opacity-100" : "opacity-50 hover:opacity-100"}
            title={a.label}
          >
            {a.label.split(" ")[0]}
          </button>
        ))}
      </span>
    </div>
  );
}
