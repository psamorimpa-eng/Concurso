import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/feature/stat-card";
import { GamificacaoManager } from "./gamificacao-manager";

export const metadata: Metadata = { title: "Gamificação — Admin" };

export default async function AdminGamificacaoPage() {
  const [conquistas, desafios, totalEtapas, etapasConcluidas, testesConcluidos] = await Promise.all([
    prisma.conquista.findMany({ orderBy: { nome: "asc" } }),
    prisma.desafioUsuario.findMany({ where: { status: "aberto" }, orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.etapaTrilha.count(),
    prisma.progressoEtapa.count({ where: { status: "concluida" } }),
    prisma.testeNivelamento.count({ where: { status: "concluido" } }),
  ]);

  const taxaAbandono = totalEtapas > 0 ? Math.round((1 - etapasConcluidas / totalEtapas) * 100) : 0;

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Gamificação</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Etapas criadas" value={totalEtapas} />
        <StatCard label="Etapas concluídas" value={etapasConcluidas} />
        <StatCard label="Taxa de abandono estimada" value={`${taxaAbandono}%`} tone={taxaAbandono > 50 ? "warning" : "success"} />
        <StatCard label="Testes de nivelamento concluídos" value={testesConcluidos} />
      </div>

      <GamificacaoManager conquistas={conquistas} desafios={desafios} />
    </div>
  );
}
