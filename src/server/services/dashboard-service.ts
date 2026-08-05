import { prisma } from "@/lib/prisma";
import { calcularDashboard, type DashboardStats } from "@/lib/domain/dashboard";
import { calcularNivel } from "@/lib/domain/gamificacao";

export interface DashboardData {
  stats: DashboardStats;
  temConcurso: boolean;
  concursoAtivo: { id: string; orgao: string; cargo: string } | null;
  gamificacao: { nivel: number; xp: number; progressoPercentual: number; sequenciaAtual: number } | null;
}

export async function obterDashboard(userId: string): Promise<DashboardData> {
  const seteDiasAtras = new Date();
  seteDiasAtras.setDate(seteDiasAtras.getDate() - 7);
  const trintaDiasAtras = new Date();
  trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);

  const [concursoAtivo, sessoesTotal, sessoesSemana, respostas, metas, revisoes, perfilGamificacao] =
    await Promise.all([
      prisma.concurso.findFirst({
        where: { userId, ativo: true },
        orderBy: { createdAt: "asc" },
        select: { id: true, orgao: true, cargo: true },
      }),
      prisma.sessaoEstudo.findMany({
        where: { userId, inicio: { gte: trintaDiasAtras } },
        select: { inicio: true, duracaoMin: true, pausasMin: true },
      }),
      prisma.sessaoEstudo.findMany({
        where: { userId, inicio: { gte: seteDiasAtras } },
        select: { inicio: true, duracaoMin: true, pausasMin: true },
      }),
      prisma.respostaQuestao.findMany({ where: { userId }, select: { correta: true } }),
      prisma.meta.findMany({ where: { plano: { concurso: { userId } } }, select: { status: true } }),
      prisma.revisao.findMany({ where: { userId }, select: { status: true } }),
      prisma.perfilGamificacao.findUnique({ where: { userId } }),
    ]);

  const stats = calcularDashboard({
    sessoesTotal: sessoesTotal.map((s) => ({ data: s.inicio, duracaoMin: s.duracaoMin, pausasMin: s.pausasMin })),
    sessoesSemana: sessoesSemana.map((s) => ({ data: s.inicio, duracaoMin: s.duracaoMin, pausasMin: s.pausasMin })),
    respostas,
    metas,
    revisoes,
    diasNoPeriodo: 30,
  });

  const temConcurso = (await prisma.concurso.count({ where: { userId } })) > 0;

  const gamificacao = perfilGamificacao
    ? {
        ...calcularNivel(perfilGamificacao.xp),
        sequenciaAtual: perfilGamificacao.sequenciaAtual,
      }
    : null;

  return { stats, temConcurso, concursoAtivo, gamificacao: gamificacao && {
    nivel: gamificacao.nivel,
    xp: perfilGamificacao!.xp,
    progressoPercentual: gamificacao.progressoPercentual,
    sequenciaAtual: gamificacao.sequenciaAtual,
  } };
}
