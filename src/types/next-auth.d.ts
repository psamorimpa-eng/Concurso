import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      plano: string;
    } & DefaultSession["user"];
    blocked?: boolean;
  }

  interface User {
    id: string;
    role: string;
    plano: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    plano: string;
    blocked?: boolean;
  }
}
