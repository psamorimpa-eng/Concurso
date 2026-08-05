"use client";

import type { Session } from "next-auth";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/ui/toast";

export function Providers({ children, session }: { children: React.ReactNode; session: Session | null }) {
  return (
    <AuthSessionProvider session={session}>
      <ThemeProvider>
        <ToastProvider>{children}</ToastProvider>
      </ThemeProvider>
    </AuthSessionProvider>
  );
}
