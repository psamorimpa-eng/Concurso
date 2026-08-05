import { describe, expect, it } from "vitest";
import {
  aplicarSM2,
  calcularProximaRevisao,
  estaAtrasada,
  primeiraRevisao,
} from "@/lib/domain/spaced-repetition";

describe("revisões — 24h / 7 dias / 30 dias", () => {
  it("agenda a primeira revisão para 24 horas (1 dia) após o estudo", () => {
    const base = new Date("2026-01-01T10:00:00Z");
    const resultado = primeiraRevisao(base);
    expect(resultado.etapa).toBe(1);
    expect(resultado.intervaloDias).toBe(1);
    expect(resultado.dataAgendada.toISOString().slice(0, 10)).toBe("2026-01-02");
  });

  it("avança para 7 dias na segunda etapa e 30 dias na terceira", () => {
    const base = new Date("2026-01-01T10:00:00Z");
    const etapa2 = calcularProximaRevisao(1, base);
    expect(etapa2.etapa).toBe(2);
    expect(etapa2.intervaloDias).toBe(7);

    const etapa3 = calcularProximaRevisao(2, base);
    expect(etapa3.etapa).toBe(3);
    expect(etapa3.intervaloDias).toBe(30);
  });

  it("permite configurar um intervalo próprio", () => {
    const base = new Date("2026-01-01T10:00:00Z");
    const custom = calcularProximaRevisao(3, base, 90);
    expect(custom.intervaloDias).toBe(90);
  });

  it("identifica revisões atrasadas corretamente", () => {
    const passado = new Date("2020-01-01");
    const futuro = new Date("2999-01-01");
    expect(estaAtrasada(passado)).toBe(true);
    expect(estaAtrasada(futuro)).toBe(false);
  });
});

describe("flashcards — SM-2 simplificado", () => {
  it("reinicia repetições e agenda para o dia seguinte quando o usuário erra", () => {
    const estado = { facilidade: 2.5, intervaloDias: 6, repeticoes: 2 };
    const resultado = aplicarSM2(estado, 1, new Date("2026-01-01"));
    expect(resultado.repeticoes).toBe(0);
    expect(resultado.intervaloDias).toBe(1);
  });

  it("aumenta o intervalo progressivamente em acertos consecutivos", () => {
    let estado = { facilidade: 2.5, intervaloDias: 0, repeticoes: 0 };
    const passo1 = aplicarSM2(estado, 5, new Date("2026-01-01"));
    expect(passo1.intervaloDias).toBe(1);

    const passo2 = aplicarSM2(passo1, 5, new Date("2026-01-02"));
    expect(passo2.intervaloDias).toBe(6);

    const passo3 = aplicarSM2(passo2, 5, new Date("2026-01-08"));
    expect(passo3.intervaloDias).toBeGreaterThan(6);
  });

  it("nunca deixa a facilidade cair abaixo de 1.3", () => {
    let estado = { facilidade: 1.3, intervaloDias: 1, repeticoes: 0 };
    for (let i = 0; i < 10; i++) {
      estado = aplicarSM2(estado, 0, new Date("2026-01-01"));
    }
    expect(estado.facilidade).toBeGreaterThanOrEqual(1.3);
  });
});
