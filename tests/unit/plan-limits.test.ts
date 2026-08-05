import { describe, expect, it } from "vitest";
import { canCreateConcurso, limitsFor, PLAN_LIMITS } from "@/lib/plan-limits";

describe("limites por plano", () => {
  it("limita o plano grátis a 1 concurso", () => {
    expect(limitsFor("GRATIS").maxConcursos).toBe(1);
    expect(canCreateConcurso("GRATIS", 0)).toBe(true);
    expect(canCreateConcurso("GRATIS", 1)).toBe(false);
  });

  it("permite concursos ilimitados no Premium e Professor", () => {
    expect(canCreateConcurso("PREMIUM", 999)).toBe(true);
    expect(canCreateConcurso("PROFESSOR", 999)).toBe(true);
  });

  it("só libera simulados, revisões avançadas e flashcards fora do plano grátis", () => {
    expect(PLAN_LIMITS.GRATIS.simulados).toBe(false);
    expect(PLAN_LIMITS.PREMIUM.simulados).toBe(true);
    expect(PLAN_LIMITS.PROFESSOR.simulados).toBe(true);
  });

  it("só o plano Professor tem acesso a turmas", () => {
    expect(PLAN_LIMITS.GRATIS.turmas).toBe(false);
    expect(PLAN_LIMITS.PREMIUM.turmas).toBe(false);
    expect(PLAN_LIMITS.PROFESSOR.turmas).toBe(true);
  });

  it("aumenta os limites diários da IA a cada nível de plano", () => {
    expect(PLAN_LIMITS.PREMIUM.ia.mensagensPorDia).toBeGreaterThan(PLAN_LIMITS.GRATIS.ia.mensagensPorDia);
    expect(PLAN_LIMITS.PROFESSOR.ia.mensagensPorDia).toBeGreaterThanOrEqual(PLAN_LIMITS.PREMIUM.ia.mensagensPorDia);
  });
});
