import type { Metadata } from "next";
import { ContatoForm } from "./contato-form";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com a equipe do Aprova Plano.",
};

export default function ContatoPage() {
  return (
    <div className="container max-w-xl py-16">
      <h1 className="text-3xl font-bold">Fale com a gente</h1>
      <p className="mt-2 text-muted-foreground">
        Dúvidas, sugestões ou problemas técnicos? Envie uma mensagem e responderemos pelo e-mail
        informado.
      </p>
      <div className="mt-8">
        <ContatoForm />
      </div>
    </div>
  );
}
