// The cursor for the menu and for everything behind the portals, where the scenes and their own cursors are asleep:
// a bead of light that lets go of small bubbles as it moves. Only with a mouse.
import { always } from "./rest.js";
export function bead(host) {
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return { on() {}, end() {} };
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, c = document.createElement("canvas"), x = c.getContext("2d"); c.className = "bead"; c.setAttribute("aria-hidden", "true"); host.append(c);
  let live = false, run = false, W = 0, H = 0, D = 1, a = 0, near = 0, over = false, seen = false, last = 0, far = 0; const p = { x: 0, y: 0, tx: 0, ty: 0 }, air = [];
  const glow = (() => { const g = document.createElement("canvas"); g.width = g.height = 160; const q = g.getContext("2d"), r = q.createRadialGradient(80, 80, 0, 80, 80, 80); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.07, "rgba(240,250,255,.96)"); r.addColorStop(0.15, "rgba(150,218,255,.50)"); r.addColorStop(0.38, "rgba(84,170,255,.16)"); r.addColorStop(1, "rgba(60,130,255,0)"); q.fillStyle = r; q.fillRect(0, 0, 160, 160); return g; })();
  const size = () => { D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; };
  const move = (e) => { if (e.pointerType !== "mouse") return; p.tx = e.clientX; p.ty = e.clientY; over = !!e.target.closest?.("button,a,.frame"); if (!seen) { p.x = p.tx; p.y = p.ty; seen = true; } start(); }, gone = () => { seen = false; };
  const tick = (now) => {
    const dt = Math.max(0, Math.min(0.04, (now - last) / 1000 || 0.016)); // never backwards: after a long frame the clock can hand us an earlier time, and the light would be lost for good
    last = now; const k = 1 - Math.exp(-26 * dt), ox = p.x, oy = p.y; p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; a += ((live && seen ? 1 : 0) - a) * (1 - Math.exp(-12 * dt)); near += ((over || host.classList.contains("point") ? 1 : 0) - near) * (1 - Math.exp(-14 * dt));
    far += Math.hypot(p.x - ox, p.y - oy); if (!calm && live && far > 26 && air.length < 26) { far = 0; air.push({ x: p.x + (Math.random() - 0.5) * 8, y: p.y + 6, r: 1.2 + Math.random() * 3, t: 0, l: 0.8 + Math.random() * 0.9, w: Math.random() * 6 }); }
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
    for (let i = air.length; i--;) { const b = air[i]; b.t += dt; if (b.t > b.l) { air.splice(i, 1); continue; } const f = b.t / b.l; b.y -= (26 + b.r * 9) * dt; x.globalAlpha = a * Math.sin(Math.PI * Math.min(1, f * 1.15)) * 0.8; x.lineWidth = 0.9; x.strokeStyle = "#d6f1ff"; const bx = b.x + Math.sin(b.t * 5 + b.w) * 2.4; x.beginPath(); x.arc(bx, b.y, b.r, 0, 7); x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.arc(bx - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.22, 0, 7); x.fill(); }
    const R = 13 + near * 8;
    // a little deep water round it, so the light still shows on something white
    const dim = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 1.4); dim.addColorStop(0, "rgba(4,16,52,.62)"); dim.addColorStop(0.7, "rgba(4,16,52,.46)"); dim.addColorStop(1, "rgba(4,16,52,0)"); x.globalAlpha = a; x.fillStyle = dim; x.beginPath(); x.arc(p.x, p.y, R * 1.4, 0, 7); x.fill();
    const s = 104 + near * 34; x.globalCompositeOperation = "lighter"; x.drawImage(glow, p.x - s / 2, p.y - s / 2, s, s); x.globalCompositeOperation = "source-over"; x.globalAlpha = a * (0.55 + near * 0.4); x.lineWidth = 1.1; x.strokeStyle = "#e6f7ff"; x.beginPath(); x.arc(p.x, p.y, R, 0, 7); x.stroke();
    if ((live && (seen || a > 0.02)) || a > 0.02 || air.length) always(tick); else { run = false; x.clearRect(0, 0, W, H); }
  }, start = () => { if (run || !live) return; run = true; last = performance.now(); if (W !== innerWidth || H !== innerHeight) size(); always(tick); };
  addEventListener("pointermove", move, { passive: true, capture: true }); addEventListener("resize", size); document.documentElement.addEventListener("pointerleave", gone);
  return { on(v) { live = v; if (v) start(); }, end() { live = false; removeEventListener("pointermove", move, { capture: true }); removeEventListener("resize", size); document.documentElement.removeEventListener("pointerleave", gone); c.remove(); } };
}
