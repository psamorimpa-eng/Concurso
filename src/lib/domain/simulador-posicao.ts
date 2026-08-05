/**
 * Simulador de posição / nota de corte (módulo Aprendizagem gamificada,
 * seção "Simulador de posição"). Todo resultado é estatístico e deve ser
 * apresentado ao usuário como estimativa — nunca como garantia de aprovação.
 */

export interface DesempenhoMateria {
  materiaId: string;
  acertos: number;
  totalQuestoes: number;
  peso: number;
  minimoAcertosEliminatorio?: number;
}

export interface ResultadoSimulacao {
  notaFinal: number;
  eliminado: boolean;
  materiasEliminatorias: string[];
  detalhePorMateria: { materiaId: string; pontos: number }[];
}

export function calcularNotaFinal(params: {
  materias: DesempenhoMateria[];
  notaRedacao?: number;
  pesoRedacao?: number;
  pontosTitulos?: number;
  escala?: number; // pontuação máxima por matéria antes de aplicar o peso, padrão 10
}): ResultadoSimulacao {
  const { materias, notaRedacao = 0, pesoRedacao = 0, pontosTitulos = 0, escala = 10 } = params;

  const materiasEliminatorias: string[] = [];
  const detalhePorMateria = materias.map((m) => {
    if (m.minimoAcertosEliminatorio !== undefined && m.acertos < m.minimoAcertosEliminatorio) {
      materiasEliminatorias.push(m.materiaId);
    }
    const percentual = m.totalQuestoes > 0 ? m.acertos / m.totalQuestoes : 0;
    const pontos = percentual * escala * m.peso;
    return { materiaId: m.materiaId, pontos: Math.round(pontos * 100) / 100 };
  });

  const somaMaterias = detalhePorMateria.reduce((acc, d) => acc + d.pontos, 0);
  const notaFinal =
    Math.round((somaMaterias + notaRedacao * pesoRedacao + pontosTitulos) * 100) / 100;

  return {
    notaFinal,
    eliminado: materiasEliminatorias.length > 0,
    materiasEliminatorias,
    detalhePorMateria,
  };
}

export interface Cenarios {
  conservador: number;
  provavel: number;
  otimista: number;
}

/** Gera três cenários aplicando uma margem percentual de variação sobre a nota base. */
export function gerarCenarios(notaBase: number, margemPercentual = 10): Cenarios {
  const margem = margemPercentual / 100;
  return {
    conservador: Math.round(notaBase * (1 - margem) * 100) / 100,
    provavel: notaBase,
    otimista: Math.round(notaBase * (1 + margem) * 100) / 100,
  };
}

export function distanciaDaCorte(notaFinal: number, notaCorte: number): number {
  return Math.round((notaFinal - notaCorte) * 100) / 100;
}

/**
 * Estima o impacto de melhorar o desempenho em uma matéria específica,
 * mantendo as demais constantes — usado para orientar o plano de estudos.
 */
export function simularGanhoPorMateria(
  materias: DesempenhoMateria[],
  materiaId: string,
  novoPercentualAcerto: number,
  opts: { notaRedacao?: number; pesoRedacao?: number; pontosTitulos?: number; escala?: number } = {},
): { notaFinalAtual: number; notaFinalSimulada: number; ganho: number } {
  const atual = calcularNotaFinal({ materias, ...opts });

  const materiasSimuladas = materias.map((m) =>
    m.materiaId === materiaId
      ? { ...m, acertos: Math.round(novoPercentualAcerto * m.totalQuestoes) }
      : m,
  );
  const simulado = calcularNotaFinal({ materias: materiasSimuladas, ...opts });

  return {
    notaFinalAtual: atual.notaFinal,
    notaFinalSimulada: simulado.notaFinal,
    ganho: Math.round((simulado.notaFinal - atual.notaFinal) * 100) / 100,
  };
}
