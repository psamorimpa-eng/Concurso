"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "aprova-plano-cookie-consent";

type ConsentValue = "aceito" | "essenciais";

export function CookieConsent() {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) setVisible(true);
  }, []);

  function salvar(valor: ConsentValue) {
    localStorage.setItem(STORAGE_KEY, valor);
    localStorage.setItem(`${STORAGE_KEY}-data`, new Date().toISOString());
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Consentimento de cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card p-4 shadow-lg animate-slide-up"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Usamos cookies essenciais para o funcionamento da plataforma e, com sua permissão, cookies
          analíticos para melhorar sua experiência. Saiba mais na nossa{" "}
          <Link href="/cookies" className="underline underline-offset-2">
            política de cookies
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="sm" onClick={() => salvar("essenciais")}>
            Apenas essenciais
          </Button>
          <Button size="sm" onClick={() => salvar("aceito")}>
            Aceitar todos
          </Button>
        </div>
      </div>
    </div>
  );
}
