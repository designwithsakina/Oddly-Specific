// The testimonials: twelve tarot cards adrift over the sharks. Four stops of scroll, click a card and it comes up and turns over.
import { CARDS } from "./cards.js";

export function cards(root, { onUp, onDown }) {
const off = [], on = (el, name, f, o) => { el.addEventListener(name, f, o); off.push(() => el.removeEventListener(name, f, o)); }, addEventListener = (n, f, o) => on(window, n, (e) => { if (live || n === "resize") f(e); }, o);
const $ = (s, r = root) => r.querySelector(s), calm = matchMedia("(prefers-reduced-motion:reduce)").matches; const mouse = matchMedia("(hover:hover) and (pointer:fine)").matches; let live = false, seen = false, dead = false;
const deck = $("#deck"), stage = $("#stage"), big = $("#big"), txt = $(".txt"), q = $(".q"), p = $(".q p");
/* three columns, each card floating on its own clock (same numbers as the site) */
const DUR = [[6.2, 6.4, 6.6, 6.0], [6.7, 6.9, 6.3, 6.5], [5.9, 6.1, 6.8, 7.0]], DLY = [[0, .3, .6, .2], [.8, 1.1, 1.3, 1.0], [1.5, 1.9, 1.7, 1.2]];
deck.innerHTML = [0, 1, 2].map((k) => `<div class="col">${CARDS.map((c, i) => i % 3 != k ? "" : `<div class="float" style="animation-duration:${DUR[k][i / 3 | 0]}s;animation-delay:${DLY[k][i / 3 | 0]}s"><div class="lean"><button class="card" data-i="${i}" aria-label="${c.title}, read testimonial"><img src="/cards/${c.art}.webp" alt=""><b><span class="hero-glow-text hero-glow-text-waterfall">${c.title}</span></b></button></div></div>`).join("")}</div>`).join("");
const deals = [...deck.querySelectorAll(".card")].sort((a, b) => a.dataset.i - b.dataset.i), cols = [...deck.querySelectorAll(".col")], head = $("header"); let now = -1, busy = false;
const fill = (i) => {
  const c = CARDS[i]; $(".back img").src = `/cards/${c.art}.webp`; $(".back b span").textContent = c.title; $("h2 span", txt).textContent = c.title; p.textContent = c.quote;
  const w = $(".who"); w.textContent = c.anon ? c.as : c.name; if (!c.anon && c.as) { const s = document.createElement("small"); s.textContent = c.as; w.append(s); }
  const st = $("#stood"); st.textContent = c.stood; const l = document.createElement("span"); l.textContent = "What stood out"; st.prepend(l); cancelAnimationFrame(sliding); sliding = 0; q.scrollTop = 0; fit();
};
/* the site's own body size (15px). Long ones ease down to 13px, its smallest. Longer still, the words scroll */
const fit = () => { let s = 15.5; do p.style.fontSize = s + "px"; while (p.offsetHeight > q.clientHeight && (s -= .5) >= (innerWidth < 820 ? 14 : 13)); q.classList.toggle("long", p.offsetHeight > q.clientHeight + 2); ends(); };
const bar = $(".bar"), thumb = $(".bar b"); const ends = () => { const h = q.clientHeight, all = q.scrollHeight; q.classList.toggle("end", q.scrollTop + h > all - 6); q.classList.toggle("top", q.scrollTop < 6); bar.style.top = q.offsetTop + "px"; bar.style.height = h + "px"; thumb.style.height = h / all * 100 + "%"; thumb.style.transform = `translateY(${q.scrollTop / all * h}px)`; };
q.onscroll = ends;
/* the wheel moves the words of the open card from anywhere on the screen, and they glide like the rest of the site */
let want = 0, sliding = 0; const slide = (d) => { const most = q.scrollHeight - q.clientHeight; if (most < 3) return; if (!sliding) want = q.scrollTop; want = Math.max(0, Math.min(most, want + d)); if (calm) { q.scrollTop = want; return; } if (sliding) return; let y = q.scrollTop, last = performance.now(); const run = (t) => { y += (want - y) * (1 - Math.exp(-Math.min(50, t - last) / 90)); last = t; q.scrollTop = y; sliding = Math.abs(want - y) > .5 && now >= 0 && !dead ? requestAnimationFrame(run) : 0; }; sliding = requestAnimationFrame(run); };
addEventListener("wheel", (e) => { if (now < 0) return; e.preventDefault(); slide(e.deltaMode ? e.deltaY * 30 : e.deltaY); }, { passive: false });
/* The turn. The card is one flat sheet that shows one side at a time, never two sides folded in 3D: browsers can smear those across the
   whole screen as they pass edge on. pose: where it is, how big, how far round (0 the picture, 180 the words). lean: how it tips to the turtle */
const pose = { x: 0, y: 0, s: 1, a: 180 }, tip = [0, 0], back = $(".back"), front = $(".front");
const draw = () => { const words = Math.cos(pose.a * Math.PI / 180) < 0; let r = ((pose.a % 360) + 360) % 360; r = words ? r - 180 : r > 180 ? r - 360 : r; front.style.visibility = words ? "visible" : "hidden"; back.style.visibility = words ? "hidden" : "visible"; big.style.opacity = Math.abs(r) > 88 ? 0 : 1;
  big.style.transform = `translate3d(${pose.x.toFixed(2)}px,${pose.y.toFixed(2)}px,0) perspective(1500px) scale(${pose.s.toFixed(4)}) rotateX(${tip[0].toFixed(2)}deg) rotateY(${(Math.max(-88, Math.min(88, r)) + tip[1]).toFixed(2)}deg)`; };
const swell = (k) => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, out = (k) => 1 - (1 - k) ** 3, into = (k) => k * k;
const play = (ms, step) => new Promise((done) => { const t0 = performance.now(); if (calm) ms = 1; const run = (t) => { if (dead) return done(); const k = Math.max(0, Math.min(1, (t - t0) / ms)); step(k); draw(); k < 1 ? requestAnimationFrame(run) : done(); }; requestAnimationFrame(run); });
const seat = (i) => { const a = deals[i].getBoundingClientRect(); return { x: a.x + a.width / 2 - big.offsetLeft - big.offsetWidth / 2, y: a.y + a.height / 2 - big.offsetTop - big.offsetHeight / 2, s: deals[i].offsetWidth / big.offsetWidth }; };
const open = async (i) => {
  if (busy) return; busy = true; now = i; stage.classList.add("show"); txt.classList.remove("go"); fill(i); await Promise.race([$(".back img").decode().catch(() => {}), new Promise((r) => setTimeout(r, 250))]);
  const a = seat(i); Object.assign(pose, a, { a: 0 }); draw(); deals[i].classList.add("away"); requestAnimationFrame(() => stage.classList.add("on")); let said = false;
  await play(900, (k) => { const e = out(k), r = swell(Math.min(1, k * 1.12)); pose.x = a.x * (1 - e); pose.y = a.y * (1 - e); pose.s = a.s + (1 - a.s) * e; pose.a = 180 * r; if (!said && pose.a > 100) { said = true; txt.classList.add("go"); } });
  $("#x").focus({ preventScroll: true }); busy = false;
};
const close = async () => {
  if (busy || now < 0) return; busy = true; const i = now; txt.classList.remove("go"); stage.classList.remove("on");
  await play(720, (k) => { const b = seat(i), e = swell(k); pose.x = b.x * e; pose.y = b.y * e; pose.s = 1 + (b.s - 1) * e; pose.a = 180 * (1 - swell(Math.min(1, k * 1.1))); }); // it finds its place even if the deck is still drifting
  deals[i].classList.remove("away"); stage.classList.remove("show"); deals[i].focus({ preventScroll: true }); now = -1; busy = false;
};
/* next card: half a turn, the words change while it is edge on, half a turn more */
const turn = async (d) => {
  if (busy || now < 0) return; busy = true; const i = (now + d + CARDS.length) % CARDS.length;
  await play(230, (k) => { pose.a = 180 + 90 * d * into(k); pose.s = 1 - .05 * k; }); txt.classList.remove("go"); deals[now].classList.remove("away"); now = i; deals[i].classList.add("away"); to(i / 3 | 0); fill(i); void txt.offsetWidth; txt.classList.add("go");
  await play(420, (k) => { const e = out(k); pose.a = 180 - 90 * d * (1 - e); pose.s = .95 + .05 * e; }); busy = false;
};
/* each scroll glides to the next of four stops. On a phone the deck is in your hand: it follows the finger and settles on the nearest stop.
   One loop moves everything: the middle column first, the sides a beat behind, and every card leans into the current as it goes */
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
let stop = 0, at = 0, aim = 0, vel = 0, side = 0, gliding = 0, came = 0, quiet = 0, peak = 0, sum = 0, held_ = null, tide = 0, clock = 0, lastT = 0;
const mids = [], faded = []; addEventListener("resize", () => { mids.length = 0; place(); });
const place = () => {
  const vh = innerHeight / 100, tall = cols[1].offsetHeight, travel = Math.min(135 * vh, 46 * vh + tall - 40 * vh), k_ = (v) => -(v <= 0 ? v / 3 * 0.55 : v >= 3 ? 1 + (v - 3) / 3 * 0.55 : v / 3) * travel, y = k_(at), y2 = k_(side); step_ = travel / 3;
  cols[1].style.transform = `translate3d(0,${y}px,0)`; cols[0].style.transform = cols[2].style.transform = `translate3d(0,${y2 + 14 * vh}px,0)`;
  head.style.opacity = 1 - smooth(-y / (15 * vh));
  // on a phone each card fades by itself as it nears the edge. a mask over the whole deck would be worked out again for every frame
  if (!mouse) { const H = 100 * vh; if (!mids.length) deals.forEach((c) => { const col = c.closest(".col"), f = c.closest(".float"); mids.push([cols.indexOf(col), col.offsetTop + f.offsetTop + f.offsetHeight / 2, f.offsetHeight / 2]); }); deals.forEach((c, i) => { const [k, m, half] = mids[i], at_ = m + (k === 1 ? y : y2 + 14 * vh), o = smooth((at_ + half * 0.55 - 0.02 * H) / (0.16 * H)) * smooth((0.98 * H - at_ + half * 0.55) / (0.16 * H)); const v = o.toFixed(2); if (faded[i] !== v) { faded[i] = v; c.closest(".float").style.opacity = v; } }); }
};
let step_ = 1; const swim = () => { // the lean of each card in the water, stronger the faster the deck goes
  deals.forEach((c, i) => { const l = c.parentElement, k = Math.max(-1, Math.min(1, tide)), a = Math.sin(clock * 1.9 + i * 1.7) * k, b = Math.cos(clock * 1.5 + i * 2.3) * k; l.style.translate = Math.abs(k) < 0.004 ? "" : `${(a * 7).toFixed(2)}px ${(b * 5 - k * 6).toFixed(2)}px`; l.style.rotate = Math.abs(k) < 0.004 ? "" : `${(a * 1.8 + (i % 3 - 1) * k * 1.3).toFixed(2)}deg`; });
};
const flow = (t) => {
  const dt = Math.min(0.034, (t - lastT) / 1000 || 0.016); lastT = t; clock += dt; const was = at;
  if (held_) { const k = 1 - Math.exp(-dt * 26); at += (aim - at) * k; vel = (at - was) / dt; }
  else { const w = calm ? 60 : mouse ? 4.6 : 6.4, x = at - aim, n = (vel + w * x) * dt, e = Math.exp(-w * dt); at = aim + (x + n) * e; vel = (vel - w * n) * e; } // a spring without a bounce
  side += (at - side) * (1 - Math.exp(-dt * (calm ? 60 : 7.5))); tide += (Math.max(-1, Math.min(1, vel * 0.55)) - tide) * (1 - Math.exp(-dt * 5)); place(); if (!calm) swim();
  if (held_ || Math.abs(at - aim) > 0.0006 || Math.abs(side - at) > 0.0006 || Math.abs(vel) > 0.002 || Math.abs(tide) > 0.004) gliding = requestAnimationFrame(flow); else { at = side = aim; vel = tide = 0; place(); swim(); gliding = 0; came = performance.now(); }
};
const run_ = () => { if (!gliding) { lastT = performance.now(); gliding = requestAnimationFrame(flow); } }, busy_ = () => gliding && Math.abs(at - aim) > 0.10;
const to = (n) => { n = Math.max(0, Math.min(3, n)); stop = aim = n; run_(); };
const move = (d) => { if (now >= 0 || busy || busy_()) return; const n = stop + d; if (n < 0) return onUp(); if (n > 3) return onDown(); to(n); };
/* one push of the wheel is one stop: what is left of the last push never counts as the next one */
addEventListener("wheel", (e) => { if (now >= 0) return; e.preventDefault(); const t = performance.now(), gap = t - quiet, d = e.deltaMode ? e.deltaY * 30 : e.deltaY, size = Math.abs(d); quiet = t; if (gap > 200) sum = peak = 0; const fresh = gap > 200 || size > peak * 1.6 + 8; peak = Math.max(size, peak * 0.96); if (busy_() || t - came < 250 || (t - came < 1200 && !fresh)) return; sum += d; if (Math.abs(sum) > 30) { const s = Math.sign(sum); sum = 0; came = t; move(s); } }, { passive: false });
let ty = null, swiped = false;
/* the finger: the deck goes with it, and past either end it pulls back before it lets you through */
addEventListener("pointerdown", (e) => { swiped = false; if (e.pointerType === "mouse" || now >= 0 || busy) return; ty = e.clientY; held_ = { y: e.clientY, from: at, v: 0, last: e.clientY, t: e.timeStamp, live: false }; });
addEventListener("pointermove", (e) => { if (!held_ || e.pointerType === "mouse") return; const d = held_.y - e.clientY; if (!held_.live) { if (Math.abs(d) < 8) return; held_.live = true; swiped = true; held_.y = e.clientY; held_.from = at; run_(); return; } const dt = Math.max(4, e.timeStamp - held_.t); held_.v = held_.v * 0.6 + (held_.last - e.clientY) / dt * 0.4; held_.last = e.clientY; held_.t = e.timeStamp; aim = Math.max(-0.42, Math.min(3.42, held_.from + d / step_)); });
const drop_ = (e) => { if (!held_) return; const h = held_; held_ = null; ty = null; if (!h.live) return; const v = e && e.timeStamp - h.t > 90 ? 0 : h.v, go = aim + v * 190 / step_; run_(); if (aim < 0 && (go < -0.14 || v < -0.3)) { to(0); return onUp(); } if (aim > 3 && (go > 3.14 || v > 0.3)) { to(3); return onDown(); } const n = Math.abs(v) > 0.25 ? stop + Math.sign(v) * Math.max(1, Math.min(2, Math.round(Math.abs(go - stop)))) : Math.round(aim); to(n); };
addEventListener("pointerup", drop_); addEventListener("pointercancel", drop_);
deals.forEach((c, i) => c.addEventListener("focus", () => { if (c.matches(":focus-visible")) { deck.scrollTop = 0; to(i / 3 | 0); } }));
deck.addEventListener("scroll", () => deck.scrollTop = 0); addEventListener("resize", place); place();
/* the whole turtle clicks, not just the exact point under it: the nearest thing within its reach is what you meant */
const nearest = (list, e, reach) => { let best = null, far = reach; for (const b of list) { const r = b.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (d < far) { far = d; best = b; } } return best; };
$("#view").onclick = (e) => { const c = e.target.closest(".card") || nearest(deals, e, mouse ? 44 : 8); if (c && !swiped) open(+c.dataset.i); };
for (const b of root.querySelectorAll(".ctl")) b.onmousemove = (e) => { const r = b.getBoundingClientRect(); b.style.setProperty("--mouse-x", e.clientX - r.left + "px"); b.style.setProperty("--mouse-y", e.clientY - r.top + "px"); };
$("#x").onclick = close; $("#prev").onclick = () => turn(-1); $("#next").onclick = () => turn(1); stage.onclick = (e) => { if (e.target.closest(".ctl")) return; const b = nearest(root.querySelectorAll(".ctl"), e, mouse ? 40 : 14); if (b) return b.click(); if (!e.target.closest("#big")) close(); };
addEventListener("keydown", (e) => { if (now < 0) { const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); move(d); } return; } if (e.key == "Escape") close(); if (e.key == "ArrowRight") turn(1); if (e.key == "ArrowLeft") turn(-1); const d = { ArrowDown: 70, PageDown: 260, ArrowUp: -70, PageUp: -260 }[e.key]; if (d) { e.preventDefault(); slide(d); } });
addEventListener("resize", () => now >= 0 && fit()); document.fonts?.ready.then(() => now >= 0 && fit());
/* the star turtle. it swims between the cards and its light falls on them */
const lean = deals.map((c) => c.parentElement), soft = lean.map(() => [0, 0, 0]), held = [0, 0, 0], M = { x: 0, y: 0, tx: 0, ty: 0, on: false }; let turtle = null;
if (matchMedia("(hover:hover) and (pointer:fine)").matches) import("./star-turtle.js").then((k) => { if (dead) return; turtle = k.starTurtle($("#turtle"), $("#wake")); if (M.on) root.classList.add("swim"); }).catch((e) => console.error(e));
addEventListener("pointermove", (e) => { if (e.pointerType != "mouse") return; M.tx = e.clientX; M.ty = e.clientY; if (!M.on) { M.on = true; M.x = M.tx; M.y = M.ty; if (turtle) root.classList.add("swim"); } }); on(document.documentElement, "pointerleave", () => { M.on = false; });
const night = (dt) => {
  const k = (r) => 1 - Math.exp(-dt * r); turtle?.tick(dt, M.tx, M.ty, M.on, now >= 0); if (turtle && M.on) { M.x = turtle.x; M.y = turtle.y; } else { M.x += (M.tx - M.x) * k(22); M.y += (M.ty - M.y) * k(22); } if (calm) return;
  const box = now < 0 && M.on ? lean.map((l) => l.parentElement.getBoundingClientRect()) : null; lean.forEach((l, i) => { const s = soft[i], b = box?.[i]; let x = 0, y = 0, lit = 0, u = 0, v = 0; if (b && b.bottom > -80 && b.top < innerHeight + 80) { u = (M.x - b.x - b.width / 2) / b.width; v = (M.y - b.y - b.height / 2) / b.height; const near = Math.max(0, 1 - Math.max(0, Math.hypot(u, v) - 0.45) / 1.5); x = -Math.max(-1, Math.min(1, v * 1.7)) * 13 * near; y = Math.max(-1, Math.min(1, u * 1.7)) * 15 * near; lit = near ** 1.5; }
    if (!lit && Math.abs(s[0]) + Math.abs(s[1]) + s[2] < 0.01) return; s[0] += (x - s[0]) * k(9); s[1] += (y - s[1]) * k(9); s[2] += (lit - s[2]) * k(9); l.style.setProperty("--rx", s[0].toFixed(2) + "deg"); l.style.setProperty("--ry", s[1].toFixed(2) + "deg"); l.style.setProperty("--lit", (s[2] * 0.85).toFixed(3)); if (b) { l.style.setProperty("--gx", (u * 100 + 50).toFixed(1) + "%"); l.style.setProperty("--gy", (v * 100 + 50).toFixed(1) + "%"); } });
  { const b = { w: big.offsetWidth, h: big.offsetHeight }, live = now >= 0 && !busy && M.on, u = live ? (M.x - innerWidth / 2) / b.w : 0, v = live ? (M.y - innerHeight / 2) / b.h : 0, c = (q) => Math.max(-1, Math.min(1, q * 1.5)); held[0] += (-c(v) * 5 - held[0]) * k(7); held[1] += (c(u) * 7 - held[1]) * k(7); held[2] += ((live && Math.abs(u) < 0.7 && Math.abs(v) < 0.7 ? 1 : 0) - held[2]) * k(7); if (now >= 0 && !busy && Math.abs(tip[0] - held[0]) + Math.abs(tip[1] - held[1]) > .01) { tip[0] = held[0]; tip[1] = held[1]; draw(); } else if (busy) { tip[0] = held[0]; tip[1] = held[1]; } big.style.setProperty("--lit", (held[2] * 0.8).toFixed(3)); big.style.setProperty("--gx", (u * 100 + 50).toFixed(1) + "%"); big.style.setProperty("--gy", (v * 100 + 50).toFixed(1) + "%"); }
};
let t0 = 0, raf = 0; const beat = (t) => { raf = requestAnimationFrame(beat); if (seen && lab.run) night(Math.min(0.05, (t - t0) / 1000 || 0.016)); t0 = t; }; if (mouse) raf = requestAnimationFrame(beat);
const lab = window.__cards = { night, M, get turtle() { return turtle; }, run: true, open, close, turn, to, get stop() { return stop; }, get now() { return now; } };
return {
  lab,
  see(v) { seen = v; }, listen(v) { live = v; if (!v) root.classList.remove("swim"); else if (turtle && M.on) root.classList.add("swim"); },
  /** at the top of the deck, or at the last row when you come back up */
  at(where) { cancelAnimationFrame(gliding); gliding = 0; held_ = null; vel = tide = 0; stop = at = aim = side = where === "end" ? 3 : 0; came = performance.now(); if (now >= 0) { deals[now].classList.remove("away"); now = -1; busy = false; stage.className = "view-all"; txt.classList.remove("go"); } place(); },
  end() { dead = true; cancelAnimationFrame(raf); cancelAnimationFrame(gliding); off.forEach((f) => f()); turtle?.end?.(); deck.innerHTML = ""; },
};
}
