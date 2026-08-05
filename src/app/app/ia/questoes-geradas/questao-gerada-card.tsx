"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { salvarQuestaoGeradaAction } from "../actions";

interface QuestaoGerada {
  id: string;
  enunciado: string;
  tipo: string;
  gabarito: string;
  alternativas: { id: string; texto: string }[] | null;
  explicacoes: Record<string, string> | null;
  salvaEmQuestoes: boolean;
}

export function QuestaoGeradaCard({ questao }: { questao: QuestaoGerada }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);
  const [expandido, setExpandido] = React.useState(false);

  async function salvar() {
    setLoading(true);
    const result = await salvarQuestaoGeradaAction(questao.id);
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm">{questao.enunciado}</p>
          <Badge variant="outline">Gerada por IA</Badge>
        </div>

        {questao.alternativas && (
          <ul className="mt-2 space-y-1 text-sm">
            {questao.alternativas.map((alt) => (
              <li key={alt.id} className={alt.id === questao.gabarito ? "font-medium text-success" : ""}>
                <strong>{alt.id})</strong> {alt.texto}
              </li>
            ))}
          </ul>
        )}

        <button type="button" onClick={() => setExpandido((v) => !v)} className="mt-2 text-xs text-primary underline">
          {expandido ? "Ocultar explicações" : "Ver explicações"}
        </button>

        {expandido && questao.explicacoes && (
          <div className="mt-2 space-y-1 text-xs text-muted-foreground">
            {Object.entries(questao.explicacoes).map(([id, texto]) => (
              <p key={id}>
                <strong>{id}:</strong> {texto}
              </p>
            ))}
          </div>
        )}

        <div className="mt-3">
          {questao.salvaEmQuestoes ? (
            <Badge variant="success">Salva em Questões</Badge>
          ) : (
            <Button size="sm" onClick={salvar} loading={loading}>
              Salvar em Questões
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
