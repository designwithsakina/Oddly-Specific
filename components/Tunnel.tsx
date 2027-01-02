"use client";

import { useEffect, useRef, useState } from "react";
import { opening, quiet, scroll, services, smoothstep, travelling, tunnel, TUNNEL_STEP, STEPS } from "@/lib/state";

const START = 5.2 + STEPS[TUNNEL_STEP];

/**
 * The aquarium tunnel with its five portals, and the project spiral behind each of them.
 * The page waits at the tunnel step while you are in here: scrolling glides you along, or turns the spiral inside a portal.
 * Only the jellyfish (or the menu, or scrolling back up at the very start) takes you out.
 */
export default function Tunnel() {
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(0); // nothing is loaded until you are close. above 0: awake, below: asleep. every waking gets a fresh canvas, because a canvas that has been let go of can never draw again

  useEffect(() => {
    const wake = () => setNear((n) => (n > 0 ? n : 1 - n)), sleep = () => setNear((n) => (n > 0 ? -n : n));
    // it is a whole world to build, so that waits until you are standing still: reading at the waterfall, or arrived in the open water. never while the drop leaps or you dive
    const first = window.matchMedia("(pointer:coarse)").matches ? 7 : 6; let calm = 0;
    const look = setInterval(() => {
      calm = travelling() ? 0 : calm + 1;
      // it is let go once you are down with the cards
      if (!opening.active && !tunnel.active && scroll.raw / window.innerHeight > 26) return sleep();
      if (calm < 3) return;
      if ((opening.active && opening.stop >= first) || (!opening.active && scroll.raw / window.innerHeight < 24)) wake();
    }, 300);
    window.addEventListener("tunnel-wake", wake);
    return () => { clearInterval(look); window.removeEventListener("tunnel-wake", wake); };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (near <= 0 || !el) return;
    const water = el.querySelector<HTMLCanvasElement>("#sea")!, far = Math.min(24, 10 + window.innerWidth * 0.009);
    let blurred = false, below = false, raf = 0, dead = false, api: any = null, fade = 0, out = 0, last = performance.now();
    const steps = (type: string, n: number) => window.dispatchEvent(new CustomEvent(type, { detail: n }));

    const enter = () => {
      if (tunnel.active) return;
      tunnel.active = true; out = 0;
      document.documentElement.classList.add("tunnel-active");
      scroll.lenisInstance?.stop();
      scroll.lenisInstance?.scrollTo(START * window.innerHeight, { immediate: true, force: true });
      window.dispatchEvent(new CustomEvent("opening-active", { detail: true })); // the work stage behind rests
    };
    const leave = () => {
      if (!tunnel.active) return;
      tunnel.active = false;
      document.documentElement.classList.remove("tunnel-active");
      api?.listen(false);
      scroll.lenisInstance?.start();
      window.dispatchEvent(new CustomEvent("opening-active", { detail: false }));
    };
    const drop = () => { leave(); fade = out = 0; api?.reset(); };

    // from the paragraph, or back from Services
    const onEnter = (e: Event) => { below = (e as CustomEvent).detail === "below"; if (below) { fade = 0.001; api?.reset(); } enter(); };
    // the graphics card let go of it: start again with a new one
    const lost = () => { if (!dead) { setNear((n) => (n > 0 ? -n : n)); setTimeout(() => setNear((n) => (n > 0 ? n : 1 - n)), 900); } };
    water.addEventListener("webglcontextlost", lost);
    window.addEventListener("tunnel-enter", onEnter);
    window.addEventListener("tunnel-leave", drop);

    (async () => {
      // @ts-ignore plain JS
      const { tunnel: build } = await import("@/lib/tunnel/main.js");
      await quiet(200);
      if (dead) return;
      const made = build(el, {
        onUp: () => { leave(); steps("steps-go", 1); },
        onServices: () => { services.follow = true; services.since = performance.now(); leave(); out = 1; steps("steps-jump", TUNNEL_STEP + 1); },
      });
      try { await made.warm(); } catch (e) { console.warn(e); }
      made.reset();
      if (dead) return made.end();
      api = made;
      tunnel.ready = true;
    })().catch((e) => console.warn(e));

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const s = scroll.raw / window.innerHeight - 5.2;
      if (out) { out = Math.max(0, out - dt / 2.6); if (!out) api?.reset(); }
      // it comes up out of the open water as you swim past the paragraph
      const near01 = !opening.active && s > 4 && s <= STEPS[TUNNEL_STEP] + 0.02 ? smoothstep(4.12, 4.95, s) : 0;
      if (tunnel.active) fade = Math.min(1, Math.max(fade, near01) + dt / (below ? 1.6 : 0.8));
      const show = tunnel.active ? Math.max(fade, near01) : out ? smoothstep(0, 1, out) : near01;
      if (!tunnel.active && !out) fade = 0;
      tunnel.show = show;
      el.style.zIndex = out ? "46" : ""; // above Services while the one melts into the other
      el.style.opacity = String(show);
      el.style.visibility = show > 0.004 ? "visible" : "hidden";
      el.style.pointerEvents = tunnel.active ? "auto" : "none";
      // into Services and back: everything goes soft, then the next place comes into focus
      const soft = Math.max(api?.st.soft || 0, below && tunnel.active ? 1 - smoothstep(0, 1, fade) : 0);
      if (soft > 0.004) { water.style.filter = `blur(${(soft * far).toFixed(1)}px) brightness(${(1 - soft * 0.34).toFixed(2)})`; const in_ = below ? 0 : api?.st.mode === "follow" ? Math.max(0, (api.st.t / 4.2 - 0.62) / 0.38) ** 2 * 0.62 : out ? 0.62 + (1 - out) * 1.5 : 0; water.style.transform = `scale(${(1 + soft * 0.09 + in_).toFixed(3)})`; blurred = true; }
      else if (blurred) { water.style.filter = water.style.transform = ""; blurred = false; }
      if (api) { api.see(show > 0.004); api.listen(tunnel.active && show > 0.6 && !document.querySelector(".page-fog:not(.leaving)")); }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      dead = true; cancelAnimationFrame(raf); leave(); api?.see(false); api?.end(); tunnel.ready = false;
      window.removeEventListener("tunnel-enter", onEnter); window.removeEventListener("tunnel-leave", drop);
    };
  }, [near]);

  return (
    <div ref={root} id="tunnel" data-mode="glide" style={{ opacity: 0, visibility: "hidden" }}>
      <canvas key={Math.abs(near)} id="sea" aria-label="A glass tunnel under the sea with round doors on both sides and animals swimming around it. Scroll or use the arrow keys to move." />
      <div id="veil" />
      <section className="panel" id="hud">
        <p className="k" id="hk" /><h2 className="hero-glow-text" id="ht" /><p className="r" id="hr" /><p className="l" id="hl" />
        <div className="view-all"><button id="go" type="button" /></div>
      </section>
      <section className="panel" id="inside">
        <p className="k" id="rk" /><h2 className="hero-glow-text" id="rt" /><p className="r" id="rr" /><p className="l" id="rl" />
      </section>
      <section id="ask">
        <p className="k">That was all five doors</p>
        <h2 className="hero-glow-text">Keep scrolling, or follow the jellyfish?</h2>
        <p className="l">She’s on her way to show you what we can make for you.</p>
        <div className="row view-all"><button id="yes" type="button" /><button id="no" type="button" /></div>
      </section>
      <div className="view-all" id="backWrap"><button id="back" type="button" /></div>
      <div className="view-all" id="diveWrap"><button id="dive" type="button" /></div>
      <p id="say" role="status" className="sr-only" />
    </div>
  );
}
