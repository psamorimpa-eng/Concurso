import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credenciais",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials, req) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        // Proteção contra força bruta: 10 tentativas por 5 minutos por e-mail.
        const limit = rateLimit(`login:${email}`, 10, 5 * 60 * 1000);
        if (!limit.success) {
          logger.warn("login.rate_limited", { email });
          throw new Error("Muitas tentativas. Aguarde alguns minutos e tente novamente.");
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.passwordHash) return null;

        if (user.bloqueado) {
          throw new Error("Esta conta está bloqueada. Entre em contato com o suporte.");
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          plano: user.plano,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.plano = (user as any).plano;
      } else if (token.id) {
        // Mantém role/plano atualizados a cada requisição sem exigir novo login.
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { role: true, plano: true, bloqueado: true },
        });
        if (dbUser?.bloqueado) {
          return { ...token, blocked: true };
        }
        if (dbUser) {
          token.role = dbUser.role;
          token.plano = dbUser.plano;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.plano = token.plano as string;
      }
      (session as any).blocked = (token as any).blocked ?? false;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
