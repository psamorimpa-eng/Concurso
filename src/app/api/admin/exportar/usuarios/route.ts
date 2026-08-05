import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { exportarUsuariosCsv } from "@/server/services/admin-service";

export async function GET() {
  await requireAdmin();
  const csv = await exportarUsuariosCsv();

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="usuarios-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
