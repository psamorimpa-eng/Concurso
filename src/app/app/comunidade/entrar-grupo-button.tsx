"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { entrarGrupoAction } from "./actions";

export function EntrarGrupoButton({ grupoId }: { grupoId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function entrar() {
    setLoading(true);
    const result = await entrarGrupoAction(grupoId);
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <Button size="sm" variant="outline" onClick={entrar} loading={loading}>
      Entrar no grupo
    </Button>
  );
}
