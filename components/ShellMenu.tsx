"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { opening } from "@/lib/state";
import { PLACES, travel, whereAmI, type Place } from "@/lib/journey";

/*
 * The menu is a nautilus, cut open. Closed, it floats in the corner; open, it drifts to the middle and every chamber is a page,
 * winding inwards from the mountains at its mouth to Contact near its heart. The chamber you are in stays lit.
 * With a mouse the closed shell can be carried anywhere and stays there. On touch it stays put.
 *
 * The two pictures (dark, and lit from inside) were drawn from the same spiral as the numbers below, so chamber and picture always agree.
 */
const B = Math.log(3) / (2 * Math.PI), MOUTH = (-60 * Math.PI) / 180, CW = (42 * Math.PI) / 180;
const FIT = { x: 0.1601131687242799, y: 0.2634773662551439, R: 1.3477880658436212 }; // where the heart sits in the picture, and how big it is
const wall = (a: number) => Math.exp(-B * a);
/** A place in the shell, in percent of the picture. a: how far wound in from the mouth, s: -1 inner wall to 1 outer wall. */
const at = (a: number, s: number) => {
  const o = wall(a), i = wall(a + 2 * Math.PI), r = (o + i) / 2 + (s * (o - i)) / 2, t = MOUTH - a;
  return [(FIT.x + Math.cos(t) * r * FIT.R + 1) * 50, (FIT.y + Math.sin(t) * r * FIT.R + 1) * 50];
};
const CELLS = PLACES.map((_, k) => {
  const bow = (s: number) => 0.3 * (1 - s * s), near = (s: number) => (k ? k * CW + bow(s) * CW * 0.95 : 0.035 + 0.2 * (1 - s * s)), far = (s: number) => (k + 1) * CW + bow(s) * CW * 0.95;
  const n = 12, pts: number[][] = [], step = (f: (u: number) => number[]) => { for (let i = 0; i <= n; i++) pts.push(f(i / n)); };
  step((u) => at(near(1 - 2 * u), 1 - 2 * u)); // the wall on the side of the mouth
  step((u) => at(near(-1) + (far(-1) - near(-1)) * u, -1));
  step((u) => at(far(-1 + 2 * u), -1 + 2 * u));
  step((u) => at(far(1) + (near(1) - far(1)) * u, 1));
  const mid = (k + 0.5) * CW + 0.1, t = MOUTH - mid, [x, y] = at(mid, 1), [cx, cy] = at((k + 0.62) * CW + 0.12, 0);
  return { clip: `polygon(${pts.map(([px, py]) => `${px.toFixed(2)}% ${py.toFixed(2)}%`).join(",")})`, x, y, dx: Math.cos(t), dy: Math.sin(t), cx, cy };
});
const HEART = [(FIT.x + 1) * 50, (FIT.y + 1) * 50];
const SMALL = 54;

export default function ShellMenu() {
  const box = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const hinge = useRef<HTMLButtonElement>(null);
  const spot = useRef({ x: 0, y: 0 });
  const drag = useRef<{ dx: number; dy: number; x0: number; y0: number; far: boolean } | null>(null);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false); // the big pictures are fetched when someone comes near
  const [here, setHere] = useState<Place>("home");
  const [hot, setHot] = useState<Place | null>(null);
  const [placed, setPlaced] = useState(false);
  const [D, setD] = useState(520);
  const mouse = useRef(false);

  const home = () => { const m = Math.max(16, Math.min(32, innerWidth * 0.024)); return { x: innerWidth - m - 32, y: Math.max(14, Math.min(30, innerHeight * 0.026)) + 30 }; };
  const put = useCallback((x: number, y: number) => {
    const s = spot.current;
    s.x = Math.max(36, Math.min(innerWidth - 36, x));
    s.y = Math.max(36, Math.min(innerHeight - 36, y));
    box.current?.style.setProperty("--x", `${s.x}px`);
    box.current?.style.setProperty("--y", `${s.y}px`);
  }, []);

  useEffect(() => {
    mouse.current = matchMedia("(hover:hover) and (pointer:fine)").matches;
    const settle = () => {
      let p = home();
      if (mouse.current) try { const k = JSON.parse(sessionStorage.getItem("shell") || "null"); if (k) p = { x: k.x * innerWidth, y: k.y * innerHeight }; } catch {}
      put(p.x, p.y);
      setD(Math.round(Math.min(620, innerWidth * (innerWidth < 700 ? 0.68 : 0.5), innerHeight * (innerWidth < 700 ? 0.5 : 0.68))));
    };
    settle();
    setPlaced(true);
    addEventListener("resize", settle);
    return () => removeEventListener("resize", settle);
  }, [put]);

  const show = useCallback((on: boolean) => {
    if (on) { setSeen(true); setHere(whereAmI()); }
    setHot(null);
    setOpen(on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); show(false); hinge.current?.focus(); } };
    const stop = (e: Event) => { e.preventDefault(); e.stopPropagation(); }; // the page holds still while the shell is open
    // it leans a little towards the mouse, and the shine slides over the pearl
    const lean = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !tilt.current) return;
      const x = (e.clientX / innerWidth) * 2 - 1, y = (e.clientY / innerHeight) * 2 - 1;
      tilt.current.style.setProperty("--rx", `${(-y * 9).toFixed(2)}deg`); tilt.current.style.setProperty("--ry", `${(x * 11).toFixed(2)}deg`);
      tilt.current.style.setProperty("--sx", `${(50 + x * 45).toFixed(1)}%`); tilt.current.style.setProperty("--sy", `${(50 + y * 45).toFixed(1)}%`);
    };
    addEventListener("keydown", key, true);
    addEventListener("wheel", stop, { capture: true, passive: false });
    addEventListener("touchmove", stop, { capture: true, passive: false });
    addEventListener("pointermove", lean, { passive: true });
    return () => { removeEventListener("keydown", key, true); removeEventListener("wheel", stop, true); removeEventListener("touchmove", stop, true); removeEventListener("pointermove", lean); };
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
    if (!d.far && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) { d.far = true; box.current?.classList.add("carried"); }
    if (!d.far) return;
    const was = spot.current.x;
    put(e.clientX - d.dx, e.clientY - d.dy);
    box.current?.style.setProperty("--lean", `${Math.max(-26, Math.min(26, (spot.current.x - was) * 2.2))}deg`); // it trails behind the hand
  };
  const up = () => {
    const d = drag.current;
    if (!d) return;
    if (d.far) {
      box.current?.classList.remove("carried");
      box.current?.style.setProperty("--lean", "0deg");
      try { sessionStorage.setItem("shell", JSON.stringify({ x: spot.current.x / innerWidth, y: spot.current.y / innerHeight })); } catch {}
      setTimeout(() => { drag.current = null; }, 0); // so the click that ends a drag does not open it
    } else drag.current = null;
  };

  const go = (id: Place) => {
    show(false);
    const already = id === whereAmI() && !(opening.active && opening.stop !== 0 && opening.stop !== 6);
    if (!already) travel(id);
  };

  const small = D < 420, dark = small ? "/shell/nautilus-m.webp" : "/shell/nautilus.webp", light = small ? "/shell/nautilus-lit-m.webp" : "/shell/nautilus-lit.webp";
  const glow = useMemo(() => CELLS[PLACES.findIndex((p) => p.id === (hot ?? here))], [hot, here]);
  return (
    <>
      <div className="shell-dim" data-open={open || undefined} onClick={() => show(false)} aria-hidden />
      <div ref={box} className="shell-menu" data-open={open || undefined} style={{ opacity: placed ? 1 : 0, ["--d" as string]: `${D}px`, ["--k" as string]: (SMALL / D).toFixed(4) }}>
        <div className="shell-bob">
          <div className="shell-body" style={{ ["--hx" as string]: `${HEART[0].toFixed(2)}%`, ["--hy" as string]: `${HEART[1].toFixed(2)}%` }}>
            <div ref={tilt} className="shell-tilt">
              <div className="shell-halo" style={{ left: `${glow.cx}%`, top: `${glow.cy}%` }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {seen && <img className="shell-dark" src={dark} alt="" draggable={false} />}
              {seen && PLACES.map((p, i) => (
                <div key={p.id} className="shell-cell" data-lit={hot === p.id || undefined} data-here={here === p.id || undefined}
                  style={{ clipPath: CELLS[i].clip, WebkitClipPath: CELLS[i].clip, animationDelay: `${(open ? PLACES.length - i : 0) * 70 + 260}ms` }}
                  onPointerEnter={() => open && setHot(p.id)} onPointerLeave={() => setHot(null)} onClick={() => open && go(p.id)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={light} alt="" draggable={false} />
                </div>
              ))}
              {seen && <div className="shell-shine" style={{ WebkitMaskImage: `url(${dark})`, maskImage: `url(${dark})` }} />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="shell-small" src="/shell/small.webp" alt="" draggable={false} />
            </div>
            <nav className="shell-names" aria-label="Pages" aria-hidden={!open}>
              {PLACES.map((p, i) => {
                const c = CELLS[i], side = c.dx < -0.22 ? "left" : c.dx > 0.22 ? "right" : "mid";
                return (
                  <button key={p.id} type="button" className="shell-name" data-side={side} data-long={p.name.length > 14 || undefined} data-hot={hot === p.id || undefined} data-here={here === p.id || undefined} tabIndex={open ? 0 : -1} aria-current={here === p.id ? "page" : undefined}
                    style={{ left: `calc(${c.x.toFixed(2)}% + ${(c.dx * 20).toFixed(1)}px)`, top: `calc(${c.y.toFixed(2)}% + ${(c.dy * 20).toFixed(1)}px)`, transitionDelay: open ? `${300 + i * 55}ms` : "0ms" }}
                    onPointerEnter={() => open && setHot(p.id)} onPointerLeave={() => setHot(null)} onFocus={() => open && setHot(p.id)} onBlur={() => setHot(null)} onClick={() => go(p.id)}>
                    {p.name}
                  </button>
                );
              })}
            </nav>
          </div>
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
