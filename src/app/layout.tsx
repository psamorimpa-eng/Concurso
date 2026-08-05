import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { getCurrentSession } from "@/lib/session";
import { Providers } from "./providers";
import { PwaRegister } from "@/components/pwa-register";
import { CookieConsent } from "@/components/feature/cookie-consent";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "Aprova Plano";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: `${APP_NAME} — Plataforma de estudos para concursos públicos`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "Organize matérias, metas, revisões, simulados e questões dos seus concursos públicos em um só lugar. Plano de estudos, ciclo, flashcards e a Aprova IA para te ajudar a estudar melhor.",
  applicationName: APP_NAME,
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png" }],
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: APP_NAME,
    title: `${APP_NAME} — Plataforma de estudos para concursos públicos`,
    description:
      "Organize matérias, metas, revisões, simulados e questões dos seus concursos públicos em um só lugar.",
    url: APP_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} — Plataforma de estudos para concursos públicos`,
    description: "Organize sua rotina de estudos para concursos públicos: metas, revisões, simulados e mais.",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getCurrentSession();

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: APP_NAME,
              url: APP_URL,
              description: "Plataforma de estudos para concursos públicos.",
            }),
          }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <a href="#conteudo-principal" className="skip-link">
          Pular para o conteúdo principal
        </a>
        <Providers session={session}>
          {children}
          <CookieConsent />
        </Providers>
        <PwaRegister />
      </body>
    </html>
  );
}
