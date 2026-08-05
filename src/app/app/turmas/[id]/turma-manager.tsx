"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { IconTrash } from "@/components/ui/icons";
import { formatMinutes } from "@/lib/utils";
import { matricularAlunoAction, removerMatriculaAction, excluirTurmaAction } from "../actions";

interface Aluno {
  id: string;
  name: string | null;
  email: string;
  horasLiquidas: number;
  percentualAcerto: number;
}

export function TurmaManager({ turmaId, alunos }: { turmaId: string; alunos: Aluno[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [remover, setRemover] = React.useState<Aluno | null>(null);

  async function matricular(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await matricularAlunoAction(turmaId, email);
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) {
      setEmail("");
      router.refresh();
    }
  }

  async function confirmarRemocao() {
    if (!remover) return;
    const result = await removerMatriculaAction(turmaId, remover.id);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4">
          <form onSubmit={matricular} className="flex gap-2">
            <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="E-mail do aluno já cadastrado" required />
            <Button type="submit" loading={loading}>
              Matricular
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[500px] text-left text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="p-3">Aluno</th>
              <th className="p-3">Horas líquidas</th>
              <th className="p-3">% acerto</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {alunos.map((a) => (
              <tr key={a.id} className="border-t border-border">
                <td className="p-3">
                  {a.name ?? a.email}
                  <br />
                  <span className="text-xs text-muted-foreground">{a.email}</span>
                </td>
                <td className="p-3">{formatMinutes(a.horasLiquidas * 60)}</td>
                <td className="p-3">{a.percentualAcerto}%</td>
                <td className="p-3">
                  <button type="button" onClick={() => setRemover(a)} aria-label={`Remover ${a.email}`}>
                    <IconTrash width={16} height={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={!!remover}
        onOpenChange={(open) => !open && setRemover(null)}
        title="Remover aluno da turma"
        description={`Remover ${remover?.email} desta turma?`}
        onConfirm={confirmarRemocao}
      />
    </div>
  );
}

export function ExcluirTurmaButton({ turmaId }: { turmaId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [confirmando, setConfirmando] = React.useState(false);

  async function confirmar() {
    const result = await excluirTurmaAction(turmaId);
    if (result.success) {
      router.push("/app/turmas");
      router.refresh();
    } else {
      toast({ title: result.message, variant: "error" });
    }
  }

  return (
    <>
      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setConfirmando(true)}>
        Excluir turma
      </Button>
      <ConfirmDialog
        open={confirmando}
        onOpenChange={setConfirmando}
        title="Excluir turma"
        description="Isso removerá a turma e as matrículas dos alunos (os dados dos alunos não são afetados)."
        onConfirm={confirmar}
      />
    </>
  );
}
