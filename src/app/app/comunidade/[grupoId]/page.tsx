import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { obterGrupo } from "@/server/services/comunidade-service";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { initials, formatDate } from "@/lib/utils";
import { GrupoActions } from "./grupo-actions";
import { NovoDesafioForm } from "./novo-desafio-form";
import { EntrarGrupoButton } from "../entrar-grupo-button";

export const metadata: Metadata = { title: "Grupo" };

export default async function GrupoDetalhePage({ params }: { params: { grupoId: string } }) {
  const user = await requireUser();
  const grupo = await obterGrupo(user.id, params.grupoId);
  if (!grupo) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <Breadcrumbs items={[{ label: "Comunidade", href: "/app/comunidade" }, { label: grupo.nome }]} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="mt-2 text-2xl font-semibold">{grupo.nome}</h1>
          {grupo.descricao && <p className="text-muted-foreground">{grupo.descricao}</p>}
        </div>
        {grupo.souMembro ? <GrupoActions grupoId={grupo.id} souCriador={grupo.souCriador} /> : <EntrarGrupoButton grupoId={grupo.id} />}
      </div>

      <div>
        <h2 className="mb-3 font-medium">Membros ({grupo.membros.length})</h2>
        <div className="flex flex-wrap gap-2">
          {grupo.membros.map((m) => (
            <div key={m.id} className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                {initials(m.user.name ?? m.user.email)}
              </span>
              {m.user.name ?? "Membro"}
              {m.papel === "admin" && <Badge variant="outline">Admin</Badge>}
            </div>
          ))}
        </div>
      </div>

      {grupo.souMembro && (
        <div>
          <h2 className="mb-3 font-medium">Desafios</h2>
          {grupo.desafios.length === 0 ? (
            <EmptyState title="Nenhum desafio criado ainda" />
          ) : (
            <div className="space-y-2">
              {grupo.desafios.map((d) => (
                <Card key={d.id}>
                  <CardContent className="p-4">
                    <span className="font-medium">{d.titulo}</span>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(d.dataInicio)} a {formatDate(d.dataFim)} {d.metaHoras && `• meta ${d.metaHoras}h`}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          <div className="mt-3">
            <NovoDesafioForm grupoId={grupo.id} />
          </div>
        </div>
      )}
    </div>
  );
}
