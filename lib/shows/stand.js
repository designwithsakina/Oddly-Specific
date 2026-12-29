// A stand at an event, set up under water. Drag to walk round it. Its walls, its counter and its screen are the real artwork, at their real sizes in feet.
// It stands on a bank of sand (podium.js) with a light on it from above. The sand and the plants stay put; only the booth turns. Press its screen and the film comes closer.
// The brochures that were handed out there are next door: press one and it opens, press again to turn the page.
import { film as reel } from "@/lib/films";
import { calm, clamp, damp, arrow, phone as small, place, close_up, X, LOOK } from "./common.js";
import { SIZES } from "./sizes.js";
import { podium } from "./podium.js";
const Z = SIZES.stand, src = (n) => `/stand/${n}.webp`;
// a box: how wide, high and deep; where its foot stands (x to the right, z towards you); how far it is turned; what is printed on it; the colour of its sides
const box = (w, h, d, x, z, turn, art, side, more = {}) => ({ w, h, d, x, z, turn, art, side, ...more });
const STANDS = {
  devtoolsbooth: [
    { tab: "The booth", wide: 11.4, high: 9.9, yaw: -10, film: "/stand/devtools.mp4", still: "devtools", sound: true, boxes: [box(6.56, 9.84, 0.35, -1.5, 0, 0, "dt-back", "#2b1150", { screen: [0.1823, 0.3384, 0.6440, 0.2321] }), box(3, 2.5, 1.6, 3.4, 2.4, -14, "dt-box", "#241a63")] },
    { tab: "The brochure", books: [["dt", "The brochure"]] },
  ],
  padahbooth: [
    { tab: "Delhi", wide: 22.6, high: 14.2, yaw: -12, film: "/stand/padah.mp4", still: "padahfilm", boxes: [box(16, 14, 0.35, 0, 0, 0, "pd-back", "#1c1440"), box(6, 8, 0.3, -9.2, 3.8, 42, "pd-side", "#1c1440", { screen: [0.11, 0.176, 0.78, 0.329] }), box(6.5, 3, 2.5, 3.0, 5.4, 0, "pd-wrap", "#171b33", { wrap: [2.5, 6.5, 2.5] })] },
    { tab: "Hyderabad", wide: 11.6, high: 8.6, yaw: 8, boxes: [box(8, 8, 0.3, 1.2, 0, 0, "hy-2", "#12233a"), box(3, 3, 1.6, -3.9, 2.5, 14, "hy-1", "#1d1a4a")] },
    { tab: "Brochures", books: [["pp", "Professional services"], ["ps", "Staffing services"]] },
  ],
};
const TILT = 10; // how far down we look at it, in degrees
const FT = 60; // one foot, in the units the stand is built in before it is fitted to the screen

// where the sand lies against a wall: an uneven line, a little higher here and there, soft at the edge. It is cut out of the foot of every wall
const sandline = () => { const c = document.createElement("canvas"), g = c.getContext("2d"), W = (c.width = 512), H = (c.height = 40); g.filter = "blur(2px)"; g.beginPath(); g.moveTo(-9, -9); g.lineTo(W + 9, -9); for (let x = W + 9; x >= -9; x -= 3) { const a = (x / W) * Math.PI * 2; g.lineTo(x, H * 0.62 + Math.sin(a + 1) * 3.6 + Math.sin(a * 3) * 1.5); } g.fill(); return c.toDataURL(); };

export function stand(root) {
  const me = place(root, "stand", "At the event", `<div class="say"><p class="k"></p><h2 class="hero-glow-text"></h2><p class="l"></p><div class="sides glass-btn-sound-styled" role="group" aria-label="What to look at"></div><p class="hint"></p></div><button type="button" class="round look" aria-label="Read this page up close" hidden>${arrow(LOOK)}</button><div class="parts"></div><button type="button" class="round shut" aria-label="Close">${arrow(X)}</button>`), q = me.q;
  me.el.style.setProperty("--line", `url(${sandline()})`); const near_ = close_up(me.el), host = q(".parts"), sides = q(".sides"), look = q(".look");
  let W, H, ph, ground = null, stage = 0, p = null, parts = [], at = 0, pos = 0, clock = 0, tx = 0, ty = 0, mx = 0, my = 0, spin = 0, sv = 0, down = null, far = 0, come = 0, heap = 0, last = 0, film = null, url = "";
  const px = (n) => (n * FT).toFixed(1) + "px", face = (cls, w, h, move, look) => `<span class="wall ${cls}" style="width:${px(w)};height:${px(h)};transform:${move};${look}"></span>`;
  /* a box of printed walls. a wrap goes round three of its sides in one piece, as the banner on a counter does */
  const raise = (b, still) => {
    const mid = `translate(-50%,-100%)`, art = `background-image:url(${src(b.art)})`; let s = "";
    if (b.wrap) { const [l, f, r] = b.wrap, all = l + f + r, cut = (x) => `${art};background-size:${px(all)} 100%;background-position:${(-x * FT).toFixed(1)}px 0`; s += face("front", f, b.h, `${mid} translateZ(${px(b.d / 2)})`, cut(l)) + face("left", l, b.h, `${mid} rotateY(-90deg) translateZ(${px(b.w / 2)})`, cut(0)) + face("right", r, b.h, `${mid} rotateY(90deg) translateZ(${px(b.w / 2)})`, cut(l + f)); }
    else s += face("front", b.w, b.h, `${mid} translateZ(${px(b.d / 2)})`, `${art};background-size:100% 100%`) + face("left", b.d, b.h, `${mid} rotateY(-90deg) translateZ(${px(b.w / 2)})`, `background-color:${b.side}`) + face("right", b.d, b.h, `${mid} rotateY(90deg) translateZ(${px(b.w / 2)})`, `background-color:${b.side}`);
    s += face("rear", b.w, b.h, `${mid} rotateY(180deg) translateZ(${px(b.d / 2)})`, `background-color:${b.side}`) + face("top", b.w, b.d, `translate(-50%,-50%) translateY(${px(-b.h)}) rotateX(90deg)`, `background-color:${b.side}`);
    if (b.screen) { const [x, y, w, h] = b.screen; s += `<button type="button" class="screen" aria-label="Watch the film up close" style="width:${px(w * b.w)};height:${px(h * b.h)};left:${px((x - 0.5) * b.w)};top:${px((y - 1) * b.h)};transform:translateZ(${px(b.d / 2 + 0.12)})"><video muted loop playsinline preload="none" poster="${src(still)}"></video><i class="play">${arrow("M8 5.6v12.8L18.4 12z")}</i></button>`; }
    const lie = (cls, w, d, z) => `<div class="cast ${cls}" style="width:${px(w)};height:${px(d)};transform:translate(-50%,-50%) translate3d(${px(b.x)},0,${px(b.z)}) rotateY(${b.turn}deg) translateZ(${px(z)}) rotateX(90deg)"></div>`;
    return `${lie("", b.w * 1.3, b.d * 1.2 + 3.4, 0.7)}${lie("tight", b.w + 0.5, b.d + 0.7, 0.12)}<div class="box" style="transform:translate3d(${px(b.x)},0,${px(b.z)}) rotateY(${b.turn}deg)">${s}</div>`;
  };
  const leaf = (o, k, cls) => `<span class="face ${cls}"><img alt="" src="${o.pages[k].s}" decoding="async" draggable="false"></span>`;
  const build = () => {
    host.innerHTML = ""; parts = STANDS[p.id].map((d) => {
      const el = document.createElement("div"); el.className = "part"; host.append(el); const o = { ...d, el };
      if (d.boxes) {
        el.innerHTML = `<div class="beam"><i></i></div><div class="set">${d.boxes.map((b) => raise(b, d.still)).join("")}</div>`; o.beam = el.firstChild; o.set = el.lastChild; o.video = el.querySelector("video"); }
      else { el.classList.add("table"); o.step = 0; o.on = 0; o.books = d.books.map(([id, name], n) => { const b = { n, name, x: 0, a: 1, leaves: [], pages: [1, 2, 3, 4].map((i) => { const [w, h] = Z[`${id}-p${i}`]; return { i: i - 1, w, h, r: w / h, name: `${p.name}: ${name.toLowerCase()}`, alt: `${name}, page ${i}`, s: src(`${id}-p${i}`), l: src(`${id}-p${i}`) }; }) }, lie = document.createElement("div"); lie.className = "lie"; b.el = lie; [[2, 3], [0, 1]].forEach(([f, r]) => { const e = document.createElement("div"); e.className = "leaf"; e.innerHTML = leaf(b, f, "front") + leaf(b, r, "rear"); lie.append(e); b.leaves.unshift({ el: e, f: 0, at: [f, r] }); }); if (d.books.length > 1) { const t = document.createElement("p"); t.className = "name"; t.textContent = name; b.tag = t; el.append(t); } lie.tabIndex = 0; lie.setAttribute("role", "button"); lie.setAttribute("aria-label", `${name}: open it, or turn the page`); lie.onclick = () => press(o, b); lie.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); far = 0; press(o, b); } }; el.append(lie); return b; }); }
      return o;
    });
    sides.style.setProperty("--n", parts.length); sides.classList.toggle("three", parts.length > 2); sides.innerHTML = `<span class="glass-btn-border-wrap"><span class="glass-btn-border-light"></span></span><span class="glass-btn-sound-content"><i class="lens"></i>${parts.map((o) => `<button type="button">${o.tab}</button>`).join("")}</span>`; [...sides.querySelectorAll("button")].forEach((b, i) => { b.onclick = () => turn(i); });
    film = parts.find((o) => o.video) || null; const v = q(".screen"); if (v) v.onclick = () => far < 9 && watch();
  };
  const press = (o, b) => {
    if (far > 8) return; if (!o.step || o.on !== b.n) { o.on = b.n; o.step = 1; return words(); }
    o.step = (o.step + 1) % 3; words(); // the next page, and after the last one it closes
  };
  look.onclick = () => { const o = parts[at], b = o.books?.[o.on]; if (!b || !o.step) return; near_.show(b.pages[o.step === 1 ? 1 : 3], b.pages, (g) => { const l = b.leaves.find((l) => l.at.includes(g.i)), r = l?.el.children[l.at.indexOf(g.i)].getBoundingClientRect(); return r && r.width > 20 ? { x: r.x, y: r.y, w: r.width, h: r.height } : null; });   };
  const play = () => { const v = film?.video; if (!v) return; const on = me.open && parts[at] === film && !near_.open && !calm; if (!v.src && on) { reel(film.film).then((u) => { url = u; if (!film || film.video !== v) return; v.src = u; if (me.open && parts[at] === film) v.play().catch(() => {}); }); return; } on ? v.play().catch(() => {}) : v.pause(); };
  const watch = () => { const [w, h] = Z.film, one = { i: 0, w: w * 1.5, h: h * 1.5, r: w / h, name: "The film on the booth", alt: "The film that played on the booth", s: src(film.still), l: src(film.still), film: url || film.film, sound: !!film.sound }; near_.show(one, [one], () => { const r = film.video.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }); play(); };
  near_.closed = () => play();
  const words = () => {
    const o = parts[at]; sides.style.setProperty("--at", at); [...sides.querySelectorAll("button")].forEach((b, i) => { b.classList.toggle("on", i === at); b.setAttribute("aria-pressed", i === at); });
    look.hidden = !(o.books && o.step); q(".hint").textContent = o.books ? (!o.step ? (o.books.length > 1 ? "Tap one to open it." : "Tap it to open it.") : o.step < 2 ? "Tap it to turn the page." : "Tap it once more to close it.") : o.film ? "Drag to walk round it. Tap the screen to watch the film." : "Drag to walk round it."; me.el.dataset.part = o.books ? "books" : "set";
  };
  const turn = (i) => { i = clamp(i, 0, parts.length - 1); if (i === at) return; at = i; spin = sv = 0; for (const o of parts) if (o.books) o.step = 0; words(); play(); };
  q(".shut").onclick = () => me.hide();
  const foot = () => (ph ? H * 0.725 : H * 0.805); // where the booth meets the sand
  const size = () => { W = innerWidth; H = innerHeight; ph = small(); const w = ph ? W * 0.80 : W * 0.51, h = ph ? H * (H < 700 ? 0.35 : 0.39) : H * 0.62; for (const o of parts) { if (o.set) o.k = Math.min(w / (o.wide * FT), h / (o.high * FT)); else { let b = ph ? H * 0.40 : H * 0.68, a = b / 1.4147; const room = (ph ? W * 0.92 : W * 0.60) / 2.08; if (a > room) { a = room; b = a * 1.4147; } o.pw = a; o.ph = b; o.el.style.setProperty("--pw", a + "px"); o.el.style.setProperty("--ph", b + "px"); } }  const sets = parts.filter((o) => o.set); if (sets.length && ground) { const R = Math.max(...sets.map((o) => o.wide * 0.60 * FT * o.k)); ground.size(W, H, ph ? 1500 : 2600, W * (ph ? 0.50 : 0.64), H * (ph ? 0.45 : 0.42), { x: ph ? W / 2 : W * 0.655, y: foot(), z: R * 0.16, R, tilt: TILT, left: ph ? -2 : (W * 0.31 - W * 0.655) / R }); } };
  me.tick = (dt) => {
    clock += dt; come = calm ? 1 : Math.min(1, come + dt * 0.8); const e = 1 - (1 - come) ** 4; mx = damp(mx, tx, 3, dt); my = damp(my, ty, 3, dt); pos = calm ? at : damp(pos, at, 5, dt); if (!down) { spin += sv * dt; sv *= Math.exp(-dt * 3); spin = damp(spin, 0, 0.25, dt); } const cx = ph ? W / 2 : W * 0.655;
    stage = parts.filter((o) => o.set).length; ground?.draw(dt, stage ? +(clamp(1.1 - Math.max(0, pos - (stage - 1)) * 1.5, 0, 1) * Math.min(1, e * 1.4)).toFixed(3) : 0);
    parts.forEach((o, i) => {
      const d = i - pos, vis = Math.abs(d) < 0.98, lands = !!o.set; if (vis !== o.vis) o.el.style.visibility = (o.vis = vis) ? "visible" : "hidden"; if (!vis) return; const dy = lands ? -(Math.min(1, Math.abs(d) * 1.25) * 0.42 + (1 - e) * 0.34) * H : d * H * 0.95 + (1 - e) * H * 0.5, // a booth comes down onto the sand, a brochure floats up
         fade = clamp(1.15 - Math.abs(d) * 1.5, 0, 1) * Math.min(1, e * 1.5); o.el.style.opacity = fade.toFixed(3); o.el.style.pointerEvents = Math.abs(d) < 0.4 ? "auto" : "none";
      if (o.set) { const y = foot(), sway = calm ? 0 : Math.sin(clock * 0.35) * 3; o.beam.style.width = o.wide * FT * o.k * 1.06 + "px"; o.beam.style.height = y + 10 + "px"; o.beam.style.transform = `translate(${cx.toFixed(1)}px,${dy.toFixed(1)}px) translateX(-50%)`; o.set.style.transform = `translate3d(${cx.toFixed(1)}px,${(y + dy + 0.10 * FT * o.k).toFixed(1)}px,0) scale3d(${o.k.toFixed(4)},${o.k.toFixed(4)},${o.k.toFixed(4)}) rotateX(${-TILT}deg) rotateY(${(o.yaw + sway + mx * 13 + spin).toFixed(2)}deg)`; return; }
      const cy = ph ? H * 0.545 : H * 0.48, n = o.books.length, bob = calm ? 0 : Math.sin(clock * 0.8) * 5;
      o.books.forEach((b) => {
        const mine = o.on === b.n, open = o.step && mine ? o.step : 0, away = o.step && !mine, gap = o.pw * 1.09, goal = away ? o.pw * (b.n > o.on ? 1.6 : -2.6) : o.step ? (open === 1 ? 0 : o.pw / 2) : (b.n - (n - 1) / 2) * gap - o.pw / 2; b.x = calm || o.fresh ? goal : damp(b.x, goal, 4.4, dt); b.a = calm ? +!away : damp(b.a, away ? 0 : 1, 6, dt);
        b.leaves.forEach((l, k) => { const t = k < open ? 1 : 0; l.f = calm ? t : damp(l.f, t, 4.4, dt); const z = (2 - k) * (1 - l.f) + (k + 1) * l.f; l.el.style.transform = `translateZ(${(z * 1.4).toFixed(2)}px) rotateY(${(-180 * l.f).toFixed(2)}deg)`; l.el.style.setProperty("--shade", (Math.sin(l.f * Math.PI) * 0.4).toFixed(3)); });
        b.el.style.transform = `translate3d(${(cx + b.x).toFixed(1)}px,${(cy - o.ph / 2 + bob * (b.n ? -1 : 1) + dy).toFixed(1)}px,0) rotateX(${(7 - my * 4).toFixed(2)}deg) rotateY(${(mx * 6).toFixed(2)}deg) rotateZ(${(calm || o.step ? 0 : (n > 1 ? (b.n ? 1.6 : -1.6) : -3) + Math.sin(clock * 0.5 + b.n) * 0.5).toFixed(2)}deg)`; b.el.style.opacity = b.a.toFixed(3); b.el.style.pointerEvents = b.a < 0.5 ? "none" : "auto"; if (b.tag) { b.tag.style.transform = `translate(${(cx + (b.n - (n - 1) / 2) * gap).toFixed(1)}px,${(cy + o.ph / 2 + 22 + dy).toFixed(1)}px) translateX(-50%)`; b.tag.style.opacity = o.step ? 0 : 1; }
      }); o.fresh = false;
    });
  };
  me.el.addEventListener("pointerdown", (e) => { far = 0; if (near_.open || e.target.closest(".say,.shut,.look")) return; down = { x: e.clientX, y: e.clientY, m: e.timeStamp, dy: 0 }; });
  me.el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; } if (!down) return; const dx = e.clientX - down.x, dt = Math.max(8, e.timeStamp - down.m) / 1000; far += Math.abs(dx) + Math.abs(e.clientY - down.y) * 0.5; down.dy += e.clientY - down.y; down.dx = (down.dx || 0) + dx; if (parts[at].set) { spin = clamp(spin + dx * 0.16, -58, 58); sv = sv * 0.6 + dx * 0.16 / dt * 0.4; } down.x = e.clientX; down.y = e.clientY; down.m = e.timeStamp; });
  const up = (e) => { if (!down) return; const { dy, dx = 0 } = down; down = null; sv = clamp(sv, -160, 160); if (e.pointerType !== "mouse" && Math.abs(dy) > 56 && Math.abs(dy) > Math.abs(dx) * 1.4) return turn(at - Math.sign(dy)); const o = parts[at]; if (o.books && o.step && Math.abs(dx) > 50) { o.step = clamp(o.step - Math.sign(dx), 0, 2); words(); } }; for (const n of ["pointerup", "pointercancel"]) me.el.addEventListener(n, up); me.el.addEventListener("pointerleave", () => { down = null; });
  me.el.addEventListener("wheel", (e) => { e.preventDefault(); if (near_.open) return; const t = performance.now(); if (t - last > 260) heap = 0; last = t; heap += e.deltaY * (e.deltaMode ? 30 : 1); if (Math.abs(heap) > 70 && Math.abs(pos - at) < 0.3) { turn(at + Math.sign(heap)); heap = 0; } }, { passive: false });
  me.key = (e) => { if (near_.key(e)) return; if (e.key === "Escape") return me.hide(); const o = parts[at], s = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key], h = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); turn(at + s); } if (h) { if (o.books) { o.step = clamp(o.step + h, 0, 2); words(); } else sv += h * 60; } };
  me.size = () => { size(); words(); near_.size(); }; me.wet = true;
  me.show = (project) => { if (me.open) return; p = project; at = pos = 0; spin = sv = 0; come = 0; url = ""; me.el.setAttribute("aria-label", p.name); q(".say .k").textContent = p.kind; q(".say h2").textContent = p.name; q(".say .l").textContent = p.line; ph = small(); build(); ground ||= podium(me.el); for (const o of parts) o.fresh = true; me.el.hidden = false; size(); words(); me.on(q(".sides button")); play(); };
  // the ground gives its share of the graphics card back once it is out of sight
  const drop = () => { if (me.open) return; ground?.end(); ground = null; }, end = me.end; me.end = () => { ground?.end(); ground = null; end(); };
  me.hide = (now) => { if (!me.open) return; near_.hide(true); film?.video?.pause(); me.off(now); setTimeout(drop, now ? 0 : 700); }; me.turn = turn; me.press = (n) => { const o = parts[at]; o.on = n; o.step = 1; words(); }; me.watch = watch; Object.defineProperty(me, "state", { get: () => ({ at, pos, step: parts[at]?.step, playing: film?.video && !film.video.paused }) });
  return me;
}
