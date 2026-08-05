import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { BannersManager } from "./banners-manager";

export const metadata: Metadata = { title: "Banners e anúncios — Admin" };

export default async function AdminBannersPage() {
  const [banners, anuncios] = await Promise.all([
    prisma.banner.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.anuncio.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Banners e anúncios internos</h1>
      <BannersManager banners={banners} anuncios={anuncios} />
    </div>
  );
}
