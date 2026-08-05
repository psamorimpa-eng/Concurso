"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormField, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const ERROS: Record<string, string> = {
  bloqueado: "Esta conta está bloqueada. Entre em contato com o suporte.",
  "sem-permissao": "Você não tem permissão para acessar essa página.",
  CredentialsSignin: "E-mail ou senha inválidos.",
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(() => {
    const param = searchParams.get("erro");
    return param ? ERROS[param] ?? "Não foi possível entrar. Tente novamente." : null;
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErro(null);
    const formData = new FormData(e.currentTarget);

    const result = await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirect: false,
    });

    if (result?.ok) {
      router.push("/app/dashboard");
      router.refresh();
      return;
    }

    setErro(result?.error ? ERROS[result.error] ?? result.error : "E-mail ou senha inválidos.");
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <FormField label="E-mail" htmlFor="email" required>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </FormField>
      <FormField label="Senha" htmlFor="password" required>
        <Input id="password" name="password" type="password" required autoComplete="current-password" />
      </FormField>

      <Button type="submit" className="w-full" loading={loading}>
        Entrar
      </Button>

      {erro && (
        <p role="alert" className="text-sm text-destructive">
          {erro}
        </p>
      )}
    </form>
  );
}
