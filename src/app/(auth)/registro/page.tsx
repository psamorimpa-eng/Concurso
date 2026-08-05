import type { Metadata } from "next";
import Link from "next/link";
import { RegistroForm } from "./registro-form";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie sua conta gratuita no Aprova Plano.",
};

export default function RegistroPage() {
  return (
    <div>
      <h1 className="text-xl font-semibold">Criar conta grátis</h1>
      <p className="mt-1 text-sm text-muted-foreground">Sem cartão de crédito. Cancele quando quiser.</p>
      <div className="mt-6">
        <RegistroForm />
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Já tem uma conta?{" "}
        <Link href="/login" className="font-medium text-foreground underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
