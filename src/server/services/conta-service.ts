import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

/** Exporta todos os dados do usuário em um objeto serializável (LGPD: portabilidade de dados). */
export async function exportarDadosUsuario(userId: string) {
  const [user, concursos, sessoes, revisoes, questoes, respostas, simulados, decks, conversas, memorias] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, plano: true, timezone: true, locale: true, createdAt: true },
    }),
    prisma.concurso.findMany({ where: { userId }, include: { materias: true, editalItens: true } }),
    prisma.sessaoEstudo.findMany({ where: { userId } }),
    prisma.revisao.findMany({ where: { userId } }),
    prisma.questao.findMany({ where: { userId } }),
    prisma.respostaQuestao.findMany({ where: { userId } }),
    prisma.simulado.findMany({ where: { userId }, include: { itens: true } }),
    prisma.deckFlashcard.findMany({ where: { userId }, include: { flashcards: true } }),
    prisma.conversa.findMany({ where: { userId }, include: { mensagens: true } }),
    prisma.memoriaUsuario.findMany({ where: { userId } }),
  ]);

  return {
    exportadoEm: new Date().toISOString(),
    usuario: user,
    concursos,
    sessoesDeEstudo: sessoes,
    revisoes,
    questoes,
    respostasDeQuestoes: respostas,
    simulados,
    decksDeFlashcards: decks,
    conversasComAprovaIA: conversas,
    memoriasDaIA: memorias,
  };
}

export class SenhaInvalidaError extends Error {
  constructor() {
    super("Senha incorreta.");
    this.name = "SenhaInvalidaError";
  }
}

/** Exclui a conta e todos os dados associados (a maioria das relações usa onDelete: Cascade no schema). */
export async function excluirConta(userId: string, senhaConfirmacao: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.passwordHash) throw new SenhaInvalidaError();

  const valido = await bcrypt.compare(senhaConfirmacao, user.passwordHash);
  if (!valido) throw new SenhaInvalidaError();

  await prisma.logAuditoria.create({ data: { userId: null, acao: "usuario.excluiu_propria_conta", entidade: "User", entidadeId: userId } });
  await prisma.user.delete({ where: { id: userId } });
}

export async function atualizarPerfil(userId: string, name: string) {
  return prisma.user.update({ where: { id: userId }, data: { name } });
}
