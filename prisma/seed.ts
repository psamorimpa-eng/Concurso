/* eslint-disable no-console */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PROMPTS_PADRAO } from "../src/server/services/ai/prompts/registry";

const prisma = new PrismaClient();

const SENHA_DEMO = "Demo@1234";

function diasAtras(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function diasDepois(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

async function criarUsuarioBase(params: { name: string; email: string; role: "ALUNO" | "PROFESSOR" | "ADMIN"; plano: "GRATIS" | "PREMIUM" | "PROFESSOR" }) {
  const passwordHash = await bcrypt.hash(SENHA_DEMO, 12);
  const user = await prisma.user.upsert({
    where: { email: params.email },
    create: { name: params.name, email: params.email, passwordHash, role: params.role, plano: params.plano },
    update: { name: params.name, passwordHash, role: params.role, plano: params.plano },
  });

  await prisma.assinatura.upsert({
    where: { userId: user.id },
    create: { userId: user.id, plano: params.plano, status: "ativa", provedor: "simulado" },
    update: { plano: params.plano },
  });
  await prisma.perfilGamificacao.upsert({ where: { userId: user.id }, create: { userId: user.id }, update: {} });
  await prisma.consentimentoComparacao.upsert({
    where: { userId: user.id },
    create: { userId: user.id, autorizado: params.plano !== "GRATIS" },
    update: {},
  });

  return user;
}

async function main() {
  console.log("Seed: iniciando...");

  // ------------------------------------------------------------------
  // Configuração global
  // ------------------------------------------------------------------
  const configExistente = await prisma.configuracaoIA.findFirst();
  if (!configExistente) {
    await prisma.configuracaoIA.create({ data: {} });
  }

  for (const [plano, limites] of Object.entries({
    GRATIS: { mensagensPorDia: 15, questoesPorDia: 5, imagensPorDia: 2, historicoDias: 7 },
    PREMIUM: { mensagensPorDia: 200, questoesPorDia: 60, imagensPorDia: 30, historicoDias: 365 },
    PROFESSOR: { mensagensPorDia: 300, questoesPorDia: 100, imagensPorDia: 50, historicoDias: 365 },
  } as const)) {
    await prisma.limitePlanoIA.upsert({
      where: { plano: plano as any },
      create: { plano: plano as any, ...limites },
      update: limites,
    });
  }

  for (const prompt of PROMPTS_PADRAO) {
    await prisma.promptInterno.upsert({
      where: { chave: prompt.chave },
      create: prompt,
      update: {},
    });
  }

  await prisma.textoInstitucional.upsert({
    where: { chave: "sobre" },
    create: { chave: "sobre", titulo: "Sobre o Aprova Plano", conteudo: "O Aprova Plano ajuda candidatos a concursos públicos a organizar seus estudos de forma consistente e baseada em dados." },
    update: {},
  });
  await prisma.textoInstitucional.upsert({
    where: { chave: "aviso_ia" },
    create: { chave: "aviso_ia", titulo: "Aviso sobre a Aprova IA", conteudo: "Este conteúdo foi gerado por inteligência artificial e pode conter erros. Sempre confirme informações importantes em fontes oficiais." },
    update: {},
  });

  await prisma.cupom.upsert({
    where: { codigo: "BEMVINDO10" },
    create: { codigo: "BEMVINDO10", descricao: "10% de desconto de boas-vindas", percentualOff: 10, usosMax: 1000 },
    update: {},
  });

  const bannerExistente = await prisma.banner.findFirst({ where: { titulo: "Conheça o plano Premium" } });
  if (!bannerExistente) {
    await prisma.banner.create({ data: { titulo: "Conheça o plano Premium", posicao: "dashboard_topo" } });
  }

  console.log("Seed: configuração global criada.");

  // ------------------------------------------------------------------
  // Usuários de demonstração
  // ------------------------------------------------------------------
  const admin = await criarUsuarioBase({ name: "Admin Demo", email: "admin@demo.aprovaplano.com.br", role: "ADMIN", plano: "PREMIUM" });
  const alunoGratis = await criarUsuarioBase({ name: "Ana Souza", email: "aluno@demo.aprovaplano.com.br", role: "ALUNO", plano: "GRATIS" });
  const alunoPremium = await criarUsuarioBase({ name: "Bruno Lima", email: "aluno.premium@demo.aprovaplano.com.br", role: "ALUNO", plano: "PREMIUM" });
  const professor = await criarUsuarioBase({ name: "Profa. Carla Mendes", email: "professor@demo.aprovaplano.com.br", role: "PROFESSOR", plano: "PROFESSOR" });

  console.log("Seed: usuários criados.");

  // ------------------------------------------------------------------
  // Concurso + matérias (aluno grátis)
  // ------------------------------------------------------------------
  const concursoGratis = await prisma.concurso.create({
    data: {
      userId: alunoGratis.id,
      orgao: "Tribunal de Justiça de São Paulo",
      cargo: "Analista Judiciário",
      banca: "VUNESP",
      dataProva: diasDepois(75),
      status: "estudando",
      materias: {
        create: [
          { nome: "Língua Portuguesa", peso: 3, prioridade: 1, cor: "#6366f1", ordem: 0 },
          { nome: "Direito Constitucional", peso: 3, prioridade: 1, cor: "#22c55e", ordem: 1 },
          { nome: "Direito Administrativo", peso: 2, prioridade: 2, cor: "#f59e0b", ordem: 2 },
          { nome: "Raciocínio Lógico", peso: 1, prioridade: 3, cor: "#ef4444", ordem: 3 },
        ],
      },
    },
    include: { materias: true },
  });

  const [portugues, constitucional, administrativo] = concursoGratis.materias;

  await prisma.editalItem.createMany({
    data: [
      { concursoId: concursoGratis.id, materiaId: portugues!.id, descricao: "Interpretação de texto", status: "dominado", percentual: 100, prioridade: 2, ordem: 0 },
      { concursoId: concursoGratis.id, materiaId: portugues!.id, descricao: "Crase", status: "estudando", percentual: 50, prioridade: 2, ordem: 1 },
      { concursoId: concursoGratis.id, materiaId: constitucional!.id, descricao: "Direitos e garantias fundamentais", status: "revisado", percentual: 80, prioridade: 1, ordem: 0 },
      { concursoId: concursoGratis.id, materiaId: constitucional!.id, descricao: "Organização dos poderes", status: "nao_iniciado", percentual: 0, prioridade: 1, ordem: 1 },
      { concursoId: concursoGratis.id, materiaId: administrativo!.id, descricao: "Atos administrativos", status: "estudando", percentual: 30, prioridade: 2, ordem: 0 },
    ],
  });

  // Plano de estudos + disponibilidade + ciclo
  const planoGratis = await prisma.planoEstudo.create({
    data: {
      concursoId: concursoGratis.id,
      horasSemanais: 14,
      disponibilidades: {
        create: [0, 1, 2, 3, 4, 5, 6].map((dia) => ({ diaSemana: dia, horasDisponiveis: dia === 0 || dia === 6 ? 1 : 2.5 })),
      },
    },
  });

  const cicloGratis = await prisma.ciclo.create({
    data: {
      planoId: planoGratis.id,
      numero: 1,
      itens: {
        create: [
          { materiaId: portugues!.id, horasPlanejadas: 4, horasRealizadas: 3, ordem: 0 },
          { materiaId: constitucional!.id, horasPlanejadas: 5, horasRealizadas: 2, ordem: 1 },
          { materiaId: administrativo!.id, horasPlanejadas: 3.5, horasRealizadas: 1, ordem: 2 },
        ],
      },
    },
  });

  await prisma.meta.create({
    data: { planoId: planoGratis.id, titulo: "Resolver 100 questões de Português", tipo: "questoes", alvo: 100, progresso: 18, dataFim: diasDepois(30) },
  });

  // Sessões de estudo (últimos 14 dias)
  for (let i = 0; i < 10; i++) {
    const materia = [portugues, constitucional, administrativo][i % 3]!;
    await prisma.sessaoEstudo.create({
      data: {
        userId: alunoGratis.id,
        materiaId: materia.id,
        tipo: i % 2 === 0 ? "pomodoro" : "cronometro",
        inicio: diasAtras(13 - i),
        duracaoMin: 45 + (i % 3) * 15,
        pausasMin: 5,
        dificuldade: 1 + (i % 5),
        observacoes: i === 0 ? "Boa sessão, entendi bem o conteúdo." : null,
      },
    });
  }

  // Revisões (pendente, atrasada, concluída)
  await prisma.revisao.createMany({
    data: [
      { userId: alunoGratis.id, titulo: "Crase — regras gerais", materiaId: portugues!.id, dataAgendada: diasDepois(1), etapa: 1, intervaloDias: 1, status: "pendente" },
      { userId: alunoGratis.id, titulo: "Direitos fundamentais — art. 5º", materiaId: constitucional!.id, dataAgendada: diasAtras(3), etapa: 2, intervaloDias: 7, status: "atrasada" },
      { userId: alunoGratis.id, titulo: "Atos administrativos — atributos", materiaId: administrativo!.id, dataAgendada: diasAtras(10), etapa: 1, intervaloDias: 1, status: "concluida", dataConcluida: diasAtras(9) },
    ],
  });

  // Questões + respostas (algumas erradas para o caderno de erros)
  const questao1 = await prisma.questao.create({
    data: {
      userId: alunoGratis.id,
      concursoId: concursoGratis.id,
      materiaId: portugues!.id,
      enunciado: "Assinale a alternativa em que o uso do acento indicativo de crase está correto.",
      tipo: "multipla",
      alternativas: [
        { id: "A", texto: "Cheguei à escola às 8 horas." },
        { id: "B", texto: "Refiro-me à ele com respeito." },
        { id: "C", texto: "Vou à pé todos os dias." },
        { id: "D", texto: "Entreguei o documento à Maria." },
      ],
      gabarito: "A",
      banca: "VUNESP",
      ano: 2023,
      tags: ["crase", "gramática"],
      fonte: "manual",
    },
  });

  const questao2 = await prisma.questao.create({
    data: {
      userId: alunoGratis.id,
      concursoId: concursoGratis.id,
      materiaId: constitucional!.id,
      enunciado: "Julgue: os direitos e garantias fundamentais previstos na Constituição Federal são taxativos (numerus clausus).",
      tipo: "certo_errado",
      gabarito: "Errado",
      banca: "VUNESP",
      ano: 2022,
      tags: ["direitos fundamentais"],
      fonte: "manual",
    },
  });

  await prisma.respostaQuestao.create({ data: { userId: alunoGratis.id, questaoId: questao1.id, respostaDada: "B", correta: false, origem: "caderno" } });
  await prisma.respostaQuestao.create({ data: { userId: alunoGratis.id, questaoId: questao2.id, respostaDada: "Errado", correta: true, origem: "caderno" } });

  // Flashcards
  const deckGratis = await prisma.deckFlashcard.create({
    data: {
      userId: alunoGratis.id,
      materiaId: constitucional!.id,
      nome: "Constitucional — princípios",
      categoria: "Legislação",
      flashcards: {
        create: [
          { frente: "O que é o princípio da dignidade da pessoa humana?", verso: "Fundamento da República (art. 1º, III, CF) que orienta toda a interpretação constitucional." },
          { frente: "Quais são os poderes da União?", verso: "Legislativo, Executivo e Judiciário (art. 2º, CF)." },
        ],
      },
    },
  });
  void deckGratis;

  console.log("Seed: dados do aluno grátis criados.");

  // ------------------------------------------------------------------
  // Aluno Premium — dados mais completos
  // ------------------------------------------------------------------
  const concursoPremium = await prisma.concurso.create({
    data: {
      userId: alunoPremium.id,
      orgao: "Instituto Nacional do Seguro Social",
      cargo: "Técnico do Seguro Social",
      banca: "CESPE/CEBRASPE",
      dataProva: diasDepois(20),
      status: "estudando",
      materias: {
        create: [
          { nome: "Língua Portuguesa", peso: 2, prioridade: 2, cor: "#6366f1", ordem: 0 },
          { nome: "Direito Previdenciário", peso: 4, prioridade: 1, cor: "#22c55e", ordem: 1 },
          { nome: "Informática", peso: 1, prioridade: 3, cor: "#0ea5e9", ordem: 2 },
        ],
      },
    },
    include: { materias: true },
  });
  const [portuguesP, previdenciario] = concursoPremium.materias;

  const questoesPremium = await Promise.all(
    Array.from({ length: 8 }, (_, i) =>
      prisma.questao.create({
        data: {
          userId: alunoPremium.id,
          concursoId: concursoPremium.id,
          materiaId: i % 2 === 0 ? previdenciario!.id : portuguesP!.id,
          enunciado: `Questão de exemplo ${i + 1} sobre ${i % 2 === 0 ? "Direito Previdenciário" : "Língua Portuguesa"}.`,
          tipo: "certo_errado",
          gabarito: i % 3 === 0 ? "Errado" : "Certo",
          banca: "CESPE/CEBRASPE",
          ano: 2024,
          fonte: "manual",
        },
      }),
    ),
  );

  const simuladoPremium = await prisma.simulado.create({
    data: {
      userId: alunoPremium.id,
      concursoId: concursoPremium.id,
      titulo: "Simulado geral — 1ª fase",
      tempoMin: 90,
      numQuestoes: questoesPremium.length,
      status: "finalizado",
      iniciadoEm: diasAtras(2),
      finalizadoEm: diasAtras(2),
      acertos: 6,
      erros: 2,
      emBranco: 0,
      notaFinal: 75,
      itens: {
        create: questoesPremium.map((q, i) => ({
          questaoId: q.id,
          ordem: i,
          respostaDada: i < 6 ? q.gabarito : q.gabarito === "Certo" ? "Errado" : "Certo",
          correta: i < 6,
        })),
      },
    },
  });
  void simuladoPremium;

  await prisma.perfilGamificacao.update({
    where: { userId: alunoPremium.id },
    data: { xp: 340, sequenciaAtual: 12, sequenciaRecorde: 18, ultimaAtividade: new Date() },
  });

  const provaAnterior = await prisma.provaAnterior.create({
    data: { userId: alunoPremium.id, concursoId: concursoPremium.id, orgao: "INSS", cargo: "Técnico do Seguro Social", banca: "CESPE/CEBRASPE", ano: 2022, numQuestoes: 100, fonte: "usuario" },
  });
  void provaAnterior;

  await prisma.notaCorte.create({
    data: {
      concursoId: concursoPremium.id,
      cargo: "Técnico do Seguro Social",
      ano: 2022,
      notaCorte: 65,
      notaUltimoClassificado: 63.5,
      notaMedia: 58,
      numVagas: 1000,
      numInscritos: 250000,
      candidatosPorVaga: 250,
      fonte: "usuario",
      dataFonte: new Date(),
    },
  });

  const conversaDemo = await prisma.conversa.create({
    data: {
      userId: alunoPremium.id,
      titulo: "Dúvida sobre carência previdenciária",
      modo: "explicacao",
      materiaId: previdenciario!.id,
      assunto: "Carência",
    },
  });
  await prisma.mensagem.create({ data: { conversaId: conversaDemo.id, papel: "user", conteudo: "O que é carência no Direito Previdenciário?" } });
  await prisma.mensagem.create({
    data: {
      conversaId: conversaDemo.id,
      papel: "assistant",
      conteudo:
        "Carência é o número mínimo de contribuições mensais exigidas para que o segurado tenha direito a um benefício previdenciário. Cada benefício tem sua própria carência definida em lei.\n\n_Este conteúdo foi gerado por inteligência artificial (modo demonstração) e pode conter erros. Sempre confirme informações importantes em fontes oficiais._",
      provedor: "mock",
      tokensEntrada: 12,
      tokensSaida: 48,
      tempoRespostaMs: 220,
    },
  });

  console.log("Seed: dados do aluno premium criados.");

  // ------------------------------------------------------------------
  // Professor — turma com o aluno grátis matriculado
  // ------------------------------------------------------------------
  const turma = await prisma.turma.create({
    data: { professorId: professor.id, nome: "Turma reta final — TJ-SP 2026", descricao: "Acompanhamento semanal para o concurso do TJ-SP." },
  });
  await prisma.matricula.create({ data: { turmaId: turma.id, alunoId: alunoGratis.id } });

  console.log("Seed: turma do professor criada.");

  // ------------------------------------------------------------------
  // Conteúdo público (guias)
  // ------------------------------------------------------------------
  const guias = [
    {
      slug: "como-montar-um-ciclo-de-estudos",
      titulo: "Como montar um ciclo de estudos eficiente",
      resumo: "Aprenda a distribuir seu tempo entre as matérias usando peso e prioridade.",
      corpoMdx:
        "## O que é um ciclo de estudos\n\nUm ciclo de estudos organiza a ordem em que você estuda cada matéria, repetindo a sequência continuamente.\n\n## Como definir o tempo de cada matéria\n\n- Matérias de maior peso no edital recebem mais tempo\n- Matérias em que você tem mais dificuldade recebem prioridade mais alta\n- Nunca zere o tempo de uma matéria, mesmo que você já a domine\n\n## Replanejamento\n\nQuando você atrasa, redistribua as horas pendentes priorizando as matérias de maior prioridade.",
    },
    {
      slug: "como-revisar-com-repeticao-espacada",
      titulo: "Como revisar com repetição espaçada",
      resumo: "O método de revisão em 24 horas, 7 dias e 30 dias explicado passo a passo.",
      corpoMdx:
        "## Por que revisar\n\nSem revisão, a maior parte do que estudamos é esquecida em poucos dias.\n\n## O modelo 24h / 7 dias / 30 dias\n\n- 24 horas depois: primeira revisão\n- 7 dias depois: segunda revisão\n- 30 dias depois: terceira revisão\n\nApós isso, você pode configurar intervalos próprios para o conteúdo que já domina bem.",
    },
    {
      slug: "como-analisar-um-edital-verticalizado",
      titulo: "Como analisar um edital verticalizado",
      resumo: "Transforme o conteúdo programático do edital em uma lista acionável de estudos.",
      corpoMdx:
        "## O que é verticalizar o edital\n\nÉ reorganizar o conteúdo programático item por item, em vez de olhar a matéria como um bloco único.\n\n## Passo a passo\n\n- Copie o conteúdo programático matéria por matéria\n- Quebre cada linha em itens individuais\n- Defina uma prioridade para cada item\n- Acompanhe o status: não iniciado, estudando, revisado ou dominado",
    },
  ];

  for (const guia of guias) {
    await prisma.conteudoPublico.upsert({
      where: { slug: guia.slug },
      create: { ...guia, autorId: admin.id, categoria: "guia", publicado: true, publicadoEm: new Date() },
      update: {},
    });
  }

  console.log("Seed: conteúdo público criado.");
  console.log("\nSeed concluído com sucesso!\n");
  console.log("Contas de demonstração (senha para todas: Demo@1234):");
  console.log("  admin@demo.aprovaplano.com.br       (administrador)");
  console.log("  aluno@demo.aprovaplano.com.br       (plano Grátis)");
  console.log("  aluno.premium@demo.aprovaplano.com.br (plano Premium)");
  console.log("  professor@demo.aprovaplano.com.br   (plano Professor)");
}

main()
  .catch((error) => {
    console.error("Seed falhou:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
