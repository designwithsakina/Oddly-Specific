"use client";

import { useEffect, useRef } from "react";
import { opening, scroll, smoothstep } from "@/lib/state";

/** Once the logo has gone down in the water it waits in the top left corner. A click takes you back to the mountains. */
export default function CornerLogo() {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const e = ref.current;
      if (e) {
        const o = opening.active ? 0 : smoothstep(0.55, 1, (scroll.raw / window.innerHeight - 5.2) / 2);
        e.style.opacity = String(o);
        e.style.visibility = o > 0.01 ? "visible" : "hidden";
        e.style.transform = `translateY(${(1 - o) * -10}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <button
      ref={ref}
      type="button"
      aria-label="Oddly Specific, back to the start"
      className="corner-logo"
      style={{ opacity: 0, visibility: "hidden" }}
      onClick={() => window.dispatchEvent(new CustomEvent("opening-go", { detail: 0 }))}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" draggable={false} />
    </button>
  );
}
