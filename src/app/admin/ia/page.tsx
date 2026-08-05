import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PROMPTS_PADRAO } from "@/server/services/ai/prompts/registry";
import { StatCard } from "@/components/feature/stat-card";
import { ConfiguracaoForm } from "./configuracao-form";
import { LimitesForm } from "./limites-form";
import { PromptsManager } from "./prompts-manager";
import { DenunciasList } from "./denuncias-list";

export const metadata: Metadata = { title: "Aprova IA — Admin" };

const PLANOS = ["GRATIS", "PREMIUM", "PROFESSOR"] as const;

export default async function AdminIaPage() {
  const [config, limitesExistentes, promptsExistentes, denuncias, totalMensagens, totalErros, avaliacoes, tempoMedio] =
    await Promise.all([
      prisma.configuracaoIA.findFirst(),
      prisma.limitePlanoIA.findMany(),
      prisma.promptInterno.findMany(),
      prisma.denuncia.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
      prisma.mensagem.count({ where: { papel: "assistant" } }),
      prisma.mensagem.count({ where: { papel: "assistant", erro: { not: null } } }),
      prisma.avaliacaoResposta.groupBy({ by: ["nota"], _count: { id: true } }),
      prisma.mensagem.aggregate({ where: { papel: "assistant" }, _avg: { tempoRespostaMs: true } }),
    ]);

  const limitesPorPlano = new Map(limitesExistentes.map((l) => [l.plano, l]));
  const promptsPorChave = new Map(promptsExistentes.map((p) => [p.chave, p]));

  const promptsCompletos = PROMPTS_PADRAO.map((padrao) => promptsPorChave.get(padrao.chave) ?? { ...padrao, versao: 1 });

  const avaliacoesUteis = avaliacoes.find((a) => a.nota === "util")?._count.id ?? 0;
  const avaliacoesTotais = avaliacoes.reduce((acc, a) => acc + a._count.id, 0);

  return (
    <div className="max-w-3xl space-y-8">
      <h1 className="text-2xl font-semibold">Painel da Aprova IA</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Respostas geradas" value={totalMensagens} />
        <StatCard label="Erros de geração" value={totalErros} tone={totalErros > 0 ? "warning" : "success"} />
        <StatCard label="Avaliações úteis" value={avaliacoesTotais > 0 ? `${Math.round((avaliacoesUteis / avaliacoesTotais) * 100)}%` : "—"} />
        <StatCard label="Tempo médio de resposta" value={`${Math.round(tempoMedio._avg.tempoRespostaMs ?? 0)}ms`} />
      </div>

      <ConfiguracaoForm
        ativaGlobalmente={config?.ativaGlobalmente ?? true}
        provedorAtivo={config?.provedorAtivo ?? "mock"}
        mensagemIndisponivel={config?.mensagemIndisponivel ?? ""}
        termosProibidos={config?.termosProibidos ?? []}
      />

      <div>
        <h2 className="mb-3 font-medium">Limites por plano</h2>
        <div className="space-y-3">
          {PLANOS.map((plano) => {
            const existente = limitesPorPlano.get(plano);
            return (
              <LimitesForm
                key={plano}
                limite={
                  existente ?? {
                    plano,
                    mensagensPorDia: plano === "GRATIS" ? 15 : plano === "PREMIUM" ? 200 : 300,
                    questoesPorDia: plano === "GRATIS" ? 5 : plano === "PREMIUM" ? 60 : 100,
                    imagensPorDia: plano === "GRATIS" ? 2 : plano === "PREMIUM" ? 30 : 50,
                    historicoDias: plano === "GRATIS" ? 7 : 365,
                  }
                }
              />
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-medium">Prompts internos</h2>
        <PromptsManager prompts={promptsCompletos} />
      </div>

      <div>
        <h2 className="mb-3 font-medium">Denúncias de conteúdo</h2>
        <DenunciasList denuncias={denuncias} />
      </div>
    </div>
  );
}
