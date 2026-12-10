import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "Prep notebook",
    description: "Interview prep for full stack, GenAI, DevOps and forward deployed engineers: drill, mocks, plan and guides.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f2f5f9",
    theme_color: "#1a2847",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Drill", url: "/drill" },
      { name: "Mock interview", url: "/mock" },
      { name: "24-week plan", url: "/plan" },
    ],
  };
}
