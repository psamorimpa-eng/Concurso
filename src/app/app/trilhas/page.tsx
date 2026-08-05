import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { obterTrilhaAtiva } from "@/server/services/trilha-service";
import { calcularNivel } from "@/lib/domain/gamificacao";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { TrilhaVisual } from "./trilha-visual";
import { PreferenciasGamificacao } from "./preferencias-gamificacao";

export const metadata: Metadata = { title: "Trilhas e gamificação" };

export default async function TrilhasPage() {
  const user = await requireUser();

  const [perfil, concurso, conquistas] = await Promise.all([
    prisma.perfilGamificacao.upsert({ where: { userId: user.id }, create: { userId: user.id }, update: {} }),
    prisma.concurso.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "asc" } }),
    prisma.conquistaUsuario.findMany({ where: { userId: user.id }, include: { conquista: true }, orderBy: { obtidaEm: "desc" } }),
  ]);

  const nivel = calcularNivel(perfil.xp);
  const trilha = concurso ? await obterTrilhaAtiva(user.id, concurso.id) : null;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Trilhas e gamificação</h1>
        <p className="text-muted-foreground">Seu progresso, sequência de estudos e trilha recomendada.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Nível {nivel.nivel}</span>
              <span className="text-sm font-medium">🔥 {perfil.sequenciaAtual} dias</span>
            </div>
            <Progress value={nivel.progressoPercentual} className="mt-2" />
            <p className="mt-1 text-xs text-muted-foreground">
              {nivel.xpAtualNoNivel}/{nivel.xpNecessarioNoNivel} XP para o próximo nível
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Recorde de sequência</p>
            <p className="text-2xl font-bold">{perfil.sequenciaRecorde} dias</p>
          </CardContent>
        </Card>
      </div>

      {conquistas.length > 0 && (
        <div>
          <h2 className="mb-2 font-medium">Conquistas</h2>
          <div className="flex flex-wrap gap-2">
            {conquistas.map((c) => (
              <span key={c.id} title={c.conquista.descricao} className="rounded-full border border-border bg-muted/50 px-3 py-1.5 text-xs">
                🏆 {c.conquista.nome}
              </span>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-2 font-medium">Sua trilha</h2>
        {!concurso ? (
          <EmptyState title="Cadastre um concurso para gerar uma trilha" />
        ) : !trilha || trilha.etapas.length === 0 ? (
          <EmptyState
            title="Nenhuma trilha gerada ainda"
            description="Faça o teste de nivelamento para gerar uma trilha personalizada."
            action={
              <Link href="/app/nivelamento" className={buttonVariants()}>
                Fazer teste de nivelamento
              </Link>
            }
          />
        ) : (
          <TrilhaVisual etapas={trilha.etapas} />
        )}
      </div>

      <PreferenciasGamificacao
        competitivoAtivo={perfil.competitivoAtivo}
        notificacoesAtivas={perfil.notificacoesAtivas}
        metaDiariaMin={perfil.metaDiariaMin}
      />
    </div>
  );
}
