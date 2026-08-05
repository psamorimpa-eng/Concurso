import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { obterDashboard } from "@/server/services/dashboard-service";
import { StatCard } from "@/components/feature/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { IconExam } from "@/components/ui/icons";
import { formatMinutes } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const { stats, temConcurso, concursoAtivo, gamificacao } = await obterDashboard(user.id);

  if (!temConcurso) {
    return (
      <EmptyState
        icon={<IconExam width={40} height={40} />}
        title="Cadastre seu primeiro concurso"
        description="Comece cadastrando o órgão, cargo, banca e matérias do concurso que você está estudando."
        action={
          <Link href="/app/concursos/novo" className={buttonVariants()}>
            Cadastrar concurso
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Olá, {user.name?.split(" ")[0] ?? "bem-vindo(a)"}</h1>
        {concursoAtivo && (
          <p className="text-muted-foreground">
            {concursoAtivo.orgao} — {concursoAtivo.cargo}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Horas líquidas (semana)" value={formatMinutes(stats.horasLiquidasSemana * 60)} />
        <StatCard label="Questões respondidas" value={stats.totalQuestoes} hint={`${stats.percentualAcerto}% de acerto`} />
        <StatCard
          label="Revisões atrasadas"
          value={stats.revisoesAtrasadas}
          tone={stats.revisoesAtrasadas > 0 ? "warning" : "success"}
        />
        <StatCard label="Consistência (30 dias)" value={`${stats.consistenciaPercentual}%`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Metas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ativas</span>
              <span className="font-medium">{stats.metasAtivas}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Concluídas</span>
              <span className="font-medium">{stats.metasConcluidas}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Atrasadas</span>
              <span className="font-medium text-warning">{stats.metasAtrasadas}</span>
            </div>
            <Link href="/app/plano" className="mt-2 inline-block text-sm font-medium text-primary underline-offset-2 hover:underline">
              Ver plano de estudos →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revisões</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pendentes</span>
              <span className="font-medium">{stats.revisoesPendentes}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Atrasadas</span>
              <span className="font-medium text-warning">{stats.revisoesAtrasadas}</span>
            </div>
            <Link href="/app/revisoes" className="mt-2 inline-block text-sm font-medium text-primary underline-offset-2 hover:underline">
              Ver fila de revisões →
            </Link>
          </CardContent>
        </Card>

        {gamificacao && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Progresso e sequência</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Nível {gamificacao.nivel}</span>
                <span className="font-medium">🔥 {gamificacao.sequenciaAtual} dias</span>
              </div>
              <Progress value={gamificacao.progressoPercentual} />
              <Link href="/app/trilhas" className="inline-block text-sm font-medium text-primary underline-offset-2 hover:underline">
                Ver trilhas →
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
