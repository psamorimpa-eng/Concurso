"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconStar, IconTrash } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import {
  alternarFavoritaAction,
  excluirQuestaoAction,
  responderQuestaoAction,
  salvarComentarioAction,
} from "./actions";
import { QuestaoFormDialog } from "./questao-form";

interface Questao {
  id: string;
  enunciado: string;
  tipo: string;
  gabarito: string;
  favorita: boolean;
  materiaId: string | null;
  banca: string | null;
  ano: number | null;
  tags: string[];
  comentario: string | null;
  alternativas: { id: string; texto: string }[] | null;
  materia: { nome: string; cor: string } | null;
  respostas: { correta: boolean; respostaDada: string }[];
}

interface MateriaOpcao {
  id: string;
  nome: string;
}

export function QuestaoCard({ questao, materias }: { questao: Questao; materias: MateriaOpcao[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [expandido, setExpandido] = React.useState(false);
  const [respostaSelecionada, setRespostaSelecionada] = React.useState("");
  const [resultado, setResultado] = React.useState<{ correta: boolean } | null>(null);
  const [comentario, setComentario] = React.useState(questao.comentario ?? "");
  const [excluindo, setExcluindo] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const jaRespondida = questao.respostas.length > 0;

  async function favoritar() {
    await alternarFavoritaAction(questao.id);
    router.refresh();
  }

  async function responder() {
    if (!respostaSelecionada) return;
    setLoading(true);
    const result = await responderQuestaoAction(questao.id, respostaSelecionada);
    setLoading(false);
    if (result.success) {
      setResultado({ correta: !!result.correta });
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  async function salvarComentario() {
    await salvarComentarioAction(questao.id, comentario);
  }

  async function confirmarExclusao() {
    const result = await excluirQuestaoAction(questao.id);
    if (result.success) router.refresh();
    else toast({ title: result.message, variant: "error" });
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <button type="button" className="flex-1 text-left" onClick={() => setExpandido((v) => !v)}>
            <p className={cn("text-sm", !expandido && "line-clamp-2")}>{questao.enunciado}</p>
          </button>
          <button
            type="button"
            onClick={favoritar}
            aria-label={questao.favorita ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            className={questao.favorita ? "text-warning" : "text-muted-foreground"}
          >
            <IconStar width={18} height={18} fill={questao.favorita ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {questao.materia && <Badge variant="outline">{questao.materia.nome}</Badge>}
          {questao.banca && <Badge variant="outline">{questao.banca}</Badge>}
          {questao.ano && <Badge variant="outline">{questao.ano}</Badge>}
          {jaRespondida && (
            <Badge variant={questao.respostas[0]!.correta ? "success" : "destructive"}>
              {questao.respostas[0]!.correta ? "Acertou última vez" : "Errou última vez"}
            </Badge>
          )}
        </div>

        {expandido && (
          <div className="mt-4 space-y-3 border-t border-border pt-3">
            {questao.tipo === "multipla" && questao.alternativas && (
              <div className="space-y-1.5">
                {questao.alternativas.map((alt) => (
                  <label key={alt.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={`resposta-${questao.id}`}
                      value={alt.id}
                      checked={respostaSelecionada === alt.id}
                      onChange={() => setRespostaSelecionada(alt.id)}
                    />
                    <span>
                      <strong>{alt.id})</strong> {alt.texto}
                    </span>
                  </label>
                ))}
              </div>
            )}
            {questao.tipo === "certo_errado" && (
              <div className="flex gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="radio" name={`resposta-${questao.id}`} value="Certo" onChange={() => setRespostaSelecionada("Certo")} /> Certo
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name={`resposta-${questao.id}`} value="Errado" onChange={() => setRespostaSelecionada("Errado")} /> Errado
                </label>
              </div>
            )}
            {questao.tipo === "discursiva" && (
              <Textarea
                placeholder="Digite sua resposta"
                value={respostaSelecionada}
                onChange={(e) => setRespostaSelecionada(e.target.value)}
                rows={3}
              />
            )}

            <div className="flex items-center gap-2">
              <Button size="sm" onClick={responder} loading={loading} disabled={!respostaSelecionada}>
                Responder
              </Button>
              {resultado && (
                <span className={resultado.correta ? "text-sm text-success" : "text-sm text-destructive"}>
                  {resultado.correta ? "Correto!" : `Incorreto — gabarito: ${questao.gabarito}`}
                </span>
              )}
            </div>

            <div>
              <label htmlFor={`comentario-${questao.id}`} className="text-xs font-medium text-muted-foreground">
                Comentário pessoal
              </label>
              <Textarea
                id={`comentario-${questao.id}`}
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                onBlur={salvarComentario}
                rows={2}
                placeholder="Suas anotações sobre esta questão..."
              />
            </div>

            <div className="flex gap-2">
              <QuestaoFormDialog
                materias={materias}
                questao={questao}
                trigger={
                  <Button type="button" variant="outline" size="sm">
                    Editar
                  </Button>
                }
              />
              <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setExcluindo(true)}>
                <IconTrash width={14} height={14} /> Excluir
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={excluindo}
        onOpenChange={setExcluindo}
        title="Excluir questão"
        description="Esta ação removerá a questão e seu histórico de respostas."
        onConfirm={confirmarExclusao}
      />
    </Card>
  );
}
