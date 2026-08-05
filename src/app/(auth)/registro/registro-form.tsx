"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { registrarUsuarioAction, type RegistroState } from "./actions";
import { FormField, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const initialState: RegistroState = { success: false, message: "" };

export function RegistroForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, setState] = React.useState<RegistroState>(initialState);
  const [loading, setLoading] = React.useState(false);
  const [aceitaTermos, setAceitaTermos] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const input = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      aceitaTermos,
    };

    const result = await registrarUsuarioAction(input);
    setState(result);

    if (result.success) {
      const signInResult = await signIn("credentials", {
        email: input.email,
        password: input.password,
        redirect: false,
      });
      if (signInResult?.ok) {
        const plano = searchParams.get("plano");
        router.push(plano ? `/app/onboarding?plano=${plano}` : "/app/onboarding");
        router.refresh();
        return;
      }
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <FormField label="Nome completo" htmlFor="name" required error={state.errors?.name}>
        <Input id="name" name="name" required autoComplete="name" aria-invalid={!!state.errors?.name} />
      </FormField>
      <FormField label="E-mail" htmlFor="email" required error={state.errors?.email}>
        <Input id="email" name="email" type="email" required autoComplete="email" aria-invalid={!!state.errors?.email} />
      </FormField>
      <FormField
        label="Senha"
        htmlFor="password"
        required
        error={state.errors?.password}
        hint="Mínimo 8 caracteres, com letra maiúscula, minúscula e número."
      >
        <Input id="password" name="password" type="password" required autoComplete="new-password" aria-invalid={!!state.errors?.password} />
      </FormField>

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={aceitaTermos}
          onChange={(e) => setAceitaTermos(e.target.checked)}
          className="mt-0.5"
          required
        />
        <span>
          Li e aceito os{" "}
          <a href="/termos" className="underline" target="_blank" rel="noopener noreferrer">
            Termos de Uso
          </a>{" "}
          e a{" "}
          <a href="/privacidade" className="underline" target="_blank" rel="noopener noreferrer">
            Política de Privacidade
          </a>
          .
        </span>
      </label>

      <Button type="submit" className="w-full" loading={loading}>
        Criar conta grátis
      </Button>

      {state.message && !state.success && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
    </form>
  );
}
