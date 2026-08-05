import type { Plano } from "@prisma/client";

/**
 * Limites de uso por plano — camada central usada por toda a aplicação para
 * decidir o que cada usuário pode fazer. Alterar aqui reflete em todos os módulos.
 */
export const PLAN_LIMITS = {
  GRATIS: {
    label: "Grátis",
    maxConcursos: 1,
    simulados: false,
    revisoesAvancadas: false,
    flashcards: false,
    relatorios: false,
    turmas: false,
    ia: {
      mensagensPorDia: 15,
      questoesPorDia: 5,
      imagensPorDia: 2,
      historicoDias: 7,
    },
  },
  PREMIUM: {
    label: "Premium",
    maxConcursos: Infinity,
    simulados: true,
    revisoesAvancadas: true,
    flashcards: true,
    relatorios: true,
    turmas: false,
    ia: {
      mensagensPorDia: 200,
      questoesPorDia: 60,
      imagensPorDia: 30,
      historicoDias: 365,
    },
  },
  PROFESSOR: {
    label: "Professor",
    maxConcursos: Infinity,
    simulados: true,
    revisoesAvancadas: true,
    flashcards: true,
    relatorios: true,
    turmas: true,
    ia: {
      mensagensPorDia: 300,
      questoesPorDia: 100,
      imagensPorDia: 50,
      historicoDias: 365,
    },
  },
} as const satisfies Record<Plano, unknown>;

export function limitsFor(plano: Plano) {
  return PLAN_LIMITS[plano];
}

export function canCreateConcurso(plano: Plano, concursosAtuais: number) {
  return concursosAtuais < limitsFor(plano).maxConcursos;
}
