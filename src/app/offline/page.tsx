import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Você está offline</h1>
      <p className="max-w-md text-muted-foreground">
        Não foi possível carregar esta página porque você está sem conexão com a internet. Algumas
        páginas visitadas recentemente podem continuar disponíveis. Assim que a conexão voltar, o
        Aprova Plano sincroniza automaticamente.
      </p>
      <Link href="/" className={buttonVariants()}>
        Tentar novamente
      </Link>
    </main>
  );
}
