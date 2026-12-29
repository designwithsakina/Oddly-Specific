// Pitches and treatments, all on one wheel. Pitches come first; after the last one it rolls on into the treatments, and the switch changes over with it.
// On a wide screen the wheel stands on the right and the words on the left. On a phone it rises from the bottom, with the card at the top of it.
// Every card is held by a handle: card and brass turn by the same angle, always. A card shrinks towards its handle as it turns away, which is what lets the wheel stay small.
import { button } from "../glassButton.js";
import { calm, clamp, arrow, place, UP, DOWN, X } from "./common.js";
import { wheel, REACH, STEP } from "./wheel.js";
import { SIDES, away, picture } from "../tunnel/work.js";
const WORK = SIDES.flatMap((s, k) => s.work.map((p, i) => ({ ...p, k, no: i + 1, of: s.work.length }))), N = WORK.length, FIRST = SIDES.map((_, k) => WORK.findIndex((p) => p.k === k));
// what each is called in the row at the bottom
const SHORT = { oud: "Oud World", district: "District", amazon: "Amazon", atlassian: "Padah", loreal: "L'Oréal", beckham: "Dream Set Go", dyson: "Dyson", gtech: "Google gTech", vivo: "vivo", fabutech: "Fabutech", garnierash: "Garnier Ash", devtools: "DevTools", oreo: "Oreo", mewesalus: "Mewesalus", jockey: "Jockey", istanbul: "Istanbul", sevenup: "7up", preeti: "Movement", garnierred: "Garnier Red", gads: "gTech Ads", wow: "WOW", ivory: "Ivory", hdfc: "HDFC" };
let touched = false; // once you have turned it, it stops showing you how
export function pair(root) {
  const me = place(root, "pair", "Pitches and treatments", `<header><p class="k">Pitches and treatments</p><h2 class="hero-glow-text">Pitch, please.</h2><div class="sides glass-btn-sound-styled" role="group" aria-label="Pitches or treatments"><span class="glass-btn-border-wrap"><span class="glass-btn-border-light"></span></span><span class="glass-btn-sound-content"><i class="lens"></i>${SIDES.map((s) => `<button type="button">${s.name}</button>`).join("")}</span></div></header><div class="deck"></div>
<div class="say"><p class="num"><b></b><span></span></p><div class="told" aria-live="polite"><h3></h3><p class="k"></p><p class="l"></p></div><div class="acts"><div class="go view-all"><button type="button"></button></div><div class="steer"><button class="round" type="button" aria-label="Previous">${arrow(UP)}</button><button class="round" type="button" aria-label="Next">${arrow(DOWN)}</button></div></div></div>
<nav class="tabs list" aria-label="Every pitch and treatment"></nav><button type="button" class="round shut" aria-label="Back to the tunnel">${arrow(X)}</button>`), q = me.q;
  const go_ = button(q(".go button"), "Open the deck"), sides = me.all(".sides button"), deck = q(".deck"), list = q(".list"); let W, H, up, r, hub, rad, cw, ch, base, dir, reach, open = null, clock = 0, wood, idle = 0, lx = 0, ly = 0;
  let turn = 0, to = 0, vel = 0, now = -1, down = null, far = 0, heap = 0, beat = 0, side = -1;
  const mod = (a) => ((a % N) + N) % N, near = (i) => { const d = mod(i - Math.round(to)); return d > N / 2 ? d - N : d; }, go = (n) => { to = Math.round(n); touched = true; }, step = (n) => go(Math.round(to) + n);
  const show = (c) => { const b = c.el.getBoundingClientRect(); open?.(c.p, { x: b.x, y: b.y, w: b.width, h: b.height }); };
  const cards = WORK.map((p, i) => { const el = document.createElement("button"); el.type = "button"; el.className = "card"; el.setAttribute("aria-label", `Open ${p.name}`); el.innerHTML = `<img alt="" decoding="async" draggable="false">`; const c = { el, p, i, dim: "" }; el.onclick = () => { if (far > 8) return; const d = near(i); d === 0 ? show(c) : go(to + d); }; deck.append(el); return c; });
  const tabs = WORK.map((p, i) => { const t = document.createElement("button"); t.type = "button"; t.textContent = SHORT[p.id] || p.name; t.onclick = () => go(to + near(i)); list.append(t); return t; });
  const say = (i, way) => {
    const p = WORK[i], first = side < 0; q(".told h3").textContent = p.name; q(".told .k").textContent = p.kind; q(".told .l").textContent = p.line; go_.set(p.go + (away(p) ? "  ↗\uFE0E" : "  →")); q(".num b").textContent = String(p.no).padStart(2, "0"); q(".num span").textContent = "/" + p.of;
    if (p.k !== side) { side = p.k; q(".sides").style.setProperty("--at", side); sides.forEach((t, k) => { t.classList.toggle("on", k === side); t.setAttribute("aria-pressed", k === side); }); tabs.forEach((t, k) => { t.hidden = WORK[k].k !== side; }); if (!first && !calm) list.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 600, easing: "cubic-bezier(.16,1,.3,1)" }); }
    tabs.forEach((t, k) => { t.classList.toggle("on", k === i); k === i ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current"); }); list.scrollTo({ left: tabs[i].offsetLeft + tabs[i].offsetWidth / 2 - list.clientWidth / 2, behavior: calm || first ? "auto" : "smooth" });
    if (!calm) me.all(".told > *").forEach((e, n) => { e.getAnimations().forEach((a) => a.cancel()); e.animate([{ opacity: 0, transform: up ? `translateX(${way * 26}px)` : `translateY(${way * 26}px)` }, { opacity: 1, transform: "none" }], { duration: first ? 900 : 560, delay: n * 45, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }); });
  };
  const size = () => {
    W = innerWidth; H = innerHeight; up = W < 760 || H > W; me.el.classList.toggle("up", up);
    if (up) { const top = clamp(H * 0.32, 278, 430), foot = H - 84; cw = Math.min(W * 0.76, H * 0.37, 600); ch = cw * 9 / 16; r = Math.min(W * 0.315, 250, (foot - top - ch) / (2 * REACH - 0.06)); reach = r * (REACH - 0.06); hub = [W / 2, top + ch + reach]; base = -Math.PI / 2; dir = 1; rad = ch / 2; me.el.style.setProperty("--card", top + "px"); }
    else { r = Math.min(H * 0.225, W * 0.135); reach = r * (REACH - 0.06); hub = [W - r * 0.62, H * 0.51]; ch = Math.min(W * 0.200, H * 0.40); cw = ch * 16 / 9; base = Math.PI; dir = -1; rad = cw / 2; me.el.style.setProperty("--room", hub[0] - reach - cw - W * 0.045 + "px"); }
    (wood = wheel(me.el)).size(r, ...hub); for (const c of cards) { c.el.style.width = cw + "px"; c.el.style.height = ch + "px"; }
  };
  const roll = (dt) => {
    if (!down) { const f = 7.2, x = turn - to, n = (vel + f * x) * dt, e = Math.exp(-f * dt); turn = to + (x + n) * e; vel = (vel - f * n) * e; if (calm) turn = to; }
    const i = mod(Math.round(turn)); if (i !== now) { const way = now < 0 ? 1 : mod(i - now) <= N / 2 ? 1 : -1; now = i; say(i, way); }
    const sway = calm ? 0 : Math.sin(clock / 2.3) * 0.007; wood.draw(-dir * turn * STEP + sway, clock, dt, lx, ly);
    for (const c of cards) {
      let d = mod(c.i - turn); if (d > N / 2) d -= N; const vis = Math.abs(d) < 1.7; if (vis !== c.vis) c.el.style.visibility = (c.vis = vis) ? "visible" : "hidden"; if (Math.abs(d) < 4 && !c.asked) { c.asked = true; c.el.firstChild.src = picture(c.p.id); } if (!vis) continue;
      const a = dir * d * STEP + sway, k = Math.min(1, Math.abs(d)), s = 1 - (up ? 0.70 : 0.62) * k ** 0.8, o = reach + rad * s, x = hub[0] + Math.cos(base + a) * o, y = hub[1] + Math.sin(base + a) * o; c.el.style.transform = `translate3d(${(x - cw / 2).toFixed(2)}px,${(y - ch / 2).toFixed(2)}px,0) rotate(${a.toFixed(4)}rad) scale(${s.toFixed(4)})`; const see = clamp((1.7 - Math.abs(d)) / 0.5, 0, 1).toFixed(2); if (see !== c.see) c.el.style.opacity = c.see = see;
      const dim = (k * 0.42).toFixed(2); if (dim !== c.dim) c.el.style.setProperty("--dim", (c.dim = dim)); const z = 10 - Math.round(k * 5); if (z !== c.z) c.el.style.zIndex = c.z = z; const t = k < 0.5 ? 0 : -1; if (t !== c.t) c.el.tabIndex = c.t = t;
    }
  };
  // the first time, if nobody touches it, the wheel gives itself a small turn, so you know that it does
  me.tick = (dt) => { clock += dt; if (!touched && !calm && !down && (idle += dt) > 2.2) { idle = -3.5; vel = 7; } roll(dt); };
  const one = () => (up ? cw * 0.72 : ch * 1.15);
  me.el.addEventListener("pointerdown", (e) => { far = 0; if (e.target.closest("button:not(.card),nav") || (e.pointerType === "mouse" && e.button)) return; down = { x: e.clientX, y: e.clientY, t: turn, v: 0, m: e.timeStamp }; });
  me.el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { lx = e.clientX / W * 2 - 1; ly = 1 - e.clientY / H * 2; } if (!down) return; const dx = down.x - e.clientX, dy = down.y - e.clientY, d = up ? dx : dy - dx * 0.4; far = Math.max(far, Math.abs(d)); if (far > 8) touched = true; const t = down.t + d / one(), dt = Math.max(8, e.timeStamp - down.m) / 1000; down.v = (t - turn) / dt * 0.4 + down.v * 0.6; down.m = e.timeStamp; turn = t; });
  const drop = () => { if (!down) return; if (far > 8) { vel = clamp(down.v, -8, 8); const from = Math.round(down.t); let n = Math.round(clamp(turn + vel * 0.16, from - 3, from + 3)); if (n === from && Math.abs(turn - from) > 0.16) n += Math.sign(turn - from); to = n; } down = null; }; for (const n of ["pointerup", "pointercancel", "pointerleave"]) me.el.addEventListener(n, drop);
  me.el.addEventListener("wheel", (e) => { e.preventDefault(); const t = performance.now(), d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1); if (t - beat > 260) heap = 0; beat = t; heap += d; if (Math.abs(heap) > 60 && Math.abs(to - turn) < 0.45) { step(Math.sign(heap)); heap = 0; } }, { passive: false });
  sides.forEach((t, k) => { t.onclick = () => { if (k !== WORK[mod(Math.round(to))].k) go(to + near(FIRST[k])); }; }); const [pv, nx] = me.all(".steer button"); pv.onclick = () => step(-1); nx.onclick = () => step(1);
  q(".go button").onclick = () => show(cards[mod(Math.round(to))]); q(".shut").onclick = () => me.hide();
  me.key = (e) => { if (e.key === "Escape") return me.hide(); const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); step(s); } };
  me.size = size; me.wet = true;
  me.show = (_, lift) => { if (me.open) return; open = lift; me.el.hidden = false; size(); idle = 0; if (!calm) turn = to + 1.6; roll(0); me.on(q(".go button")); };
  me.hide = (n) => { if (!me.open) return; me.off(n); };
  me.go = go; me.step = step; Object.defineProperty(me, "pos", { get: () => ({ turn, to, side, name: WORK[mod(Math.round(to))].name }) });
  return me;
}
