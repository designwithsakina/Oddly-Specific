import type { MetadataRoute } from "next";
import { PAGES, SITE } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap { return Object.keys(PAGES).map((p) => ({ url: SITE + (p === "/" ? "" : p), changeFrequency: "monthly", priority: p === "/" ? 1 : p === "/work" ? 0.9 : 0.7 })); }
