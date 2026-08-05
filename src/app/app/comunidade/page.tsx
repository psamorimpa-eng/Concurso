import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listarMeusGrupos, listarGruposPublicos } from "@/server/services/comunidade-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { IconCommunity } from "@/components/ui/icons";
import { NovoGrupoDialog } from "./novo-grupo-dialog";
import { EntrarGrupoButton } from "./entrar-grupo-button";

export const metadata: Metadata = { title: "Comunidade" };

export default async function ComunidadePage() {
  const user = await requireUser();
  const [meusGrupos, gruposPublicos] = await Promise.all([listarMeusGrupos(user.id), listarGruposPublicos(user.id)]);

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Comunidade</h1>
          <p className="text-muted-foreground">Grupos, metas e desafios — participação sempre opcional, sem exposição obrigatória.</p>
        </div>
        <NovoGrupoDialog />
      </div>

      <div>
        <h2 className="mb-3 font-medium">Meus grupos</h2>
        {meusGrupos.length === 0 ? (
          <EmptyState icon={<IconCommunity width={32} height={32} />} title="Você ainda não participa de nenhum grupo" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {meusGrupos.map((g) => (
              <Link key={g.id} href={`/app/comunidade/${g.id}`}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{g.nome}</CardTitle>
                      {g.privado && <Badge variant="outline">Privado</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {g._count.membros} membros • {g._count.desafios} desafios
                    </p>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      {gruposPublicos.length > 0 && (
        <div>
          <h2 className="mb-3 font-medium">Grupos públicos</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {gruposPublicos.map((g) => (
              <Card key={g.id}>
                <CardHeader>
                  <CardTitle className="text-base">{g.nome}</CardTitle>
                  <p className="text-sm text-muted-foreground">{g._count.membros} membros</p>
                </CardHeader>
                <CardContent>
                  <EntrarGrupoButton grupoId={g.id} />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
