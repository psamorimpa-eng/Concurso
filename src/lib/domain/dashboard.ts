/**
 * Agregações usadas no Dashboard (módulo 8): horas líquidas, questões,
 * acertos, desempenho, metas, atrasos e consistência.
 */

export interface SessaoResumo {
  data: Date;
  duracaoMin: number;
  pausasMin: number;
}

export interface RespostaResumo {
  correta: boolean;
}

export interface MetaResumo {
  status: string; // ativa | concluida | atrasada | cancelada
}

export interface RevisaoResumo {
  status: string; // pendente | concluida | atrasada
}

export interface DashboardStats {
  horasLiquidasTotal: number;
  horasLiquidasSemana: number;
  totalQuestoes: number;
  totalAcertos: number;
  percentualAcerto: number;
  metasAtivas: number;
  metasConcluidas: number;
  metasAtrasadas: number;
  revisoesAtrasadas: number;
  revisoesPendentes: number;
  diasComEstudoNoPeriodo: number;
  consistenciaPercentual: number;
}

export function calcularHorasLiquidas(sessoes: SessaoResumo[]): number {
  const totalMin = sessoes.reduce((acc, s) => acc + Math.max(0, s.duracaoMin - s.pausasMin), 0);
  return Math.round((totalMin / 60) * 100) / 100;
}

export function calcularConsistencia(sessoes: SessaoResumo[], diasNoPeriodo: number): number {
  if (diasNoPeriodo <= 0) return 0;
  const diasUnicos = new Set(sessoes.map((s) => s.data.toISOString().slice(0, 10)));
  return Math.round((diasUnicos.size / diasNoPeriodo) * 100);
}

export function calcularDashboard(input: {
  sessoesTotal: SessaoResumo[];
  sessoesSemana: SessaoResumo[];
  respostas: RespostaResumo[];
  metas: MetaResumo[];
  revisoes: RevisaoResumo[];
  diasNoPeriodo: number;
}): DashboardStats {
  const { sessoesTotal, sessoesSemana, respostas, metas, revisoes, diasNoPeriodo } = input;

  const totalQuestoes = respostas.length;
  const totalAcertos = respostas.filter((r) => r.correta).length;

  return {
    horasLiquidasTotal: calcularHorasLiquidas(sessoesTotal),
    horasLiquidasSemana: calcularHorasLiquidas(sessoesSemana),
    totalQuestoes,
    totalAcertos,
    percentualAcerto: totalQuestoes > 0 ? Math.round((totalAcertos / totalQuestoes) * 100) : 0,
    metasAtivas: metas.filter((m) => m.status === "ativa").length,
    metasConcluidas: metas.filter((m) => m.status === "concluida").length,
    metasAtrasadas: metas.filter((m) => m.status === "atrasada").length,
    revisoesAtrasadas: revisoes.filter((r) => r.status === "atrasada").length,
    revisoesPendentes: revisoes.filter((r) => r.status === "pendente").length,
    diasComEstudoNoPeriodo: new Set(sessoesTotal.map((s) => s.data.toISOString().slice(0, 10))).size,
    consistenciaPercentual: calcularConsistencia(sessoesTotal, diasNoPeriodo),
  };
}
