"use client";

import Clip from "@/components/Clip";
import { useEffect, useRef } from "react";
import { scroll, pointer, damp, smoothstep, designer } from "@/lib/state";

/** The sharks behind the tarot cards. They fade up out of Services; the cards themselves are in components/Depths.tsx. */
export default function TestimonialsSection() {
  const bgRef = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, lastTime = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.03, (now - lastTime) / 1000);
      lastTime = now;
      const s = scroll.raw / window.innerHeight, p4 = scroll.section4, inside = s >= 27.2 - 0.01;
      const opacity = designer.show >= 1 ? 0 : inside ? 1 : smoothstep(0.30, 0.55, (p4 - 0.42) / 0.58);
      const bg = bgRef.current, v = film.current;
      if (!bg || !v) return;
      bg.style.opacity = String(opacity);
      bg.style.display = opacity > 0.005 ? "block" : "none";
      if (s > 23.5 && v.preload !== "auto") v.preload = "auto"; // fetched while you look at the services
      const play = opacity > 0.005 && !calm;
      if (play && v.paused) v.play().catch(() => {});
      else if (!play && !v.paused) v.pause();
      if (opacity <= 0.005) return;
      if (inside) { pointer.x = damp(pointer.x, pointer.tx, 4, dt); pointer.y = damp(pointer.y, pointer.ty, 4, dt); }
      // the water leans gently away from the mouse
      const shift = -24 * opacity;
      v.style.transform = `translate3d(${pointer.x * shift}px, ${pointer.y * shift}px, 0) scale(1.05)`;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={bgRef} id="shark-film" className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 46, opacity: 0, display: "none", background: "#020817" }}>
      <video ref={film} preload="none" muted loop playsInline className="absolute object-cover" style={{ width: "calc(100% + 80px)", height: "calc(100% + 80px)", top: "-40px", left: "-40px", maxWidth: "none", maxHeight: "none" }}>
        <Clip name="sharks" own="/cards/sharks.mp4" tall />
      </video>
    </div>
  );
}
