// The wheel. Every campaign hangs on a ship's wheel: turn it and the next one swings round, with its name in large letters beside it.
// Press it and the tide comes in, and its pictures come up through the water and go round in one long carousel.
// Behind all of it is the tunnel's own water (wet): it moves by itself, and ripples where you touch it.
import { button } from "../glassButton.js";
import { bead } from "../bead.js";
import { calm, clamp, damp, arrow, html, phone as small, place, close_up, X, UP, DOWN, L, R } from "./common.js";
import { CAMPAIGNS } from "./campaigns.js";
import { carve } from "./wheel.js";
import { display } from "../type.js";
const WORK = CAMPAIGNS, N = WORK.length;

export function helm(root) {
  const me = place(root, "helm", "Social media and campaigns", `<canvas class="wood" aria-hidden="true"></canvas><header><p class="k">Social media and campaigns</p><h2 class="hero-glow-text">Take the wheel</h2></header><div class="deck"></div>
<div class="say"><p class="num"><b></b><span></span></p><div class="title" aria-live="polite"><h3></h3><h3></h3></div><p class="k"></p><p class="l"></p><div class="acts"><div class="go view-all"><button type="button"></button></div><div class="steer"><button class="round" type="button" aria-label="Previous campaign">${arrow(UP)}</button><button class="round" type="button" aria-label="Next campaign">${arrow(DOWN)}</button></div></div></div>
<nav class="tabs list" aria-label="Campaigns"></nav><button class="round shut out-of" type="button" aria-label="Back to the tunnel">${arrow(X)}</button>
<div class="flood" hidden><div class="crest c2"></div><div class="crest c1"></div><div class="page"><div class="about"><div><p class="k"></p><h2 class="hero-glow-text"></h2></div><div class="more_"><p class="l"></p><div class="more view-all"><button type="button"></button></div></div></div><div class="belt" role="group" aria-label="Pictures"></div>
<div class="foot"><div class="turn"><button type="button" class="round" aria-label="Previous picture">${arrow(L)}</button><span aria-live="polite"></span><button type="button" class="round" aria-label="Next picture">${arrow(R)}</button></div><nav class="tabs parts" aria-label="Parts of the campaign"></nav><div class="next view-all"><button type="button"></button></div></div></div><button class="round shut" type="button" aria-label="Let the tide out, back to the wheel">${arrow(X)}</button></div>`), q = me.q;
  const light = bead(me.el), near_ = close_up(me.el), wood = q(".wood"), deck = q(".deck"), say = q(".say"), title = q(".title"), heads = me.all(".title h3"), list = q(".list"), flood = q(".flood"), ring = q(".belt"), parts = q(".parts"), about = q(".about"), more = button(q(".more button"), "Open"), go_ = button(q(".go button"), "See the campaign  →"); button(q(".next button"), "Next campaign  →");
  let W, H, ph, C, STEP = 0.6, rad, cw, ch, turn = 0, to = 0, vel = 0, now = -1, front = 0, open = null, wide = [0, 0, 0], touched = 0, clock = 0;
  const mod = (a) => ((a % N) + N) % N, near = (i) => { const d = mod(i - Math.round(to)); return d > N / 2 ? d - N : d; }, go = (n) => { to = Math.round(n); };
  const cards = WORK.map((w, i) => { const el = document.createElement("button"), p = w.pics[w.face]; el.type = "button"; el.className = "card"; el.setAttribute("aria-label", "Open " + w.name); el.innerHTML = `<img alt="" src="${w.cover}" decoding="async">`; el.onclick = () => { if (far > 8) return; near(i) === 0 ? enter(i) : go(to + near(i)); }; deck.append(el); return { el, w, p, i, dim: "" }; });
  const tabs = WORK.map((w, i) => { const t = document.createElement("button"); t.type = "button"; t.textContent = w.tab; t.onclick = () => go(to + near(i)); list.append(t); return t; });
  // keeps the tab you are on in the middle of its row, when the row is longer than the screen
  const bring = (nav, t) => nav.scrollTo({ left: t.offsetLeft + t.offsetWidth / 2 - nav.clientWidth / 2, behavior: calm ? "auto" : "smooth" });

  const size = () => {
    W = innerWidth; H = innerHeight; ph = small();
    if (ph) { cw = Math.min(W * 0.76, H * 0.42); ch = Math.min(cw * 0.80, H * 0.33); const r = H * 0.27; wide = [r, -r * 0.40, H * 0.345]; C = { x: -W * 0.62, y: H * 0.345 }; rad = W * 0.94 - cw / 2 - C.x; STEP = Math.asin(Math.min(0.9, ch * 1.18 / rad)); }
    else { const r = Math.min(H * 0.43, W * 0.245), edge = W * 0.155; ch = Math.min(H * 0.50, W * 0.232); cw = ch * 1.32; wide = [r, edge - r, H * 0.505]; C = { x: edge - r, y: H * 0.505 }; rad = edge + W * 0.030 + cw / 2 - C.x; STEP = Math.asin(Math.min(0.92, ch * 1.16 / rad)); me.el.style.setProperty("--x", edge + W * 0.030 + cw + W * 0.045 + "px"); }
    carve(wood, wide[0]); for (const c of cards) { c.el.style.width = cw + "px"; c.el.style.height = ch + "px"; } me.el.style.setProperty("--top", H * 0.345 + ch / 2 + "px"); now = -1; if (open) seat();
  };
  /* the name, in letters as large as the room allows, and never more than three lines of them */
  const probe = document.createElement("canvas").getContext("2d");
  const lines = (t) => {
    const max = title.clientWidth * 0.97, words = t.toUpperCase().split(" "); let px = ph ? Math.min(W * 0.092, 38) : Math.min(W * 0.060, H * 0.118), out;
    for (; px > 18; px *= 0.94) { probe.font = `300 ${px}px ${display()}`; out = [""]; for (const w of words) { const k = (out[out.length - 1] + " " + w).trim(); if (probe.measureText(k).width > max && out[out.length - 1]) out.push(w); else out[out.length - 1] = k; } if (out.length <= (ph ? 2 : 3) && out.every((l) => probe.measureText(l).width <= max)) break; }
    title.style.fontSize = px + "px"; const n = out.length; if (n < 2 || words.length < 3) return out;
    // the same number of lines, but as even as they can be, so no word is left alone at the end
    let best = out, least = Infinity; const wide_ = (l) => probe.measureText(l).width, tryAt = (i, left, acc) => { if (left === 1) { const all = [...acc, words.slice(i).join(" ")], m = Math.max(...all.map(wide_)); if (m < least) { least = m; best = all; } return; } for (let j = i + 1; j <= words.length - left + 1; j++) tryAt(j, left - 1, [...acc, words.slice(i, j).join(" ")]); }; tryAt(0, n, []); return best;
  };
  const name = (i, way) => {
    const a = heads[front], b = heads[(front = 1 - front)], ls = lines(WORK[i].name); b.innerHTML = ls.map((l) => `<span><i>${html(l)}</i></span>`).join(" "); b.removeAttribute("aria-hidden"); a.setAttribute("aria-hidden", "true"); title.style.height = b.offsetHeight + "px";
    const slide = (h, on) => h.querySelectorAll("i").forEach((l, k) => { const o = { duration: calm ? 1 : on ? 780 : 380, delay: calm ? 0 : k * 60 + (on ? 130 : 0), easing: on ? "cubic-bezier(.16,1,.3,1)" : "cubic-bezier(.6,0,.8,.3)", fill: "both" }; l.animate(on ? [{ transform: `translateY(${way * 115}%)` }, { transform: "none" }] : [{ transform: "none" }, { transform: `translateY(${way * -115}%)` }], o); }); slide(b, true); slide(a, false);
    q(".num b").textContent = String(i + 1).padStart(2, "0"); q(".num span").textContent = "/" + String(N).padStart(2, "0"); q(".say .k").textContent = WORK[i].kind; q(".say .l").textContent = WORK[i].line; if (!calm) for (const e of [q(".say > .k"), q(".say > .l")]) { e.getAnimations().forEach((x) => x.cancel()); e.animate([{ opacity: 0, transform: `translateY(${way * 22}px)` }, { opacity: 1, transform: "none" }], { duration: 620, delay: 120, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }); }
    tabs.forEach((t, k) => { t.classList.toggle("on", k === i); k === i ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current"); }); bring(list, tabs[i]); const im = cards[i].el.firstChild; if (!cards[i].fine && !cards[i].p.bare) { cards[i].fine = true; const l = new Image(); l.src = cards[i].p.l; l.decode().then(() => { im.src = l.src; }).catch(() => {}); }
  };
  const roll = (dt) => {
    if (!down) { const w = 7.4, x = turn - to, n = (vel + w * x) * dt, e = Math.exp(-w * dt); turn = to + (x + n) * e; vel = (vel - w * n) * e; if (calm) turn = to; } const i = mod(Math.round(turn)); if (i !== now) { const way = now < 0 ? 1 : mod(i - now) <= N / 2 ? 1 : -1; now = i; name(i, way); }
    const [r, hx, hy] = wide, s = r * 1.25; wood.style.transform = `translate(${hx - s}px,${hy - s}px) rotate(${(-turn * STEP * 1.2 + (calm ? 0 : Math.sin(clock / 2.6) * 0.012)).toFixed(4)}rad)`;
    for (const c of cards) { let d = mod(c.i - turn); if (d > N / 2) d -= N; const vis = Math.abs(d) < 1.9; if (vis !== c.vis) c.el.style.visibility = (c.vis = vis) ? "visible" : "hidden"; if (!vis) continue; const a = d * STEP, x = C.x + Math.cos(a) * rad, y = C.y + Math.sin(a) * rad, k = Math.min(1, Math.abs(d)); c.el.style.transform = `translate3d(${(x - cw / 2).toFixed(1)}px,${(y - ch / 2).toFixed(1)}px,0) rotate(${(a * 0.62).toFixed(4)}rad) scale(${(1 - k * 0.10).toFixed(4)})`; const dim = (k * 0.58).toFixed(2); if (dim !== c.dim) c.el.style.setProperty("--dim", (c.dim = dim)); const z = 10 - Math.round(k * 5); if (z !== c.z) c.el.style.zIndex = c.z = z; const t = k < 0.5 ? 0 : -1; if (t !== c.t) c.el.tabIndex = c.t = t; }
  };
  let down = null, far = 0; deck.addEventListener("pointerdown", (e) => { down = { y: e.clientY, x: e.clientX, t: turn, v: 0, m: e.timeStamp }; far = 0; });
  const drag = (e) => { if (!down || open || !me.open) return; const d = (down.y - e.clientY) - (ph ? (e.clientX - down.x) * 0.5 : 0); far = Math.max(far, Math.abs(d)); const t = down.t + d / (H * 0.42), dt = Math.max(8, e.timeStamp - down.m) / 1000; down.v = (t - turn) / dt * 0.4 + down.v * 0.6; down.m = e.timeStamp; turn = t; }, drop = () => { if (!down) return; if (far > 8) { vel = clamp(down.v, -7, 7); to = Math.round(clamp(turn + vel * 0.16, Math.round(down.t) - 2, Math.round(down.t) + 2)); } down = null; }; for (const n of ["pointerup", "pointercancel", "pointerleave"]) me.el.addEventListener(n, drop); me.el.addEventListener("pointermove", drag);
  let heap = 0; const [pv, nx] = me.all(".steer button"); pv.onclick = () => go(to - 1); nx.onclick = () => go(to + 1);

  /* a campaign, opened: the tide comes in, and its pictures go round in front of you. The one in the middle is the large one */
  let posts = [], at = 0, aim = 0, av = 0, hold = null, slid = 0, rest = 0, over = false, S = [], span = 1, mid = 0, told = "", heap_ = 0, at_ = 0; const n_ = () => posts.length, wrap = (d) => { const n = n_(); d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
  const seat = () => {
    if (!open) return; const box = ring.getBoundingClientRect(), top = about.offsetTop + about.offsetHeight, tall = Math.max(150, box.height); mid = tall / 2; const cap = Math.min(tall * (ph ? 0.94 : 0.93), H * 0.62), w_ = W * (ph ? 0.80 : 0.56);
    for (const c of posts) { c.h = Math.min(cap, w_ / c.p.r); c.w = c.h * c.p.r; c.el.style.width = c.w + "px"; c.el.style.height = c.h + "px"; }
    // where each one sits along the line, with the same gap between any two, whatever their shapes
    const gap = ph ? 16 : Math.max(26, W * 0.022); let x = 0; S = posts.map((c, i) => { const n = posts[(i + 1) % n_()], y = x; x += (c.w + n.w) * 0.40 + gap; return y; }); span = x;
  };
  const along = (t) => { const n = n_(), f = Math.floor(t), i = ((f % n) + n) % n, a = S[i], b = i + 1 < n ? S[i + 1] : span; return Math.floor(f / n) * span + a + (b - a) * (t - f); };
  const wheel_ = (dt) => {
    const n = n_(); if (!n) return; if (!hold) { const w = 6.2, x = at - aim, k = (av + w * x) * dt, e = Math.exp(-w * dt); at = aim + (x + k) * e; av = (av - w * k) * e; if (calm) at = aim; if (!over && !near_.open && !calm && !document.hidden && (rest += dt) > 3.4) { rest = 0; aim += 1; } }
    const c0 = posts[((Math.round(at) % n) + n) % n], X0 = along(at);
    for (const c of posts) {
      const d = wrap(c.i - at), a = Math.abs(d), t = at + d, x = along(t) - X0, k = Math.min(1, a), px = W / 2 + x + Math.sign(d) * k * c0.w * 0.10, s = 1 - 0.2 * k, vis = Math.abs(px - W / 2) < W / 2 + c.w && a < n / 2; c.lap = clamp((n / 2 - a) / 0.42, 0, 1);
      if (vis !== c.vis) c.el.style.visibility = (c.vis = vis) ? "visible" : "hidden"; if (!vis) continue; if (!c.img) { c.img = true; const im = c.el.firstChild; im.src = c.p.s; if (c.p.l !== c.p.s) { const l = new Image(); l.src = c.p.l; l.decode().then(() => { im.src = c.p.l; }).catch(() => {}); } }
      const bob = calm ? 0 : Math.sin(clock * 0.8 + c.i * 1.9) * 5, y = mid + bob + k * 6; c.at = { x: px - c.w * s / 2, y: y - c.h * s / 2, w: c.w * s, h: c.h * s };
      c.el.style.transform = `translate3d(${(px - c.w / 2).toFixed(1)}px,${(y - c.h / 2).toFixed(1)}px,0) perspective(1500px) rotateY(${(clamp(-d, -1.6, 1.6) * (ph ? 7 : 11)).toFixed(2)}deg) scale(${s.toFixed(4)})`;
      const o = c.lap.toFixed(2); if (o !== c.o) c.el.style.opacity = c.o = o; const dim = (k * 0.40 + Math.min(1, Math.max(0, a - 1)) * 0.14).toFixed(2); if (dim !== c.dim) c.el.style.setProperty("--dim", (c.dim = dim)); const z = 60 - Math.round(a * 8); if (z !== c.z) c.el.style.zIndex = c.z = z; const ti = a < 0.5 ? 0 : -1; if (ti !== c.t) c.el.tabIndex = c.t = ti;
    }
    const key = open.i + "." + c0.i; if (key !== told) { told = key; q(".foot span").textContent = `${c0.i + 1} / ${n}`; [...parts.children].forEach((t, g) => { const on = g === c0.p.g; if (on && !t.classList.contains("on")) bring(parts, t); t.classList.toggle("on", on); t.setAttribute("aria-pressed", on); }); }
  };
  const box = (p) => { const c = posts[p.i]; if (!c?.vis || !c.at) return null; const r = ring.getBoundingClientRect(); return { x: r.x + c.at.x, y: r.y + c.at.y, w: c.at.w, h: c.at.h }; }, slide = (n) => { aim = Math.round(aim) + n; rest = -4; };
  const fill = (i, delay) => {
    const w = WORK[i]; open = { i, w, done: open?.done }; q(".about .k").textContent = w.kind; q(".about h2").textContent = w.name; q(".about .l").textContent = w.line; q(".more").hidden = !w.href; if (w.href) more.set(w.go + "  →"); ring.innerHTML = ""; at = aim = -0.0; av = 0; rest = -1; told = "";
    posts = w.pics.map((p, k) => { const el = document.createElement("button"); el.type = "button"; el.className = p.bare ? "post bare" : "post"; el.setAttribute("aria-label", `Look closer at picture ${k + 1} of ${w.pics.length}`); el.innerHTML = `<img alt="${html(p.alt)}" decoding="async" draggable="false">`; const c = { el, p, i: k }; el.onclick = () => { if (slid > 8) return; const d = Math.round(wrap(k - at)); rest = -6; d === 0 ? near_.show(p, w.pics, box) : (aim = Math.round(at) + d); }; ring.append(el); return c; });
    const named = w.groups.filter(([n]) => n); parts.innerHTML = ""; if (named.length > 1) w.groups.forEach(([n], g) => { const t = document.createElement("button"); t.type = "button"; t.textContent = n; t.onclick = () => { aim = Math.round(at) + Math.round(wrap(w.pics.findIndex((p) => p.g === g) - Math.round(at))); rest = -6; }; parts.append(t); }); flood.classList.toggle("whole", named.length < 2);
    seat(); wheel_(0); if (calm) return; for (const e of me.all(".about .k, .about h2, .about .more_, .foot > *")) e.animate([{ opacity: 0, transform: "translateY(34px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
    posts.forEach((c) => { const d = wrap(c.i); if (c.vis) c.el.firstChild.animate([{ transform: `translate(${d * 30}px,${H * 0.7 + Math.abs(d) * 60}px) rotate(${((c.i * 53) % 17) - 8}deg)`, opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: "none", opacity: 1 }], { duration: 1250, delay: delay * 0.7 + Math.abs(d) * 90, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }); });
  };
  let wash = null; const pour = (on, end) => { wash?.cancel(); const a = { transform: "translateY(112%)" }, b = { transform: "none" }; if (calm) return end?.(); wash = flood.animate(on ? [a, b] : [b, a], { duration: on ? 1250 : 820, easing: on ? "cubic-bezier(.45,.05,.15,1)" : "cubic-bezier(.6,0,.5,1)", fill: on ? "none" : "forwards" }); wash.onfinish = () => { end?.(); }; };
  const enter = (i) => { if (open) return; flood.hidden = false; me.el.classList.add("in"); fill(i, 420); pour(true, () => { if (open) open.done = true; }); q(".flood .shut").focus({ preventScroll: true, focusVisible: false }); };
  const leave = (now_) => { if (!open) return; const c = cards[open.i]; open.done = false; near_.hide(true); me.el.classList.remove("in"); const end = () => { wash?.cancel(); flood.hidden = true; open = null; ring.innerHTML = ""; posts = []; }; if (now_) end(); else pour(false, end); c.el.focus({ preventScroll: true, focusVisible: false }); };
  const onward = () => { if (!open || open.going) return; const i = (open.i + 1) % N; to = turn = Math.round(turn) + 1; vel = 0; near_.hide(true); if (calm) return fill(i, 0); open.going = true; const kids = [...posts.filter((c) => c.vis).map((c) => c.el.firstChild), ...me.all(".about .k, .about h2, .about .more_")]; Promise.all(kids.map((e, k) => e.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-90px)" }], { duration: 320, delay: k * 14, easing: "ease-in", fill: "forwards" }).finished)).then(() => { if (!open) return; me.all(".about .k, .about h2, .about .more_").forEach((e) => e.getAnimations().forEach((a) => a.cancel())); fill(i, 80); }).catch(() => {}); };
  ring.addEventListener("pointerdown", (e) => { slid = 0; hold = { x: e.clientX, m: e.timeStamp, v: 0, a: at }; }); me.el.addEventListener("pointermove", (e) => { if (!hold) return; const n = n_(), i = ((Math.round(at) % n) + n) % n, one = posts[i].w * 0.8 + 40, d = (hold.x - e.clientX) / one, dt = Math.max(8, e.timeStamp - hold.m) / 1000; slid += Math.abs(e.clientX - hold.x); at += d; hold.v = d / dt * 0.4 + hold.v * 0.6; hold.x = e.clientX; hold.m = e.timeStamp; });
  const let_go = () => { if (!hold) return; if (slid > 8) { av = clamp(hold.v, -9, 9); aim = Math.round(at + clamp(av * 0.14, -1.4, 1.4)); if (aim === Math.round(hold.a) && Math.abs(at - hold.a) > 0.16) aim += Math.sign(at - hold.a); rest = -5; } hold = null; }; for (const n of ["pointerup", "pointercancel", "pointerleave"]) me.el.addEventListener(n, let_go);
  ring.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") over = !!e.target.closest(".post"); }); ring.addEventListener("pointerleave", () => { over = false; }); ring.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) over = true; }); ring.addEventListener("focusout", () => { over = false; });
  me.el.addEventListener("wheel", (e) => { e.preventDefault(); if (near_.open) return; const t = performance.now(), d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1); if (open) { if (t - at_ > 260) heap_ = 0; at_ = t; heap_ += d; if (Math.abs(heap_) > 50 && Math.abs(aim - at) < 0.6) { slide(Math.sign(heap_)); heap_ = 0; } return; } if (t - touched > 260) heap = 0; touched = t; heap += d; if (Math.abs(heap) > 60 && Math.abs(to - turn) < 0.45) { go(to + Math.sign(heap)); heap = 0; } }, { passive: false });
  const [pp, pn] = me.all(".foot .turn button"); pp.onclick = () => slide(-1); pn.onclick = () => slide(1);

  me.tick = (dt) => { clock += dt; if (!open || !open.done) roll(dt); if (open && !open.going) wheel_(dt); };
  q(".more button").onclick = () => open?.w.href && window.open(open.w.href, "_blank", "noopener"); q(".flood .shut").onclick = () => leave(); q(".next button").onclick = onward; q(".out-of").onclick = () => me.hide(); q(".go button").onclick = () => enter(mod(Math.round(to)));
  me.key = (e) => { if (near_.key(e)) return; if (e.key === "Escape") return open ? leave() : me.hide(); const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); open ? slide(s) : go(to + s); } };
  near_.closed = () => { const p = near_.now; if (open && p && open.w.pics[p.i] === p) { at = aim = Math.round(at) + Math.round(wrap(p.i - Math.round(at))); rest = -4; } };
  me.size = () => { size(); near_.size(); }; me.wet = true;
  me.show = () => { if (me.open) return; me.el.hidden = false; size(); light.on(true); me.on(cards[mod(to)].el); };
  me.hide = (now_) => { if (!me.open) return; leave(true); near_.hide(true); light.on(false); me.off(now_); };
  const end = me.end; me.end = () => { light.end(); end(); }; me.go = go; me.enter = enter; me.leave = leave; me.onward = onward; me.slide = slide; me.at = () => open; me.posts = () => posts; Object.defineProperty(me, "pos", { get: () => at });
  return me;
}
