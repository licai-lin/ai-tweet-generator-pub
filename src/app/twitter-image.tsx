import { ImageResponse } from "next/og"

export const alt = "AI Tweet Generator preview"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function TwitterImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "64px",
          background:
            "linear-gradient(135deg, rgb(15,23,42) 0%, rgb(30,41,59) 45%, rgb(8,47,73) 100%)",
          color: "white",
        }}
      >
        <div style={{ fontSize: 34, opacity: 0.85, marginBottom: 24 }}>
          AI Tweet Generator
        </div>
        <div style={{ fontSize: 74, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>
          Turn ideas into high-quality tweets instantly
        </div>
        <div style={{ fontSize: 30, marginTop: 26, opacity: 0.9 }}>
          Write. Share. Inspire.
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
