"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Métricas" },
  { href: "/admin/usuarios", label: "Usuários" },
  { href: "/admin/conteudo", label: "Conteúdo" },
  { href: "/admin/banners", label: "Banners e anúncios" },
  { href: "/admin/cupons", label: "Cupons" },
  { href: "/admin/textos", label: "Textos institucionais" },
  { href: "/admin/avisos", label: "Avisos" },
  { href: "/admin/logs", label: "Logs e auditoria" },
  { href: "/admin/ia", label: "Aprova IA" },
  { href: "/admin/gamificacao", label: "Gamificação" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-56 shrink-0 border-r border-border lg:block">
      <nav className="sticky top-16 space-y-0.5 p-3">
        {ADMIN_NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "block rounded-lg px-3 py-2 text-sm font-medium",
                active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          );
        })}
        <Link href="/app/dashboard" className="mt-4 block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted">
          ← Voltar ao app
        </Link>
      </nav>
    </aside>
  );
}
