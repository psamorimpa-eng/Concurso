import { prisma } from "@/lib/prisma";

export async function avaliarResposta(userId: string, mensagemId: string, nota: string, comentario?: string) {
  const mensagem = await prisma.mensagem.findFirst({ where: { id: mensagemId, conversa: { userId } } });
  if (!mensagem) throw new Error("Mensagem não encontrada.");

  return prisma.avaliacaoResposta.upsert({
    where: { mensagemId },
    create: { mensagemId, userId, nota, comentario: comentario || null },
    update: { nota, comentario: comentario || null },
  });
}

export async function denunciarConteudo(userId: string, mensagemId: string | undefined, motivo: string, detalhes?: string) {
  return prisma.denuncia.create({ data: { userId, mensagemId, motivo, detalhes: detalhes || null } });
}

export async function arquivarConversa(userId: string, conversaId: string, arquivada: boolean) {
  const conversa = await prisma.conversa.findFirst({ where: { id: conversaId, userId } });
  if (!conversa) throw new Error("Conversa não encontrada.");
  return prisma.conversa.update({ where: { id: conversaId }, data: { arquivada } });
}

export async function favoritarConversa(userId: string, conversaId: string, favorita: boolean) {
  const conversa = await prisma.conversa.findFirst({ where: { id: conversaId, userId } });
  if (!conversa) throw new Error("Conversa não encontrada.");
  return prisma.conversa.update({ where: { id: conversaId }, data: { favorita } });
}

export async function renomearConversa(userId: string, conversaId: string, titulo: string) {
  const conversa = await prisma.conversa.findFirst({ where: { id: conversaId, userId } });
  if (!conversa) throw new Error("Conversa não encontrada.");
  return prisma.conversa.update({ where: { id: conversaId }, data: { titulo } });
}

export async function excluirConversa(userId: string, conversaId: string) {
  const conversa = await prisma.conversa.findFirst({ where: { id: conversaId, userId } });
  if (!conversa) throw new Error("Conversa não encontrada.");
  await prisma.conversa.delete({ where: { id: conversaId } });
}

// ------------------------------------------------------------------
// Memória da IA — controlada e transparente (o usuário vê, edita e apaga).
// ------------------------------------------------------------------

export async function listarMemorias(userId: string) {
  return prisma.memoriaUsuario.findMany({ where: { userId }, orderBy: { updatedAt: "desc" } });
}

export async function salvarMemoria(userId: string, chave: string, valor: string) {
  return prisma.memoriaUsuario.upsert({
    where: { userId_chave: { userId, chave } },
    create: { userId, chave, valor },
    update: { valor, ativa: true },
  });
}

export async function excluirMemoria(userId: string, memoriaId: string) {
  const memoria = await prisma.memoriaUsuario.findFirst({ where: { id: memoriaId, userId } });
  if (!memoria) throw new Error("Memória não encontrada.");
  await prisma.memoriaUsuario.delete({ where: { id: memoriaId } });
}

export async function excluirTodasMemorias(userId: string) {
  await prisma.memoriaUsuario.deleteMany({ where: { userId } });
}

export async function excluirTodoHistoricoConversas(userId: string) {
  await prisma.conversa.deleteMany({ where: { userId } });
}
