import type { Metadata } from "next";
import { AvisoForm } from "./aviso-form";

export const metadata: Metadata = { title: "Avisos — Admin" };

export default function AdminAvisosPage() {
  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold">Enviar aviso</h1>
      <p className="text-muted-foreground text-sm">Cria uma notificação in-app para os usuários selecionados.</p>
      <AvisoForm />
    </div>
  );
}
