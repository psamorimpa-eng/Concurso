import { prisma } from "@/lib/prisma";

export async function listarTurmas(professorId: string) {
  return prisma.turma.findMany({
    where: { professorId },
    include: { _count: { select: { matriculas: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function criarTurma(professorId: string, nome: string, descricao?: string) {
  return prisma.turma.create({ data: { professorId, nome, descricao: descricao || null } });
}

export async function obterTurma(professorId: string, turmaId: string) {
  return prisma.turma.findFirst({
    where: { id: turmaId, professorId },
    include: {
      matriculas: {
        include: {
          aluno: {
            select: {
              id: true,
              name: true,
              email: true,
              sessoesEstudo: { select: { duracaoMin: true, pausasMin: true } },
              respostasQuestao: { select: { correta: true } },
            },
          },
        },
      },
    },
  });
}

export async function matricularAlunoPorEmail(professorId: string, turmaId: string, email: string) {
  const turma = await prisma.turma.findFirst({ where: { id: turmaId, professorId } });
  if (!turma) throw new Error("Turma não encontrada.");

  const aluno = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!aluno) throw new Error("Nenhum usuário encontrado com este e-mail. Peça para o aluno criar uma conta primeiro.");

  await prisma.matricula.upsert({
    where: { turmaId_alunoId: { turmaId, alunoId: aluno.id } },
    create: { turmaId, alunoId: aluno.id },
    update: {},
  });
}

export async function removerMatricula(professorId: string, turmaId: string, alunoId: string) {
  const turma = await prisma.turma.findFirst({ where: { id: turmaId, professorId } });
  if (!turma) throw new Error("Turma não encontrada.");
  await prisma.matricula.deleteMany({ where: { turmaId, alunoId } });
}

export async function excluirTurma(professorId: string, turmaId: string) {
  const turma = await prisma.turma.findFirst({ where: { id: turmaId, professorId } });
  if (!turma) throw new Error("Turma não encontrada.");
  await prisma.turma.delete({ where: { id: turmaId } });
}
