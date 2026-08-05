import { prisma } from "@/lib/prisma";
import type { Plano } from "@prisma/client";

export class LimiteIAError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "LimiteIAError";
  }
}

type TipoConsumo = "mensagens" | "questoesIA" | "imagensIA";

const CAMPO_LIMITE: Record<TipoConsumo, "mensagensPorDia" | "questoesPorDia" | "imagensPorDia"> = {
  mensagens: "mensagensPorDia",
  questoesIA: "questoesPorDia",
  imagensIA: "imagensPorDia",
};

function inicioDoDia(): Date {
  const agora = new Date();
  return new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
}

async function obterLimite(plano: Plano) {
  const limite = await prisma.limitePlanoIA.findUnique({ where: { plano } });
  if (limite) return limite;
  // Fallback caso o admin ainda não tenha configurado limites para o plano.
  return { mensagensPorDia: 15, questoesPorDia: 5, imagensPorDia: 2, historicoDias: 7, prioridadeFila: 0 };
}

/** Verifica se o usuário ainda tem cota disponível hoje e, se sim, incrementa o consumo. */
export async function verificarEIncrementarConsumo(userId: string, plano: Plano, tipo: TipoConsumo) {
  const limites = await obterLimite(plano);
  const limiteDoTipo = limites[CAMPO_LIMITE[tipo]];

  const data = inicioDoDia();
  const consumo =
    (await prisma.consumoIA.findUnique({ where: { userId_data: { userId, data } } })) ??
    (await prisma.consumoIA.create({ data: { userId, data } }));

  if (consumo[tipo] >= limiteDoTipo) {
    throw new LimiteIAError(
      `Você atingiu o limite diário de ${tipo === "mensagens" ? "mensagens" : tipo === "questoesIA" ? "questões geradas" : "imagens geradas"} do seu plano. Faça upgrade para o Premium para limites ampliados.`,
    );
  }

  await prisma.consumoIA.update({
    where: { userId_data: { userId, data } },
    data: { [tipo]: { increment: 1 } },
  });

  return { restante: limiteDoTipo - consumo[tipo] - 1 };
}

export async function registrarTokens(userId: string, tokensTotais: number, custoEstimado = 0) {
  const data = inicioDoDia();
  await prisma.consumoIA.upsert({
    where: { userId_data: { userId, data } },
    create: { userId, data, tokensTotais, custoEstimado },
    update: { tokensTotais: { increment: tokensTotais }, custoEstimado: { increment: custoEstimado } },
  });
}
