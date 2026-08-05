"use client";

import { useEffect } from "react";

/** Registra o Service Worker e expõe o prompt de instalação (Adicionar à tela inicial). */
export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Falha silenciosa: a aplicação continua funcionando normalmente sem SW.
      });
    }
  }, []);

  return null;
}
