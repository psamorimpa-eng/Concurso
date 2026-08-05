/**
 * Regras de repetição espaçada da plataforma.
 *
 * Módulo "Revisões": etapas padrão 24h → 7 dias → 30 dias, com possibilidade
 * de intervalo customizado a partir da etapa 4.
 */

export const ETAPAS_PADRAO_DIAS = [1, 7, 30] as const;

export interface ProximaRevisao {
  etapa: number;
  intervaloDias: number;
  dataAgendada: Date;
}

/**
 * Calcula a próxima revisão a partir da etapa atual.
 * Etapas 1-3 seguem 1/7/30 dias. A partir da etapa 4, repete o último
 * intervalo customizado informado (ou dobra o intervalo anterior por padrão).
 */
export function calcularProximaRevisao(
  etapaAtual: number,
  dataBase: Date,
  intervaloCustomDias?: number,
): ProximaRevisao {
  const proximaEtapa = etapaAtual + 1;
  let intervaloDias: number;

  if (intervaloCustomDias && intervaloCustomDias > 0) {
    intervaloDias = intervaloCustomDias;
  } else if (proximaEtapa <= ETAPAS_PADRAO_DIAS.length) {
    intervaloDias = ETAPAS_PADRAO_DIAS[proximaEtapa - 1]!;
  } else {
    const ultimoPadrao = ETAPAS_PADRAO_DIAS[ETAPAS_PADRAO_DIAS.length - 1]!;
    intervaloDias = ultimoPadrao * (proximaEtapa - ETAPAS_PADRAO_DIAS.length + 1);
  }

  const dataAgendada = new Date(dataBase);
  dataAgendada.setDate(dataAgendada.getDate() + intervaloDias);

  return { etapa: proximaEtapa, intervaloDias, dataAgendada };
}

export function primeiraRevisao(dataBase: Date): ProximaRevisao {
  const dataAgendada = new Date(dataBase);
  dataAgendada.setDate(dataAgendada.getDate() + ETAPAS_PADRAO_DIAS[0]);
  return { etapa: 1, intervaloDias: ETAPAS_PADRAO_DIAS[0], dataAgendada };
}

export function estaAtrasada(dataAgendada: Date, agora: Date = new Date()): boolean {
  return dataAgendada.getTime() < agora.getTime();
}

// ------------------------------------------------------------------
// SM-2 simplificado — usado no módulo de Flashcards.
// Qualidade da resposta: 0 (errou totalmente) a 5 (lembrou perfeitamente).
// ------------------------------------------------------------------

export interface EstadoFlashcard {
  facilidade: number; // fator-E, mínimo 1.3
  intervaloDias: number;
  repeticoes: number;
}

export interface ResultadoSM2 extends EstadoFlashcard {
  proximaRevisao: Date;
}

export function aplicarSM2(
  estado: EstadoFlashcard,
  qualidade: number,
  agora: Date = new Date(),
): ResultadoSM2 {
  const q = Math.min(5, Math.max(0, Math.round(qualidade)));

  let { facilidade, repeticoes } = estado;
  let intervaloDias: number;

  if (q < 3) {
    // Errou: reinicia repetições, revisa logo (1 dia), mantém facilidade mínima.
    repeticoes = 0;
    intervaloDias = 1;
  } else {
    repeticoes += 1;
    if (repeticoes === 1) intervaloDias = 1;
    else if (repeticoes === 2) intervaloDias = 6;
    else intervaloDias = Math.round(estado.intervaloDias * facilidade);
  }

  facilidade = facilidade + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  facilidade = Math.max(1.3, facilidade);

  const proximaRevisao = new Date(agora);
  proximaRevisao.setDate(proximaRevisao.getDate() + intervaloDias);

  return { facilidade, intervaloDias, repeticoes, proximaRevisao };
}
