import { describe, expect, it } from "vitest";
import { calcularConsistencia, calcularDashboard, calcularHorasLiquidas } from "@/lib/domain/dashboard";

describe("cálculo de horas líquidas", () => {
  it("subtrai as pausas da duração total", () => {
    const horas = calcularHorasLiquidas([
      { data: new Date(), duracaoMin: 60, pausasMin: 10 },
      { data: new Date(), duracaoMin: 30, pausasMin: 0 },
    ]);
    expect(horas).toBeCloseTo(80 / 60, 2);
  });

  it("nunca soma horas negativas em uma sessão", () => {
    const horas = calcularHorasLiquidas([{ data: new Date(), duracaoMin: 10, pausasMin: 20 }]);
    expect(horas).toBe(0);
  });
});

describe("consistência", () => {
  it("calcula o percentual de dias estudados no período", () => {
    const consistencia = calcularConsistencia(
      [
        { data: new Date("2026-01-01"), duracaoMin: 30, pausasMin: 0 },
        { data: new Date("2026-01-02"), duracaoMin: 30, pausasMin: 0 },
      ],
      4,
    );
    expect(consistencia).toBe(50);
  });
});

describe("agregação completa do dashboard", () => {
  it("combina sessões, questões, metas e revisões", () => {
    const stats = calcularDashboard({
      sessoesTotal: [{ data: new Date("2026-01-01"), duracaoMin: 120, pausasMin: 0 }],
      sessoesSemana: [{ data: new Date("2026-01-01"), duracaoMin: 120, pausasMin: 0 }],
      respostas: [{ correta: true }, { correta: true }, { correta: false }],
      metas: [{ status: "ativa" }, { status: "concluida" }, { status: "atrasada" }],
      revisoes: [{ status: "pendente" }, { status: "atrasada" }, { status: "atrasada" }],
      diasNoPeriodo: 7,
    });

    expect(stats.totalQuestoes).toBe(3);
    expect(stats.totalAcertos).toBe(2);
    expect(stats.percentualAcerto).toBe(67);
    expect(stats.metasAtivas).toBe(1);
    expect(stats.metasConcluidas).toBe(1);
    expect(stats.metasAtrasadas).toBe(1);
    expect(stats.revisoesAtrasadas).toBe(2);
    expect(stats.revisoesPendentes).toBe(1);
  });
});
