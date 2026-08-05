import { prisma } from "@/lib/prisma";
import type { EtapaTrilha } from "@prisma/client";
import { registrarAtividade } from "@/server/services/gamificacao-service";

const ORDEM_NIVEL: Record<string, number> = { iniciante: 0, basico: 1, intermediario: 2, avancado: 3, proximo_prova: 4 };

const DIFICULDADE_POR_NIVEL: Record<string, number> = { iniciante: 1, basico: 2, intermediario: 3, avancado: 4, proximo_prova: 5 };

interface NivelMateriaInput {
  materiaId: string;
  materiaNome: string;
  nivel: string;
}

/**
 * Gera uma trilha sequencial a partir do resultado do nivelamento: matérias
 * com nível mais baixo entram primeiro (maior prioridade de reforço). Cada
 * matéria vira 3 etapas — conteúdo, questões e revisão.
 */
export async function criarTrilhaAutomatica(userId: string, concursoId: string, niveis: NivelMateriaInput[]) {
  const ordenadas = [...niveis].sort((a, b) => (ORDEM_NIVEL[a.nivel] ?? 2) - (ORDEM_NIVEL[b.nivel] ?? 2));

  const trilha = await prisma.trilha.create({
    data: { userId, concursoId, nome: "Trilha recomendada", tipo: "padrao", descricao: "Gerada a partir do seu teste de nivelamento." },
  });

  let ordem = 0;
  let preRequisitoId: string | null = null;
  const etapasCriadas: { id: string }[] = [];

  for (const materia of ordenadas) {
    const dificuldade = DIFICULDADE_POR_NIVEL[materia.nivel] ?? 2;
    const passos = [
      { titulo: `Estudar: ${materia.materiaNome}`, tipo: "conteudo", pontos: 15, tempo: 30 },
      { titulo: `Questões: ${materia.materiaNome}`, tipo: "questoes", pontos: 10, tempo: 20 },
      { titulo: `Revisão: ${materia.materiaNome}`, tipo: "revisao", pontos: 10, tempo: 10 },
    ];

    for (const passo of passos) {
      const etapa: EtapaTrilha = await prisma.etapaTrilha.create({
        data: {
          trilhaId: trilha.id,
          ordem: ordem++,
          titulo: passo.titulo,
          tipo: passo.tipo,
          dificuldade,
          tempoEstimadoMin: passo.tempo,
          pontosExperiencia: passo.pontos,
          preRequisitoId,
        },
      });
      preRequisitoId = etapa.id;
      etapasCriadas.push(etapa);
    }
  }

  if (etapasCriadas.length > 0) {
    await prisma.progressoEtapa.create({
      data: { userId, etapaId: etapasCriadas[0]!.id, status: "disponivel" },
    });
  }

  return trilha;
}

export async function obterTrilhaAtiva(userId: string, concursoId: string) {
  const trilha = await prisma.trilha.findFirst({
    where: { userId, concursoId },
    orderBy: { createdAt: "desc" },
    include: { etapas: { orderBy: { ordem: "asc" } } },
  });
  if (!trilha) return null;

  const progresso = await prisma.progressoEtapa.findMany({ where: { userId, etapaId: { in: trilha.etapas.map((e) => e.id) } } });
  const progressoPorEtapa = new Map(progresso.map((p) => [p.etapaId, p]));

  return {
    ...trilha,
    etapas: trilha.etapas.map((etapa) => ({
      ...etapa,
      progresso: progressoPorEtapa.get(etapa.id) ?? null,
    })),
  };
}

export async function listarTrilhasDoUsuario(userId: string) {
  return prisma.trilha.findMany({
    where: { userId },
    include: { concurso: { select: { orgao: true } }, _count: { select: { etapas: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function completarEtapa(userId: string, etapaId: string, desempenho?: number) {
  const etapa = await prisma.etapaTrilha.findUnique({ where: { id: etapaId }, include: { dependentes: true } });
  if (!etapa) throw new Error("Etapa não encontrada.");

  await prisma.progressoEtapa.upsert({
    where: { userId_etapaId: { userId, etapaId } },
    create: { userId, etapaId, status: "concluida", desempenho, concluidoEm: new Date() },
    update: { status: "concluida", desempenho, concluidoEm: new Date() },
  });

  for (const dependente of etapa.dependentes) {
    await prisma.progressoEtapa.upsert({
      where: { userId_etapaId: { userId, etapaId: dependente.id } },
      create: { userId, etapaId: dependente.id, status: "disponivel" },
      update: {},
    });
  }

  await registrarAtividade(userId, etapa.pontosExperiencia);
  await verificarConquistas(userId);
}

const CRITERIOS_CONQUISTA: { codigo: string; nome: string; descricao: string; icone: string; xpBonus: number; verificar: (ctx: { etapasConcluidas: number; sequenciaAtual: number }) => boolean }[] = [
  { codigo: "primeira_etapa", nome: "Primeiro passo", descricao: "Concluiu a primeira etapa de uma trilha.", icone: "star", xpBonus: 10, verificar: (c) => c.etapasConcluidas >= 1 },
  { codigo: "dez_etapas", nome: "Ritmo constante", descricao: "Concluiu 10 etapas de trilhas.", icone: "trophy", xpBonus: 30, verificar: (c) => c.etapasConcluidas >= 10 },
  { codigo: "sequencia_7", nome: "Semana completa", descricao: "Manteve 7 dias seguidos de sequência de estudos.", icone: "trophy", xpBonus: 50, verificar: (c) => c.sequenciaAtual >= 7 },
];

async function verificarConquistas(userId: string) {
  const [etapasConcluidas, perfil] = await Promise.all([
    prisma.progressoEtapa.count({ where: { userId, status: "concluida" } }),
    prisma.perfilGamificacao.findUnique({ where: { userId } }),
  ]);

  const contexto = { etapasConcluidas, sequenciaAtual: perfil?.sequenciaAtual ?? 0 };

  for (const criterio of CRITERIOS_CONQUISTA) {
    if (!criterio.verificar(contexto)) continue;

    const conquista = await prisma.conquista.upsert({
      where: { codigo: criterio.codigo },
      create: { codigo: criterio.codigo, nome: criterio.nome, descricao: criterio.descricao, icone: criterio.icone, criterio: criterio.codigo, xpBonus: criterio.xpBonus },
      update: {},
    });

    const jaTem = await prisma.conquistaUsuario.findUnique({ where: { userId_conquistaId: { userId, conquistaId: conquista.id } } });
    if (!jaTem) {
      await prisma.conquistaUsuario.create({ data: { userId, conquistaId: conquista.id } });
      await registrarAtividade(userId, criterio.xpBonus);
    }
  }
}
