import type { Metadata } from "next";
import { listarLogsAuditoria, listarLogsModeracao } from "@/server/services/admin-service";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Logs e auditoria — Admin" };

export default async function AdminLogsPage() {
  const [auditoria, moderacao] = await Promise.all([listarLogsAuditoria(), listarLogsModeracao()]);

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold">Logs e auditoria</h1>

      <Tabs defaultValue="auditoria">
        <TabsList>
          <TabsTrigger value="auditoria">Ações administrativas</TabsTrigger>
          <TabsTrigger value="moderacao">Moderação de IA</TabsTrigger>
        </TabsList>

        <TabsContent value="auditoria">
          <div className="space-y-2">
            {auditoria.map((log) => (
              <Card key={log.id}>
                <CardContent className="p-3 text-sm">
                  <p>
                    <strong>{log.acao}</strong> — {log.entidade} {log.entidadeId && `(${log.entidadeId})`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {log.user?.email ?? "sistema"} • {formatDateTime(log.createdAt)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="moderacao">
          <div className="space-y-2">
            {moderacao.length === 0 && <p className="text-sm text-muted-foreground">Nenhum bloqueio de moderação registrado.</p>}
            {moderacao.map((log) => (
              <Card key={log.id}>
                <CardContent className="p-3 text-sm">
                  <p>{log.motivo}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(log.createdAt)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
