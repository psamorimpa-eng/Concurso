import { describe, expect, it } from "vitest";
import {
  atualizarSequencia,
  calcularNivel,
  deveEncerrarTeste,
  estimarNivelMateria,
  proximaDificuldade,
} from "@/lib/domain/gamificacao";

describe("XP e nível", () => {
  it("começa no nível 1 com 0 xp", () => {
    expect(calcularNivel(0).nivel).toBe(1);
  });

  it("sobe de nível ao acumular o xp necessário", () => {
    const resultado = calcularNivel(100); // xpParaNivel(1) = 100
    expect(resultado.nivel).toBe(2);
    expect(resultado.xpAtualNoNivel).toBe(0);
  });

  it("calcula progresso percentual dentro do nível atual", () => {
    const resultado = calcularNivel(50);
    expect(resultado.nivel).toBe(1);
    expect(resultado.progressoPercentual).toBe(50);
  });
});

describe("sequência diária (streak)", () => {
  it("inicia a sequência na primeira atividade", () => {
    const r = atualizarSequencia({
      ultimaAtividade: null,
      agora: new Date("2026-01-01"),
      sequenciaAtual: 0,
      sequenciaRecorde: 0,
      recuperacoesDisponiveis: 1,
    });
    expect(r.sequenciaAtual).toBe(1);
    expect(r.status).toBe("primeira_atividade");
  });

  it("incrementa quando estuda em dias consecutivos", () => {
    const r = atualizarSequencia({
      ultimaAtividade: new Date("2026-01-01"),
      agora: new Date("2026-01-02"),
      sequenciaAtual: 3,
      sequenciaRecorde: 5,
      recuperacoesDisponiveis: 1,
    });
    expect(r.sequenciaAtual).toBe(4);
    expect(r.status).toBe("incrementada");
  });

  it("usa recuperação quando pula um dia e há crédito disponível", () => {
    const r = atualizarSequencia({
      ultimaAtividade: new Date("2026-01-01"),
      agora: new Date("2026-01-03"),
      sequenciaAtual: 3,
      sequenciaRecorde: 5,
      recuperacoesDisponiveis: 1,
    });
    expect(r.status).toBe("recuperada");
    expect(r.usouRecuperacao).toBe(true);
    expect(r.sequenciaAtual).toBe(4);
  });

  it("quebra a sequência quando pula dias e não há recuperação disponível", () => {
    const r = atualizarSequencia({
      ultimaAtividade: new Date("2026-01-01"),
      agora: new Date("2026-01-05"),
      sequenciaAtual: 3,
      sequenciaRecorde: 5,
      recuperacoesDisponiveis: 0,
    });
    expect(r.status).toBe("quebrada");
    expect(r.sequenciaAtual).toBe(1);
  });
});

describe("teste de nivelamento adaptativo", () => {
  it("aumenta a dificuldade após acerto e diminui após erro, respeitando limites", () => {
    expect(proximaDificuldade(3, true)).toBe(4);
    expect(proximaDificuldade(3, false)).toBe(2);
    expect(proximaDificuldade(5, true)).toBe(5);
    expect(proximaDificuldade(1, false)).toBe(1);
  });

  it("encerra o teste quando todas as matérias atingem o mínimo de respostas", () => {
    const respostas = [
      { materia: "portugues", dificuldade: 3, correta: true },
      { materia: "portugues", dificuldade: 3, correta: true },
      { materia: "portugues", dificuldade: 3, correta: false },
      { materia: "matematica", dificuldade: 3, correta: true },
      { materia: "matematica", dificuldade: 3, correta: true },
      { materia: "matematica", dificuldade: 3, correta: true },
    ];
    expect(deveEncerrarTeste(respostas, ["portugues", "matematica"], { minPorMateria: 3 })).toBe(
      true,
    );
    expect(
      deveEncerrarTeste(respostas.slice(0, 4), ["portugues", "matematica"], { minPorMateria: 3 }),
    ).toBe(false);
  });

  it("encerra ao atingir o total máximo mesmo sem cobrir todas as matérias", () => {
    const respostas = Array.from({ length: 5 }, () => ({
      materia: "portugues",
      dificuldade: 3,
      correta: true,
    }));
    expect(
      deveEncerrarTeste(respostas, ["portugues", "matematica"], { minPorMateria: 10, maxTotal: 5 }),
    ).toBe(true);
  });

  it("estima nível mais alto para quem acerta questões difíceis", () => {
    const avancado = estimarNivelMateria([
      { materia: "x", dificuldade: 5, correta: true },
      { materia: "x", dificuldade: 5, correta: true },
      { materia: "x", dificuldade: 4, correta: true },
    ]);
    const iniciante = estimarNivelMateria([
      { materia: "x", dificuldade: 1, correta: false },
      { materia: "x", dificuldade: 1, correta: false },
    ]);
    expect(avancado.percentualDominio).toBeGreaterThan(iniciante.percentualDominio);
  });
});
