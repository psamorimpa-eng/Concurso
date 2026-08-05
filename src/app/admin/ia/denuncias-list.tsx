"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { resolverDenunciaAction } from "./actions";

interface Denuncia {
  id: string;
  motivo: string;
  detalhes: string | null;
  status: string;
  createdAt: Date;
}

export function DenunciasList({ denuncias }: { denuncias: Denuncia[] }) {
  const router = useRouter();

  if (denuncias.length === 0) return <p className="text-sm text-muted-foreground">Nenhuma denúncia registrada.</p>;

  return (
    <div className="space-y-2">
      {denuncias.map((d) => (
        <Card key={d.id}>
          <CardContent className="flex items-center justify-between p-3 text-sm">
            <div>
              <p>
                {d.motivo} <Badge variant={d.status === "aberta" ? "warning" : "success"}>{d.status}</Badge>
              </p>
              <p className="text-xs text-muted-foreground">{formatDateTime(d.createdAt)}</p>
            </div>
            {d.status === "aberta" && (
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await resolverDenunciaAction(d.id);
                  router.refresh();
                }}
              >
                Marcar resolvida
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
