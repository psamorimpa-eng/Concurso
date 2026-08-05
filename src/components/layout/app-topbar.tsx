"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { APP_NAV } from "@/lib/nav-config";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { IconBell, IconLogout, IconMenu, IconClose } from "@/components/ui/icons";
import { initials, cn } from "@/lib/utils";

const PLANO_LABEL: Record<string, string> = { GRATIS: "Grátis", PREMIUM: "Premium", PROFESSOR: "Professor" };

export function AppTopbar({
  userName,
  plano,
  notificacoesNaoLidas,
}: {
  userName: string;
  plano: string;
  notificacoesNaoLidas: number;
}) {
  const pathname = usePathname();
  const [menuMobileAberto, setMenuMobileAberto] = React.useState(false);
  const [menuUsuarioAberto, setMenuUsuarioAberto] = React.useState(false);

  React.useEffect(() => setMenuMobileAberto(false), [pathname]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur lg:px-6">
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-muted lg:hidden"
        aria-expanded={menuMobileAberto}
        aria-label={menuMobileAberto ? "Fechar menu" : "Abrir menu"}
        onClick={() => setMenuMobileAberto((v) => !v)}
      >
        {menuMobileAberto ? <IconClose /> : <IconMenu />}
      </button>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-1 sm:gap-2">
        <ThemeToggle />
        <Link
          href="/app/notificacoes"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-muted"
          aria-label={`Notificações${notificacoesNaoLidas > 0 ? ` (${notificacoesNaoLidas} não lidas)` : ""}`}
        >
          <IconBell />
          {notificacoesNaoLidas > 0 && (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" aria-hidden="true" />
          )}
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuUsuarioAberto((v) => !v)}
            aria-expanded={menuUsuarioAberto}
            aria-label="Menu do usuário"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
          >
            {initials(userName || "U")}
          </button>

          {menuUsuarioAberto && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 rounded-lg border border-border bg-card p-2 shadow-lg animate-slide-up"
              onMouseLeave={() => setMenuUsuarioAberto(false)}
            >
              <div className="border-b border-border p-2">
                <p className="truncate text-sm font-medium">{userName}</p>
                <Badge variant="outline" className="mt-1">
                  {PLANO_LABEL[plano] ?? plano}
                </Badge>
              </div>
              <Link href="/app/configuracoes" role="menuitem" className="block rounded-md px-2 py-2 text-sm hover:bg-muted">
                Configurações
              </Link>
              <Link href="/planos" role="menuitem" className="block rounded-md px-2 py-2 text-sm hover:bg-muted">
                Fazer upgrade
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-destructive hover:bg-destructive/10"
              >
                <IconLogout width={16} height={16} />
                Sair
              </button>
            </div>
          )}
        </div>
      </div>

      {menuMobileAberto && (
        <div className="fixed inset-0 top-16 z-20 overflow-y-auto bg-background p-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navegação do aplicativo (móvel)">
            {APP_NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium",
                    active ? "bg-primary/10 text-primary" : "hover:bg-muted",
                  )}
                >
                  <Icon />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
