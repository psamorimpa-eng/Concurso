import { prisma } from "@/lib/prisma";
import { registrarAtividade } from "@/server/services/gamificacao-service";
import type { QuestaoInput } from "@/schemas/questao";
import type { Prisma } from "@prisma/client";

export interface FiltrosQuestao {
  materiaId?: string;
  banca?: string;
  ano?: number;
  favorita?: boolean;
  busca?: string;
  apenasErros?: boolean;
}

export async function listarQuestoes(userId: string, filtros: FiltrosQuestao = {}) {
  const where: Prisma.QuestaoWhereInput = { userId };
  if (filtros.materiaId) where.materiaId = filtros.materiaId;
  if (filtros.banca) where.banca = { contains: filtros.banca, mode: "insensitive" };
  if (filtros.ano) where.ano = filtros.ano;
  if (filtros.favorita) where.favorita = true;
  if (filtros.busca) where.enunciado = { contains: filtros.busca, mode: "insensitive" };
  if (filtros.apenasErros) {
    where.respostas = { some: { correta: false } };
  }

  return prisma.questao.findMany({
    where,
    include: { materia: true, respostas: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });
}

export async function obterQuestao(userId: string, questaoId: string) {
  return prisma.questao.findFirst({
    where: { id: questaoId, userId },
    include: { materia: true, respostas: { orderBy: { createdAt: "desc" } } },
  });
}

export async function criarQuestao(userId: string, input: QuestaoInput) {
  return prisma.questao.create({
    data: {
      userId,
      enunciado: input.enunciado,
      tipo: input.tipo,
      alternativas: input.alternativas ?? undefined,
      gabarito: input.gabarito,
      materiaId: input.materiaId || null,
      topicoId: input.topicoId || null,
      concursoId: input.concursoId || null,
      banca: input.banca || null,
      ano: input.ano,
      tags: input.tags,
      comentario: input.comentario || null,
      fonte: "manual",
    },
  });
}

export async function atualizarQuestao(userId: string, questaoId: string, input: QuestaoInput) {
  const questao = await prisma.questao.findFirst({ where: { id: questaoId, userId } });
  if (!questao) throw new Error("Questão não encontrada.");

  return prisma.questao.update({
    where: { id: questaoId },
    data: {
      enunciado: input.enunciado,
      tipo: input.tipo,
      alternativas: input.alternativas ?? undefined,
      gabarito: input.gabarito,
      materiaId: input.materiaId || null,
      topicoId: input.topicoId || null,
      concursoId: input.concursoId || null,
      banca: input.banca || null,
      ano: input.ano,
      tags: input.tags,
      comentario: input.comentario || null,
    },
  });
}

export async function alternarFavorita(userId: string, questaoId: string) {
  const questao = await prisma.questao.findFirst({ where: { id: questaoId, userId } });
  if (!questao) throw new Error("Questão não encontrada.");
  return prisma.questao.update({ where: { id: questaoId }, data: { favorita: !questao.favorita } });
}

export async function salvarComentario(userId: string, questaoId: string, comentario: string) {
  const questao = await prisma.questao.findFirst({ where: { id: questaoId, userId } });
  if (!questao) throw new Error("Questão não encontrada.");
  return prisma.questao.update({ where: { id: questaoId }, data: { comentario: comentario || null } });
}

export async function excluirQuestao(userId: string, questaoId: string) {
  const questao = await prisma.questao.findFirst({ where: { id: questaoId, userId } });
  if (!questao) throw new Error("Questão não encontrada.");
  await prisma.questao.delete({ where: { id: questaoId } });
}

export async function responderQuestao(userId: string, questaoId: string, respostaDada: string) {
  const questao = await prisma.questao.findFirst({ where: { id: questaoId, userId } });
  if (!questao) throw new Error("Questão não encontrada.");

  const correta = respostaDada.trim().toLowerCase() === questao.gabarito.trim().toLowerCase();

  const resposta = await prisma.respostaQuestao.create({
    data: { userId, questaoId, respostaDada, correta, origem: "caderno" },
  });

  await registrarAtividade(userId, correta ? 3 : 1);

  return { resposta, correta };
}

export async function listarCadernoDeErros(userId: string) {
  return prisma.questao.findMany({
    where: { userId, respostas: { some: { correta: false } } },
    include: {
      materia: true,
      respostas: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });
}

interface LinhaImportada {
  enunciado: string;
  gabarito: string;
  materiaNome?: string;
  banca?: string;
  ano?: number;
  tipo?: string;
}

/** Formato CSV esperado: enunciado;gabarito;materia;banca;ano (uma questão por linha, cabeçalho opcional). */
export function parseCsvQuestoes(conteudo: string): LinhaImportada[] {
  const linhas = conteudo
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const resultado: LinhaImportada[] = [];
  for (const linha of linhas) {
    const partes = linha.split(";").map((p) => p.trim());
    if (partes.length < 2) continue;
    if (partes[0]!.toLowerCase() === "enunciado") continue; // ignora cabeçalho

    resultado.push({
      enunciado: partes[0]!,
      gabarito: partes[1]!,
      materiaNome: partes[2] || undefined,
      banca: partes[3] || undefined,
      ano: partes[4] ? Number(partes[4]) : undefined,
    });
  }
  return resultado;
}

export async function importarQuestoes(userId: string, linhas: LinhaImportada[]) {
  const materias = await prisma.materia.findMany({ where: { concurso: { userId } } });
  const materiaPorNome = new Map(materias.map((m) => [m.nome.toLowerCase(), m.id]));

  let importadas = 0;
  for (const linha of linhas) {
    if (!linha.enunciado || !linha.gabarito) continue;
    await prisma.questao.create({
      data: {
        userId,
        enunciado: linha.enunciado,
        gabarito: linha.gabarito,
        tipo: linha.tipo === "certo_errado" ? "certo_errado" : "multipla",
        materiaId: linha.materiaNome ? materiaPorNome.get(linha.materiaNome.toLowerCase()) ?? null : null,
        banca: linha.banca || null,
        ano: linha.ano,
        fonte: "importada",
      },
    });
    importadas += 1;
  }
  return importadas;
}
