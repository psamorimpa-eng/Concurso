import { prisma } from "@/lib/prisma";

export interface PrioridadeMateria {
  materiaId: string;
  nome: string;
  peso: number;
  percentualAcerto: number;
  percentualEdital: number;
  score: number;
}

export async function obterPainelRetaFinal(userId: string, concursoId: string) {
  const concurso = await prisma.concurso.findFirst({
    where: { id: concursoId, userId },
    include: { materias: true, editalItens: true },
  });
  if (!concurso) return null;

  const diasRestantes = concurso.dataProva
    ? Math.ceil((concurso.dataProva.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  const [respostas, revisoesAtrasadas, totalErros] = await Promise.all([
    prisma.respostaQuestao.findMany({
      where: { userId, questao: { materiaId: { in: concurso.materias.map((m) => m.id) } } },
      include: { questao: { select: { materiaId: true } } },
    }),
    prisma.revisao.findMany({ where: { userId, status: "atrasada" }, orderBy: { dataAgendada: "asc" }, take: 10 }),
    prisma.questao.count({ where: { userId, respostas: { some: { correta: false } } } }),
  ]);

  const acertosPorMateria = new Map<string, { acertos: number; total: number }>();
  for (const r of respostas) {
    const materiaId = r.questao.materiaId;
    if (!materiaId) continue;
    const atual = acertosPorMateria.get(materiaId) ?? { acertos: 0, total: 0 };
    atual.total += 1;
    if (r.correta) atual.acertos += 1;
    acertosPorMateria.set(materiaId, atual);
  }

  const editalPorMateria = new Map<string, { soma: number; total: number }>();
  for (const item of concurso.editalItens) {
    if (!item.materiaId) continue;
    const atual = editalPorMateria.get(item.materiaId) ?? { soma: 0, total: 0 };
    atual.soma += item.percentual;
    atual.total += 1;
    editalPorMateria.set(item.materiaId, atual);
  }

  const prioridades: PrioridadeMateria[] = concurso.materias.map((m) => {
    const desempenho = acertosPorMateria.get(m.id);
    const percentualAcerto = desempenho && desempenho.total > 0 ? (desempenho.acertos / desempenho.total) * 100 : 50;
    const edital = editalPorMateria.get(m.id);
    const percentualEdital = edital && edital.total > 0 ? edital.soma / edital.total : 0;
    // Prioriza matérias de maior peso, menor desempenho e menor progresso no edital.
    const score = m.peso * 10 + (100 - percentualAcerto) * 0.5 + (100 - percentualEdital) * 0.3;
    return { materiaId: m.id, nome: m.nome, peso: m.peso, percentualAcerto: Math.round(percentualAcerto), percentualEdital: Math.round(percentualEdital), score };
  });

  prioridades.sort((a, b) => b.score - a.score);

  const percentualEditalGeral =
    concurso.editalItens.length > 0
      ? Math.round(concurso.editalItens.reduce((acc, i) => acc + i.percentual, 0) / concurso.editalItens.length)
      : 0;

  return {
    concurso,
    diasRestantes,
    prioridades,
    revisoesAtrasadas,
    totalErrosCadernoErros: totalErros,
    percentualEditalGeral,
  };
}
