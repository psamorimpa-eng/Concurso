import { prisma } from "@/lib/prisma";
import type { Plano } from "@prisma/client";

export async function registrarLogAuditoria(userId: string | null, acao: string, entidade: string, entidadeId?: string, detalhes?: unknown) {
  await prisma.logAuditoria.create({
    data: { userId, acao, entidade, entidadeId, detalhes: detalhes ? JSON.parse(JSON.stringify(detalhes)) : undefined },
  });
}

export async function obterMetricasGerais() {
  const trintaDiasAtras = new Date();
  trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);
  const seteDiasAtras = new Date();
  seteDiasAtras.setDate(seteDiasAtras.getDate() - 7);

  const [totalUsuarios, porPlano, ativosSemana, novosNoMes, totalConcursos, totalSessoes, totalMensagensIA, totalConteudos] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.groupBy({ by: ["plano"], _count: { id: true } }),
      prisma.sessaoEstudo.findMany({ where: { inicio: { gte: seteDiasAtras } }, distinct: ["userId"], select: { userId: true } }),
      prisma.user.count({ where: { createdAt: { gte: trintaDiasAtras } } }),
      prisma.concurso.count(),
      prisma.sessaoEstudo.count(),
      prisma.mensagem.count({ where: { papel: "user" } }),
      prisma.conteudoPublico.count({ where: { publicado: true } }),
    ]);

  const planoMap = Object.fromEntries(porPlano.map((p) => [p.plano, p._count.id])) as Record<Plano, number>;

  return {
    totalUsuarios,
    usuariosGratis: planoMap.GRATIS ?? 0,
    usuariosPremium: planoMap.PREMIUM ?? 0,
    usuariosProfessor: planoMap.PROFESSOR ?? 0,
    ativosSemana: ativosSemana.length,
    novosNoMes,
    totalConcursos,
    totalSessoes,
    totalMensagensIA,
    totalConteudos,
    taxaConversaoPremium: totalUsuarios > 0 ? Math.round(((planoMap.PREMIUM ?? 0) / totalUsuarios) * 1000) / 10 : 0,
  };
}

export async function listarUsuarios(filtros: { busca?: string; plano?: string } = {}) {
  return prisma.user.findMany({
    where: {
      ...(filtros.busca
        ? { OR: [{ name: { contains: filtros.busca, mode: "insensitive" } }, { email: { contains: filtros.busca, mode: "insensitive" } }] }
        : {}),
      ...(filtros.plano ? { plano: filtros.plano as Plano } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, name: true, email: true, plano: true, role: true, bloqueado: true, createdAt: true },
  });
}

export async function alterarPlanoUsuario(adminId: string, userId: string, plano: Plano) {
  await prisma.user.update({ where: { id: userId }, data: { plano } });
  await prisma.assinatura.upsert({
    where: { userId },
    create: { userId, plano, status: "ativa", provedor: "simulado" },
    update: { plano },
  });
  await registrarLogAuditoria(adminId, "admin.alterar_plano", "User", userId, { plano });
}

export async function alternarBloqueioUsuario(adminId: string, userId: string, bloqueado: boolean) {
  await prisma.user.update({ where: { id: userId }, data: { bloqueado } });
  await registrarLogAuditoria(adminId, bloqueado ? "admin.bloquear_usuario" : "admin.reativar_usuario", "User", userId);
}

export async function listarLogsAuditoria(take = 100) {
  return prisma.logAuditoria.findMany({ orderBy: { createdAt: "desc" }, take, include: { user: { select: { name: true, email: true } } } });
}

export async function listarLogsModeracao(take = 50) {
  return prisma.logModeracao.findMany({ orderBy: { createdAt: "desc" }, take });
}

export async function exportarUsuariosCsv() {
  const usuarios = await prisma.user.findMany({
    select: { id: true, name: true, email: true, plano: true, role: true, bloqueado: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  const cabecalho = "id,nome,email,plano,role,bloqueado,criado_em";
  const linhas = usuarios.map((u) => [u.id, u.name ?? "", u.email, u.plano, u.role, u.bloqueado, u.createdAt.toISOString()].join(","));
  return [cabecalho, ...linhas].join("\n");
}
