import { prisma } from "@/lib/prisma";
import { atualizarSequencia } from "@/lib/domain/gamificacao";

/**
 * Registra uma atividade de estudo (sessão, revisão, flashcard, questão...) e
 * atualiza XP e sequência diária do usuário. Cria o perfil se ainda não existir
 * (contas antigas ou criadas fora do fluxo padrão de registro).
 *
 * Política de recuperação de sequência: o usuário tem sempre 1 crédito de
 * recuperação disponível para pular um único dia sem quebrar a sequência —
 * uma política simples registrada aqui para evolução futura (ex: limitar a
 * N recuperações por mês).
 */
export async function registrarAtividade(userId: string, xpGanho: number) {
  const perfil =
    (await prisma.perfilGamificacao.findUnique({ where: { userId } })) ??
    (await prisma.perfilGamificacao.create({ data: { userId } }));

  const resultado = atualizarSequencia({
    ultimaAtividade: perfil.ultimaAtividade,
    agora: new Date(),
    sequenciaAtual: perfil.sequenciaAtual,
    sequenciaRecorde: perfil.sequenciaRecorde,
    recuperacoesDisponiveis: 1,
  });

  return prisma.perfilGamificacao.update({
    where: { userId },
    data: {
      xp: perfil.xp + xpGanho,
      sequenciaAtual: resultado.sequenciaAtual,
      sequenciaRecorde: resultado.sequenciaRecorde,
      ultimaAtividade: new Date(),
      diasDescansoUsados: resultado.usouRecuperacao ? perfil.diasDescansoUsados + 1 : perfil.diasDescansoUsados,
    },
  });
}
