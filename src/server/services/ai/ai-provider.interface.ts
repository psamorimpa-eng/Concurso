/**
 * Contrato que qualquer provedor de IA precisa implementar. A aplicação nunca
 * depende diretamente de um fornecedor específico — apenas desta interface.
 *
 * Implementações:
 * - MockAIProvider  → respostas de demonstração, sem custo, sempre disponível.
 * - (futuro) LocalAIProvider    → modelo local (ex: Ollama) via HTTP.
 * - (futuro) ExternalAIProvider → API externa (ex: Anthropic, OpenAI), com chave
 *   protegida no servidor e nunca exposta ao navegador.
 */

export interface GerarTextoParams {
  modo: string;
  nivel: string;
  mensagem: string;
  materiaNome?: string;
  assunto?: string;
  systemPrompt?: string;
  historico?: { papel: "user" | "assistant"; conteudo: string }[];
}

export interface GerarTextoResultado {
  texto: string;
  tokensEntrada: number;
  tokensSaida: number;
  tempoRespostaMs: number;
}

export interface GerarQuestoesParams {
  materiaNome?: string;
  assunto: string;
  dificuldade: number;
  quantidade: number;
  tipo: "multipla" | "certo_errado";
  numAlternativas: number;
  perfilBanca?: string;
}

export interface QuestaoGerada {
  enunciado: string;
  tipo: "multipla" | "certo_errado";
  alternativas: { id: string; texto: string }[];
  gabarito: string;
  explicacoes: Record<string, string>;
}

export interface GerarQuestoesResultado {
  questoes: QuestaoGerada[];
  tokensEntrada: number;
  tokensSaida: number;
  tempoRespostaMs: number;
}

export interface ExplicarQuestaoParams {
  enunciado: string;
  alternativas?: string;
  respostaMarcada?: string;
}

export interface GerarImagemParams {
  tipo: string;
  titulo: string;
  topicos: string[];
}

export interface GerarImagemResultado {
  svg: string;
  tempoRespostaMs: number;
}

export interface ModeracaoResultado {
  bloqueado: boolean;
  motivo?: string;
}

export interface AIProvider {
  readonly nome: string;
  gerarTexto(params: GerarTextoParams): Promise<GerarTextoResultado>;
  gerarQuestoes(params: GerarQuestoesParams): Promise<GerarQuestoesResultado>;
  explicarQuestao(params: ExplicarQuestaoParams): Promise<GerarTextoResultado>;
  gerarImagem(params: GerarImagemParams): Promise<GerarImagemResultado>;
  moderar(texto: string, termosProibidos: string[]): Promise<ModeracaoResultado>;
}
