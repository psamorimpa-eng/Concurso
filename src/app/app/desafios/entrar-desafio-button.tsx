"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { entrarDesafioAction } from "./actions";

export function EntrarDesafioButton({ desafioId }: { desafioId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function entrar() {
    setLoading(true);
    const result = await entrarDesafioAction(desafioId);
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <Button size="sm" onClick={entrar} loading={loading}>
      Participar
    </Button>
  );
}
