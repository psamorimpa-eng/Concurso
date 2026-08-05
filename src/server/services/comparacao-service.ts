import { prisma } from "@/lib/prisma";

export async function obterConsentimento(userId: string) {
  return prisma.consentimentoComparacao.findUnique({ where: { userId } });
}

export async function definirConsentimento(userId: string, autorizado: boolean) {
  return prisma.consentimentoComparacao.upsert({
    where: { userId },
    create: { userId, autorizado },
    update: { autorizado },
  });
}

function percentil(valor: number, todos: number[]): number {
  if (todos.length <= 1) return 100;
  const abaixo = todos.filter((v) => v < valor).length;
  return Math.round((abaixo / (todos.length - 1)) * 100);
}

export interface ComparacaoResultado {
  participantes: number;
  percentilHoras: number;
  percentilAcertos: number;
  minhasHoras: number;
  meuPercentualAcerto: number;
  mediaHoras: number;
  mediaPercentualAcerto: number;
}

/** Compara o usuário apenas com outros usuários que também consentiram — nunca expõe dados individuais de terceiros. */
export async function obterComparacao(userId: string): Promise<ComparacaoResultado | null> {
  const consentimento = await obterConsentimento(userId);
  if (!consentimento?.autorizado) return null;

  const autorizados = await prisma.consentimentoComparacao.findMany({ where: { autorizado: true }, select: { userId: true } });
  const ids = autorizados.map((a) => a.userId);
  if (!ids.includes(userId) || ids.length === 0) return null;

  const trintaDiasAtras = new Date();
  trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);

  const [sessoes, respostas] = await Promise.all([
    prisma.sessaoEstudo.findMany({
      where: { userId: { in: ids }, inicio: { gte: trintaDiasAtras } },
      select: { userId: true, duracaoMin: true, pausasMin: true },
    }),
    prisma.respostaQuestao.findMany({ where: { userId: { in: ids } }, select: { userId: true, correta: true } }),
  ]);

  const horasPorUsuario = new Map<string, number>();
  for (const id of ids) horasPorUsuario.set(id, 0);
  for (const s of sessoes) {
    const liquidas = Math.max(0, s.duracaoMin - s.pausasMin) / 60;
    horasPorUsuario.set(s.userId, (horasPorUsuario.get(s.userId) ?? 0) + liquidas);
  }

  const acertosPorUsuario = new Map<string, { acertos: number; total: number }>();
  for (const id of ids) acertosPorUsuario.set(id, { acertos: 0, total: 0 });
  for (const r of respostas) {
    const atual = acertosPorUsuario.get(r.userId) ?? { acertos: 0, total: 0 };
    atual.total += 1;
    if (r.correta) atual.acertos += 1;
    acertosPorUsuario.set(r.userId, atual);
  }

  const todasHoras = [...horasPorUsuario.values()];
  const todosPercentuais = ids.map((id) => {
    const a = acertosPorUsuario.get(id)!;
    return a.total > 0 ? (a.acertos / a.total) * 100 : 0;
  });

  const minhasHoras = horasPorUsuario.get(userId) ?? 0;
  const meusDados = acertosPorUsuario.get(userId) ?? { acertos: 0, total: 0 };
  const meuPercentualAcerto = meusDados.total > 0 ? (meusDados.acertos / meusDados.total) * 100 : 0;

  return {
    participantes: ids.length,
    percentilHoras: percentil(minhasHoras, todasHoras),
    percentilAcertos: percentil(meuPercentualAcerto, todosPercentuais),
    minhasHoras: Math.round(minhasHoras * 10) / 10,
    meuPercentualAcerto: Math.round(meuPercentualAcerto),
    mediaHoras: Math.round((todasHoras.reduce((a, b) => a + b, 0) / todasHoras.length) * 10) / 10,
    mediaPercentualAcerto: Math.round(todosPercentuais.reduce((a, b) => a + b, 0) / todosPercentuais.length),
  };
}
