import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { exportarDadosUsuario } from "@/server/services/conta-service";

export async function GET() {
  const user = await requireUser();
  const dados = await exportarDadosUsuario(user.id);

  return new NextResponse(JSON.stringify(dados, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="meus-dados-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
