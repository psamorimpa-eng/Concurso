import { describe, expect, it } from "vitest";
import {
  calcularNotaFinal,
  distanciaDaCorte,
  gerarCenarios,
  simularGanhoPorMateria,
} from "@/lib/domain/simulador-posicao";

describe("simulador de posição — cálculo de nota final", () => {
  it("pondera cada matéria pelo peso informado", () => {
    const resultado = calcularNotaFinal({
      materias: [
        { materiaId: "a", acertos: 10, totalQuestoes: 10, peso: 2 },
        { materiaId: "b", acertos: 5, totalQuestoes: 10, peso: 1 },
      ],
    });
    // a: 100% * 10 * 2 = 20 ; b: 50% * 10 * 1 = 5 => 25
    expect(resultado.notaFinal).toBe(25);
  });

  it("marca eliminação quando não atinge o mínimo em matéria eliminatória", () => {
    const resultado = calcularNotaFinal({
      materias: [{ materiaId: "a", acertos: 1, totalQuestoes: 10, peso: 1, minimoAcertosEliminatorio: 5 }],
    });
    expect(resultado.eliminado).toBe(true);
    expect(resultado.materiasEliminatorias).toContain("a");
  });

  it("soma redação e títulos à nota final", () => {
    const resultado = calcularNotaFinal({
      materias: [{ materiaId: "a", acertos: 10, totalQuestoes: 10, peso: 1 }],
      notaRedacao: 8,
      pesoRedacao: 2,
      pontosTitulos: 3,
    });
    expect(resultado.notaFinal).toBe(10 + 16 + 3);
  });
});

describe("cenários de simulação", () => {
  it("gera cenário conservador, provável e otimista em torno da nota base", () => {
    const cenarios = gerarCenarios(100, 10);
    expect(cenarios.conservador).toBe(90);
    expect(cenarios.provavel).toBe(100);
    expect(cenarios.otimista).toBe(110);
  });
});

describe("distância da nota de corte", () => {
  it("calcula positivo quando acima do corte e negativo quando abaixo", () => {
    expect(distanciaDaCorte(80, 70)).toBe(10);
    expect(distanciaDaCorte(60, 70)).toBe(-10);
  });
});

describe("simulação de ganho por matéria", () => {
  it("mostra o impacto de melhorar uma matéria específica", () => {
    const materias = [
      { materiaId: "a", acertos: 5, totalQuestoes: 10, peso: 1 },
      { materiaId: "b", acertos: 5, totalQuestoes: 10, peso: 1 },
    ];
    const resultado = simularGanhoPorMateria(materias, "a", 1);
    expect(resultado.notaFinalSimulada).toBeGreaterThan(resultado.notaFinalAtual);
    expect(resultado.ganho).toBeGreaterThan(0);
  });
});
