import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// Generated favicon — the gradient "rising signal bars" mark, matching the logo.
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 2,
          padding: 7,
          borderRadius: 7,
          background: "linear-gradient(135deg, #059669, #2dd4bf)",
        }}
      >
        {[10, 16, 7, 13].map((h) => (
          <div
            key={h}
            style={{
              width: 3,
              height: h,
              borderRadius: 1,
              background: "#ffffff",
            }}
          />
        ))}
      </div>
    ),
    { ...size },
  );
}
