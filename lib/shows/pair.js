// Pitches and treatments. On a wide screen: two ship's wheels, pitches on the left, treatments on the right, and the words between them.
// On a phone the same work drifts past in two strips instead: those are the spiral's own cards, laid out by lib/tunnel/room.js.
import { button } from "../glassButton.js";
import { bead } from "../bead.js";
import { calm, clamp, arrow, html, place, UP, DOWN, X } from "./common.js";
import { carve } from "./wheel.js";
import { STRIPS, away, picture } from "../tunnel/work.js";
const SIDES = STRIPS;
export function pair(root) {
  const me = place(root, "pair", "Pitches and treatments", `<canvas class="wood w0" aria-hidden="true"></canvas><canvas class="wood w1" aria-hidden="true"></canvas><header><p class="k">Pitches and treatments</p><h2 class="hero-glow-text"></h2></header>
<div class="deck k0"></div><div class="deck k1"></div><div class="mid"><div class="sides glass-btn-sound-styled" role="group" aria-label="Pitches or treatments"><span class="glass-btn-border-wrap"><span class="glass-btn-border-light"></span></span><span class="glass-btn-sound-content"><i class="lens"></i>${SIDES.map((s) => `<button type="button">${s.name}</button>`).join("")}</span></div><div class="say" aria-live="polite"><h3></h3><p class="k"></p><p class="l"></p></div><div class="go view-all"><button type="button"></button></div><div class="steer"><button class="round" type="button" aria-label="Previous">${arrow(UP)}</button><p class="num"><b></b><span></span></p><button class="round" type="button" aria-label="Next">${arrow(DOWN)}</button></div></div>
<button type="button" class="round shut" aria-label="Back to the tunnel">${arrow(X)}</button>`), q = me.q;
  const light = bead(me.el), go = button(q(".go button"), "Open the deck"), tabs = me.all(".sides button"), head = q("header h2"); let W, H, open = null, side = 0, told = "", clock = 0;
  const make = (p, host, cls) => { const el = document.createElement("button"); el.type = "button"; el.className = cls; el.setAttribute("aria-label", `Open ${p.name}`); el.innerHTML = `<span class="pic"><img alt="" src="${picture(p.id)}" decoding="async" draggable="false"></span>`; host.append(el); return el; };

  /* ---- the wheels ---- */
  const wheels = SIDES.map((s, k) => { const deck = q(".k" + k), w = { k, deck, wood: q(".w" + k), work: s.work, n: s.work.length, turn: 0, to: 0, vel: 0, heap: 0, at: 0, down: null, far: 0 }; w.cards = s.work.map((p, i) => { const el = make(p, deck, "card"); el.onclick = () => { if (w.far > 8) return; const d = w.near(i); pick(k); d === 0 ? show(p, el) : (w.to = Math.round(w.to + d)); }; el.onfocus = () => { if (el.matches(":focus-visible")) pick(k); }; return { el, p, i }; });
    w.mod = (a) => ((a % w.n) + w.n) % w.n; w.near = (i) => { const d = w.mod(i - Math.round(w.to)); return d > w.n / 2 ? d - w.n : d; }; return w; });
  const show = (p, el) => { const r = el.querySelector(".pic").getBoundingClientRect(); open?.(p, { x: r.x, y: r.y, w: r.width, h: r.height }); };
  const pick = (k) => { if (k === side) return; side = k; told = ""; };
  // the name in as many lines as it needs, cut as evenly as they go, coming up from behind the edge
  const words = (way) => {
    const w = wheels[side], p = w.work[w.mod(Math.round(w.turn))], key = side + p.id; if (key === told) return; const first = !told; told = key; q(".sides").style.setProperty("--at", side); tabs.forEach((t, i) => { t.classList.toggle("on", i === side); t.setAttribute("aria-pressed", i === side); });
    const put = () => { q(".say h3").textContent = p.name; q(".say .k").textContent = p.kind; q(".say .l").textContent = p.line; go.set(p.go + (away(p) ? "  ↗" : "  →")); q(".num b").textContent = String(w.mod(Math.round(w.turn)) + 1).padStart(2, "0"); q(".num span").textContent = "/" + String(w.n).padStart(2, "0"); }; put();
    if (!calm) [q(".say h3"), q(".say .k"), q(".say .l")].forEach((e, i) => { e.getAnimations().forEach((a) => a.cancel()); e.animate([{ opacity: 0, transform: `translateY(${way * 26}px)` }, { opacity: 1, transform: "none" }], { duration: first ? 900 : 560, delay: i * 45, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }); });
  };
  let cw, ch, step;
  const wheel = (w, dt) => {
    if (!w.down) { const f = 7.4, x = w.turn - w.to, n = (w.vel + f * x) * dt, e = Math.exp(-f * dt); w.turn = w.to + (x + n) * e; w.vel = (w.vel - f * n) * e; if (calm) w.turn = w.to; } const dir = w.k ? -1 : 1, lit = side === w.k ? 1 : 0; w.lit = w.lit === undefined ? lit : w.lit + (lit - w.lit) * (1 - Math.exp(-dt * 6));
    const s = w.r * 1.25; w.wood.style.transform = `translate(${w.x - s}px,${w.y - s}px) rotate(${(dir * -w.turn * step * 1.2 + (calm ? 0 : Math.sin(clock / 2.6 + w.k * 2) * 0.014)).toFixed(4)}rad)`;
    for (const c of w.cards) { let d = w.mod(c.i - w.turn); if (d > w.n / 2) d -= w.n; const vis = Math.abs(d) < 2.4; if (vis !== c.vis) c.el.style.visibility = (c.vis = vis) ? "visible" : "hidden"; if (!vis) continue; const a = d * step, x = w.x + dir * Math.cos(a) * w.rad, y = w.y + Math.sin(a) * w.rad, k = Math.min(1, Math.abs(d));
      c.el.style.transform = `translate3d(${(x - cw / 2).toFixed(1)}px,${(y - ch / 2).toFixed(1)}px,0) rotate(${(dir * a * 0.62).toFixed(4)}rad) scale(${(1 - k * 0.10 + (1 - k) * w.lit * 0.05).toFixed(4)})`; const dim = (0.62 * k + (1 - k) * (1 - w.lit) * 0.26).toFixed(2); if (dim !== c.dim) c.el.style.setProperty("--dim", (c.dim = dim)); const z = 10 - Math.round(k * 5); if (z !== c.z) c.el.style.zIndex = c.z = z; const t = k < 0.5 ? 0 : -1; if (t !== c.t) c.el.tabIndex = c.t = t; }
  };

  const size = () => {
    W = innerWidth; H = innerHeight; head.textContent = "Both hands on the wheel";
    cw = Math.min(W * 0.195, H * 0.42); ch = cw * 9 / 16; const edge = W * 0.112; // small enough that the words, the wheels and the cards each have water around them
    for (const w of wheels) { const r = Math.min(H * 0.37, W * 0.19), in_ = edge - r, dir = w.k ? -1 : 1; w.r = r; w.x = w.k ? W - in_ : in_; w.y = H * 0.5; w.rad = edge + W * 0.022 + cw / 2 - in_; step = Math.asin(Math.min(0.95, ch * 1.42 / w.rad)); carve(w.wood, r); for (const c of w.cards) { c.el.style.width = cw + "px"; c.el.style.height = ch + "px"; } } me.el.style.setProperty("--gap", edge + W * 0.022 + cw + W * 0.05 + "px"); told = "";
  };
  me.tick = (dt) => { clock += dt; for (const w of wheels) wheel(w, dt); const w = wheels[side], i = w.mod(Math.round(w.turn)), way = i === w.said ? 1 : w.mod(i - (w.said ?? i)) <= w.n / 2 ? 1 : -1; w.said = i; words(way); };
  // the wheel under the pointer is the one you turn; between them, the one you last touched
  me.el.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" || wheels.some((w) => w.down)) return; if (e.clientX < W * 0.375) pick(0); else if (e.clientX > W * 0.625) pick(1); });
  wheels.forEach((w) => { w.deck.addEventListener("pointerdown", (e) => { w.down = { y: e.clientY, t: w.turn, v: 0, m: e.timeStamp }; w.far = 0; pick(w.k); }); });
  me.el.addEventListener("pointermove", (e) => { const w = wheels.find((w) => w.down); if (!w) return; const d = w.down.y - e.clientY; w.far = Math.max(w.far, Math.abs(d)); const t = w.down.t + d / (ch * 1.25), dt = Math.max(8, e.timeStamp - w.down.m) / 1000; w.down.v = (t - w.turn) / dt * 0.4 + w.down.v * 0.6; w.down.m = e.timeStamp; w.turn = t; });
  const drop = () => { for (const w of wheels) if (w.down) { if (w.far > 8) { w.vel = clamp(w.down.v, -7, 7); w.to = Math.round(clamp(w.turn + w.vel * 0.16, Math.round(w.down.t) - 3, Math.round(w.down.t) + 3)); } w.down = null; } }; for (const n of ["pointerup", "pointercancel", "pointerleave"]) me.el.addEventListener(n, drop);
  me.el.addEventListener("wheel", (e) => { e.preventDefault(); const d = e.deltaY * (e.deltaMode ? 30 : 1); const w = wheels[side], n = performance.now(); if (n - w.at > 260) w.heap = 0; w.at = n; w.heap += d; if (Math.abs(w.heap) > 60 && Math.abs(w.to - w.turn) < 0.45) { w.to = Math.round(w.to) + Math.sign(w.heap); w.heap = 0; } }, { passive: false });
  tabs.forEach((t, k) => { t.onclick = () => pick(k); }); const [pv, nx] = me.all(".steer button"); pv.onclick = () => { wheels[side].to = Math.round(wheels[side].to) - 1; }; nx.onclick = () => { wheels[side].to = Math.round(wheels[side].to) + 1; };
  q(".go button").onclick = () => { const w = wheels[side], c = w.cards[w.mod(Math.round(w.to))]; show(c.p, c.el); }; q(".shut").onclick = () => me.hide();
  me.key = (e) => { if (e.key === "Escape") return me.hide();  if (e.key === "ArrowLeft") pick(0); if (e.key === "ArrowRight") pick(1); const s = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (s) { e.preventDefault(); wheels[side].to = Math.round(wheels[side].to) + s; } };
  me.size = size;
  me.show = (_, lift) => { if (me.open) return; open = lift; me.el.hidden = false; size(); if (!calm) { wheels.forEach((w) => { if (!me.seen) w.turn = w.k ? -2.2 : 2.2; }); } me.seen = true; light.on(true); me.on(q(".go button")); };
  me.hide = (now) => { if (!me.open) return; light.on(false); me.off(now); }; const end = me.end; me.end = () => { light.end(); end(); }; me.wet = true; me.wheels = wheels; me.pick = pick;
  return me;
}
