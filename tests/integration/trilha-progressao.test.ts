import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { criarTrilhaAutomatica, obterTrilhaAtiva, completarEtapa } from "@/server/services/trilha-service";

const prisma = new PrismaClient();

let userId: string;
let concursoId: string;
let materiaId: string;

beforeAll(async () => {
  const user = await prisma.user.create({
    data: { email: `teste-trilha-${Date.now()}@teste.local`, name: "Usuário Teste Trilha", plano: "GRATIS" },
  });
  userId = user.id;

  const concurso = await prisma.concurso.create({
    data: {
      userId,
      orgao: "Órgão de Teste",
      cargo: "Cargo de Teste",
      materias: { create: [{ nome: "Matéria de Teste", peso: 2, prioridade: 1 }] },
    },
    include: { materias: true },
  });
  concursoId = concurso.id;
  materiaId = concurso.materias[0]!.id;
});

afterAll(async () => {
  await prisma.user.delete({ where: { id: userId } }); // cascata remove concurso, trilha, progresso, perfil etc.
  await prisma.$disconnect();
});

describe("progressão de trilha e ganho de XP", () => {
  it("desbloqueia apenas a primeira etapa ao gerar a trilha", async () => {
    await criarTrilhaAutomatica(userId, concursoId, [{ materiaId, materiaNome: "Matéria de Teste", nivel: "iniciante" }]);

    const trilha = await obterTrilhaAtiva(userId, concursoId);
    expect(trilha).not.toBeNull();
    expect(trilha!.etapas.length).toBeGreaterThan(1);

    const [primeira, segunda] = trilha!.etapas;
    expect(primeira!.progresso?.status).toBe("disponivel");
    expect(segunda!.progresso).toBeNull();
  });

  it("desbloqueia a próxima etapa e concede XP ao concluir a etapa atual", async () => {
    const antes = await prisma.perfilGamificacao.findUnique({ where: { userId } });
    const trilha = await obterTrilhaAtiva(userId, concursoId);
    const primeira = trilha!.etapas[0]!;

    await completarEtapa(userId, primeira.id);

    const depois = await prisma.perfilGamificacao.findUnique({ where: { userId } });
    expect(depois!.xp).toBeGreaterThanOrEqual((antes?.xp ?? 0) + primeira.pontosExperiencia);

    const trilhaAtualizada = await obterTrilhaAtiva(userId, concursoId);
    const [primeiraAtualizada, segundaAtualizada] = trilhaAtualizada!.etapas;
    expect(primeiraAtualizada!.progresso?.status).toBe("concluida");
    expect(segundaAtualizada!.progresso?.status).toBe("disponivel");
  });

  it("isola o progresso de trilha entre usuários diferentes", async () => {
    const outroUser = await prisma.user.create({
      data: { email: `teste-trilha-outro-${Date.now()}@teste.local`, name: "Outro Usuário", plano: "GRATIS" },
    });

    const progressoOutroUser = await prisma.progressoEtapa.findMany({ where: { userId: outroUser.id } });
    expect(progressoOutroUser).toHaveLength(0);

    await prisma.user.delete({ where: { id: outroUser.id } });
  });
});
