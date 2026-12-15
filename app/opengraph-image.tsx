import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Mystrey, web developer in Lagos, Nigeria";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "linear-gradient(160deg, #EAF6FF 0%, #BFE6FF 55%, #7CCBFF 100%)",
          color: "#0A0D14",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, fontWeight: 600 }}>LAGOS, NIGERIA</div>
        <div
          style={{
            display: "flex",
            fontSize: 168,
            fontWeight: 900,
            letterSpacing: -8,
            lineHeight: 0.9,
          }}
        >
          MYSTREY
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 500, maxWidth: 720, lineHeight: 1.2 }}>
            Websites for Nigerian businesses that look international.
          </div>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4 }}>WEB DEVELOPER</div>
        </div>
      </div>
    ),
    size,
  );
}
