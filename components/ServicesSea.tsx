"use client";

import { useEffect, useRef } from "react";
import { designer, scroll, services, tunnel } from "@/lib/state";

/** The live jellyfish and school in front of the empty Services water. Sits inside the background, so the blur and the exit zoom reach it too. */
export default function ServicesSea() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    const lite = window.matchMedia("(pointer:coarse)").matches, calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    let sea: any = null, canvas: HTMLCanvasElement | null = null, building = false, dead = false, raf = 0, last = performance.now(), was = false, idle = 0, show = 0, falls = 0;

    const drop = () => { services.burst = null; sea?.end(); canvas?.remove(); sea = canvas = null; services.ready = false; show = 0; };
    const build = async () => {
      if (sea || building || dead) return;
      building = true;
      const c = document.createElement("canvas");
      c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;opacity:0";
      c.setAttribute("aria-hidden", "true");
      c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (canvas === c) { drop(); if (++falls < 2) setTimeout(build, 500); else services.ready = true; } }, { once: true });
      try {
        // @ts-ignore plain JS
        const { sea: make } = await import("@/lib/services/sea.js");
        el.append(c);
        const made = make(c, { lite, calm });
        await made.warm();
        if (dead) return made.end();
        sea = made; canvas = c; services.burst = () => { services.flash = performance.now(); services.ring = 0; made.burst(); }; (window as any).__services = made;
      } catch (e) { console.warn(e); c.remove(); }
      building = false; services.ready = true;
    };

    // On a phone the soft focus behind the first words is a tiny picture of the water and her, smeared once and stretched over the screen.
    // Asking the phone to blur the whole live page, as a big screen does, is what made it drag.
    let haze: HTMLCanvasElement | null = null, spare: HTMLCanvasElement | null = null, hazed = 0;
    const soften = (now: number) => {
      if (!lite || services.blur < 0.005 || now - hazed < 30) return;
      hazed = now; haze ||= document.querySelector(".services-haze"); const x = haze?.getContext("2d"); if (!haze || !x) return;
      const w = haze.width, h = haze.height; if (!spare) { spare = document.createElement("canvas"); spare.width = w; spare.height = h; } const y = spare.getContext("2d")!;
      const film = [...(el.parentElement?.parentElement?.querySelectorAll("video") ?? [])].filter((v) => v.readyState >= 2).sort((a, b) => Number(b.style.opacity || 1) - Number(a.style.opacity || 1))[0];
      y.globalAlpha = 1; y.fillStyle = "#04101f"; y.fillRect(0, 0, w, h);
      if (film) { const vw = film.videoWidth, vh = film.videoHeight, k = Math.max((innerWidth + 80) / vw, (innerHeight + 80) / vh), a = innerWidth / k, b = innerHeight / k; y.drawImage(film, (vw - a) / 2, (vh - b) / 2, a, b, 0, 0, w, h); }
      if (canvas) y.drawImage(canvas, 0, 0, w, h);
      for (const r of [3.2, 1.6]) { for (let i = 0; i < 9; i++) { const q = Math.sqrt(i / 9) * r; x.globalAlpha = 1 / (i + 1); x.drawImage(spare, Math.cos(i * 2.4) * q, Math.sin(i * 2.4) * q); } y.globalAlpha = 1; y.drawImage(haze, 0, 0); }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const ms = now - last;
      if (designer.active && designer.show > 0.25) { last = now; if (designer.show >= 1 && sea) drop(); return; } // the reef is coming over it: her last picture stays until it is covered
      const s = scroll.raw / window.innerHeight - 5.2, here = !tunnel.active && s > 16 && s < 21.96; // by the time you are at the cards the sharks cover her
      // big screens get her ready while you are in the tunnel. phones wait until you are on your way
      if (here || (!lite && tunnel.active && tunnel.show > 0.99)) build();
      if (!here) { was = false; last = now; services.on = false; if (sea && (lite || !tunnel.active) && (idle += ms) > 4000) drop(); return; }
      idle = 0;
      if (!sea) soften(now);
      if (!sea || ms < 7) return;
      last = now;
      if (!was) { was = true; sea.size(); if (services.follow) sea.arrive(); services.follow = false; }
      if (show < 1) { show = Math.min(1, show + ms / 900); canvas!.style.opacity = String(show); }
      sea.draw(ms);
      soften(now);
      services.on = true; [services.x, services.y] = sea.light; services.phase = sea.jelly.phase; services.row = sea.row; services.ring = sea.ring; sea.visit(services.route); sea.rest(s < 18.6);
    };
    raf = requestAnimationFrame(tick);

    const move = (e: PointerEvent) => { if (was) sea?.move(e); }, down = (e: PointerEvent) => { if (!was || (e.target as HTMLElement).closest?.(".shell-menu, button")) return; if (sea?.tap(e)) { services.flash = performance.now(); services.ring = 0; if (services.lit && !services.beat && e.pointerType === "mouse") services.beat = services.flash; } }, up = (e: PointerEvent) => { if (e.pointerType !== "mouse") sea?.away(); }, away = () => sea?.away(), size = () => { if (was) sea?.size(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    document.documentElement.addEventListener("pointerleave", away);
    window.addEventListener("resize", size); window.addEventListener("services-wake", build);
    return () => {
      dead = true; cancelAnimationFrame(raf); drop();
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      document.documentElement.removeEventListener("pointerleave", away);
      window.removeEventListener("resize", size); window.removeEventListener("services-wake", build);
    };
  }, []);

  return <div ref={box} className="absolute inset-0 pointer-events-none" />;
}
