import type { MetadataRoute } from "next";
import { ABOUT, NAME } from "@/lib/site";
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest { return { name: NAME, short_name: NAME, description: ABOUT, start_url: "/", display: "standalone", background_color: "#06060f", theme_color: "#06060f", icons: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }] }; }
