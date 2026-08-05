"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { criarSessaoAction } from "./actions";

interface MateriaOpcao {
  id: string;
  nome: string;
  concurso: { orgao: string };
}

const FOCO_MS = 25 * 60 * 1000;
const PAUSA_CURTA_MS = 5 * 60 * 1000;
const PAUSA_LONGA_MS = 15 * 60 * 1000;

type Status = "parado" | "rodando" | "pausado";
type Fase = "foco" | "pausa_curta" | "pausa_longa";

function formatarTempo(ms: number) {
  const totalSeg = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSeg / 60);
  const seg = totalSeg % 60;
  return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
}

export function StudyTimer({ materias }: { materias: MateriaOpcao[] }) {
  const router = useRouter();
  const { toast } = useToast();

  const [modo, setModo] = React.useState<"cronometro" | "pomodoro">("cronometro");
  const [status, setStatus] = React.useState<Status>("parado");
  const [, forceTick] = React.useState(0);

  const ativoMsRef = React.useRef(0);
  const pausaMsRef = React.useRef(0);
  const marcaAtualRef = React.useRef<number | null>(null);

  const [fase, setFase] = React.useState<Fase>("foco");
  const [ciclo, setCiclo] = React.useState(1);
  const faseMsRef = React.useRef(0);

  const [mostrarFormulario, setMostrarFormulario] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const duracaoFaseAlvo = fase === "foco" ? FOCO_MS : fase === "pausa_curta" ? PAUSA_CURTA_MS : PAUSA_LONGA_MS;

  React.useEffect(() => {
    if (status !== "rodando") return;
    const interval = setInterval(() => {
      const agora = Date.now();
      const decorrido = marcaAtualRef.current ? agora - marcaAtualRef.current : 0;
      marcaAtualRef.current = agora;

      if (modo === "cronometro") {
        ativoMsRef.current += decorrido;
      } else {
        faseMsRef.current += decorrido;
        if (fase === "foco") ativoMsRef.current += decorrido;
        else pausaMsRef.current += decorrido;

        if (faseMsRef.current >= duracaoFaseAlvo) {
          faseMsRef.current = 0;
          if (fase === "foco") {
            const proximoCiclo = ciclo + 1;
            if (ciclo % 4 === 0) setFase("pausa_longa");
            else setFase("pausa_curta");
            setCiclo(proximoCiclo);
          } else {
            setFase("foco");
          }
        }
      }
      forceTick((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [status, modo, fase, duracaoFaseAlvo, ciclo]);

  function iniciar() {
    marcaAtualRef.current = Date.now();
    setStatus("rodando");
  }

  function pausar() {
    marcaAtualRef.current = null;
    setStatus("pausado");
  }

  function retomar() {
    marcaAtualRef.current = Date.now();
    setStatus("rodando");
  }

  function cancelar() {
    ativoMsRef.current = 0;
    pausaMsRef.current = 0;
    faseMsRef.current = 0;
    marcaAtualRef.current = null;
    setFase("foco");
    setCiclo(1);
    setStatus("parado");
    setMostrarFormulario(false);
  }

  function finalizar() {
    marcaAtualRef.current = null;
    setStatus("parado");
    setMostrarFormulario(true);
  }

  const duracaoMinPadrao = Math.max(1, Math.round((ativoMsRef.current + pausaMsRef.current) / 60000));
  const pausasMinPadrao = Math.round(pausaMsRef.current / 60000);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    const formData = new FormData(e.currentTarget);

    const result = await criarSessaoAction({
      materiaId: String(formData.get("materiaId") ?? ""),
      topicoNome: String(formData.get("topicoNome") ?? ""),
      tipo: modo,
      duracaoMin: Number(formData.get("duracaoMin") ?? duracaoMinPadrao),
      pausasMin: Number(formData.get("pausasMin") ?? pausasMinPadrao),
      dificuldade: Number(formData.get("dificuldade") ?? 2),
      observacoes: String(formData.get("observacoes") ?? ""),
      criarRevisao: formData.get("criarRevisao") === "on",
    });

    setLoading(false);

    if (!result.success) {
      setErrors(result.errors ?? {});
      toast({ title: result.message, variant: "error" });
      return;
    }

    toast({ title: result.message, variant: "success" });
    cancelar();
    router.refresh();
  }

  if (mostrarFormulario) {
    return (
      <Card>
        <CardContent className="p-5">
          <h2 className="font-medium">Registrar sessão</h2>
          <p className="text-sm text-muted-foreground">Confirme os dados antes de salvar.</p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Matéria" htmlFor="materiaId" error={errors.materiaId}>
                <Select id="materiaId" name="materiaId" defaultValue="">
                  <option value="">Não especificada</option>
                  {materias.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome} ({m.concurso.orgao})
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Tópico / conteúdo" htmlFor="topicoNome" error={errors.topicoNome}>
                <Input id="topicoNome" name="topicoNome" placeholder="Ex: Atos administrativos" />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label="Duração (min)" htmlFor="duracaoMin" required error={errors.duracaoMin}>
                <Input id="duracaoMin" name="duracaoMin" type="number" min={1} defaultValue={duracaoMinPadrao} required />
              </FormField>
              <FormField label="Pausas (min)" htmlFor="pausasMin" error={errors.pausasMin}>
                <Input id="pausasMin" name="pausasMin" type="number" min={0} defaultValue={pausasMinPadrao} />
              </FormField>
              <FormField label="Dificuldade" htmlFor="dificuldade" error={errors.dificuldade}>
                <Select id="dificuldade" name="dificuldade" defaultValue={2}>
                  <option value={1}>1 — Muito fácil</option>
                  <option value={2}>2 — Fácil</option>
                  <option value={3}>3 — Média</option>
                  <option value={4}>4 — Difícil</option>
                  <option value={5}>5 — Muito difícil</option>
                </Select>
              </FormField>
            </div>

            <FormField label="Observações" htmlFor="observacoes" error={errors.observacoes}>
              <Textarea id="observacoes" name="observacoes" rows={3} placeholder="O que você estudou, dúvidas, pontos de atenção..." />
            </FormField>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="criarRevisao" defaultChecked />
              Agendar primeira revisão automaticamente (24 horas)
            </label>

            <div className="flex gap-2">
              <Button type="submit" loading={loading}>
                Salvar sessão
              </Button>
              <Button type="button" variant="ghost" onClick={() => setMostrarFormulario(false)}>
                Voltar ao cronômetro
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-5">
        <Tabs value={modo} onValueChange={(v) => status === "parado" && setModo(v as "cronometro" | "pomodoro")}>
          <TabsList>
            <TabsTrigger value="cronometro">Cronômetro</TabsTrigger>
            <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="mt-6 flex flex-col items-center gap-2 py-6">
          {modo === "pomodoro" && (
            <p className="text-sm font-medium text-muted-foreground">
              {fase === "foco" ? "Foco" : fase === "pausa_curta" ? "Pausa curta" : "Pausa longa"} • Ciclo {ciclo}
            </p>
          )}
          <p className="text-6xl font-bold tabular-nums" aria-live="polite">
            {formatarTempo(modo === "pomodoro" ? duracaoFaseAlvo - faseMsRef.current : ativoMsRef.current)}
          </p>
          {modo === "cronometro" && pausaMsRef.current > 0 && (
            <p className="text-sm text-muted-foreground">Pausado por {formatarTempo(pausaMsRef.current)}</p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {status === "parado" && (
            <Button onClick={iniciar} size="lg">
              Iniciar
            </Button>
          )}
          {status === "rodando" && (
            <Button onClick={pausar} variant="outline" size="lg">
              Pausar
            </Button>
          )}
          {status === "pausado" && (
            <Button onClick={retomar} size="lg">
              Retomar
            </Button>
          )}
          {status !== "parado" && (
            <>
              <Button onClick={finalizar} variant="default" size="lg">
                Finalizar
              </Button>
              <Button onClick={cancelar} variant="ghost" size="lg">
                Cancelar
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
