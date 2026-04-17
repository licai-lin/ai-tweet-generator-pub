import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AI Tweet Generator",
    short_name: "Tweet AI",
    id: "/",
    description:
      "Generate concise, high-quality tweets with AI for social sharing, audience growth, and content consistency.",
    start_url: "/",
    display: "minimal-ui",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#111111",
    lang: "en",
    categories: ["productivity", "lifestyle", "utilities"],
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  }
}
