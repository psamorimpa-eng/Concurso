/**
 * Regras do "Ciclo de estudos" (módulo Plano de estudo).
 *
 * Distribui as horas semanais disponíveis entre as matérias de acordo com
 * peso (importância no edital) e prioridade (1 alta, 2 média, 3 baixa), e
 * replaneja automaticamente quando o aluno fica atrasado.
 */

export interface MateriaParaCiclo {
  id: string;
  peso: number; // >= 1
  prioridade: number; // 1 alta, 2 média, 3 baixa
}

export interface ItemDistribuicao {
  materiaId: string;
  horasPlanejadas: number;
}

const MULTIPLICADOR_PRIORIDADE: Record<number, number> = {
  1: 1.5,
  2: 1.0,
  3: 0.6,
};

function scoreMateria(m: MateriaParaCiclo): number {
  const multiplicador = MULTIPLICADOR_PRIORIDADE[m.prioridade] ?? 1.0;
  return Math.max(m.peso, 0.1) * multiplicador;
}

/**
 * Distribui as horas semanais proporcionalmente ao score (peso × prioridade)
 * de cada matéria. Garante um mínimo de 30 minutos para toda matéria incluída,
 * quando há horas suficientes para isso.
 */
export function distribuirCiclo(
  materias: MateriaParaCiclo[],
  horasSemanais: number,
): ItemDistribuicao[] {
  if (materias.length === 0 || horasSemanais <= 0) return [];

  const scores = materias.map((m) => ({ id: m.id, score: scoreMateria(m) }));
  const somaScores = scores.reduce((acc, s) => acc + s.score, 0);

  const distribuicaoBruta = scores.map((s) => ({
    materiaId: s.id,
    horasPlanejadas: (s.score / somaScores) * horasSemanais,
  }));

  const MIN_HORAS = 0.5;
  const podeGarantirMinimo = MIN_HORAS * materias.length <= horasSemanais;
  if (!podeGarantirMinimo) {
    return arredondar(distribuicaoBruta);
  }

  const abaixoDoMinimo = distribuicaoBruta.filter((d) => d.horasPlanejadas < MIN_HORAS);
  if (abaixoDoMinimo.length === 0) {
    return arredondar(distribuicaoBruta);
  }

  const fixas = new Map(abaixoDoMinimo.map((d) => [d.materiaId, MIN_HORAS]));
  const horasRestantes = horasSemanais - abaixoDoMinimo.length * MIN_HORAS;
  const scoresRestantes = scores.filter((s) => !fixas.has(s.id));
  const somaRestante = scoresRestantes.reduce((acc, s) => acc + s.score, 0);

  const resultado = scores.map((s) => {
    if (fixas.has(s.id)) return { materiaId: s.id, horasPlanejadas: fixas.get(s.id)! };
    const proporcao = somaRestante > 0 ? s.score / somaRestante : 1 / scoresRestantes.length;
    return { materiaId: s.id, horasPlanejadas: proporcao * horasRestantes };
  });

  return arredondar(resultado);
}

function arredondar(itens: ItemDistribuicao[]): ItemDistribuicao[] {
  return itens.map((i) => ({ ...i, horasPlanejadas: Math.round(i.horasPlanejadas * 4) / 4 }));
}

// ------------------------------------------------------------------
// Replanejamento automático por atraso
// ------------------------------------------------------------------

export interface ItemAtrasado {
  materiaId: string;
  horasPendentes: number; // horasPlanejadas - horasRealizadas, já >= 0
  prioridade: number;
}

export interface ItemReplanejado {
  materiaId: string;
  horasRealocadas: number;
}

/**
 * Quando o aluno acumula atraso, as horas disponíveis no novo período nem
 * sempre cobrem tudo o que ficou pendente. Este algoritmo aloca as horas
 * disponíveis priorizando matérias de prioridade mais alta primeiro (ordem
 * greedy), e distribui o restante proporcionalmente por peso quando sobra
 * horas dentro da mesma prioridade.
 */
export function replanejarPorAtraso(
  itens: ItemAtrasado[],
  horasDisponiveis: number,
): ItemReplanejado[] {
  if (horasDisponiveis <= 0 || itens.length === 0) {
    return itens.map((i) => ({ materiaId: i.materiaId, horasRealocadas: 0 }));
  }

  const porPrioridade = [...itens].sort((a, b) => a.prioridade - b.prioridade);
  let restante = horasDisponiveis;
  const alocado = new Map<string, number>();

  const grupos = agruparPorPrioridade(porPrioridade);
  for (const grupo of grupos) {
    if (restante <= 0) break;
    const totalPendenteGrupo = grupo.reduce((acc, i) => acc + i.horasPendentes, 0);

    if (totalPendenteGrupo <= restante) {
      for (const item of grupo) alocado.set(item.materiaId, item.horasPendentes);
      restante -= totalPendenteGrupo;
    } else {
      for (const item of grupo) {
        const proporcao = item.horasPendentes / totalPendenteGrupo;
        alocado.set(item.materiaId, Math.round(proporcao * restante * 4) / 4);
      }
      restante = 0;
    }
  }

  return itens.map((i) => ({
    materiaId: i.materiaId,
    horasRealocadas: Math.round((alocado.get(i.materiaId) ?? 0) * 4) / 4,
  }));
}

function agruparPorPrioridade(itens: ItemAtrasado[]): ItemAtrasado[][] {
  const grupos = new Map<number, ItemAtrasado[]>();
  for (const item of itens) {
    const lista = grupos.get(item.prioridade) ?? [];
    lista.push(item);
    grupos.set(item.prioridade, lista);
  }
  return [...grupos.entries()].sort((a, b) => a[0] - b[0]).map(([, lista]) => lista);
}
