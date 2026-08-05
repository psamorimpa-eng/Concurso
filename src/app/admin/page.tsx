import type { Metadata } from "next";
import { obterMetricasGerais } from "@/server/services/admin-service";
import { StatCard } from "@/components/feature/stat-card";

export const metadata: Metadata = { title: "Métricas — Admin" };

export default async function AdminDashboardPage() {
  const metricas = await obterMetricasGerais();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Métricas gerais</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Usuários cadastrados" value={metricas.totalUsuarios} />
        <StatCard label="Ativos (7 dias)" value={metricas.ativosSemana} />
        <StatCard label="Novos (30 dias)" value={metricas.novosNoMes} />
        <StatCard label="Conversão Premium" value={`${metricas.taxaConversaoPremium}%`} />
        <StatCard label="Plano Grátis" value={metricas.usuariosGratis} />
        <StatCard label="Plano Premium" value={metricas.usuariosPremium} />
        <StatCard label="Plano Professor" value={metricas.usuariosProfessor} />
        <StatCard label="Concursos cadastrados" value={metricas.totalConcursos} />
        <StatCard label="Sessões de estudo" value={metricas.totalSessoes} />
        <StatCard label="Mensagens enviadas à IA" value={metricas.totalMensagensIA} />
        <StatCard label="Conteúdos publicados" value={metricas.totalConteudos} />
      </div>

      <p className="text-xs text-muted-foreground">
        Receita estimada, cliques em anúncios e afiliados aparecerão aqui quando os respectivos módulos forem
        integrados a provedores reais (atualmente em modo simulado, sem custo).
      </p>
    </div>
  );
}
