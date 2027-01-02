// A restaurant, one at a time. Its menu card lies closed in the water: press it and it opens the way the real one does.
// The company profile of V&H lies here the same way, a brochure with its logos around it.
// Wokkaholic unfolds in four panels, Chermoula and Yumtee Dumtee turn like a book. Everything else we made for the place
// stands in the sand underneath, like postcards somebody planted there: a few at a time, and the rest come up when you turn to them.
import { button } from "../glassButton.js";
import { calm, clamp, damp, arrow, html, phone as small, place, close_up, sandline, X, L, R, LOOK } from "./common.js";
import { podium } from "./podium.js";
import { SIZES } from "./sizes.js";
const FOLD = { wokkaholic: "panels" }, PAPER = { wokkaholic: "#101213", chermoula: "#17121a", yumtee: "#0b3f3f", vh: "#04283a" };
const CALL = { vh: "brochure" }, called = (p) => CALL[p.id] || "menu";
// what stands in the sand, where the pictures tell a story of their own
const TALE = { vh: ["where it started", "where we took it", "option 1", "option 2", "option 3", "option 4", "option 5", "option 6", "option 7", "option 8"] };

export function menu(root) {
  const me = place(root, "menu", "A menu", `<div class="table"><div class="lie"></div></div><div class="say"><p class="k"></p><h2 class="hero-glow-text"></h2><p class="l"></p><div class="acts"><div class="go view-all"><button type="button"></button></div><button type="button" class="round back" aria-label="Back a page">${arrow(L)}</button><button type="button" class="round look" aria-label="Read this page up close">${arrow(LOOK)}</button></div><p class="hint"></p></div><div class="bed" role="group" aria-label="More pictures"></div><div class="more"><button type="button" class="round prev" aria-label="The pictures before these">${arrow(L)}</button><span aria-live="polite"></span><button type="button" class="round next" aria-label="More pictures">${arrow(R)}</button></div><button type="button" class="round shut" aria-label="Close">${arrow(X)}</button>`), q = me.q;
  me.el.style.setProperty("--line", `url(${sandline()})`); const near_ = close_up(me.el, 0, true), go = button(q(".go button"), "Open the menu"), lie = q(".lie"), table = q(".table"), bed = q(".bed"), more = q(".more"), back = q(".back"), look = q(".look");
  let W, H, ph, p = null, panels = false, pages = [], pics = [], parts = [], prints = [], pages_ = 1, page = 0, each = 5, ground = null, step = 0, last = 1, pw, phh, x = 0, clock = 0, mx = 0, my = 0, tx = 0, ty = 0, come = 0, down = null, far = 0;
  const face = (k, cls) => `<span class="face ${cls}">${k == null ? "" : `<img alt="" data-k="${k}" decoding="async" draggable="false">`}</span>`;
  const build = () => {
    lie.innerHTML = ""; parts = []; const paper = PAPER[p.id]; lie.style.setProperty("--paper", paper);
    if (panels) { let host = lie; pages.forEach((_, k) => { const el = document.createElement("div"); el.className = "leaf fold"; el.innerHTML = face(k, "front") + face(null, "rear"); host.append(el); host = el; parts.push({ el, f: 0, k, at: [k, k] }); }); last = ph ? 2 : 1; }
    // a leaf has a page on either side. the last page lies still at the bottom, and the leaves turn over it
    else { const n = pages.length, leaves = Math.floor(n / 2), base = document.createElement("div"); base.className = "leaf base"; base.innerHTML = face(n % 2 ? n - 1 : 0, "front"); base.dataset.k = n % 2 ? n - 1 : 0; // with nothing left to say, the inside of the back cover signs off with the logo
      lie.append(base); for (let k = 0; k < leaves; k++) { const el = document.createElement("div"); el.className = "leaf"; el.innerHTML = face(k * 2, "front") + face(k * 2 + 1, "rear"); lie.append(el); parts.push({ el, f: 0, k, at: [k * 2, k * 2 + 1] }); } last = leaves; }
  };
  const size = () => {
    W = innerWidth; H = innerHeight; ph = small(); if (!p) return; const was = last; if (panels) last = ph ? 2 : 1; if (was !== last && step > last) step = last; const r = pages[0].r, room = ph ? W * 0.92 : W * 0.625; phh = ph ? H * (H < 700 ? 0.31 : 0.365) : H * 0.60; pw = phh * r; const wide = panels ? (ph ? 2 : 4) : 2; if (pw * wide * 0.97 > room) { pw = room / wide / 0.97; phh = pw / r; }
    lie.style.setProperty("--pw", pw + "px"); lie.style.setProperty("--ph", phh + "px"); plant();
    ground?.size(W, H, ph ? 1500 : 2600, W / 2, H * 0.45, (() => { const R = W * (ph ? 1.0 : 0.7); return { x: W / 2, y: H * (ph ? 0.855 : 0.90), z: 0, R, tilt: ph ? 4.5 : 1.5, plants: ph ? 0.2 : 0.30, left: -9, right: W * (ph ? 0.58 : 0.60) / R }; })());
  };
  /* the prints. Every one has a plot of sand of its own: it is cut off where the sand begins, so it can come up out of it and sink back in */
  const TILT = [-4.5, 2.6, -1.8, 4.2, -3, 1.6], TALL = [1, 0.86, 1.06, 0.9, 1, 0.94], DEEP = [0, -0.012, 0.012, -0.008, 0.008, -0.004];
  const plant = () => {
    const h = ph ? clamp(H * 0.142, 84, 128) : clamp(H * 0.185, 104, 230), from = ph ? 10 : Math.max(104, W * 0.075), to_ = ph ? W - 10 : W - Math.max(178, W * 0.125), room = to_ - from; each = ph ? 3 : clamp(Math.round(room / (h * 1.5)), 3, 6); if (!ph && pics.length <= each + 1) each = pics.length; pages_ = Math.ceil(pics.length / each); each = Math.ceil(pics.length / pages_); // evenly, so nobody stands alone on the last page
    if (page >= pages_) page = pages_ - 1; more.hidden = pages_ < 2;
    for (let n = 0; n < pages_; n++) { const set = prints.slice(n * each, n * each + each); set.forEach((o, i) => { o.page = n; o.i = i; o.h = h * TALL[(i + n * 2) % 6] * (o.p.r > 1.9 ? 0.86 : 1); o.w = o.h * o.p.r; o.tilt = TILT[(i + n) % 6]; }); const all = set.reduce((s, o) => s + o.w, 0), k = Math.min(1, (room + (ph ? 6 : -14 * (set.length - 1))) / all); set.forEach((o) => { o.w *= k; o.h *= k; }); const wide = all * k, gap = set.length > 1 ? Math.min((room - wide) / (set.length - 1), ph ? 14 : 60) : 0; let x = from + (room - wide - gap * (set.length - 1)) / 2;
      set.forEach((o) => { o.x = x; o.y = ph ? H - 90 + DEEP[o.i % 6] * 700 : H * (0.952 + DEEP[o.i % 6]); x += o.w + gap; const m = o.w * 0.35; Object.assign(o.plot.style, { left: o.x - m + "px", top: o.y - o.h * 1.7 + "px", width: o.w + m * 2 + "px", height: o.h * 1.7 + 12 + "px", zIndex: o.i % 2 ? 1 : 2 }); Object.assign(o.el.style, { left: m + "px", width: o.w + "px", height: o.h * 1.14 + "px", bottom: -o.h * 0.14 + 12 + "px" }); Object.assign(o.cast.style, { left: o.x - o.w * 0.04 + "px", top: o.y - 14 + "px", width: o.w * 1.08 + "px", height: Math.max(20, o.h * 0.22) + "px" }); }); }
  };
  const lay = () => { bed.innerHTML = ""; prints = pics.map((o, i) => { const plot = document.createElement("div"), cast = document.createElement("i"), el = document.createElement("button"); plot.className = "plot"; cast.className = "cast"; el.type = "button"; el.className = "print"; el.setAttribute("aria-label", `Look closer at picture ${i + 1} of ${pics.length}`); el.innerHTML = `<img alt="${html(o.alt)}" src="${o.s}" decoding="async" draggable="false">`; plot.append(el); bed.append(cast, plot); const c = { plot, cast, el, p: o, u: 0, v: 0, late: 0.5 + (i % 6) * 0.09, lift: 0, over: false, page: 0, i: 0 };
    el.onpointerenter = (e) => { if (e.pointerType === "mouse") c.over = true; }; el.onpointerleave = () => { c.over = false; }; el.onfocus = () => { c.near = el.matches(":focus-visible"); }; el.onblur = () => { c.near = false; }; el.onclick = () => { if (far < 9) near_.show(o, pics, (n) => { const f = prints.find((b) => b.p === n && b.page === page), r = f?.el.getBoundingClientRect(); return r && { x: r.x, y: r.y, w: r.width, h: r.height }; }); }; return c; }); };
  const leaf_ = (n) => { n = (n + pages_) % pages_; if (n === page) return; page = n; prints.forEach((o) => { o.late = o.page === n ? 0.26 + o.i * 0.075 : o.i * 0.035; o.over = false; }); tell(); };
  const tell = () => { q(".more span").textContent = `${page + 1} / ${pages_}`; prints.forEach((o) => { o.el.tabIndex = o.page === page ? 0 : -1; o.el.toggleAttribute("aria-hidden", o.page !== page); }); };
  q(".more .prev").onclick = () => leaf_(page - 1); q(".more .next").onclick = () => leaf_(page + 1);
  const words = () => { go.set(step === 0 ? `Open the ${called(p)}` : step < last ? (panels ? "The other half  →" : "Turn the page  →") : `Close the ${called(p)}`); back.hidden = look.hidden = step === 0; q(".hint").textContent = step ? (step < last ? "Tap it to turn the page." : "Tap it once more to close it.") : ph ? "Or tap the cover." : "Or press the cover."; };
  const set = (n) => { step = clamp(n, 0, last); feed(); words(); };
  // a page is fetched when you are two turns away from it, so a long brochure opens as quickly as a short card
  const feed = () => { for (const im of lie.querySelectorAll("img[data-k]")) { const k = +im.dataset.k; if (panels || Math.abs(k / 2 - step) < 3 || (k === pages.length - 1 && step > last - 4)) { im.src = pages[k].s; delete im.dataset.k; } } };
  // a tap turns the page, and one more after the last page closes the menu. the magnifier brings the page you are on up close
  const next = () => set(step >= last ? 0 : step + 1); lie.addEventListener("click", next);
  look.onclick = () => { const k = panels ? (ph ? (step === 1 ? 1 : 2) : 1) : step * 2 - 1; near_.show(pages[k], pages, (n) => { const i = pages.indexOf(n), a = panels ? parts[i]?.el.firstChild : i === pages.length - 1 && !parts.some((b) => b.at.includes(i)) ? lie.querySelector(".base .front") : (() => { const b = parts.find((b) => b.at.includes(i)); return b && b.el.children[b.at.indexOf(i)]; })(), r = a?.getBoundingClientRect(); return r && r.width > 20 ? { x: r.x, y: r.y, w: r.width, h: r.height } : null; }); };
  q(".go button").onclick = next; back.onclick = () => set(step - 1); q(".shut").onclick = () => me.hide();
  me.tick = (dt) => {
    clock += dt; come = calm ? 1 : Math.min(1, come + dt * 0.9); const e = 1 - (1 - come) ** 4; mx = damp(mx, tx, 3, dt); my = damp(my, ty, 3, dt); let goal;
    if (panels) {
      const open = step ? 1 : 0; parts.forEach((o) => { o.f = calm ? open : damp(o.f, open, 4.2 - o.k * 0.55, dt); const s = o.k % 2 ? 1 : -1, a = o.k ? s * (176 + (17 * 2 - 176) * o.f) : -17 * o.f; o.el.style.transform = `rotateY(${a.toFixed(2)}deg)`; o.el.style.setProperty("--shade", (o.k ? (o.k % 2 ? 0.17 : 0.05) * o.f + (1 - o.f) * 0.55 : 0.02).toFixed(3)); });
      const w = pw * Math.cos(17 * Math.PI / 180); goal = !step ? -pw / 2 : ph ? (step === 1 ? -w : -w * 3) : -w * 2;
    } else {
      const n = parts.length; parts.forEach((o) => { const t = o.k < step ? 1 : 0; o.f = calm ? t : damp(o.f, t, 4.6, dt); const f = o.f, z = (n - o.k) * (1 - f) + (o.k + 1) * f; o.el.style.transform = `translateZ(${(z * 1.4).toFixed(2)}px) rotateY(${(-180 * f).toFixed(2)}deg)`; o.el.style.setProperty("--shade", (Math.sin(f * Math.PI) * 0.42).toFixed(3)); });
      goal = !step ? -pw / 2 : 0;
    }
    x = calm || me.fresh ? goal : damp(x, goal, 4.4, dt); me.fresh = false; const cx = ph ? W / 2 : W * 0.655, cy = ph ? H * (H < 700 ? 0.465 : 0.475) : H * 0.405, bob = calm ? 0 : Math.sin(clock * 0.8) * 5;
    lie.style.transform = `translate3d(${(cx + x).toFixed(1)}px,${(cy - phh / 2 + bob + (1 - e) * H * 0.6).toFixed(1)}px,0) rotateX(${(7 - my * 4).toFixed(2)}deg) rotateY(${(mx * 6).toFixed(2)}deg) rotateZ(${(calm ? 0 : Math.sin(clock * 0.5) * 0.5 + (step ? 0 : -3)).toFixed(2)}deg)`; table.style.opacity = Math.min(1, e * 1.6);
    ground?.draw(dt, Math.min(1, come * 1.8));
    for (const o of prints) { const goal = o.page === page ? 1 : 0; if ((o.late -= dt) <= 0) { if (calm) o.u = goal; else { o.v += ((goal - o.u) * 60 - o.v * 11.5) * dt; o.u += o.v * dt; } } const show = o.u > 0.01; if (show !== o.shown) { o.shown = show; o.plot.style.visibility = o.cast.style.visibility = show ? "visible" : "hidden"; } if (!show) continue; // it rises out of the sand with a little give, leans the way it was planted, and the current moves it a touch
      o.lift = calm ? +(o.over || o.near || false) : damp(o.lift, o.over || o.near ? 1 : 0, 9, dt); const w = calm ? 0 : Math.sin(clock * 0.9 + o.x * 0.012) * 0.7, turn = (o.tilt + w) * (1 - o.lift); o.el.style.transform = `translate3d(0,${((1 - o.u) * o.h * 1.24 - o.lift * o.h * 0.13).toFixed(1)}px,0) rotate(${turn.toFixed(2)}deg) scale(${(1 + o.lift * 0.05).toFixed(3)})`; o.cast.style.opacity = clamp(o.u, 0, 1).toFixed(2); }
  };
  me.el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; } if (down) far = Math.max(far, Math.abs(e.clientX - down.x)); });
  // a swipe along the sand turns to the next few, and so does a sideways wheel
  me.el.addEventListener("pointerdown", (e) => { far = 0; down = e.clientY > H * (ph ? 0.72 : 0.74) ? { x: e.clientX, y: e.clientY } : null; }); me.el.addEventListener("pointerup", (e) => { if (!down) return; const d = e.clientX - down.x; if (Math.abs(d) > 42 && Math.abs(d) > Math.abs(e.clientY - down.y) && !near_.open) leaf_(page + (d < 0 ? 1 : -1)); down = null; }); me.el.addEventListener("pointercancel", () => { down = null; });
  let spun = 0; me.el.addEventListener("wheel", (e) => { e.preventDefault(); if (near_.open || Math.abs(e.deltaX) < 14 || Math.abs(e.deltaX) < Math.abs(e.deltaY) || clock < spun) return; spun = clock + 0.8; leaf_(page + (e.deltaX > 0 ? 1 : -1)); }, { passive: false });
  me.key = (e) => { if (near_.key(e)) return; if (e.key === "Escape") me.hide(); if (e.key === "ArrowRight") set(Math.min(last, step + 1)); if (e.key === "ArrowLeft") set(step - 1); }; me.size = () => { size(); words(); near_.size(); }; me.wet = true;
  me.show = (project) => {
    if (me.open) return; p = project; panels = FOLD[p.id] === "panels"; const Z = SIZES.menu[p.id], of = (list, tag, what) => list.map(([w, h], i) => { const s = `/menu/${p.id}-${tag}${tag ? i : i + 1}.webp`, big = tag && Z.big, k = big ? 1400 / w : 1, tale = !tag && TALE[p.id]?.[i]; return { i, w: w * k, h: h * k, r: w / h, name: what ? `${p.name}: ${what}` : tale ? `${p.name}: ${tale}` : p.name, alt: `${p.name}, ${what ? called(p) + ", " + (i ? "page " + i : "cover") : tale || "picture " + (i + 1)}`, s, l: big ? s.replace("-p", "-l") : s }; });
    pages = of(Z.pages, "p", "the " + called(p)); pics = of(Z.pics, "", ""); ph = small(); step = 0; come = 0; page = 0; me.fresh = true; el_words(); build(); feed(); lay(); ground ||= podium(me.el); me.el.hidden = false; size(); tell(); words(); me.on(q(".go button"));
  };
  const el_words = () => { me.el.setAttribute("aria-label", p.name); q(".say .k").textContent = p.kind; q(".say h2").textContent = p.name; q(".say .l").textContent = p.line; };
  const drop = () => { if (me.open) return; ground?.end(); ground = null; }, end = me.end; me.end = () => { ground?.end(); ground = null; end(); };
  me.hide = (now) => { if (!me.open) return; near_.hide(true); me.off(now); setTimeout(drop, now ? 0 : 700); }; me.leaf = leaf_; me.set = set; Object.defineProperty(me, "step", { get: () => step });
  return me;
}
