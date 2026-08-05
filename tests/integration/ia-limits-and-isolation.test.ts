import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { verificarEIncrementarConsumo, LimiteIAError } from "@/server/services/ai/usage/limits";

/**
 * Testes de integração — exigem DATABASE_URL configurado (ver vitest.config.ts,
 * que carrega o .env automaticamente). Criam e removem seus próprios dados,
 * sem depender do seed de demonstração.
 */

const prisma = new PrismaClient();

const usuarioA = { email: `teste-limites-a-${Date.now()}@teste.local`, name: "Usuário Teste A" };
const usuarioB = { email: `teste-limites-b-${Date.now()}@teste.local`, name: "Usuário Teste B" };

let userAId: string;
let userBId: string;

beforeAll(async () => {
  await prisma.limitePlanoIA.upsert({
    where: { plano: "GRATIS" },
    create: { plano: "GRATIS", mensagensPorDia: 3, questoesPorDia: 3, imagensPorDia: 3, historicoDias: 7 },
    update: { mensagensPorDia: 3, questoesPorDia: 3, imagensPorDia: 3 },
  });

  const userA = await prisma.user.create({ data: { ...usuarioA, plano: "GRATIS" } });
  const userB = await prisma.user.create({ data: { ...usuarioB, plano: "GRATIS" } });
  userAId = userA.id;
  userBId = userB.id;
});

afterAll(async () => {
  await prisma.consumoIA.deleteMany({ where: { userId: { in: [userAId, userBId] } } });
  await prisma.user.deleteMany({ where: { id: { in: [userAId, userBId] } } });
  await prisma.$disconnect();
});

describe("limites diários da Aprova IA por plano", () => {
  it("bloqueia novas mensagens após atingir o limite diário do plano", async () => {
    await verificarEIncrementarConsumo(userAId, "GRATIS", "mensagens");
    await verificarEIncrementarConsumo(userAId, "GRATIS", "mensagens");
    await verificarEIncrementarConsumo(userAId, "GRATIS", "mensagens");

    await expect(verificarEIncrementarConsumo(userAId, "GRATIS", "mensagens")).rejects.toBeInstanceOf(LimiteIAError);
  });

  it("isola o consumo entre usuários diferentes — o limite de um não afeta o outro", async () => {
    // userA já esgotou o limite no teste anterior; userB deve começar do zero.
    const resultado = await verificarEIncrementarConsumo(userBId, "GRATIS", "mensagens");
    expect(resultado.restante).toBe(2);

    await expect(verificarEIncrementarConsumo(userAId, "GRATIS", "mensagens")).rejects.toBeInstanceOf(LimiteIAError);
  });

  it("mantém contadores de questões e imagens independentes entre si", async () => {
    const questoes = await verificarEIncrementarConsumo(userBId, "GRATIS", "questoesIA");
    const imagens = await verificarEIncrementarConsumo(userBId, "GRATIS", "imagensIA");
    expect(questoes.restante).toBe(2);
    expect(imagens.restante).toBe(2);
  });
});
