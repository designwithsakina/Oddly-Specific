// Moves the opening from stop to stop: mountains, logo, water drop, the stairs, the waterfall.
// It holds the page still while it plays, then hands the scroll over to the work section, and takes it back when you scroll up again.
import { stage, LAST } from "./drop.js";
import { scroll, smoothstep, opening } from "@/lib/state";

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const LONG = [2, 3.2, 4.4, 6.4, 4.6, 4.6, 5, 4.4, 4.2], WALK = 10.4, BACK = 6.4; if (typeof matchMedia === "function" && matchMedia("(pointer:coarse)").matches) { LONG[1] = 2.3; LONG[2] = 3.7; } // seconds to reach each stop

// the whole staircase is one move. slow into the drop, one steady pace down the steps, and a soft landing
const roll = (t) => { const a = 0.85, k = 1 / (1 - a * a), w = t < a ? t * 2 * k * (1 - a) : 1 - k * (1 - t) ** 2; return w < 0.48 ? 2 + (w / 0.48) ** 1.85 : 3 + (w - 0.48) / 0.26; };

export function play({ box, lines, start, onStop, onReady }) {
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, lite = matchMedia("(pointer:coarse)").matches;
  const LEVELS = lite ? [[1.15, 1.2], [1, 1], [0.86, 0.7], [0.74, 0.45], [0.6, 0.3]] : [[1.5, 1.7], [1.25, 1.3], [1, 1], [0.8, 0.6], [0.6, 0.35]], MID = lite ? 1 : 2;
  let view = null, canvas = null, on = false, dead = false, raf = 0, W = 1, H = 1, falls = 0, level = MID, best = 0;
  const veiled = start === 0 && !opening.reveal; let at = start, from = start, to = start, t = 1, long = 1, P = start, leaving = false;
  const off = [], listen = (el, name, f, o) => { el.addEventListener(name, f, o); off.push(() => el.removeEventListener(name, f, o)); };

  /* the picture */
  const open = () => { canvas?.remove(); canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true"); canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; box.append(canvas); const mine = canvas; mine.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!dead && mine === canvas) rescue(); }, { once: true }); view = null; try { view = stage(canvas, { lite, calm }); } catch (e) { console.warn(e); } };
  const size = () => { W = innerWidth; H = innerHeight; if (!view) return; const [q, c] = LEVELS[level], d = Math.min(Math.min(devicePixelRatio || 1, 2) * q, devicePixelRatio > 1 ? devicePixelRatio : 2.5, (lite ? 1700 : 2560) / W); view.S.cloud = c; view.size(W, H, d); };
  const still = () => { box.dataset.still = "1"; on = false; canvas?.remove(); said(); };
  // if the graphics card lets go of the page, it picks itself up at the same place, lighter. after two falls it rests on still pictures
  const rescue = () => { const v = view; view = null; on = false; setTimeout(() => { if (dead) return; v?.end(); if (++falls > 2) return still(); level = best = Math.min(LEVELS.length - 1, MID + falls); boot(); }, 350); };
  const boot = () => { open(); if (!view) return still(); size(); const mine = view; mine.S.p = P; const slow = new Promise((r) => setTimeout(r, 60000)); mine.ready.then(() => Promise.race([mine.warm((w, k) => box.style.setProperty("--k", k), P > 1), slow])).then(() => { if (view === mine && !dead) { on = true; said(); if (!mine.whole) mine.rest().catch((e) => console.warn(e)).then(() => { mine.whole = true; }); } }).catch((e) => { console.warn(e); if (view === mine && !dead) { mine.end(); view = null; still(); } }); };
  const sure = () => { if (!view || !on) return; try { if (!view.check()) rescue(); } catch {} };
  let settle = 0; listen(window, "resize", () => { clearTimeout(settle); settle = setTimeout(() => { size(); sure(); if (opening.active) hold(); }, 160); });
  listen(document, "visibilitychange", () => { away = true; if (!document.hidden) setTimeout(sure, 200); });

  /* the page waits at the start of the work section while this plays */
  const top = () => 5.2 * innerHeight, hold = () => { const l = scroll.lenisInstance; l?.scrollTo(top(), { immediate: true, force: true }); };
  const reveal = () => { if (opening.reveal >= 1 || (t < 1 && P < 0)) return; from = P = -1; to = at = 0; t = 0; long = calm ? 0.5 : 1.9; };
  listen(window, "opening-reveal", reveal);
  const said = () => { opening.ready = true; onReady(); window.dispatchEvent(new Event("opening-ready")); };
  const enter = (n) => { opening.active = true; leaving = false; document.documentElement.classList.add("opening-active"); scroll.lenisInstance?.stop(); at = from = to = n; P = n; t = 1; land = performance.now(); hold(); tell(); if (!view && !box.dataset.still) boot(); };
  const leave = () => { opening.active = false; leaving = true; document.documentElement.classList.remove("opening-active"); scroll.hero = 1; scroll.lenisInstance?.start(); window.dispatchEvent(new CustomEvent("opening-active", { detail: false })); window.dispatchEvent(new Event("opening-done")); };
  const tell = () => { opening.stop = at; onStop(at); window.dispatchEvent(new CustomEvent("opening-active", { detail: true })); };
  const next = (d) => (calm ? at + d : at === 2 && d > 0 ? 5 : at === 5 && d < 0 ? 2 : at + d); // where a scroll takes you: the stairs count as one
  const glide = (n) => { if (t < 1) return; if (n > LAST) return leave(); n = clamp(n, 0, LAST); if (n === at) return; if (n > 1 && view && !view.whole) { want = n; return; } want = null; const a = Math.max(at, n); from = P = at; to = n; t = 0; long = calm ? 0.6 : from === 2 && n === 5 ? WALK : from === 5 && n === 2 ? BACK : LONG[a] || 4; hurry = rush = 1; since = quiet = performance.now(); at = n; opening.moving = true; tell(); };

  /* scroll, swipe and keys, one stop at a time */
  let sum = 0, quiet = 0, land = 0, ty = null, hurry = 1, rush = 1, since = 0; const live = () => opening.active && opening.reveal >= 1 && !document.documentElement.classList.contains("splash-active");
  // a second scroll while something is moving means: a little quicker, please. the tail of the first one does not count
  const faster = () => { rush = Math.min(3, rush + 0.9); };
  const push = (px) => { if (!isFinite(px)) return; if (t < 1) { const n = performance.now(), fresh = n - quiet > 170; quiet = n; if (fresh && n - since > 450 && Math.sign(px) === Math.sign(to - from)) faster(); return; } if (!on && !box.dataset.still) return; if (performance.now() - quiet > 260) sum = 0; quiet = performance.now(); sum += px; if (Math.abs(sum) > 60) { const n = next(Math.sign(sum)); sum = 0; glide(n); } };
  listen(window, "wheel", (e) => { if (!opening.active) return; e.preventDefault(); if (!live() || performance.now() - land < 500) return; push(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120)); }, { passive: false });
  listen(window, "touchstart", (e) => { ty = live() ? e.touches[0].clientY : null; }, { passive: true });
  listen(window, "touchmove", (e) => { if (opening.active && e.cancelable) e.preventDefault(); }, { passive: false });
  listen(window, "touchend", (e) => { if (ty === null || !live()) return; const d = ty - e.changedTouches[0].clientY; ty = null; if (Math.abs(d) > 40) { sum = 0; push(d * 3); } }, { passive: true });
  listen(window, "keydown", (e) => { if (!live() || e.target.closest?.("button,a,input,textarea")) return; const d = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); if (on || box.dataset.still) t < 1 ? !e.repeat && Math.sign(to - from) === d && faster() : glide(next(d)); } });
  listen(window, "opening-leave", () => { if (!opening.active) return; opening.active = false; leaving = true; t = 1; at = from = to = P = LAST; document.documentElement.classList.remove("opening-active"); scroll.hero = 1; scroll.lenisInstance?.start(); window.dispatchEvent(new CustomEvent("opening-active", { detail: false })); });
  listen(window, "opening-go", (e) => enter(e.detail));

  /* the drop feels you: it leans towards the pointer and ripples where you touch it */
  let lx = 0, ly = 0, px = 0, py = 0, hot = 0;
  listen(window, "pointermove", (e) => { lx = e.clientX / innerWidth * 2 - 1; ly = e.clientY / innerHeight * 2 - 1; const sp = Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; if (live() && sp > 2 && performance.now() - hot > 90 && view?.poke(px, py, Math.min(1, sp / 40))) hot = performance.now(); }, { passive: true });
  listen(window, "pointerdown", (e) => { if (!live() || t < 1 || !view || e.target.closest?.("button,a")) return; view.tap(e.clientX, e.clientY); view.poke(e.clientX, e.clientY, 2); }, { passive: true });

  /* if a device cannot keep up, the picture gets a little smaller instead of slower, and sharper again when it can */
  let want = null, good = 0, wait = 4, cap = lite ? 20.5 : 27, tried = 0, tried_ = 0, away = false; const list = [];
  const pace = (ms) => { if (away) { away = false; return; } if (ms > 400) return; list.push(ms); if (list.length < (lite ? 30 : 50)) return; const mid = list.sort((a, b) => a - b)[list.length >> 1]; list.length = 0; if (t < 1 && mid < 40) return; // the size only changes while everything stands still: a change halfway is a stumble of its own
    // some windows are held to 30 pictures a second whatever they show. if drawing less did not help, that is why
    if (tried && mid > tried * 0.86) { level = tried_; best = 0; cap = mid * 1.3; tried = 0; good = 0; size(); return; } tried = 0;
    if (mid > cap && level < LEVELS.length - 1) { tried = mid; tried_ = level; best = Math.max(best, level + 1); wait = Math.min(wait * 2, 64); level += mid > 60 ? Math.min(2, LEVELS.length - 1 - level) : 1; good = 0; size(); }
    else if (mid < cap * 0.8 && level > 0) { if (++good >= (level > best ? 2 : wait) && t >= 1) { level--; best = Math.min(best, level); good = 0; size(); } } else good = 0; };

  const show = (e, o, y) => { if (!e) return; e.style.visibility = o > 0.01 ? "visible" : "hidden"; e.style.opacity = o; e.style.transform = y ? `translateY(${y}px)` : ""; };
  const words = () => { const S = smoothstep;
    if (!calm) { const T = [2.52, 3.62, 4.56, 9]; for (let i = 0; i < 3; i++) { const come = S(T[i], T[i] + 0.16, P), go = i < 2 ? S(T[i + 1] - 0.14, T[i + 1], P) : S(5.03, 5.2, P); show(lines[i], come * (1 - go), (1 - come) * 34 - go * 44); } }
    else for (let i = 0; i < 3; i++) { const k = P - (i + 3); show(lines[i], S(-0.22, -0.02, k) * (1 - S(0.03, 0.2, k)), k < 0 ? -k * 170 : -k * 420); }
    show(lines[3], S(5.84, 5.98, P) * (1 - S(6.03, 6.2, P)), P < 6 ? (1 - S(5.82, 6, P)) * 30 : -(P - 6) * 260);
    show(lines[4], S(6.62, 6.9, P) * (1 - S(7.05, 7.3, P)), P < 7 ? (1 - S(6.6, 6.95, P)) * 30 : -(P - 7) * 220);
    const out = opening.gone * 1.6; show(lines[5], S(7.52, 7.86, P) * (1 - S(0, 0.35, out)), (1 - S(7.5, 7.92, P)) * 30 - out * 200); };

  const tick = (dt) => { if (!isFinite(P + t + dt)) { P = from = to = at; t = 1; dt = 0.016; }
    if (t < 1) { hurry += (rush - hurry) * (1 - Math.exp(-dt * 5)); t = Math.min(1, t + dt / long * hurry); const s = t * t * (3 - 2 * t), e = Math.max(from, to) >= 3 ? s * 0.8 + t * 0.2 : s; P = Math.abs(to - from) === 3 ? roll(to > from ? t : 1 - s) : from + (to - from) * e; if (t === 1) { P = to; land = performance.now(); } }
    opening.reveal = clamp(P + 1, 0, 1); if (opening.active) scroll.hero = clamp(P, 0, 1) * 0.8; opening.about = P > 5.86 ? smoothstep(5.86, 6, P) * (1 - smoothstep(0, 0.16, opening.gone)) : 0; words(); box.dataset.at = P < 2.36 ? "a" : P < 5.6 ? "b" : "c";
    if (!view || !on) return; const S = view.S; if (lite) S.blur = P < 1.04 ? (1 - smoothstep(0.38, 0.76, scroll.hero)) * smoothstep(0.35, 1, opening.reveal) : 0; const k = 1 - Math.exp(-dt * 2.2); S.p = P; S.rest = t < 1 ? 0 : S.rest + dt; S.lx += (lx - S.lx) * k; S.ly += (ly - S.ly) * k; S.v += ((lx - S.lx) * 1.4 - S.v) * (1 - Math.exp(-dt * 4)); view.draw(dt); drawn++; };

  /* leaving: you dive into the pool (dive.js), driven by the scroll, and come up out of it again on the way back */
  // "shown" means the graphics card is really keeping up: a few frames asked for, and two in a row finished promptly. Until then the splash keeps its own pictures up, so nothing goes dark in between
  let drawn = 0, fence = null, asked = 0, began = 0, prompt = 0; const seen_ = (n) => { if (!view) return !!box.dataset.still; if (drawn < 3) return false; began ||= n; if (n - began > 1500) return true; const c = view.gl.getContext(); if (!c.fenceSync) return true; if (!fence) { asked = n; fence = c.fenceSync(c.SYNC_GPU_COMMANDS_COMPLETE, 0); c.flush(); return false; } const s = c.clientWaitSync(fence, 0, 0); if (s !== c.ALREADY_SIGNALED && s !== c.CONDITION_SATISFIED) return false; c.deleteSync(fence); fence = null; prompt = n - asked < 140 ? prompt + 1 : 0; return prompt >= 2; };
  let t0 = 0, here = 0, tf = 0, was = 0, still_ = true; const frame = (n) => { raf = requestAnimationFrame(frame); const out = opening.active ? 0 : clamp((scroll.raw - top()) / (3 * innerHeight), 0, 1); opening.gone = out;
    opening.moving = opening.active && t < 1; if (want !== null && opening.active && t >= 1 && (!view || view.whole)) { const n_ = want; want = null; glide(n_); } // asked for the stairs before they were ready: they come the moment they are
    if (!opening.active) { want = null; if (leaving && scroll.raw > top() + 12) leaving = false; if (!leaving && scroll.raw <= top() + 2) return enter(LAST); if (!view && !box.dataset.still && scroll.raw < top() + (lite ? 4.05 : 8) * innerHeight) boot(); }
    const seen = out < 0.99; box.style.display = seen ? "" : "none"; if (!seen) { if (view && scroll.raw > top() + (lite ? 4 : 14) * innerHeight) { const v = view, c = canvas; view = null; canvas = null; on = false; opening.ready = false; v.end(true); c.remove(); } /* no device should hold every world at once */ t0 = n; here = 0; if (view?.S.p) view.S.p = LAST; for (const l of lines) show(l, 0); opening.about = 0; return; }
    const under = document.documentElement.classList.contains("splash-active"); here = on || box.dataset.still ? (under ? 1 : Math.min(1, here + Math.min(50, n - tf) / 900)) : 0; if (here === 1 && !opening.shown && seen_(n)) { opening.shown = true; window.dispatchEvent(new Event("opening-shown")); } const plain = !view || calm; box.style.opacity = here * (plain ? 1 - smoothstep(0.2, 0.7, out) : 1); if (view) view.S.dive = plain ? 0 : out;
    tf = n; const ms = n - t0; if (ms < (t < 1 || (out && !still_) ? 7.5 : 14)) return; still_ = out === was; was = out; t0 = n; if (live()) pace(ms); try { tick(Math.min(0.05, ms / 1000 || 0.016)); } catch (e) { console.warn(e); rescue(); } };

  if (start !== null) { enter(start); if (veiled) from = to = P = -1; } else { at = from = to = P = LAST; opening.active = false; }
  raf = requestAnimationFrame(frame);
  const lab = { get P() { return P; }, set P(x) { P = from = to = x; at = Math.round(x); t = 1; }, get at() { return at; }, get on() { return on; }, glide, push, tick, get view() { return view; } }; window.__opening = lab;
  return () => { dead = true; cancelAnimationFrame(raf); off.forEach((f) => f()); view?.end(); canvas?.remove(); document.documentElement.classList.remove("opening-active"); };
}
