"use client";

import { PortfolioPage } from "@/components/PortfolioPage";

export default function Page() {
  // the mountains are the first thing anyone sees, so their pictures come down with the page, not after its code
  return (
    <>
      <link rel="preload" as="image" href="/opening/valley.webp" crossOrigin="anonymous" media="not all and (pointer: coarse)" fetchPriority="high" />
      <link rel="preload" as="image" href="/opening/valley-m.webp" crossOrigin="anonymous" media="(pointer: coarse)" fetchPriority="high" />
      {["valley-map", "ripples", "mark"].map((n) => <link key={n} rel="preload" as="image" href={"/opening/" + n + ".webp"} crossOrigin="anonymous" />)}
      <PortfolioPage />
    </>
  );
}
