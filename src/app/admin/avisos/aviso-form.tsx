"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { enviarAvisoAction } from "./actions";

export function AvisoForm() {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await enviarAvisoAction({
      titulo: String(formData.get("titulo") ?? ""),
      mensagem: String(formData.get("mensagem") ?? ""),
      destinatario: String(formData.get("destinatario") ?? "todos"),
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) (e.target as HTMLFormElement).reset();
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Título" htmlFor="titulo" required>
            <Input id="titulo" name="titulo" required />
          </FormField>
          <FormField label="Mensagem" htmlFor="mensagem" required>
            <Textarea id="mensagem" name="mensagem" rows={3} required />
          </FormField>
          <FormField label="Destinatários" htmlFor="destinatario">
            <Select id="destinatario" name="destinatario" defaultValue="todos">
              <option value="todos">Todos os usuários</option>
              <option value="gratis">Plano Grátis</option>
              <option value="premium">Plano Premium</option>
              <option value="professor">Plano Professor</option>
            </Select>
          </FormField>
          <Button type="submit" loading={loading}>
            Enviar aviso
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
