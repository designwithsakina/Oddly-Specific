"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { opening } from "@/lib/state";
import { PLACES, travel, whereAmI, type Place } from "@/lib/journey";

/*
 * The menu is a pearl oyster, the same mother-of-pearl as the one in Know Your Designer. It floats in the corner, shut. Press it and its front half
 * tips down: every flute of the shell is a page, and the pearl glows with the Oddly Specific logo in it, which takes you home.
 * With a mouse the closed one can be carried anywhere and stays there. On touch it stays put.
 *
 * The pictures were drawn by one script from the numbers below, all on the same sheet, so flute and picture always agree.
 */
const N = PLACES.length, STEP = 164 / N, RAD = Math.PI / 180;
const SHEET = { w: 2.3, h: 1.74, x: 50, y: (1.12 / 1.74) * 100 }; // the sheet in shell lengths, and where its hinge is, in percent
const ICON = 31, LOW = 15; // how long the closed shell is, in pixels, and how far its hinge sits below its middle
const spotAt = (deg: number, r: number) => [SHEET.x + ((Math.sin(deg * RAD) * r) / SHEET.w) * 100, SHEET.y - ((Math.cos(deg * RAD) * r) / SHEET.h) * 100];
const FLUTES = PLACES.map((_, i) => {
  const mid = (i - (N - 1) / 2) * STEP, a = mid - STEP / 2 - (i ? 0 : 7), b = mid + STEP / 2 + (i < N - 1 ? 0 : 7), pts = [spotAt(mid, 0.05)];
  for (let k = 0; k <= 8; k++) pts.push(spotAt(a + ((b - a) * k) / 8, 1.06));
  return { mid, clip: `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(",")})` };
});
type Plan = { R: number; x: number; y: number; side: boolean };
const mix = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, x: number) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/** Where the open shell sits. With room it stands up in the middle; on a phone it lies on its side, so the names can run along the flutes. */
const planFor = (): Plan => {
  const W = innerWidth, H = innerHeight;
  if (W >= 820 && H >= 500) { const R = Math.min(500, W * 0.36, H * 0.5); return { R, x: W / 2, y: H / 2 + R * 0.25, side: false }; }
  const R = Math.min(W - 88, H * 0.455, 460); return { R, x: Math.min(W - 76, W / 2 + R * 0.5), y: H / 2, side: true };
};

export default function ShellMenu() {
  const root = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), lid = useRef<HTMLDivElement>(null), dish = useRef<HTMLImageElement>(null), pearl = useRef<HTMLButtonElement>(null), front = useRef<HTMLImageElement>(null), small = useRef<HTMLDivElement>(null);
  const hinge = useRef<HTMLButtonElement>(null);
  const spot = useRef({ x: 0, y: 0 });
  const drag = useRef<{ dx: number; dy: number; x0: number; y0: number; far: boolean } | null>(null);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false); // the big pictures are fetched once the page has settled, or when someone comes near
  const [here, setHere] = useState<Place>("home");
  const [hot, setHot] = useState<Place | null>(null);
  const [placed, setPlaced] = useState(false);
  const [plan, setPlan] = useState<Plan>({ R: 360, x: 0, y: 0, side: false });
  const mouse = useRef(false), at = useRef(0), going = useRef(0), now = useRef(plan);
  now.current = plan;

  /** Everything that moves, from one number. 0: closed in the corner. 1: open. */
  const draw = useCallback((o: number) => {
    const p = now.current, s = spot.current, go = ss(0, 0.72, o), k = ICON / p.R, size = Math.exp(mix(Math.log(k), 0, go)), x = mix(s.x, p.x, go), y = mix(s.y + LOW, p.y, go), turn = p.side ? -90 * ss(0.05, 0.7, o) : 0;
    const spring = o >= 1 ? 1 : 1 + 0.07 * Math.sin(ss(0.55, 1, o) * Math.PI) * (1 - ss(0.9, 1, o)), big = ss(0.02, 0.2, o);
    if (body.current) { body.current.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${turn.toFixed(2)}deg) scale(${size.toFixed(4)})`; body.current.style.opacity = big.toFixed(3); body.current.style.visibility = o > 0.02 ? "visible" : "hidden"; }
    if (small.current) { small.current.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${turn.toFixed(2)}deg) scale(${(size / k).toFixed(4)})`; small.current.style.opacity = (1 - ss(0.08, 0.26, o)).toFixed(3); small.current.style.visibility = o < 0.27 ? "visible" : "hidden"; }
    if (lid.current) lid.current.style.transform = `scaleY(${spring.toFixed(4)})`;
    // the front half tips forward: first you see its back, getting flatter, and once it is past level you look into it
    const tip = Math.cos(ss(0.12, 0.74, o) * 2.02) / -Math.cos(2.02), gone = p.side ? 1 - ss(0.42, 0.72, o) : 1;
    if (front.current) { front.current.style.transform = `scaleY(${Math.max(0, tip * 0.434).toFixed(4)})`; front.current.style.visibility = tip > 0 ? "inherit" : "hidden"; }
    if (dish.current) { dish.current.style.transform = `scaleY(${Math.max(0, -tip).toFixed(4)})`; dish.current.style.opacity = gone.toFixed(3); }
    if (pearl.current) { pearl.current.style.transform = `translate(-50%,${(-50 - 27 * (1 - ss(0.34, 0.6, o))).toFixed(1)}%) rotate(${-turn}deg) scale(${mix(0.42, 1, ss(0.34, 0.92, o)).toFixed(4)})`; pearl.current.style.setProperty("--logo", ss(0.62, 0.98, o).toFixed(3)); pearl.current.style.setProperty("--shine", ss(0.36, 1, o).toFixed(3)); }
    root.current?.toggleAttribute("data-in", o > 0.62);
  }, []);
  const run = useCallback((to: number) => {
    cancelAnimationFrame(going.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { at.current = to; return draw(to); }
    const from = at.current, t0 = performance.now(), ms = to ? 1150 : 700;
    const step = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); at.current = from + (to - from) * (to ? 1 - (1 - k) ** 2.4 : k * k * (3 - 2 * k)); draw(at.current); if (k < 1) going.current = requestAnimationFrame(step); };
    going.current = requestAnimationFrame(step);
  }, [draw]);

  const home = () => { const m = Math.max(16, Math.min(32, innerWidth * 0.024)); return { x: innerWidth - m - 32, y: Math.max(14, Math.min(30, innerHeight * 0.026)) + 30 }; };
  const put = useCallback((x: number, y: number) => {
    const s = spot.current;
    s.x = Math.max(38, Math.min(innerWidth - 38, x));
    s.y = Math.max(38, Math.min(innerHeight - 38, y));
    root.current?.style.setProperty("--x", `${s.x}px`);
    root.current?.style.setProperty("--y", `${s.y}px`);
    if (at.current < 1) draw(at.current);
  }, [draw]);

  useEffect(() => {
    mouse.current = matchMedia("(hover:hover) and (pointer:fine)").matches;
    const settle = () => {
      let p = home();
      if (mouse.current) try { const k = JSON.parse(sessionStorage.getItem("shell") || "null"); if (k) p = { x: k.x * innerWidth, y: k.y * innerHeight }; } catch {}
      now.current = planFor(); setPlan(now.current); put(p.x, p.y); draw(at.current);
    };
    settle();
    setPlaced(true);
    const soon = setTimeout(() => setSeen(true), 6000);
    addEventListener("resize", settle);
    return () => { clearTimeout(soon); cancelAnimationFrame(going.current); removeEventListener("resize", settle); };
  }, [put, draw]);
  useEffect(() => { draw(at.current); }, [plan, seen, draw]);

  const show = useCallback((on: boolean) => {
    if (on) { setSeen(true); setHere(whereAmI()); }
    setHot(null);
    setOpen(on);
    run(on ? 1 : 0);
  }, [run]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); show(false); hinge.current?.focus(); } };
    const stop = (e: Event) => { e.preventDefault(); e.stopPropagation(); }; // the page holds still while the shell is open
    addEventListener("keydown", key, true);
    addEventListener("wheel", stop, { capture: true, passive: false });
    addEventListener("touchmove", stop, { capture: true, passive: false });
    return () => { removeEventListener("keydown", key, true); removeEventListener("wheel", stop, true); removeEventListener("touchmove", stop, true); };
  }, [open, show]);

  const down = (e: React.PointerEvent) => {
    setSeen(true);
    if (open || !mouse.current || e.button) return;
    drag.current = { dx: e.clientX - spot.current.x, dy: e.clientY - spot.current.y, x0: e.clientX, y0: e.clientY, far: false };
    hinge.current?.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.far && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) { d.far = true; root.current?.classList.add("carried"); }
    if (!d.far) return;
    const was = spot.current.x;
    put(e.clientX - d.dx, e.clientY - d.dy);
    root.current?.style.setProperty("--lean", `${Math.max(-26, Math.min(26, (spot.current.x - was) * 2.2))}deg`); // it trails behind the hand
  };
  const up = () => {
    const d = drag.current;
    if (!d) return;
    if (d.far) {
      root.current?.classList.remove("carried");
      root.current?.style.setProperty("--lean", "0deg");
      try { sessionStorage.setItem("shell", JSON.stringify({ x: spot.current.x / innerWidth, y: spot.current.y / innerHeight })); } catch {}
      setTimeout(() => { drag.current = null; }, 0); // so the click that ends a drag does not open it
    } else drag.current = null;
  };

  const go = (id: Place) => {
    show(false);
    const already = id === whereAmI() && !(opening.active && opening.stop !== 0 && opening.stop !== 6);
    if (!already) travel(id);
  };

  const { R, side } = plan, m = R < 330 ? "-m" : "", order = side ? [...PLACES].reverse() : PLACES; // lying down, the first page is still the top one
  return (
    <>
      <div className="shell-dim" data-open={open || undefined} onClick={() => show(false)} aria-hidden />
      <div ref={root} className="shell-menu" data-open={open || undefined} data-side={side || undefined} style={{ opacity: placed ? 1 : 0, ["--r" as string]: `${R}px` }}>
        <div ref={small} className="shell-small" aria-hidden>
          <div className="shell-bob">
            <i />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/shell/small-shut.webp" alt="" draggable={false} />
          </div>
        </div>
        <div ref={body} className="shell-body" style={{ visibility: "hidden", opacity: 0 }}>
          {seen && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={dish} className="shell-sheet" src={`/shell/dish${m}.webp`} alt="" draggable={false} />
              <div ref={lid} className="shell-sheet">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="shell-sheet" src={`/shell/fan${m}.webp`} alt="" draggable={false} />
                {order.map((p, i) => (
                  <div key={p.id} className="shell-flute" data-lit={hot === p.id || undefined} data-here={here === p.id || undefined}
                    style={{ clipPath: FLUTES[i].clip, WebkitClipPath: FLUTES[i].clip, animationDelay: `${520 + Math.abs(i - (N - 1) / 2) * 70}ms` }}
                    onPointerEnter={() => open && setHot(p.id)} onPointerLeave={() => setHot(null)} onClick={() => open && go(p.id)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="shell-sheet" src={`/shell/fan-lit${m}.webp`} alt="" draggable={false} />
                  </div>
                ))}
              </div>
            </>
          )}
          <nav className="shell-names" aria-label="Pages" aria-hidden={!open}>
            {PLACES.map((p) => {
              const i = order.indexOf(p), a = FLUTES[i].mid, [x, y] = spotAt(a, 0.785);
              return (
                <button key={p.id} type="button" className="shell-name" data-hot={hot === p.id || undefined} data-here={here === p.id || undefined} tabIndex={open ? 0 : -1} aria-current={here === p.id ? "page" : undefined}
                  style={{ ...(side ? { left: `${SHEET.x}%`, top: `${SHEET.y}%`, transform: `rotate(${a + 90}deg) translate(${(-0.915 * R).toFixed(1)}px,-50%)` } : { left: `${x}%`, top: `${y}%`, transform: "translate(-50%,-50%)" }), transitionDelay: open ? `${Math.abs(i - (N - 1) / 2) * 55}ms` : "0ms" }}
                  onPointerEnter={() => open && setHot(p.id)} onPointerLeave={() => setHot(null)} onFocus={() => open && setHot(p.id)} onBlur={() => setHot(null)} onClick={() => go(p.id)}>
                  <span>{p.name}</span>
                </button>
              );
            })}
          </nav>
          <button ref={pearl} type="button" className="shell-pearl" aria-label="Oddly Specific, back to the start" tabIndex={open ? 0 : -1} aria-hidden={!open} onClick={() => open && go("home")}>
            <b />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {seen && <img className="shell-pearl-skin" src="/shell/pearl.webp" alt="" draggable={false} />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {seen && <img className="shell-pearl-logo" src="/shell/logo.webp" alt="" draggable={false} />}
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {seen && <img ref={front} className="shell-sheet" src="/shell/shut.webp" alt="" draggable={false} />}
        </div>
        <button ref={hinge} type="button" className="shell-hinge" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
          onPointerEnter={() => setSeen(true)} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          onClick={() => { if (!drag.current?.far) show(!open); }}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M7 7l10 10M17 7L7 17" /></svg>
        </button>
      </div>
    </>
  );
}
