import { prisma } from "@/lib/prisma";
import { distribuirCiclo, replanejarPorAtraso } from "@/lib/domain/ciclo";
import type { PlanoEstudoInput, MetaInput } from "@/schemas/plano";

export async function obterPlanoDoConcurso(userId: string, concursoId: string) {
  const concurso = await prisma.concurso.findFirst({
    where: { id: concursoId, userId },
    include: { materias: true },
  });
  if (!concurso) return null;

  let plano = await prisma.planoEstudo.findFirst({
    where: { concursoId, ativo: true },
    include: {
      disponibilidades: true,
      ciclos: {
        orderBy: { numero: "desc" },
        take: 1,
        include: { itens: { include: { materia: true }, orderBy: { ordem: "asc" } } },
      },
      metas: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!plano) {
    plano = await prisma.planoEstudo.create({
      data: { concursoId, horasSemanais: 10 },
      include: {
        disponibilidades: true,
        ciclos: { orderBy: { numero: "desc" }, take: 1, include: { itens: { include: { materia: true }, orderBy: { ordem: "asc" } } } },
        metas: { orderBy: { createdAt: "desc" } },
      },
    });
  }

  const cicloAtual = plano.ciclos[0] ?? null;
  if (cicloAtual) {
    await sincronizarProgressoCiclo(cicloAtual.id, cicloAtual.createdAt);
  }

  return { concurso, plano, cicloAtual };
}

export async function atualizarDisponibilidade(
  userId: string,
  planoId: string,
  disponibilidades: PlanoEstudoInput["disponibilidades"],
  horasSemanais: number,
) {
  const plano = await prisma.planoEstudo.findFirst({ where: { id: planoId, concurso: { userId } } });
  if (!plano) throw new Error("Plano não encontrado.");

  await prisma.$transaction([
    prisma.disponibilidadeSemanal.deleteMany({ where: { planoId } }),
    prisma.disponibilidadeSemanal.createMany({
      data: disponibilidades.map((d) => ({ planoId, diaSemana: d.diaSemana, horasDisponiveis: d.horasDisponiveis })),
    }),
    prisma.planoEstudo.update({ where: { id: planoId }, data: { horasSemanais } }),
  ]);
}

export async function gerarCiclo(userId: string, planoId: string) {
  const plano = await prisma.planoEstudo.findFirst({
    where: { id: planoId, concurso: { userId } },
    include: { concurso: { include: { materias: true } }, ciclos: { orderBy: { numero: "desc" }, take: 1 } },
  });
  if (!plano) throw new Error("Plano não encontrado.");
  if (plano.concurso.materias.length === 0) throw new Error("Cadastre ao menos uma matéria antes de gerar o ciclo.");

  const distribuicao = distribuirCiclo(
    plano.concurso.materias.map((m) => ({ id: m.id, peso: m.peso, prioridade: m.prioridade })),
    plano.horasSemanais,
  );

  const numero = (plano.ciclos[0]?.numero ?? 0) + 1;

  return prisma.ciclo.create({
    data: {
      planoId,
      numero,
      itens: {
        create: distribuicao.map((d, i) => ({ materiaId: d.materiaId, horasPlanejadas: d.horasPlanejadas, ordem: i })),
      },
    },
    include: { itens: { include: { materia: true } } },
  });
}

export async function sincronizarProgressoCiclo(cicloId: string, desde: Date) {
  const itens = await prisma.distribuicaoMeta.findMany({ where: { cicloId } });
  if (itens.length === 0) return;

  const ciclo = await prisma.ciclo.findUnique({ where: { id: cicloId }, select: { plano: { select: { concurso: { select: { userId: true } } } } } });
  if (!ciclo) return;
  const userId = ciclo.plano.concurso.userId;

  const sessoes = await prisma.sessaoEstudo.findMany({
    where: { userId, inicio: { gte: desde }, materiaId: { in: itens.map((i) => i.materiaId) } },
    select: { materiaId: true, duracaoMin: true, pausasMin: true },
  });

  const horasPorMateria = new Map<string, number>();
  for (const s of sessoes) {
    if (!s.materiaId) continue;
    const liquidas = Math.max(0, s.duracaoMin - s.pausasMin) / 60;
    horasPorMateria.set(s.materiaId, (horasPorMateria.get(s.materiaId) ?? 0) + liquidas);
  }

  await Promise.all(
    itens.map((item) => {
      const realizadas = Math.round((horasPorMateria.get(item.materiaId) ?? 0) * 100) / 100;
      const concluido = realizadas >= item.horasPlanejadas && item.horasPlanejadas > 0;
      if (realizadas === item.horasRealizadas && concluido === item.concluido) return null;
      return prisma.distribuicaoMeta.update({ where: { id: item.id }, data: { horasRealizadas: realizadas, concluido } });
    }),
  );
}

export async function replanejarPorAtrasoAction(userId: string, planoId: string) {
  const plano = await prisma.planoEstudo.findFirst({
    where: { id: planoId, concurso: { userId } },
    include: {
      concurso: { include: { materias: true } },
      ciclos: { orderBy: { numero: "desc" }, take: 1, include: { itens: { include: { materia: true } } } },
    },
  });
  if (!plano) throw new Error("Plano não encontrado.");
  const cicloAtual = plano.ciclos[0];
  if (!cicloAtual) throw new Error("Gere um ciclo antes de replanejar.");

  await sincronizarProgressoCiclo(cicloAtual.id, cicloAtual.createdAt);
  const itensAtualizados = await prisma.distribuicaoMeta.findMany({ where: { cicloId: cicloAtual.id }, include: { materia: true } });

  const pendentes = itensAtualizados
    .map((i) => ({
      materiaId: i.materiaId,
      horasPendentes: Math.max(0, i.horasPlanejadas - i.horasRealizadas),
      prioridade: i.materia.prioridade,
    }))
    .filter((i) => i.horasPendentes > 0);

  if (pendentes.length === 0) {
    throw new Error("Não há horas pendentes para replanejar — parabéns por manter o ritmo!");
  }

  const realocado = replanejarPorAtraso(pendentes, plano.horasSemanais);

  await prisma.ciclo.update({ where: { id: cicloAtual.id }, data: { status: "concluido" } });

  const numero = cicloAtual.numero + 1;
  return prisma.ciclo.create({
    data: {
      planoId,
      numero,
      itens: {
        create: realocado
          .filter((r) => r.horasRealocadas > 0)
          .map((r, i) => ({ materiaId: r.materiaId, horasPlanejadas: r.horasRealocadas, ordem: i })),
      },
    },
    include: { itens: { include: { materia: true } } },
  });
}

export async function criarMeta(userId: string, planoId: string, input: MetaInput) {
  const plano = await prisma.planoEstudo.findFirst({ where: { id: planoId, concurso: { userId } } });
  if (!plano) throw new Error("Plano não encontrado.");

  return prisma.meta.create({
    data: {
      planoId,
      titulo: input.titulo,
      tipo: input.tipo,
      alvo: input.alvo,
      dataFim: input.dataFim ? new Date(input.dataFim) : null,
    },
  });
}

export async function excluirMeta(userId: string, metaId: string) {
  const meta = await prisma.meta.findFirst({ where: { id: metaId, plano: { concurso: { userId } } } });
  if (!meta) throw new Error("Meta não encontrada.");
  await prisma.meta.delete({ where: { id: metaId } });
}

export async function recalcularProgressoMeta(userId: string, metaId: string) {
  const meta = await prisma.meta.findFirst({ where: { id: metaId, plano: { concurso: { userId } } }, include: { plano: true } });
  if (!meta) throw new Error("Meta não encontrada.");

  let progresso = meta.progresso;

  if (meta.tipo === "horas") {
    const sessoes = await prisma.sessaoEstudo.findMany({
      where: { userId, inicio: { gte: meta.dataInicio } },
      select: { duracaoMin: true, pausasMin: true },
    });
    progresso = sessoes.reduce((acc, s) => acc + Math.max(0, s.duracaoMin - s.pausasMin), 0) / 60;
  } else if (meta.tipo === "questoes") {
    progresso = await prisma.respostaQuestao.count({ where: { userId, createdAt: { gte: meta.dataInicio } } });
  } else if (meta.tipo === "topicos") {
    progresso = await prisma.editalItem.count({
      where: { concurso: { userId }, status: { in: ["revisado", "dominado"] } },
    });
  }

  const agora = new Date();
  let status: string = meta.status === "cancelada" ? "cancelada" : "ativa";
  if (progresso >= meta.alvo) status = "concluida";
  else if (meta.dataFim && meta.dataFim < agora) status = "atrasada";

  return prisma.meta.update({ where: { id: metaId }, data: { progresso, status } });
}
