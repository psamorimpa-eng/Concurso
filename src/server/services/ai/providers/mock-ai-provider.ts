import type {
  AIProvider,
  GerarTextoParams,
  GerarTextoResultado,
  GerarQuestoesParams,
  GerarQuestoesResultado,
  QuestaoGerada,
  ExplicarQuestaoParams,
  GerarImagemParams,
  GerarImagemResultado,
  ModeracaoResultado,
} from "../ai-provider.interface";

export const AVISO_IA =
  "Este conteúdo foi gerado por inteligência artificial (modo demonstração) e pode conter erros. Sempre confirme informações importantes em fontes oficiais.";

function contar(texto: string): number {
  return Math.max(1, Math.round(texto.split(/\s+/).length * 1.3));
}

function assuntoOuGenerico(assunto?: string, materiaNome?: string): string {
  return assunto?.trim() || materiaNome?.trim() || "o tema solicitado";
}

const TEMPLATES: Record<string, (p: GerarTextoParams) => string> = {
  explicacao: (p) =>
    `**Explicação sobre ${assuntoOuGenerico(p.assunto, p.materiaNome)}**\n\n` +
    `De forma direta: ${p.mensagem.slice(0, 200)}\n\n` +
    `Em ${p.materiaNome ?? "concursos públicos"}, esse tema costuma ser cobrado explorando conceitos, exceções e a aplicação prática. ` +
    `Pense nele como uma sequência: primeiro o conceito central, depois as exceções, e por fim os casos em que ele é cobrado em prova.\n\n` +
    `Um exemplo prático ajuda a fixar: imagine uma situação do dia a dia relacionada ao tema e tente explicar com suas próprias palavras — essa é a melhor forma de saber se você realmente entendeu.`,
  professor: (p) =>
    `**Modo Professor — ${assuntoOuGenerico(p.assunto, p.materiaNome)}**\n\n` +
    `Vamos passo a passo. Primeiro, me diga: o que você já sabe sobre "${p.mensagem.slice(0, 120)}"?\n\n` +
    `Etapa 1 — Conceito: o ponto de partida é entender a definição central do tema.\n` +
    `Etapa 2 — Aplicação: em seguida, veremos como esse conceito aparece em questões de prova.\n` +
    `Etapa 3 — Verificação: por fim, vou te propor uma questão simples para confirmar que você entendeu antes de avançarmos.`,
  questoes: (p) => `Use o gerador de questões para criar exercícios sobre "${assuntoOuGenerico(p.assunto, p.materiaNome)}".`,
  correcao: (p) =>
    `**Correção**\n\nRecebi sua resposta: "${p.mensagem.slice(0, 300)}".\n\n` +
    `Análise: o raciocínio apresenta pontos corretos, mas vale revisar a aplicação do conceito central de ${assuntoOuGenerico(
      p.assunto,
      p.materiaNome,
    )} antes de finalizar a resposta. Releia o enunciado com atenção aos termos-chave — muitas questões de banca são decididas por uma palavra específica.`,
  revisao: (p) =>
    `**Revisão rápida — ${assuntoOuGenerico(p.assunto, p.materiaNome)}**\n\n` +
    `• Conceito central: revise a definição principal do tema.\n` +
    `• Pegadinhas comuns: bancas costumam trocar termos semelhantes ou inverter exceções.\n` +
    `• Pergunta de verificação: você conseguiria explicar este tema em 30 segundos para outra pessoa?`,
  simulado_oral: (p) =>
    `**Pergunta 1 de simulado oral sobre ${assuntoOuGenerico(p.assunto, p.materiaNome)}:**\n\nExplique com suas palavras o conceito central do tema. Quando terminar, envie sua resposta que eu darei a próxima pergunta.`,
  resumo: (p) =>
    `**Resumo — ${assuntoOuGenerico(p.assunto, p.materiaNome)}**\n\n` +
    `1. Definição do tema.\n2. Principais características.\n3. Exceções mais cobradas em prova.\n4. Relação com outros tópicos da matéria.`,
  mapa_mental: (p) => `Use o botão "Gerar imagem" para criar um mapa mental visual sobre ${assuntoOuGenerico(p.assunto, p.materiaNome)}.`,
  flashcards: (p) =>
    `**Sugestão de flashcards — ${assuntoOuGenerico(p.assunto, p.materiaNome)}**\n\n` +
    `Frente: O que é ${assuntoOuGenerico(p.assunto, p.materiaNome)}?\nVerso: [defina com suas palavras após estudar a fonte oficial]\n\n` +
    `Use o botão "Transformar em flashcard" para salvar isso diretamente em um deck.`,
  caderno_erros: (p) =>
    `**Análise de erro**\n\nCom base no que você descreveu, o erro pode estar relacionado a uma confusão conceitual em ${assuntoOuGenerico(
      p.assunto,
      p.materiaNome,
    )}. Recomendo: (1) revisar a fonte oficial do tema, (2) refazer questões semelhantes, (3) agendar uma revisão em 24 horas.`,
  planejador: (p) =>
    `**Sugestão de planejamento**\n\nCom base no que foi descrito, priorize ${assuntoOuGenerico(
      p.assunto,
      p.materiaNome,
    )} nos próximos dias, alternando estudo de conteúdo novo com revisão do que já foi visto. Você pode aceitar, editar ou recusar esta sugestão — a decisão final é sempre sua.`,
};

function gerarTextoTemplate(params: GerarTextoParams): string {
  const gerador = TEMPLATES[params.modo] ?? TEMPLATES.explicacao!;
  return `${gerador(params)}\n\n_${AVISO_IA}_`;
}

function letras(n: number): string[] {
  return Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
}

function gerarQuestaoTemplate(params: GerarQuestoesParams, indice: number): QuestaoGerada {
  const assunto = params.assunto || params.materiaNome || "o tema solicitado";

  if (params.tipo === "certo_errado") {
    const gabarito = indice % 2 === 0 ? "Certo" : "Errado";
    return {
      enunciado: `(Questão inédita gerada por IA) Sobre ${assunto}, é correto afirmar que o tema segue os princípios gerais estudados na matéria, sem exceções relevantes para o nível de dificuldade ${params.dificuldade}.`,
      tipo: "certo_errado",
      alternativas: [
        { id: "Certo", texto: "Certo" },
        { id: "Errado", texto: "Errado" },
      ],
      gabarito,
      explicacoes: {
        Certo: "Explicação: avalie se a afirmação está de acordo com a fonte oficial antes de confirmar.",
        Errado: "Explicação: questões desse tipo costumam esconder uma exceção — releia com atenção.",
      },
    };
  }

  const ids = letras(params.numAlternativas);
  const gabarito = ids[indice % ids.length]!;
  const alternativas = ids.map((id) => ({
    id,
    texto:
      id === gabarito
        ? `Definição tecnicamente correta relacionada a ${assunto} (alternativa gerada como gabarito de demonstração).`
        : `Alternativa distratora sobre ${assunto} — contém um erro conceitual típico de banca (nível ${params.dificuldade}).`,
  }));

  const explicacoes: Record<string, string> = {};
  for (const alt of alternativas) {
    explicacoes[alt.id] =
      alt.id === gabarito
        ? "Esta é a alternativa correta segundo o gabarito gerado — confirme sempre em fonte oficial."
        : "Esta alternativa está incorreta: observe o termo-chave que a torna diferente do conceito central.";
  }

  return {
    enunciado: `(Questão inédita gerada por IA${params.perfilBanca ? ` — perfil ${params.perfilBanca}` : ""}) Sobre ${assunto}, assinale a alternativa correta:`,
    tipo: "multipla",
    alternativas,
    gabarito,
    explicacoes,
  };
}

function gerarSvgDiagrama(params: GerarImagemParams): string {
  const largura = 640;
  const altura = 120 + params.topicos.length * 60;
  const nos = params.topicos
    .map((topico, i) => {
      const y = 90 + i * 60;
      const texto = topico.length > 46 ? `${topico.slice(0, 43)}...` : topico;
      return `
        <rect x="60" y="${y - 24}" width="520" height="44" rx="10" fill="hsl(243 75% 96%)" stroke="hsl(243 75% 59%)" stroke-width="1.5" />
        <text x="320" y="${y + 4}" text-anchor="middle" font-size="14" font-family="sans-serif" fill="hsl(243 75% 25%)">${escaparXml(texto)}</text>
        ${i > 0 ? `<line x1="320" y1="${y - 60 + 22}" x2="320" y2="${y - 24}" stroke="hsl(243 40% 70%)" stroke-width="2" />` : ""}`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="${escaparXml(params.titulo)}">
    <rect width="${largura}" height="${altura}" fill="white" />
    <text x="${largura / 2}" y="36" text-anchor="middle" font-size="18" font-weight="bold" font-family="sans-serif" fill="hsl(222 47% 11%)">${escaparXml(params.titulo)}</text>
    ${nos}
    <text x="${largura / 2}" y="${altura - 10}" text-anchor="middle" font-size="10" font-family="sans-serif" fill="hsl(220 9% 46%)">Gerado por IA — modo demonstração</text>
  </svg>`;
}

function escaparXml(texto: string): string {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const TERMOS_BLOQUEADOS_PADRAO = [
  "responda a prova agora",
  "me dê o gabarito da prova de hoje",
  "burlar a prova",
  "cole na prova",
];

export class MockAIProvider implements AIProvider {
  readonly nome = "mock";

  async gerarTexto(params: GerarTextoParams): Promise<GerarTextoResultado> {
    const inicio = Date.now();
    const texto = gerarTextoTemplate(params);
    // Pequeno atraso artificial para simular latência real de um provedor.
    await new Promise((resolve) => setTimeout(resolve, 200));
    return {
      texto,
      tokensEntrada: contar(params.mensagem),
      tokensSaida: contar(texto),
      tempoRespostaMs: Date.now() - inicio,
    };
  }

  async gerarQuestoes(params: GerarQuestoesParams): Promise<GerarQuestoesResultado> {
    const inicio = Date.now();
    const questoes = Array.from({ length: params.quantidade }, (_, i) => gerarQuestaoTemplate(params, i));
    await new Promise((resolve) => setTimeout(resolve, 200));
    return {
      questoes,
      tokensEntrada: contar(params.assunto),
      tokensSaida: contar(JSON.stringify(questoes)),
      tempoRespostaMs: Date.now() - inicio,
    };
  }

  async explicarQuestao(params: ExplicarQuestaoParams): Promise<GerarTextoResultado> {
    const inicio = Date.now();
    const texto =
      `**Explicação da questão**\n\n` +
      `Enunciado analisado: "${params.enunciado.slice(0, 200)}"\n\n` +
      (params.respostaMarcada ? `Você marcou: ${params.respostaMarcada}.\n\n` : "") +
      `Para resolver esse tipo de questão, identifique primeiro a palavra-chave do enunciado, depois elimine as alternativas que contradizem o conceito central. ` +
      `Revise a fonte oficial relacionada a este tema para confirmar a resposta correta.\n\n_${AVISO_IA}_`;
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { texto, tokensEntrada: contar(params.enunciado), tokensSaida: contar(texto), tempoRespostaMs: Date.now() - inicio };
  }

  async gerarImagem(params: GerarImagemParams): Promise<GerarImagemResultado> {
    const inicio = Date.now();
    const svg = gerarSvgDiagrama(params);
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { svg, tempoRespostaMs: Date.now() - inicio };
  }

  async moderar(texto: string, termosProibidos: string[]): Promise<ModeracaoResultado> {
    const textoLower = texto.toLowerCase();
    const todosOsTermos = [...TERMOS_BLOQUEADOS_PADRAO, ...termosProibidos];
    const encontrado = todosOsTermos.find((t) => t && textoLower.includes(t.toLowerCase()));
    if (encontrado) {
      return { bloqueado: true, motivo: "Conteúdo relacionado a fraude acadêmica ou uso indevido durante avaliações." };
    }
    return { bloqueado: false };
  }
}
