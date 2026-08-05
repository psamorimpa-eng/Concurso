import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentSession() {
  return getServerSession(authOptions);
}

/** Usa em Server Components/Actions de rotas protegidas. Redireciona se não autenticado. */
export async function requireUser() {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/app/dashboard?erro=sem-permissao");
  return user;
}

/** Busca o registro completo do usuário autenticado (fresco, direto do banco). */
export async function requireCurrentUserRecord() {
  const user = await requireUser();
  const record = await prisma.user.findUnique({ where: { id: user.id } });
  if (!record) redirect("/login");
  return record;
}
