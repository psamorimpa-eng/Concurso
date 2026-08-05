"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { atualizarPerfilAction } from "./actions";

export function PerfilForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await atualizarPerfilAction({ name: String(formData.get("name") ?? "") });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-4">
        <h2 className="font-medium">Minha conta</h2>
        <form onSubmit={handleSubmit} className="mt-3 space-y-4">
          <FormField label="Nome" htmlFor="name" required>
            <Input id="name" name="name" defaultValue={name} required />
          </FormField>
          <FormField label="E-mail" htmlFor="email">
            <Input id="email" value={email} disabled />
          </FormField>
          <Button type="submit" size="sm" loading={loading}>
            Salvar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
