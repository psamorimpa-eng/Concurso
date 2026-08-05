import { prisma } from "@/lib/prisma";
import type { ProvaAnteriorInput, NotaCorteInput, SimulacaoPosicaoInput } from "@/schemas/gamificacao";
import { calcularNotaFinal, gerarCenarios, distanciaDaCorte, type DesempenhoMateria } from "@/lib/domain/simulador-posicao";

export async function listarProvas(userId: string) {
  return prisma.provaAnterior.findMany({
    where: { userId },
    include: { concurso: { select: { orgao: true } }, _count: { select: { questoes: true } } },
    orderBy: { ano: "desc" },
  });
}

export async function criarProva(userId: string, input: ProvaAnteriorInput) {
  return prisma.provaAnterior.create({
    data: {
      userId,
      orgao: input.orgao,
      cargo: input.cargo,
      banca: input.banca,
      ano: input.ano,
      numQuestoes: input.numQuestoes,
      concursoId: input.concursoId || null,
      fonte: "usuario",
    },
  });
}

export async function excluirProva(userId: string, provaId: string) {
  const prova = await prisma.provaAnterior.findFirst({ where: { id: provaId, userId } });
  if (!prova) throw new Error("Prova não encontrada.");
  await prisma.provaAnterior.delete({ where: { id: provaId } });
}

export async function listarNotasCorte(concursoId: string) {
  return prisma.notaCorte.findMany({ where: { concursoId }, orderBy: { ano: "desc" } });
}

export async function criarNotaCorte(userId: string, input: NotaCorteInput) {
  const concurso = await prisma.concurso.findFirst({ where: { id: input.concursoId, userId } });
  if (!concurso) throw new Error("Concurso não encontrado.");

  return prisma.notaCorte.create({
    data: {
      concursoId: input.concursoId,
      cargo: input.cargo,
      ano: input.ano,
      notaCorte: input.notaCorte,
      notaUltimoClassificado: input.notaUltimoClassificado,
      notaMedia: input.notaMedia,
      numVagas: input.numVagas,
      numInscritos: input.numInscritos,
      candidatosPorVaga: input.numVagas && input.numInscritos ? input.numInscritos / input.numVagas : null,
      fonte: input.fonte,
      dataFonte: new Date(),
    },
  });
}

/**
 * `percentuaisPorMateria` usa uma escala de 0 a 100 (percentual de acerto),
 * o que evita pedir "total de questões" por matéria no formulário — a
 * proporção acertos/total já está embutida no percentual informado.
 */
export async function simularPosicao(
  userId: string,
  input: SimulacaoPosicaoInput,
  materiasPeso: { materiaId: string; peso: number }[],
) {
  const materias: DesempenhoMateria[] = materiasPeso.map((m) => ({
    materiaId: m.materiaId,
    acertos: input.acertosPorMateria[m.materiaId] ?? 0,
    totalQuestoes: 100,
    peso: m.peso,
  }));

  const resultado = calcularNotaFinal({
    materias,
    notaRedacao: input.notaRedacao,
    pesoRedacao: input.notaRedacao ? 1 : 0,
    pontosTitulos: input.pontosTitulos,
  });

  const cenarios = gerarCenarios(resultado.notaFinal, 10);

  let distancia: number | null = null;
  let notaCorteValor: number | null = null;
  if (input.notaCorteId) {
    const notaCorte = await prisma.notaCorte.findUnique({ where: { id: input.notaCorteId } });
    if (notaCorte?.notaCorte) {
      notaCorteValor = notaCorte.notaCorte;
      distancia = distanciaDaCorte(resultado.notaFinal, notaCorte.notaCorte);
    }
  }

  const simulacao = await prisma.simulacaoPosicao.create({
    data: {
      userId,
      notaCorteId: input.notaCorteId || null,
      nome: input.nome,
      acertosPorMateria: input.acertosPorMateria,
      notaRedacao: input.notaRedacao,
      pontosTitulos: input.pontosTitulos,
      notaFinal: resultado.notaFinal,
      distanciaCorte: distancia,
    },
  });

  return { simulacao, resultado, cenarios, notaCorteValor, distancia };
}

export async function listarSimulacoes(userId: string) {
  return prisma.simulacaoPosicao.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10 });
}

export async function excluirSimulacao(userId: string, simulacaoId: string) {
  const simulacao = await prisma.simulacaoPosicao.findFirst({ where: { id: simulacaoId, userId } });
  if (!simulacao) throw new Error("Simulação não encontrada.");
  await prisma.simulacaoPosicao.delete({ where: { id: simulacaoId } });
}
