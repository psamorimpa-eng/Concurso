import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function ToolCta({ children }: { children?: React.ReactNode }) {
  return (
    <div className="mt-10 rounded-xl border border-border bg-muted/30 p-6 text-center">
      <p className="font-medium">
        {children ?? "Quer aplicar isso automaticamente no seu plano de estudos?"}
      </p>
      <Link href="/registro" className={buttonVariants({ className: "mt-4" })}>
        Criar conta grátis
      </Link>
    </div>
  );
}
