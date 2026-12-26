"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { opening } from "@/lib/state";
import { PLACES, travel, whereAmI, type Place } from "@/lib/journey";

/*
 * The menu is one of the glowing shells from the waterfall. Closed, it floats in the corner; open, it fans out and every rib is a page.
 * With a mouse it can be carried anywhere and stays there, and it always opens towards the room it has. On touch it stays put.
 */
const N = PLACES.length, SIZE = 42; // the closed shell is the same drawing, just small
type Fan = { axis: number; span: number; R: number };
const RAD = Math.PI / 180;

const fanFor = (x: number, y: number): Fan => {
  const W = innerWidth, H = innerHeight, side = Math.min(330, W * 0.42, H * 0.6), wide = side * 0.98 + 12;
  const left = x < wide, right = W - x < wide, top = y < wide, bottom = H - y < wide;
  if ((left || right) && (top || bottom)) return { axis: Math.atan2(top ? 1 : -1, left ? 1 : -1) / RAD, span: 96, R: Math.min(392, (left ? W - x : x) / 1.05 - 8, (top ? H - y : y) / 1.05 - 8) };
  if (left || right) return { axis: left ? 0 : 180, span: 152, R: side };
  return { axis: y < H / 2 ? 90 : -90, span: 152, R: side };
};

/** One rib: a wedge with a rounded lip, pointing along +x from the hinge. */
const rib = (half: number, R: number) => {
  const a = half * RAD, x = Math.cos(a) * R * 0.955, y = Math.sin(a) * R * 0.955, i = 30;
  return `M${i} ${-Math.tan(a) * i}L${x} ${-y}Q${R * 1.045} ${-y * 0.42} ${R} 0Q${R * 1.045} ${y * 0.42} ${x} ${y}L${i} ${Math.tan(a) * i}Z`;
};

export default function ShellMenu() {
  const box = useRef<HTMLDivElement>(null);
  const hinge = useRef<HTMLButtonElement>(null);
  const spot = useRef({ x: 0, y: 0, vx: 0, tilt: 0 });
  const drag = useRef<{ dx: number; dy: number; x0: number; y0: number; far: boolean } | null>(null);
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState<Place>("home");
  const [fan, setFan] = useState<Fan>({ axis: 135, span: 96, R: 360 });
  const [note, setNote] = useState("");
  const [placed, setPlaced] = useState(false);
  const mouse = useRef(false);

  const home = () => { const m = Math.max(16, Math.min(32, innerWidth * 0.024)); return { x: innerWidth - m - 38, y: Math.max(14, Math.min(30, innerHeight * 0.026)) + 32 }; };
  const put = useCallback((x: number, y: number) => {
    const s = spot.current;
    s.x = Math.max(40, Math.min(innerWidth - 40, x));
    s.y = Math.max(44, Math.min(innerHeight - 34, y));
    if (box.current) box.current.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
  }, []);

  useEffect(() => {
    mouse.current = matchMedia("(hover:hover) and (pointer:fine)").matches;
    const settle = () => {
      let p = home();
      if (mouse.current) try { const k = JSON.parse(sessionStorage.getItem("shell") || "null"); if (k) p = { x: k.x * innerWidth, y: k.y * innerHeight }; } catch {}
      put(p.x, p.y);
      setFan(fanFor(spot.current.x, spot.current.y));
    };
    settle();
    setPlaced(true);
    addEventListener("resize", settle);
    return () => removeEventListener("resize", settle);
  }, [put]);

  const show = useCallback((on: boolean) => {
    if (on) { setFan(fanFor(spot.current.x, spot.current.y)); setHere(whereAmI()); }
    setNote("");
    setOpen(on);
  }, []);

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
    if (!mouse.current || e.button) return;
    drag.current = { dx: e.clientX - spot.current.x, dy: e.clientY - spot.current.y, x0: e.clientX, y0: e.clientY, far: false };
    hinge.current?.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.far && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) { d.far = true; if (open) show(false); box.current?.classList.add("carried"); }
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
      setFan(fanFor(spot.current.x, spot.current.y));
      setTimeout(() => { drag.current = null; }, 0); // so the click that ends a drag does not open it
    } else drag.current = null;
  };

  const go = (id: Place, ok: boolean) => {
    if (!ok) return setNote("This page is still under water. Up soon.");
    show(false);
    const already = opening.active && ((id === "home" && opening.stop === 0) || (id === "about" && opening.stop === 6));
    if (!already) travel(id);
  };

  const { axis, span, R } = fan, stepA = span / N, closedStep = 138 / N, half = stepA / 2 + 0.35;
  return (
    <>
      <div className="shell-dim" data-open={open || undefined} onClick={() => show(false)} aria-hidden />
      <div ref={box} className="shell-menu" data-open={open || undefined} style={{ opacity: placed ? 1 : 0 }}>
        <div className="shell-bob">
          <svg className="shell-svg" width="2" height="2" overflow="visible" aria-hidden={!open} role="group" aria-label="Pages"
            style={{ transform: open ? `rotate(${axis}deg) scale(1)` : `rotate(-90deg) scale(${(SIZE * 1.02) / R})` }}>
            <defs>
              <radialGradient id="shell-glass" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R}>
                <stop offset="0" stopColor="#e9fdff" stopOpacity=".95" /><stop offset=".12" stopColor="#6fdcf5" stopOpacity=".66" />
                <stop offset=".40" stopColor="#0f6f9f" stopOpacity=".74" /><stop offset=".90" stopColor="#0a3f72" stopOpacity=".80" /><stop offset="1" stopColor="#5fdcf7" stopOpacity=".86" />
              </radialGradient>
              <radialGradient id="shell-lit" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R}>
                <stop offset="0" stopColor="#fff" stopOpacity=".98" /><stop offset=".3" stopColor="#a8f3ff" stopOpacity=".80" />
                <stop offset=".75" stopColor="#4fc6ee" stopOpacity=".72" /><stop offset="1" stopColor="#d9fbff" stopOpacity=".92" />
              </radialGradient>
            </defs>
            {PLACES.map((p, i) => {
              const k = i - (N - 1) / 2, down = axis > 0 ? -1 : 1, ang = k * (open ? stepA : closedStep) * down;
              const turned = Math.cos((axis + k * stepA * down) * RAD) < -0.001; // keep every name the right way up
              return (
                <g key={p.id} className="shell-rib" data-here={here === p.id || undefined} data-soon={!p.open || undefined}
                  style={{ transform: `rotate(${ang}deg)`, transitionDelay: `${(open ? Math.abs(k) : N / 2 - Math.abs(k)) * 28}ms` }}
                  role="link" tabIndex={open ? 0 : -1} aria-current={here === p.id ? "page" : undefined} aria-label={p.open ? p.name : `${p.name}, coming soon`}
                  onClick={() => open && go(p.id, p.open)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); go(p.id, p.open); } }}>
                  <path className="shell-leaf" d={rib(open ? half : closedStep / 2 + 0.6, R)} fill="url(#shell-glass)" />
                  <path className="shell-glow" d={rib(open ? half : closedStep / 2 + 0.6, R)} fill="url(#shell-lit)" />
                  <path className="shell-lines" d={[0.42, 0.62, 0.8, 0.93].map((q) => { const a = (open ? half : closedStep / 2) * RAD, r = R * q; return `M${Math.cos(a) * r} ${-Math.sin(a) * r}Q${r * 1.03} 0 ${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join("")} />
                  <text className="shell-name" x={turned ? -(R * 0.915) : R * 0.915} y="0" textAnchor={turned ? "start" : "end"} dominantBaseline="central" transform={turned ? "rotate(180)" : undefined}>{p.name}</text>
                </g>
              );
            })}
          </svg>
          <button ref={hinge} type="button" className="shell-hinge" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            onClick={() => { if (!drag.current?.far) show(!open); }}>
            <span className="shell-pearl" />
          </button>
        </div>
      </div>
      <p className="shell-note" role="status" data-on={note ? "" : undefined}>{note}</p>
    </>
  );
}
