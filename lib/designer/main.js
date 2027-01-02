// Know Your Designer: one line per scroll through the reef, to the oyster that opens on her. One more scroll and you come up for air, into Contact.
import { scene } from "./scene.js"; import { whale } from "./whale.js"; import { LINES, LAST, OUT } from "./lines.js"; import { display } from "../type.js";
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

export async function designer(root, { lite, calm, onUp, onHome, onAir, onLost }) {
const off = [], on = (el, name, f, o) => { el.addEventListener(name, f, o); off.push(() => el.removeEventListener(name, f, o)); }, addEventListener = (n, f, o) => on(window, n, f, o);
const $ = (i) => root.querySelector("#" + i); let live = false, seen = false, dead = false;
$("read").innerHTML = LINES.map((l) => `<p>${l.parts.map((p) => p.t.replace(/\*/g, "")).join(" ")}</p>`).join("");
await Promise.race([Promise.all([document.fonts.load("300 40px " + display(), "Sakina"), document.fonts.load("italic 300 40px " + display(), "Sakina")]).catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
let octo = null, away = false, next = null, air = null; const view = scene($("view"), { lite, calm });
let W, H, D; const size = () => { W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, lite ? 1.75 : 1.5); view.size(W, H, D); const c = $("ink"); c.width = W * D; c.height = H * D; octo?.size(W, H, D); }; size(); let late; addEventListener("resize", () => { clearTimeout(late); late = setTimeout(size, 120); });

/* one scroll, one line. P glides after `at` like something with weight in water */
let P = 0, V = 0, at = 0, came = 0, sum = 0, quiet = 0, peak = 0;
// at the oyster the scroll waits until she can be seen in the pearl. If something ever goes wrong, it lets you go after 45 seconds
const waits = (n) => at === LAST && n > LAST && view.S.her < 0.98 && performance.now() - came < 45000;
const go = (n) => { if (away || waits(n)) return; if (n < 0) { if (P < 0.05) onUp(); return; } n = clamp(n, 0, OUT); if (n === at) return; at = n; came = performance.now(); sum = 0; if (calm) { P = at; V = 0; } };
const push = (d) => { const n = performance.now(), gap = n - quiet; quiet = n; const size = Math.abs(d); if (gap > 200) { sum = 0; peak = 0; } const fresh = gap > 200 || size > peak * 1.6 + 8; peak = Math.max(size, peak * 0.96); if (n - came < 850 || (n - came < 1800 && !fresh)) return; if (d > 0 && waits(at + 1)) { sum = 0; return; } sum += d; if (Math.abs(sum) > 36) go(at + Math.sign(sum)); };
addEventListener("wheel", (e) => { if (!live || away) return; e.preventDefault(); push(e.deltaMode ? e.deltaY * 30 : e.deltaY); }, { passive: false });
let ty = null; addEventListener("touchstart", (e) => { ty = live ? e.touches[0].clientY : null; }, { passive: true }); addEventListener("touchmove", (e) => { if (ty == null || !live) return; const d = ty - e.touches[0].clientY; if (Math.abs(d) > 34) { if (performance.now() - came > 700) go(at + Math.sign(d)); ty = null; } }, { passive: true });
addEventListener("keydown", (e) => { if (!live || away) return; if (e.target.closest?.("button") && (e.key === " " || e.key === "Enter")) return; const d = { ArrowDown: 1, PageDown: 1, " ": e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); if (!e.repeat) go(at + d); } });

/* the cursor: a glass whale. its wake, sparks and glow are the ones from MantaRayCursor.tsx */
const m = { x: 0, y: 0, on: false }, ink = $("ink"), cx = ink.getContext("2d"); let past = [], bits = [], glow = 0, clock = 0, lx = 0, ly = 0; if (!lite) try { octo = whale($("octo")); octo.size(W, H, D); root.classList.add("swim"); } catch (e) { console.error(e); }
addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; m.x = e.clientX; m.y = e.clientY; m.on = true; }); on(document.documentElement, "pointerleave", () => { m.on = false; });
const cursor = (dt) => {
  if (!octo) return; const on = m.on && !away && live; const go_ = view && !away ? ss(0.03, 0.22, Math.abs(V)) : 0, lit = view.S.light || [0.5, 0.7, 0.2]; octo.tick(dt, m.x, m.y, on, { k: go_, x: lit[0] * W, y: lit[1] * H, gap: lit[2] * H, back: V < 0, pull: P > LAST - 1 ? 0.88 : 0.80 }); const N = octo.nodes, h = N[0], tail = N[15], fast = Math.min(1, octo.speed / 420), step = dt * 60; glow += ((on ? 0.7 : 0) - glow) * (1 - Math.exp(-dt * 4));
  if (view) { view.S.nose = on ? [h.x / W * 2 - 1, 1 - h.y / H * 2] : null; view.S.lamp = [N[3].x / W, N[3].y / H, glow]; const e = 1 - Math.exp(-dt * 2.5); view.S.mx += ((on ? h.x / W * 2 - 1 : 0) - view.S.mx) * e; view.S.my += ((on ? h.y / H * 2 - 1 : 0) - view.S.my) * e; const c = view.S.cur, nx = h.x / W * 2 - 1, ny = 1 - h.y / H * 2; c.speed += (Math.hypot((nx - lx) * W / H, ny - ly) / Math.max(dt, 0.004) - c.speed) * Math.min(1, dt * 8); c.x = lx = nx; c.y = ly = ny; c.on = on; }
  cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H); clock += dt * (4 + fast * 10); const back = Math.atan2(tail.y - N[10].y, tail.x - N[10].x);
  if (on) { past.push({ x: tail.x, y: tail.y, angle: back }); if (past.length > 25) past.shift(); } else past = [];
  if (past.length >= 2 && fast > 0.02) { const n = past.length, a = Math.min(1, fast * 2.4); for (const side of [0, 1, -1]) { cx.beginPath(); past.forEach((p, i) => { const q = p.angle + Math.PI / 2, w = side * 12 + Math.sin(clock * 8 - i * 0.3) * 3.5 * (1 - i / n), x = p.x + Math.cos(q) * w, y = p.y + Math.sin(q) * w; i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); const g = cx.createLinearGradient(past[0].x, past[0].y, past[n - 1].x, past[n - 1].y); g.addColorStop(0, "rgba(0,180,255,0)"); g.addColorStop(0.4, `rgba(0,200,255,${a * 0.10})`); g.addColorStop(1, `rgba(120,240,255,${a * 0.32})`); cx.strokeStyle = g; cx.lineWidth = side ? 1.2 : 2; cx.lineCap = cx.lineJoin = "round"; cx.shadowBlur = 10; cx.shadowColor = `rgba(0,180,255,${a * 0.35})`; cx.stroke(); } cx.shadowBlur = 0; }
  { const b = N[6], q = Math.atan2(N[9].y - N[3].y, N[9].x - N[3].x), R0 = 150; cx.save(); cx.translate(b.x, b.y); cx.rotate(q); cx.scale(1.25, 0.62); const g = cx.createRadialGradient(0, 0, 0, 0, 0, R0); g.addColorStop(0, `rgba(40,150,255,${0.20 * glow})`); g.addColorStop(0.5, `rgba(30,120,255,${0.08 * glow})`); g.addColorStop(1, "rgba(20,90,255,0)"); cx.fillStyle = g; cx.fillRect(-R0, -R0, R0 * 2, R0 * 2); cx.restore(); }
  if (on && Math.random() < (0.12 + fast * 0.48) * step) { const k = 9 + (Math.random() * 7 | 0), o = N[k], side = (Math.random() - 0.5) * 34, dir = back + (Math.random() - 0.5) * 0.6, v = 0.4 + Math.random() * 1.2 + fast * 1.8; bits.push({ x: o.x + Math.cos(back + 1.57) * side, y: o.y + Math.sin(back + 1.57) * side, a: Math.random() * 0.4 + 0.6, s: Math.random() + 1, vx: Math.cos(dir) * v * 0.6, vy: Math.sin(dir) * v * 0.6 - 0.15, c: Math.random() > 0.5 ? "120,240,255" : "180,120,255" }); }
  bits = bits.filter((p) => (p.a -= 0.012 * step) > 0); for (const p of bits) { p.x += p.vx * step; p.y += p.vy * step; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fillStyle = cx.shadowColor = `rgba(${p.c},${p.a})`; cx.shadowBlur = 6; cx.fill(); } cx.shadowBlur = 0;
};
const show = (id, o, live) => { const s = $(id); s.style.opacity = o.toFixed(3); s.style.visibility = o > 0.01 ? "visible" : "hidden"; s.style.pointerEvents = live && o > 0.6 ? "auto" : "none"; };
let rest = 0; const tick = (dt) => {
  const w = at === LAST || P > LAST - 1 ? 2.7 : 3.0, n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; for (let i = 0; i < n; i++) { V += ((at - P) * w * w - 2 * w * V) * h; P += V * h; } if (Math.abs(at - P) < 0.0004 && Math.abs(V) < 0.001) { P = at; V = 0; }
  rest = Math.abs(at - P) < 0.12 ? rest + (1 - rest) * (1 - Math.exp(-dt * 0.45)) : rest * Math.exp(-dt * 3); cursor(dt); if (view) { view.S.p = P; view.S.rest = rest; view.draw(dt); }
  show("open", 1 - ss(0.02, 0.3, P)); const a = ss(LAST - 0.22, LAST - 0.02, P) * (1 - ss(LAST + 0.05, LAST + 0.32, P)); show("me", a, true); $("me").lastElementChild.style.opacity = view.S.her.toFixed(2); $("me").style.transform = `translate3d(0,${((1 - ss(LAST - 0.22, LAST, P)) * 26).toFixed(1)}px,0)`;
  // through the surface: the last thing you see here is the first thing Contact sees
  if (at >= 3 && !next) getAir(); if (at === OUT && P > OUT - 0.16 && !away) rise();
};
const getAir = () => next ||= import("./contact.js").then((k) => (dead ? null : (air = k.contact(root, { lite, calm, onHome })))).catch((e) => { console.error(e); next = null; return null; });
const back = () => { $("view").style.visibility = ""; root.classList.remove("up"); away = false; came = performance.now(); P = at = LAST; V = 0; onAir(false); };
const gone = () => { away = true; root.classList.add("up"); onAir(true); };
const rise = async () => { away = true; const c = await getAir(); if (!c) { away = false; go(LAST); return; } c.enter(view.snap(), back); gone(); setTimeout(() => { if (away) $("view").style.visibility = "hidden"; }, 120); };
/* every device gets the sharpest picture it can move smoothly. if frames run late, take one small step down and keep it only if it helped */
let ema = 16, frames = 0, trial = null, done = false; const judge = (ms) => { if (done || ms > 200 || P < 0.3) return; ema += (ms - ema) * 0.06; if (++frames < 50) return; if (trial) { if (ema > trial.was * 0.92) { D = trial.D; view.sharp(D); done = true; } else if (ema < 21 || D <= 0.8) done = true; trial = null; frames = 0; return; } if (frames > 60 && ema > 22 && D > 0.8) { trial = { was: ema, D }; D = Math.max(0.75, D * 0.78); view.sharp(D); frames = 0; } else if (frames > 900) done = true; };
let t0 = 0, raf = 0; const frame = (n) => { raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (n - t0) / 1000 || 0.016), ms = n - t0; t0 = n; if (!seen || !lab.run) return; if (!away && !document.hidden) judge(ms); if (!away) tick(dt); else { if (octo) cursor(dt); air?.tick(dt); } };
const lab = { run: true, tick, go, push, m, view, get away() { return away; }, get air() { return air; }, get octo() { return octo; }, get P() { return P; }, set P(x) { P = at = x; V = 0; }, get at() { return at; } }; window.__designer = lab; raf = requestAnimationFrame(frame);
$("view").addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!dead && !away) onLost(); });

return {
  lab,
  async warm() { view.S.p = 0; await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); view.type(); await view.warm(); },
  see(v) { if (v === seen) return; seen = v; t0 = performance.now(); if (!v) view.vid.pause(); },
  listen(v) { live = v; air?.listen(v); },
  /** "start": the first line. "end": the oyster. "contact": straight up in the air */
  async at(where, film) {
    air?.close(); if (film) try { view.vid.currentTime = film; } catch {}
    came = performance.now(); sum = 0; V = 0; $("view").style.visibility = ""; root.classList.remove("up"); away = false; P = at = where === "start" ? 0 : LAST; onAir(false);
    if (where === "contact") { away = true; const c = await getAir(); if (dead) return; if (!c) { away = false; return; } gone(); $("view").style.visibility = "hidden"; for (const i of ["open", "me"]) show(i, 0); c.open(back); }
  },
  /** the reef itself is behind you: only the air is still drawn */
  light() { if (away) view.end(); },
  get contact() { return !!air?.live; },
  end() { dead = true; cancelAnimationFrame(raf); off.forEach((f) => f()); air?.end(); octo?.end(); view.end(); },
};
}
