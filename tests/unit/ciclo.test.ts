import { describe, expect, it } from "vitest";
import { distribuirCiclo, replanejarPorAtraso } from "@/lib/domain/ciclo";

describe("distribuição do ciclo de estudos", () => {
  it("dá mais horas à matéria de maior peso e prioridade", () => {
    const resultado = distribuirCiclo(
      [
        { id: "a", peso: 3, prioridade: 1 },
        { id: "b", peso: 1, prioridade: 3 },
      ],
      20,
    );
    const a = resultado.find((r) => r.materiaId === "a")!;
    const b = resultado.find((r) => r.materiaId === "b")!;
    expect(a.horasPlanejadas).toBeGreaterThan(b.horasPlanejadas);
  });

  it("soma aproximadamente o total de horas semanais", () => {
    const resultado = distribuirCiclo(
      [
        { id: "a", peso: 2, prioridade: 1 },
        { id: "b", peso: 2, prioridade: 2 },
        { id: "c", peso: 1, prioridade: 3 },
      ],
      15,
    );
    const total = resultado.reduce((acc, r) => acc + r.horasPlanejadas, 0);
    expect(total).toBeGreaterThan(14);
    expect(total).toBeLessThanOrEqual(15.5);
  });

  it("retorna lista vazia quando não há matérias ou horas", () => {
    expect(distribuirCiclo([], 10)).toEqual([]);
    expect(distribuirCiclo([{ id: "a", peso: 1, prioridade: 1 }], 0)).toEqual([]);
  });
});

describe("replanejamento automático por atraso", () => {
  it("cobre tudo quando as horas disponíveis são suficientes", () => {
    const resultado = replanejarPorAtraso(
      [
        { materiaId: "a", horasPendentes: 2, prioridade: 1 },
        { materiaId: "b", horasPendentes: 1, prioridade: 2 },
      ],
      5,
    );
    expect(resultado.find((r) => r.materiaId === "a")!.horasRealocadas).toBe(2);
    expect(resultado.find((r) => r.materiaId === "b")!.horasRealocadas).toBe(1);
  });

  it("prioriza matérias de prioridade alta quando as horas não são suficientes", () => {
    const resultado = replanejarPorAtraso(
      [
        { materiaId: "alta", horasPendentes: 4, prioridade: 1 },
        { materiaId: "baixa", horasPendentes: 4, prioridade: 3 },
      ],
      3,
    );
    const alta = resultado.find((r) => r.materiaId === "alta")!.horasRealocadas;
    const baixa = resultado.find((r) => r.materiaId === "baixa")!.horasRealocadas;
    expect(alta).toBe(3);
    expect(baixa).toBe(0);
  });

  it("não aloca horas negativas quando não há disponibilidade", () => {
    const resultado = replanejarPorAtraso(
      [{ materiaId: "a", horasPendentes: 5, prioridade: 1 }],
      0,
    );
    expect(resultado[0]!.horasRealocadas).toBe(0);
  });
});
