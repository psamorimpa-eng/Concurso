import type { Metadata } from "next";
import { listarUsuarios } from "@/server/services/admin-service";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UsuariosTable } from "./usuarios-table";

export const metadata: Metadata = { title: "Usuários — Admin" };

export default async function AdminUsuariosPage({ searchParams }: { searchParams: { busca?: string; plano?: string } }) {
  const usuarios = await listarUsuarios({ busca: searchParams.busca, plano: searchParams.plano });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Usuários</h1>
        <a href="/api/admin/exportar/usuarios" className="text-sm text-primary underline">
          Exportar CSV
        </a>
      </div>

      <form method="get" className="flex flex-wrap gap-2">
        <Input name="busca" placeholder="Buscar por nome ou e-mail" defaultValue={searchParams.busca} className="max-w-xs" />
        <Select name="plano" defaultValue={searchParams.plano ?? ""} className="w-40">
          <option value="">Todos os planos</option>
          <option value="GRATIS">Grátis</option>
          <option value="PREMIUM">Premium</option>
          <option value="PROFESSOR">Professor</option>
        </Select>
        <Button type="submit" variant="outline">
          Filtrar
        </Button>
      </form>

      <UsuariosTable usuarios={usuarios} />
    </div>
  );
}
