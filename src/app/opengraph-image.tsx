import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Aprova Plano — Plataforma de estudos para concursos públicos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #4f46e5 0%, #312e81 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 72, fontWeight: 700, display: "flex" }}>Aprova Plano</div>
        <div style={{ fontSize: 32, marginTop: 20, opacity: 0.9, display: "flex" }}>
          Organize seus estudos para concursos públicos
        </div>
      </div>
    ),
    { ...size },
  );
}
