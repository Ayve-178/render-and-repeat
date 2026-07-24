import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Render & Repeat — A React Performance Playground";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#0d1211",
          color: "#e6ebe8",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: 4,
              padding: 14,
              background: "linear-gradient(135deg, #059669, #2dd4bf)",
            }}
          >
            {[24, 38, 16, 31].map((h) => (
              <div
                key={h}
                style={{
                  width: 6,
                  height: h,
                  borderRadius: 2,
                  background: "#ffffff",
                }}
              />
            ))}
          </div>
          <div
            style={{
              fontSize: 26,
              fontFamily: "monospace",
              color: "#93a09a",
              letterSpacing: 3,
            }}
          >
            RENDER &amp; REPEAT
          </div>
        </div>

        <div style={{ display: "flex", marginTop: 44, fontSize: 76, fontWeight: 800 }}>
          See the re-render.
        </div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 800, color: "#34d399" }}>
          Prove the fix.
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 30, color: "#93a09a" }}>
          A React performance playground — measured, scored, and proven.
        </div>
      </div>
    ),
    { ...size },
  );
}
