import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CuponsManager } from "./cupons-manager";

export const metadata: Metadata = { title: "Cupons — Admin" };

export default async function AdminCuponsPage() {
  const cupons = await prisma.cupom.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Cupons de desconto</h1>
      <CuponsManager cupons={cupons} />
    </div>
  );
}
