import { prisma } from "@/lib/prisma";
import type { AIProvider } from "../ai-provider.interface";

export class ConteudoBloqueadoError extends Error {
  constructor(motivo: string) {
    super(motivo);
    this.name = "ConteudoBloqueadoError";
  }
}

const LIMITE_CARACTERES_MENSAGEM = 4000;

/** Remove marcações potencialmente perigosas antes de persistir/exibir conteúdo. */
export function sanitizarTexto(texto: string): string {
  return texto
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .slice(0, 20000);
}

export async function moderarOuFalhar(provider: AIProvider, userId: string, texto: string) {
  if (texto.length > LIMITE_CARACTERES_MENSAGEM) {
    throw new ConteudoBloqueadoError(`Mensagem muito longa (máximo de ${LIMITE_CARACTERES_MENSAGEM} caracteres).`);
  }

  const config = await prisma.configuracaoIA.findFirst();
  const resultado = await provider.moderar(texto, config?.termosProibidos ?? []);

  if (resultado.bloqueado) {
    await prisma.logModeracao.create({
      data: { userId, conteudo: texto.slice(0, 500), motivo: resultado.motivo ?? "Conteúdo bloqueado", bloqueado: true },
    });
    throw new ConteudoBloqueadoError(
      resultado.motivo ?? "Não é possível processar esta solicitação. Reformule sua pergunta.",
    );
  }
}
