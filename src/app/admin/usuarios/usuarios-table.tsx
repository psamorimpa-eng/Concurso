"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";
import { alterarPlanoAction, alternarBloqueioAction } from "./actions";

interface Usuario {
  id: string;
  name: string | null;
  email: string;
  plano: string;
  role: string;
  bloqueado: boolean;
  createdAt: Date;
}

export function UsuariosTable({ usuarios }: { usuarios: Usuario[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [alvoBloqueio, setAlvoBloqueio] = React.useState<Usuario | null>(null);

  async function mudarPlano(userId: string, plano: string) {
    const result = await alterarPlanoAction({ userId, plano });
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  async function confirmarBloqueio() {
    if (!alvoBloqueio) return;
    const result = await alternarBloqueioAction({ userId: alvoBloqueio.id, bloqueado: !alvoBloqueio.bloqueado });
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    router.refresh();
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="p-3">Nome</th>
            <th className="p-3">E-mail</th>
            <th className="p-3">Plano</th>
            <th className="p-3">Status</th>
            <th className="p-3">Cadastro</th>
            <th className="p-3" />
          </tr>
        </thead>
        <tbody>
          {usuarios.map((u) => (
            <tr key={u.id} className="border-t border-border">
              <td className="p-3">{u.name ?? "—"}</td>
              <td className="p-3">{u.email}</td>
              <td className="p-3">
                <Select value={u.plano} onChange={(e) => mudarPlano(u.id, e.target.value)} className="h-8 text-xs" disabled={u.role === "ADMIN"}>
                  <option value="GRATIS">Grátis</option>
                  <option value="PREMIUM">Premium</option>
                  <option value="PROFESSOR">Professor</option>
                </Select>
              </td>
              <td className="p-3">
                {u.bloqueado ? <Badge variant="destructive">Bloqueado</Badge> : <Badge variant="success">Ativo</Badge>}
                {u.role === "ADMIN" && <Badge variant="outline" className="ml-1">Admin</Badge>}
              </td>
              <td className="p-3">{formatDate(u.createdAt)}</td>
              <td className="p-3">
                {u.role !== "ADMIN" && (
                  <Button size="sm" variant="outline" onClick={() => setAlvoBloqueio(u)}>
                    {u.bloqueado ? "Reativar" : "Bloquear"}
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ConfirmDialog
        open={!!alvoBloqueio}
        onOpenChange={(open) => !open && setAlvoBloqueio(null)}
        title={alvoBloqueio?.bloqueado ? "Reativar usuário" : "Bloquear usuário"}
        description={`Confirma ${alvoBloqueio?.bloqueado ? "reativar" : "bloquear"} ${alvoBloqueio?.email}?`}
        destructive={!alvoBloqueio?.bloqueado}
        onConfirm={confirmarBloqueio}
      />
    </div>
  );
}
