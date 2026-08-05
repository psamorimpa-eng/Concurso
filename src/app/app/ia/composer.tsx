"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { enviarMensagemAction } from "./actions";
import { GerarImagemDialog } from "./gerar-imagem-dialog";
import { GerarQuestoesDialog } from "./gerar-questoes-dialog";
import { ExplicarQuestaoDialog } from "./explicar-questao-dialog";

interface MateriaOpcao {
  id: string;
  nome: string;
}

const MODOS = [
  { value: "explicacao", label: "Explicação" },
  { value: "professor", label: "Professor (passo a passo)" },
  { value: "correcao", label: "Correção" },
  { value: "revisao", label: "Revisão rápida" },
  { value: "resumo", label: "Resumo" },
  { value: "flashcards", label: "Sugestão de flashcards" },
  { value: "planejador", label: "Planejador" },
  { value: "simulado_oral", label: "Simulado oral" },
];

const NIVEIS = [
  { value: "iniciante", label: "Iniciante" },
  { value: "intermediario", label: "Intermediário" },
  { value: "avancado", label: "Avançado" },
  { value: "resumida", label: "Resposta resumida" },
  { value: "detalhada", label: "Resposta detalhada" },
  { value: "foco_prova", label: "Foco em prova" },
  { value: "foco_memorizacao", label: "Foco em memorização" },
];

const SUGESTOES = [
  "Explique esse tema com um exemplo prático",
  "Crie um resumo em tópicos",
  "Quais são as pegadinhas mais comuns desse assunto?",
  "Compare este conceito com um conceito parecido",
];

export function Composer({ conversaId, materias }: { conversaId?: string; materias: MateriaOpcao[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [mensagem, setMensagem] = React.useState("");
  const [modo, setModo] = React.useState("explicacao");
  const [nivel, setNivel] = React.useState("intermediario");
  const [materiaId, setMateriaId] = React.useState("");
  const [assunto, setAssunto] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!mensagem.trim()) return;
    setLoading(true);
    const result = await enviarMensagemAction({
      conversaId,
      conteudo: mensagem,
      modo: modo as any,
      nivel: nivel as any,
      materiaId,
      assunto,
    });
    setLoading(false);

    if (!result.success) {
      toast({ title: result.message, variant: "error" });
      return;
    }

    setMensagem("");
    router.push(`/app/ia?c=${result.conversaId}`);
    router.refresh();
  }

  return (
    <div className="space-y-3 border-t border-border bg-background p-3">
      {!conversaId && (
        <div className="flex flex-wrap gap-2">
          {SUGESTOES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setMensagem(s)}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-muted"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={enviar} className="space-y-2">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Select aria-label="Modo" value={modo} onChange={(e) => setModo(e.target.value)} className="text-xs">
            {MODOS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </Select>
          <Select aria-label="Nível" value={nivel} onChange={(e) => setNivel(e.target.value)} className="text-xs">
            {NIVEIS.map((n) => (
              <option key={n.value} value={n.value}>
                {n.label}
              </option>
            ))}
          </Select>
          <Select aria-label="Matéria" value={materiaId} onChange={(e) => setMateriaId(e.target.value)} className="text-xs">
            <option value="">Sem matéria</option>
            {materias.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nome}
              </option>
            ))}
          </Select>
          <input
            aria-label="Assunto"
            value={assunto}
            onChange={(e) => setAssunto(e.target.value)}
            placeholder="Assunto (opcional)"
            className="h-10 rounded-lg border border-input bg-background px-2 text-xs"
          />
        </div>

        <div className="flex items-end gap-2">
          <Textarea
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            placeholder="Pergunte algo, cole uma questão ou peça um resumo..."
            rows={2}
            className="flex-1"
            maxLength={4000}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                enviar(e);
              }
            }}
          />
          <Button type="submit" loading={loading} disabled={!mensagem.trim()}>
            Enviar
          </Button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        <GerarImagemDialog materias={materias} />
        <GerarQuestoesDialog materias={materias} />
        <ExplicarQuestaoDialog />
        <button type="button" disabled className="rounded-lg border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground opacity-60" title="Em breve">
          📎 Anexar arquivo (em breve)
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        As respostas são geradas por inteligência artificial e podem conter erros. Sempre confirme informações importantes em fontes oficiais.
      </p>
    </div>
  );
}
