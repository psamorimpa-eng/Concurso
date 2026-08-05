import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { listarMateriasDoUsuario, listarSessoes } from "@/server/services/sessao-service";
import { StudyTimer } from "./study-timer";
import { HistoricoSessoes } from "./historico-sessoes";

export const metadata: Metadata = { title: "Sessões de estudo" };

export default async function SessoesPage() {
  const user = await requireUser();
  const [materias, sessoes] = await Promise.all([listarMateriasDoUsuario(user.id), listarSessoes(user.id)]);

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Sessões de estudo</h1>
        <p className="text-muted-foreground">Cronômetro ou pomodoro — registre sua duração, dificuldade e observações.</p>
      </div>

      <StudyTimer materias={materias} />

      <div>
        <h2 className="mb-3 font-medium">Histórico recente</h2>
        <HistoricoSessoes sessoes={sessoes} />
      </div>
    </div>
  );
}
