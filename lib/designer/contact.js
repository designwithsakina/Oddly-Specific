// Contact: you come up through the surface into the river valley, finish one sentence, and one more scroll carries you back to the mountains.
import { scene } from "./air.js";
import { ICONS, KINDS } from "./icons.js";
import { button } from "../glassButton.js";

/** `onHome` is called as the mountains come back into view; the site's own opening takes over from there. */
export function contact(root, { lite, calm, onHome }) {
const off = [], on = (el, name, f, o) => { el.addEventListener(name, f, o); off.push(() => el.removeEventListener(name, f, o)); }, addEventListener = (n, f, o) => on(window, n, f, o);
const $ = (i) => root.querySelector("#" + i), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), step = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const sendBtn = button($("send"), "Send it  →"), mailBtn = button($("mail"), "Copy our email"); button($("ownGo"), "That’s the one  →"); button($("ownBack"), "←  Back");

/* it waits until it is handed the last picture of the reef */
let pick = {}, live = false, back = null, heard = true, handed = false;
/* three stops: under the surface, at the form, back at the beginning */
const view = scene($("river"), { lite, calm }), STOPS = [0, 1, 2]; let at = 0, from = 0, to = 0, t = 1, long = 1, P = 0, W, H, D;
const glide = (n) => { n = clamp(n, 0, 2); if (n === at || t < 0.985) return; from = P; to = STOPS[n]; t = 0; long = calm ? 0.5 : Math.min(from, to) === 0 && Math.max(from, to) === 1 ? (to ? 2.6 : 2.2) : 3.4; at = n; document.activeElement?.blur?.(); $("status").textContent = ["Underwater", "Contact", "Back at the start"][n]; };
const size = () => { W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, lite ? 1.75 : 1.5); view?.size(W, H, D); air.width = W * D; air.height = H * D; };
let stale = false; const air = $("air"), ax = air.getContext("2d"); addEventListener("resize", () => { if (innerWidth !== W || !/INPUT/.test(document.activeElement?.tagName)) stale = true; }); size();

const layer = (id, o, y) => { const e = $(id); e.classList.toggle("on", o > 0.01); e.style.opacity = o; e.style.transform = y ? `translateY(${y}px)` : ""; e.inert = o < 0.6; };
const aurora = $("aurora");
const words = () => { layer("under", 1 - step(0.02, 0.22, P), 0); const c = step(0.93, 1, P) * (1 - step(1.03, 1.28, P)); layer("contact", c, (1 - step(0.93, 1, P)) * 26 - step(1, 1.3, P) * 70); aurora.style.opacity = 0.32 * step(1.5, 1.95, P); aurora.style.visibility = P > 1.5 ? "visible" : "hidden";
  if (view) { view.S.soft = step(1.50, 1.92, P); view.S.push = 0; } };

/* scroll, swipe and keys move one stop at a time, like the rest of the site */
let sum = 0, quiet = 0; const push = (px) => { if (!live || !heard || t < 0.985 || pick.open) return; if (performance.now() - quiet > 260) sum = 0; quiet = performance.now(); sum += px; if (Math.abs(sum) > 60) { const n = at + Math.sign(sum); sum = 0; glide(n); } };
const leave = () => { live = handed = false; P = from = to = at = 0; t = 1; words(); root.classList.remove("sent", "air"); $("river").style.visibility = $("air").style.visibility = "hidden"; $("contact").scrollTop = 0; back?.(); };
const room = (d) => { if (pick.open) return true; const c = $("contact"); return at === 1 && c.scrollHeight > c.clientHeight + 4 && (d > 0 ? c.scrollTop + c.clientHeight < c.scrollHeight - 3 : c.scrollTop > 3); };
let land = 0; addEventListener("wheel", (e) => { if (!live || !heard) return; if (room(e.deltaY)) return; e.preventDefault(); if (performance.now() - land < 700) return; push(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120)); }, { passive: false });
let ty = null; addEventListener("touchstart", (e) => { ty = /INPUT/.test(e.target.tagName) ? null : e.touches[0].clientY; }, { passive: true }); addEventListener("touchend", (e) => { if (ty === null || !live || !heard) return; const d = ty - e.changedTouches[0].clientY; ty = null; if (Math.abs(d) > 55 && !room(d)) { sum = 0; quiet = performance.now(); push(d * 2); } }, { passive: true });
addEventListener("keydown", (e) => { if (!live || !heard) return; if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); glide(at + d); } });

/* the form */
const f = root.querySelector("form"), need = { name: $("name"), reach: $("reach"), kind: { value: KINDS[0].say, odd: false } }, ADDRESS = "designwithsakina@gmail.com";
let busy = false; const keep = button($("keep"), "Copy the message");
f.addEventListener("submit", async (e) => { e.preventDefault(); if (busy) return; const n = need.name.value.trim(), r = need.reach.value.trim(), ok = /^\S+@\S+\.\S{2,}$/.test(r) || r.replace(/[^0-9]/g, "").length >= 8; need.name.classList.toggle("miss", !n); need.reach.classList.toggle("miss", !ok); need.name.ariaInvalid = !n; need.reach.ariaInvalid = !ok;
  if (!n || !ok) { $("err").textContent = !n ? "We’ll need a name to call you by." : "That email or number looks a little off. How do we reach you?"; (!n ? need.name : need.reach).focus(); return; }
  $("err").textContent = ""; const k = need.kind, more = $("more").value.trim(); busy = true; sendBtn.set("Sending");
  const sent = await fetch("/api/hello", { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout?.(12000), body: JSON.stringify({ name: n, reach: r, need: k.value, more, site: $("site").value }) }).then((a) => (a.ok ? a.json() : null)).then((a) => !!a?.ok).catch(() => false); busy = false; sendBtn.set("Send it  →");
  $("ty").textContent = `Got it, ${n.split(/\s+/)[0]}.`; $("tl").textContent = k.odd ? "Oddly specific is our favourite kind. We’ll write back to you soon." : `One ${k.value.replace(/^an? /, "")}, coming up. We’ll write back to you soon.`;
  // when it could not leave, say so, and hand the words back ready to paste. nobody is ever told it went when it did not
  $("again").hidden = sent; root.querySelector("#thanks .k").textContent = sent ? "Off it goes" : "Almost there"; if (!sent) { $("ty").textContent = "The current is against us."; $("tl").textContent = "Your message couldn’t leave from here. Copy it and send it to the address below, and we’ll take it from there."; $("keep").onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(`Hi, I’m ${n}. I need ${k.value} and you can reach me at ${r}.${more ? ` Also, ${more}` : ""}`); } catch { ok = false; } keep.set(ok ? "Copied" : "Couldn’t copy"); setTimeout(() => keep.set("Copy the message"), 2200); }; }
  root.classList.add("sent"); $("ty").focus({ preventScroll: true });
  if (sent) for (let i = 0; i < 16; i++) setTimeout(() => { view?.gust(W * (0.08 + i * 0.058), H * (0.80 - i * 0.022), 0.55, -0.20, 4.2); spawn(5, W * (0.08 + i * 0.058), H * (0.80 - i * 0.022)); }, i * 60); });      // the message leaves on a gust, up the valley

/* What do you need? The word in the sentence lifts off, glides to the middle and grows into a tray of choices.
   The last one hands you a pen. */
{ const b = $("need"), p = $("pick"), inner = p.firstElementChild, l = $("needs"), own = $("own"), o = KINDS.map((k, n) => { const x = document.createElement("li"); x.id = "n" + n; x.role = "option"; x.innerHTML = ICONS[k.icon] + "<span></span>"; x.lastChild.textContent = k.label; x.style.setProperty("--i", n); l.append(x); return x; }); let i = 0, open = false, anim = null;
  const face = () => { b.firstElementChild.innerHTML = ICONS[KINDS[need.kind.odd ? 5 : i].icon]; b.children[1].textContent = need.kind.value; o.forEach((x, k) => (x.ariaSelected = need.kind.odd ? k === 5 : k === i)); };
  const mark = (n) => { i = (n + 6) % 6; o.forEach((x, k) => x.classList.toggle("at", k === i)); l.setAttribute("aria-activedescendant", o[i].id); }, cols = () => (W < 700 ? 2 : 3);
  const box = (r, rad) => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", borderRadius: rad });
  const goal = () => { const w = Math.min(860, W * 0.92); inner.style.width = w + "px"; const h = Math.min(inner.offsetHeight, innerHeight * 0.92); return { left: (W - w) / 2, top: (innerHeight - h) / 2, width: w, height: h }; };
  const show = () => { if (open) return; open = true; p.hidden = false; p.classList.remove("writing"); root.classList.add("picking"); b.setAttribute("aria-expanded", true); $("form").inert = true; mark(o.findIndex((x) => x.ariaSelected === "true")); const r = b.getBoundingClientRect(), g = goal(); Object.assign(p.style, box(g, "34px")); anim?.cancel(); anim = p.animate([box(r, "24px"), box(g, "34px")], { duration: calm ? 1 : 820, easing: "cubic-bezier(.2,.9,.22,1)" }); l.focus({ preventScroll: true }); };
  const hide = () => { if (!open) return; open = false; p.classList.add("going"); $("form").inert = false; face(); const r = b.getBoundingClientRect(); anim?.cancel(); anim = p.animate([box(p.getBoundingClientRect(), "34px"), { ...box(r, "24px"), opacity: 0.2 }], { duration: calm ? 1 : 460, easing: "cubic-bezier(.5,0,.2,1)" }); root.classList.remove("picking"); b.setAttribute("aria-expanded", false); anim.onfinish = () => { p.hidden = true; p.classList.remove("going", "writing"); }; b.focus({ preventScroll: true }); };
  const write = () => { p.classList.add("writing"); const a = p.getBoundingClientRect(), g = goal(); Object.assign(p.style, box(g, "34px")); anim?.cancel(); anim = p.animate([box(a, "34px"), box(g, "34px")], { duration: calm ? 1 : 560, easing: "cubic-bezier(.2,.9,.22,1)" }); own.value = need.kind.odd ? need.kind.value : ""; own.focus({ preventScroll: true }); };
  const take = (n) => { mark(n); if (KINDS[i].icon === "odd") return write(); need.kind = { value: KINDS[i].say, odd: false }; hide(); }, done = () => { const v = own.value.trim(); need.kind = { value: v || KINDS[5].say, odd: true }; i = 5; hide(); };
  face(); b.onclick = show; $("ownGo").onclick = done; $("ownBack").onclick = () => { p.classList.remove("writing"); Object.assign(p.style, box(goal(), "34px")); l.focus({ preventScroll: true }); }; o.forEach((x, k) => { x.onclick = () => take(k); x.onpointerenter = () => mark(k); });
  p.addEventListener("keydown", (e) => { e.stopPropagation(); const k = e.key, c = cols(); if (k === "Escape") { e.preventDefault(); return hide(); } if (e.target === own) { if (k === "Enter") { e.preventDefault(); done(); } return; } if (e.target !== l) return; const mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: c, ArrowUp: -c }[k]; if (mv) mark(i + mv); else if (k === "Enter" || k === " ") take(i); else return; e.preventDefault(); });
  addEventListener("pointerdown", (e) => { if (open && !p.contains(e.target)) hide(); }, true); addEventListener("resize", () => { if (open) Object.assign(p.style, box(goal(), "34px")); }); pick = { show, hide, take, get open() { return open; } }; }

f.addEventListener("input", (e) => { e.target.classList.remove("miss"); $("err").textContent = ""; if (!CSS.supports("field-sizing", "content") && e.target.tagName == "INPUT" && e.target !== $("own")) e.target.style.width = Math.max(e.target.placeholder.length, e.target.value.length) * 0.56 + 1.5 + "em"; });
if (!CSS.supports("field-sizing", "content")) root.querySelectorAll("#say input").forEach((x) => (x.style.width = x.placeholder.length * 0.56 + 1.5 + "em"));
root.querySelectorAll("#say [data-icon]").forEach((x) => (x.innerHTML = ICONS[x.dataset.icon]));
need.reach.addEventListener("input", () => { const x = root.querySelector("#say .rc"), k = /^[+\d][\d\s-]*$/.test(need.reach.value) ? "phone" : "mail"; if (x.dataset.icon !== k) { x.dataset.icon = k; x.innerHTML = ICONS[k]; } });
$("send").onclick = (e) => { e.preventDefault(); f.requestSubmit(); };
$("mail").onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(ADDRESS); } catch { ok = false; } mailBtn.set(ok ? "Copied" : "It’s just below"); setTimeout(() => mailBtn.set("Copy our email"), 2200); };

const m = { x: 0, y: 0, tx: 0, ty: 0, seen: false, mouse: false, t: 0 };
// one light: a hot white point, a tight coloured glow and a wide faint one, like light in damp air
const glowDot = (rgb) => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, "rgba(255,255,255,1)"], [0.045, "rgba(255,255,255,1)"], [0.085, `rgba(${rgb},.85)`], [0.18, `rgba(${rgb},.34)`], [0.42, `rgba(${rgb},.085)`], [1, `rgba(${rgb},0)`]].forEach((k) => g.addColorStop(...k)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; }, COOL = glowDot("110,215,255"), WARM = glowDot("255,186,104");
// a few drifting over the water by themselves
let motes = []; const mote = (x, y) => ({ x: x ?? Math.random() * W, y: y ?? H * (0.40 + Math.random() * 0.56), vx: 0, vy: 0, z: 0.35 + Math.random() ** 2 * 0.9, a: Math.random() * 6.3, w: Math.random() < 0.3, l: 0, d: x == null ? 9 + Math.random() * 12 : 2.5 + Math.random() * 2.5 }), spawn = (k, x, y) => { for (let i = 0; i < k; i++) motes.push(mote(x + (Math.random() - 0.5) * W * 0.06, y + (Math.random() - 0.5) * H * 0.08)); };
/* click anywhere quiet and one star crosses the sky, with its light in the river */
let stars = []; const wish = (x, y) => { const r = x > W * 0.5, sx = clamp(x + (r ? 1 : -1) * W * 0.16, W * 0.04, W * 0.96), a = (r ? Math.PI : 0) + (r ? -1 : 1) * (0.24 + Math.random() * 0.14); stars.push({ x: sx, y: clamp(y * 0.28, H * 0.04, H * 0.20), c: Math.cos(a), s: Math.sin(a), n: Math.max(W * 0.46, 260), l: 0, d: 1.25 }); if (stars.length > 3) stars.shift(); };
addEventListener("click", (e) => { if (P < 0.97 || P > 1.03 || pick.open || calm || e.target.closest("button,a,input,label,#pick")) return; wish(e.clientX, e.clientY); });
const streak = (c, x, y, tx, ty, w, a) => { const g = c.createLinearGradient(x, y, tx, ty); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.12, `rgba(200,232,255,${a * 0.7})`); g.addColorStop(1, "rgba(120,190,255,0)"); const nx = -(ty - y), ny = tx - x, l = Math.hypot(nx, ny) || 1; c.fillStyle = g; c.beginPath(); c.moveTo(x + nx / l * w, y + ny / l * w); c.lineTo(tx, ty); c.lineTo(x - nx / l * w, y - ny / l * w); c.fill(); };
const fall = (dt, c) => { if (!stars.length) return; c.setTransform(D, 0, 0, D, 0, 0); c.globalCompositeOperation = "lighter"; stars = stars.filter((s) => (s.l += dt) < s.d); for (const s of stars) { const q = s.l / s.d, go = 1 - Math.pow(1 - q, 2.2), tail = s.n * 0.42 * Math.sin(Math.min(1, q * 1.15) * Math.PI), a = Math.min(1, q * 9) * Math.pow(1 - q, 0.7), x = s.x + s.c * s.n * go, y = s.y + s.s * s.n * go; streak(c, x, y, x - s.c * tail, y - s.s * tail, 1.7, a); c.globalAlpha = a; const r = 34; c.drawImage(COOL, x - r / 2, y - r / 2, r, r); c.globalAlpha = a * 0.22; c.drawImage(COOL, x - 60, y - 60, 120, 120); c.globalAlpha = 1; const ry = H * 1.06 - y * 0.75; streak(c, x, ry, x - s.c * tail * 0.8, ry + s.s * tail * 0.5, 2.6, a * 0.16); } c.globalCompositeOperation = "source-over"; };
const lamp = (c, o, x, y, s, a) => { c.globalAlpha = Math.min(1, a); c.drawImage(o.w ? WARM : COOL, x - s / 2, y - s / 2, s, s); };
/* the swarm that follows the cursor. every firefly flies its own loop around the path you just drew, leaves a thread of light, and blinks in its own time */
const flies = Array.from({ length: lite ? 16 : 44 }, (_, i) => { const r = Math.random(); return { x: 0, y: 0, vx: 0, vy: 0, h: [], w: Math.random() < 0.34, lag: 0.02 + 0.62 * (i / 44) ** 0.9, R: 14 + 78 * r ** 1.4, sp: (1.1 + Math.random() * 1.5) * (Math.random() < 0.5 ? -1 : 1), tilt: Math.random() * 3.14, sq: 0.35 + Math.random() * 0.45, ph: Math.random() * 6.28, z: Math.random(), bl: 0.5 + Math.random() * 0.8, bp: Math.random() * 6.28 }; }), road = []; let swarm = 0, glowAt = [0, 0];
/* they are shy of the words. go near the form or start typing and they scatter to its edges; move away and they drift back to you */
let box = null, boxAge = 9, shy = 0; const room4 = (dt) => { if ((boxAge += dt) > 0.4) { boxAge = 0; const a = $("say").getBoundingClientRect(), b = $("send").parentElement.getBoundingClientRect(); box = root.classList.contains("sent") ? null : { l: Math.min(a.left, b.left) - 34, r: Math.max(a.right, b.right) + 34, t: a.top - 30, b: b.bottom + 18 }; }
  const over = box && m.tx > box.l && m.tx < box.r && m.ty > box.t && m.ty < box.b, still = m.t - (m.moved || 0) > 0.5, typing = /INPUT/.test(document.activeElement?.tagName) && m.t - (m.typed || -9) < 2.5 && still; shy += ((over || typing || pick.open ? 1 : 0) - shy) * (1 - Math.exp(-dt * 5)); };
addEventListener("input", () => { m.typed = m.t; }); addEventListener("pointermove", () => { m.moved = m.t; });
const inWords = (x, y) => { if (!box) return 0; const dx = Math.max(box.l + 26 - x, x - box.r + 26, 0), dy = Math.max(box.t + 20 - y, y - box.b + 14, 0); return Math.max(0, 1 - Math.hypot(dx, dy) / 46); };
const follow = (dt, c, show) => { room4(dt);
  const on = m.seen && (m.mouse || m.down); swarm += ((on ? show : 0) - swarm) * (1 - Math.exp(-dt * (on ? 2.2 : 1.6))); if (swarm < 0.01) { road.length = 0; view && (view.S.sw = 0); return; } m.t += dt; if (on || !road.length) road.push([m.t, m.tx, m.ty]); while (road.length > 2 && road[1][0] < m.t - 0.9) road.shift();
  const where = (t) => { let i = road.length - 1; while (i > 0 && road[i][0] > t) i--; const a = road[i], b = road[Math.min(i + 1, road.length - 1)], k = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : 1; return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }, now = where(m.t), was = where(m.t - 0.3), fast = Math.min(1, Math.hypot(now[0] - was[0], now[1] - was[1]) / 260);
  let sx = 0, sy = 0; c.setTransform(D, 0, 0, D, 0, 0); c.lineCap = "round"; for (const o of flies) {
    o.ph += o.sp * dt * (1 + fast * 0.8); let [hx, hy] = where(m.t - o.lag * (0.35 + fast * 0.9)), R = o.R * (1.15 - fast * 0.55), ex = Math.cos(o.ph) * R, ey = Math.sin(o.ph) * R * o.sq, wob = Math.sin(m.t * 1.7 + o.bp * 3) * 7, tx = hx + ex * Math.cos(o.tilt) - ey * Math.sin(o.tilt) + wob, ty = hy + ex * Math.sin(o.tilt) + ey * Math.cos(o.tilt) + Math.cos(m.t * 1.3 + o.bp) * 6;
    // each one has its own resting place around the words, and its own nerve
    o.sh = (o.sh || 0) + ((shy > 0.4 + 0.3 * o.z ? 1 : 0) - (o.sh || 0)) * (1 - Math.exp(-dt * (shy > 0.5 ? 5 + 4 * o.z : 1.1 + 1.6 * o.z))); let calmK = 1; if (o.sh > 0.01 && box) { const a = o.bp + Math.sin(m.t * 0.13 + o.z * 9) * 0.5, X = (box.l + box.r) / 2, Y = (box.t + box.b) / 2, w = (box.r - box.l) / 2 + 30 + 150 * o.z, hh = (box.b - box.t) / 2 + 26 + 90 * o.z, sq = Math.pow(Math.abs(Math.cos(a)) ** 4 + Math.abs(Math.sin(a)) ** 4, -0.25), px = clamp(X + Math.cos(a) * w * sq + Math.sin(m.t * 0.7 * o.bl + o.ph) * 26, 12, W - 12), py = clamp(Y + Math.sin(a) * hh * sq + Math.cos(m.t * 0.9 * o.bl + o.bp) * 20, 12, H - 12); tx += (px - tx) * o.sh; ty += (py - ty) * o.sh; calmK = 1 - 0.80 * o.sh * (1 - Math.min(1, Math.hypot(tx - o.x, ty - o.y) / 160)); }
    if (!o.h.length || Math.hypot(tx - o.x, ty - o.y) > 900) { o.x = tx; o.y = ty; o.vx = o.vy = 0; o.h = []; } const K = 46 * calmK * (o.sh > 0.02 && shy < 0.5 ? 0.30 : 1), Z = 10.5 * Math.sqrt(calmK); o.vx += ((tx - o.x) * K - o.vx * Z) * dt; o.vy += ((ty - o.y) * K - o.vy * Z) * dt; o.x += o.vx * dt; o.y += o.vy * dt; sx += o.x; sy += o.y;
    o.h.unshift([o.x, o.y, m.t]); while (o.h.length > 2 && o.h.at(-1)[2] < m.t - 0.42) o.h.pop();
    const depth = 0.55 + 0.45 * Math.sin(o.ph + 1) * (0.4 + 0.6 * o.z), blink = 0.34 + 0.66 * Math.pow(0.5 + 0.5 * Math.sin(m.t * o.bl * 2.4 + o.bp), 2.2), A = swarm * blink * (0.55 + 0.45 * depth) * (1 - 0.30 * (o.sh || 0)) * (1 - 0.92 * inWords(o.x, o.y) * Math.max(shy, 0.35)), h = o.h, rgb = o.w ? "255,196,120" : "130,220,255";
    // the thread: thin, tapering, gone in under half a second
    if (h.length > 3) for (let i = 1; i < h.length - 1; i += 1) { const q = 1 - (m.t - h[i][2]) / 0.42; if (q <= 0) break; c.globalAlpha = A * q * q * 0.62; c.strokeStyle = `rgb(${rgb})`; c.lineWidth = (0.5 + 1.5 * depth) * q; c.beginPath(); c.moveTo((h[i - 1][0] + h[i][0]) / 2, (h[i - 1][1] + h[i][1]) / 2); c.quadraticCurveTo(h[i][0], h[i][1], (h[i][0] + h[i + 1][0]) / 2, (h[i][1] + h[i + 1][1]) / 2); c.stroke(); }
    lamp(c, o, o.x, o.y, (20 + 34 * depth * depth) * (0.8 + 0.4 * blink), A * 1.15); }
  glowAt = [sx / flies.length, sy / flies.length]; if (view) { view.S.sw = swarm * (1 - 0.75 * shy); view.S.sx = glowAt[0] / W; view.S.sy = glowAt[1] / H; }
};
const drift = (dt, c) => { fall(dt, c); const show = step(0.86, 1, P) * (1 - step(1.05, 1.6, P)); if (!show) { motes.length = 0; swarm = 0; if (view) view.S.sw = 0; return; } while (motes.length < (lite ? 20 : 34)) { const o = mote(); o.l = Math.random() * o.d; motes.push(o); }
  c.globalCompositeOperation = "lighter"; c.setTransform(D, 0, 0, D, 0, 0); motes = motes.filter((o) => (o.l += dt) < o.d && o.y > -30 && o.x > -40 && o.x < W + 40); for (const o of motes) { const [gx, gy] = view ? view.air(o.x, o.y) : [0, 0], k = 1 - Math.exp(-dt * 2.2); o.a += dt * (0.5 + o.z * 0.4); o.vx += (gx * W * 0.55 * o.z + Math.cos(o.a) * 9 + 4 - o.vx) * k; o.vy += (gy * H * 0.55 * o.z + Math.sin(o.a * 1.3) * 7 - 3 - o.vy) * k; o.x += o.vx * dt; o.y += o.vy * dt; const f = Math.min(1, o.l * 0.8, (o.d - o.l) * 0.8); lamp(c, o, o.x, o.y, 14 + 30 * o.z, f * show * (0.30 + 0.70 * Math.pow(0.5 + 0.5 * Math.sin(o.a * 2.1), 2)) * 0.85 * (1 - 0.85 * inWords(o.x, o.y))); }
  follow(dt, c, show); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; };
addEventListener("pointerdown", (e) => { m.down = e.pointerType !== "mouse"; }); for (const k of ["pointerup", "pointercancel"]) addEventListener(k, () => { m.down = false; });
addEventListener("pointermove", (e) => { m.tx = e.clientX; m.ty = e.clientY; m.mouse = e.pointerType == "mouse"; if (!m.seen) { m.x = m.tx; m.y = m.ty; m.seen = true; } }); on(document.documentElement, "pointerleave", () => { m.seen = false; });
const pointer = (dt) => { ax.setTransform(D, 0, 0, D, 0, 0); ax.clearRect(0, 0, W, H); drift(dt, ax); m.x = m.tx; m.y = m.ty; };

const tick = (dt) => {
  if (t < 1) { t = Math.min(1, t + dt / long); const e = to > from && from === 0 ? 1 - (1 - t) ** 1.7 : t * t * (3 - 2 * t), s = from === 0 && to === 1 ? t * t * (3 - 2 * t) * 0.55 + t * 0.45 : e; P = from + (to - from) * s; if (t === 1) { land = performance.now(); if (at === 0) return leave(); } }
  words(); if (view) { const e = 1 - Math.exp(-dt * 1.8), over = m.seen && m.mouse && !calm; view.S.lx += ((over ? m.tx / W * 2 - 1 : Math.sin(view.S.t * 0.16) * 0.5) - view.S.lx) * e; view.S.ly += ((over ? m.ty / H * 2 - 1 : 0) - view.S.ly) * e; view.S.p = P; view.draw(dt); } pointer(dt); root.classList.toggle("air", P > 0.55);
  if (P > 1.8 && !handed) { handed = true; onHome(); }
};
const start = (picture, done) => { back = done; view?.start(picture); size(); live = true; handed = false; $("river").style.visibility = $("air").style.visibility = "visible"; };
return {
  /** up through the surface, from the last picture of the reef */
  enter(picture, done) { start(picture, done); at = 0; P = from = to = 0; t = 1; view.S.p = 0; view.draw(0.016); glide(1); },
  /** straight to the form, for the menu */
  open(done) { start(null, done); at = 1; P = from = to = 1; t = 1; words(); },
  /** put away without a sound, once something else covers it */
  close() { if (!live) return; back = null; leave(); },
  tick(dt) { if (!live) return; if (stale) { stale = false; size(); } tick(dt); },
  listen(v) { heard = v; }, get live() { return live; }, get P() { return P; }, get at() { return at; }, glide, view, pick, form: f,
  end() { off.forEach((x) => x()); view?.end(); },
};
}
