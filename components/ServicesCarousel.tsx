"use client";

import { useEffect, useRef } from "react";
import { scroll, services, tunnel } from "@/lib/state";

/** Services on a phone: the cards on an endless band of glass that drifts by itself and follows your thumb. Bigger screens keep the six cards. */
export default function ServicesCarousel({ cards }: { cards: { name: string; line: string }[] }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!, phone = matchMedia("(max-width: 700px)");
    let band: any = null, loading = false, dead = false, raf = 0, last = performance.now(), idle = 0, was = false, falls = 0;

    const drop = () => { band?.end(); band = null; services.deck = false; was = false; };
    const build = async () => {
      if (band || loading || dead || falls > 2) return;
      loading = true;
      try {
        const css = getComputedStyle(document.body), display = `${css.getPropertyValue("--font-display") || "Georgia"}, serif`, sans = `${css.getPropertyValue("--font-sans") || "system-ui"}, sans-serif`;
        // @ts-ignore plain JS
        const { carousel } = await import("@/lib/services/carousel.js");
        await Promise.all([document.fonts.load(`300 24px ${display}`), document.fonts.load(`100 60px ${display}`), document.fonts.load(`400 16px ${sans}`)]).catch(() => {});
        if (dead) return;
        const cores = navigator.hardwareConcurrency || 4;
        band = carousel(el, cards, { display, sans, lite: cores <= 2, calm: matchMedia("(prefers-reduced-motion: reduce)").matches });
        if (band) {
          band.size(); services.deck = true; (window as any).__band = band;
          band.canvas.addEventListener("webglcontextlost", (e: Event) => { e.preventDefault(); falls++; band = null; services.deck = false; was = false; el.querySelector("canvas")?.remove(); });
        } else falls = 9; // no graphics here: the plain cards stay
      } catch (e) { console.warn(e); falls = 9; }
      loading = false;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const ms = now - last, s = scroll.raw / window.innerHeight - 5.2, close = phone.matches && !tunnel.active && s > 17.4 && s < 22.2;
      if (ms < 7) return;
      last = now;
      if (close) { idle = 0; build(); } else if (band && ((idle += ms) > 4000 || !phone.matches)) drop();
      const a = band && close ? services.cards : 0, on = a > 0.01;
      if (on !== was) { was = on; el.style.visibility = on ? "visible" : "hidden"; el.style.pointerEvents = on ? "auto" : "none"; if (on) band.start(); }
      if (!on) return;
      const r = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, beat = services.phase - Math.floor(services.phase);
      const since = services.ring >= 0 ? services.ring * 1.7 : Math.max(1.7, (now - services.flash) / 1000), front = 0.575 * Math.hypot(W, H) * (1 - Math.pow(1 - Math.min(1, since / 1.7), 1.7));
      band.draw(ms, a, [services.x * W - r.left, services.y * H - r.top], services.on ? 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, beat * 1.05)) : 0.3, front, since < 1.7 ? Math.min(1, since * 6) * (1 - Math.max(0, (since - 1) / 0.7)) : 0);
    };
    raf = requestAnimationFrame(tick);

    /* sideways belongs to the cards, up and down to the page (ProjectsSection leaves a sideways swipe alone) */
    let x0 = 0, y0 = 0, x = 0, t = 0, v = 0, way = 0, down = false;
    const press = (px: number, py: number) => { if (!band) return; x0 = x = px; y0 = py; t = performance.now(); v = way = 0; down = true; band.grab(); };
    const slide = (px: number, py: number) => {
      if (!down || !band) return false;
      if (!way && Math.hypot(px - x0, py - y0) > 6) way = Math.abs(px - x0) > Math.abs(py - y0) ? 1 : 2;
      if (way !== 1) return false;
      const n = performance.now(), dt = Math.max(1, n - t);
      v = v * 0.6 + ((px - x) / dt) * 1000 * 0.4; band.drag(px - x); x = px; t = n;
      return true;
    };
    const lift = () => { if (!down) return; down = false; if (!band) return; if (way === 0) band.tap(x0 - el.getBoundingClientRect().left); else band.drop(way === 1 && performance.now() - t < 90 ? v : 0); };
    const ts = (e: TouchEvent) => { if (e.touches.length === 1) press(e.touches[0].clientX, e.touches[0].clientY); };
    const tm = (e: TouchEvent) => { if (slide(e.touches[0].clientX, e.touches[0].clientY)) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); } };
    const pd = (e: PointerEvent) => { if (e.pointerType === "mouse" && !e.button) { press(e.clientX, e.clientY); el.setPointerCapture(e.pointerId); } };
    const pm = (e: PointerEvent) => { if (e.pointerType === "mouse") slide(e.clientX, e.clientY); };
    const pu = (e: PointerEvent) => { if (e.pointerType === "mouse") lift(); };
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); band?.go(e.key === "ArrowLeft" ? -1 : 1); } };
    const size = () => band?.size();
    el.addEventListener("touchstart", ts, { passive: true }); el.addEventListener("touchmove", tm, { passive: false }); el.addEventListener("touchend", lift); el.addEventListener("touchcancel", lift);
    el.addEventListener("pointerdown", pd); el.addEventListener("pointermove", pm); el.addEventListener("pointerup", pu); el.addEventListener("pointercancel", pu); el.addEventListener("keydown", key);
    window.addEventListener("resize", size);
    return () => { dead = true; cancelAnimationFrame(raf); drop(); window.removeEventListener("resize", size); };
  }, [cards]);

  return (
    <div ref={box} className="services-band" data-swipe tabIndex={0} role="group" aria-roledescription="carousel" aria-label="What we do" style={{ visibility: "hidden", pointerEvents: "none" }}>
      <ul className="sr-only">{cards.map((c) => <li key={c.name}>{c.name}. {c.line}</li>)}</ul>
    </div>
  );
}
