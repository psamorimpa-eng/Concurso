/**
 * Regras do módulo de Gamificação e Nivelamento: pontos de experiência,
 * níveis, sequência diária (streak) e o teste de nivelamento adaptativo.
 */

// ------------------------------------------------------------------
// XP e nível
// ------------------------------------------------------------------

/** XP necessário para completar cada nível (curva progressiva simples). */
export function xpParaNivel(nivel: number): number {
  return 100 * nivel;
}

export interface ProgressoNivel {
  nivel: number;
  xpAtualNoNivel: number;
  xpNecessarioNoNivel: number;
  progressoPercentual: number;
}

export function calcularNivel(xpTotal: number): ProgressoNivel {
  let nivel = 1;
  let xpRestante = Math.max(0, xpTotal);

  while (xpRestante >= xpParaNivel(nivel)) {
    xpRestante -= xpParaNivel(nivel);
    nivel += 1;
  }

  const xpNecessarioNoNivel = xpParaNivel(nivel);
  return {
    nivel,
    xpAtualNoNivel: xpRestante,
    xpNecessarioNoNivel,
    progressoPercentual: Math.round((xpRestante / xpNecessarioNoNivel) * 100),
  };
}

// ------------------------------------------------------------------
// Sequência diária (streak)
// ------------------------------------------------------------------

export type StatusSequencia = "primeira_atividade" | "mantida" | "incrementada" | "recuperada" | "quebrada";

export interface ResultadoSequencia {
  sequenciaAtual: number;
  sequenciaRecorde: number;
  status: StatusSequencia;
  usouRecuperacao: boolean;
}

function diasEntre(a: Date, b: Date): number {
  const dataA = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const dataB = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((dataB.getTime() - dataA.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Atualiza a sequência diária de estudos. Permite "recuperar" um dia perdido
 * (streak freeze) quando o usuário tem crédito disponível e o intervalo foi
 * de exatamente 2 dias sem estudar.
 */
export function atualizarSequencia(params: {
  ultimaAtividade: Date | null;
  agora: Date;
  sequenciaAtual: number;
  sequenciaRecorde: number;
  recuperacoesDisponiveis: number;
}): ResultadoSequencia {
  const { ultimaAtividade, agora, sequenciaRecorde, recuperacoesDisponiveis } = params;
  let { sequenciaAtual } = params;

  if (!ultimaAtividade) {
    sequenciaAtual = 1;
    return {
      sequenciaAtual,
      sequenciaRecorde: Math.max(sequenciaRecorde, sequenciaAtual),
      status: "primeira_atividade",
      usouRecuperacao: false,
    };
  }

  const diff = diasEntre(ultimaAtividade, agora);

  if (diff <= 0) {
    return { sequenciaAtual, sequenciaRecorde, status: "mantida", usouRecuperacao: false };
  }

  if (diff === 1) {
    sequenciaAtual += 1;
    return {
      sequenciaAtual,
      sequenciaRecorde: Math.max(sequenciaRecorde, sequenciaAtual),
      status: "incrementada",
      usouRecuperacao: false,
    };
  }

  if (diff === 2 && recuperacoesDisponiveis > 0) {
    sequenciaAtual += 1;
    return {
      sequenciaAtual,
      sequenciaRecorde: Math.max(sequenciaRecorde, sequenciaAtual),
      status: "recuperada",
      usouRecuperacao: true,
    };
  }

  return { sequenciaAtual: 1, sequenciaRecorde, status: "quebrada", usouRecuperacao: false };
}

// ------------------------------------------------------------------
// Teste de nivelamento adaptativo
// ------------------------------------------------------------------

export const DIFICULDADE_MIN = 1;
export const DIFICULDADE_MAX = 5;
export const DIFICULDADE_INICIAL = 3;

/** Ajusta a dificuldade da próxima questão com base no acerto/erro anterior. */
export function proximaDificuldade(dificuldadeAtual: number, acertou: boolean): number {
  const delta = acertou ? 1 : -1;
  return Math.min(DIFICULDADE_MAX, Math.max(DIFICULDADE_MIN, dificuldadeAtual + delta));
}

export interface RespostaAdaptativa {
  materia: string;
  dificuldade: number;
  correta: boolean;
}

/**
 * Encerra o teste quando cada matéria tiver um número mínimo de respostas
 * (confiança estatística mínima) ou quando atingir o total máximo de questões.
 */
export function deveEncerrarTeste(
  respostas: RespostaAdaptativa[],
  materias: string[],
  opts: { minPorMateria?: number; maxTotal?: number } = {},
): boolean {
  const minPorMateria = opts.minPorMateria ?? 3;
  const maxTotal = opts.maxTotal ?? 40;

  if (respostas.length >= maxTotal) return true;
  if (materias.length === 0) return respostas.length > 0;

  return materias.every(
    (m) => respostas.filter((r) => r.materia === m).length >= minPorMateria,
  );
}

const NIVEIS = ["iniciante", "basico", "intermediario", "avancado", "proximo_prova"] as const;
export type NivelEstimado = (typeof NIVEIS)[number];

/**
 * Estima o nível de uma matéria a partir das respostas do teste adaptativo:
 * combina a dificuldade média das questões respondidas corretamente com a
 * taxa geral de acerto.
 */
export function estimarNivelMateria(respostas: RespostaAdaptativa[]): {
  nivel: NivelEstimado;
  percentualDominio: number;
} {
  if (respostas.length === 0) return { nivel: "iniciante", percentualDominio: 0 };

  const acertos = respostas.filter((r) => r.correta);
  const taxaAcerto = acertos.length / respostas.length;
  const dificuldadeMediaAcertos =
    acertos.length > 0 ? acertos.reduce((a, r) => a + r.dificuldade, 0) / acertos.length : 0;

  // Combina taxa de acerto (peso 60%) e profundidade alcançada (peso 40%).
  const scoreDificuldade = dificuldadeMediaAcertos / DIFICULDADE_MAX;
  const percentualDominio = Math.round((taxaAcerto * 0.6 + scoreDificuldade * 0.4) * 100);

  const indice = Math.min(
    NIVEIS.length - 1,
    Math.floor((percentualDominio / 100) * NIVEIS.length),
  );

  return { nivel: NIVEIS[indice]!, percentualDominio };
}
