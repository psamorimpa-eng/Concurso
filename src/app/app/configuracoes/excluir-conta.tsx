"use client";

import * as React from "react";
import { signOut } from "next-auth/react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FormField, Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { excluirContaAction } from "./actions";

export function ExcluirConta() {
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [confirmar, setConfirmar] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await excluirContaAction({ senha: String(formData.get("senha") ?? ""), confirmacao: confirmar });
    setLoading(false);

    if (!result.success) {
      toast({ title: result.message, variant: "error" });
      return;
    }

    toast({ title: result.message, variant: "success" });
    await signOut({ callbackUrl: "/" });
  }

  return (
    <Card className="border-destructive/30">
      <CardContent className="p-4">
        <h2 className="font-medium text-destructive">Excluir conta</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Esta ação é permanente e remove todos os seus dados da plataforma imediatamente.
        </p>
        <Button variant="destructive" size="sm" className="mt-3" onClick={() => setOpen(true)}>
          Excluir minha conta
        </Button>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen} title="Excluir conta" description="Esta ação não pode ser desfeita.">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Confirme sua senha" htmlFor="senha" required>
            <Input id="senha" name="senha" type="password" required />
          </FormField>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={confirmar} onChange={(e) => setConfirmar(e.target.checked)} />
            Entendo que esta ação é permanente e todos os meus dados serão excluídos.
          </label>
          <Button type="submit" variant="destructive" loading={loading} disabled={!confirmar}>
            Excluir conta permanentemente
          </Button>
        </form>
      </Dialog>
    </Card>
  );
}
