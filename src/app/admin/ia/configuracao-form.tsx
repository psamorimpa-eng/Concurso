"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { salvarConfiguracaoIAAction } from "./actions";

export function ConfiguracaoForm({
  ativaGlobalmente,
  provedorAtivo,
  mensagemIndisponivel,
  termosProibidos,
}: {
  ativaGlobalmente: boolean;
  provedorAtivo: string;
  mensagemIndisponivel: string;
  termosProibidos: string[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [ativa, setAtiva] = React.useState(ativaGlobalmente);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await salvarConfiguracaoIAAction({
      ativaGlobalmente: ativa,
      provedorAtivo: String(formData.get("provedorAtivo") ?? "mock"),
      mensagemIndisponivel: String(formData.get("mensagemIndisponivel") ?? ""),
      termosProibidos: String(formData.get("termosProibidos") ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setLoading(false);
    toast({ title: result.message, variant: result.success ? "success" : "error" });
    if (result.success) router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-4">
        <h2 className="font-medium">Configuração global</h2>
        <form onSubmit={handleSubmit} className="mt-3 space-y-4">
          <label className="flex items-center justify-between text-sm">
            <span>Aprova IA ativada</span>
            <input type="checkbox" checked={ativa} onChange={(e) => setAtiva(e.target.checked)} />
          </label>

          <FormField label="Provedor ativo" htmlFor="provedorAtivo">
            <Select id="provedorAtivo" name="provedorAtivo" defaultValue={provedorAtivo}>
              <option value="mock">Simulado (mock) — sem custo</option>
              <option value="local">Local (a configurar)</option>
              <option value="externo">Externo (a configurar)</option>
            </Select>
          </FormField>

          <FormField label="Mensagem quando indisponível" htmlFor="mensagemIndisponivel">
            <Textarea id="mensagemIndisponivel" name="mensagemIndisponivel" rows={2} defaultValue={mensagemIndisponivel} />
          </FormField>

          <FormField label="Termos proibidos" htmlFor="termosProibidos" hint="Separados por vírgula">
            <Textarea id="termosProibidos" name="termosProibidos" rows={2} defaultValue={termosProibidos.join(", ")} />
          </FormField>

          <Button type="submit" loading={loading}>
            Salvar configuração
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
