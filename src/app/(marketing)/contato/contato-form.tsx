"use client";

import { useFormState, useFormStatus } from "react-dom";
import { enviarContato, type EnviarContatoState } from "./actions";
import { FormField, Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const initialState: EnviarContatoState = { success: false, message: "" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending}>
      Enviar mensagem
    </Button>
  );
}

export function ContatoForm() {
  const [state, formAction] = useFormState(enviarContato, initialState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormField label="Nome" htmlFor="nome" required error={state.errors?.nome}>
        <Input id="nome" name="nome" required aria-invalid={!!state.errors?.nome} />
      </FormField>
      <FormField label="E-mail" htmlFor="email" required error={state.errors?.email}>
        <Input id="email" name="email" type="email" required aria-invalid={!!state.errors?.email} />
      </FormField>
      <FormField label="Assunto" htmlFor="assunto" required error={state.errors?.assunto}>
        <Input id="assunto" name="assunto" required aria-invalid={!!state.errors?.assunto} />
      </FormField>
      <FormField label="Mensagem" htmlFor="mensagem" required error={state.errors?.mensagem}>
        <Textarea id="mensagem" name="mensagem" rows={5} required aria-invalid={!!state.errors?.mensagem} />
      </FormField>

      <SubmitButton />

      {state.message && (
        <p role="status" className={state.success ? "text-sm text-success" : "text-sm text-destructive"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
