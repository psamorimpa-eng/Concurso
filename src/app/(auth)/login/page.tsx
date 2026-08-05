import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesse sua conta no Aprova Plano.",
};

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-xl font-semibold">Entrar</h1>
      <p className="mt-1 text-sm text-muted-foreground">Acesse sua conta para continuar seus estudos.</p>
      <div className="mt-6">
        <LoginForm />
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Ainda não tem conta?{" "}
        <Link href="/registro" className="font-medium text-foreground underline">
          Criar conta grátis
        </Link>
      </p>
      <div className="mt-4 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
        <p className="font-medium">Contas de demonstração (senha: Demo@1234):</p>
        <p>aluno@demo.aprovaplano.com.br (plano Grátis)</p>
        <p>aluno.premium@demo.aprovaplano.com.br (plano Premium)</p>
        <p>professor@demo.aprovaplano.com.br (plano Professor)</p>
        <p>admin@demo.aprovaplano.com.br (administrador)</p>
      </div>
    </div>
  );
}
