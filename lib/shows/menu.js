// A restaurant, one at a time. Its menu card lies closed in the water: press it and it opens the way the real one does.
// Wokkaholic unfolds in four panels, Chermoula and Yumtee Dumtee turn like a book. Everything else we made for the place drifts past underneath.
import { button } from "../glassButton.js";
import { bead } from "../bead.js";
import { calm, clamp, damp, arrow, html, phone as small, place, close_up, X, L, LOOK } from "./common.js";
import { SIZES } from "./sizes.js";
const FOLD = { wokkaholic: "panels" }, PAPER = { wokkaholic: "#101213", chermoula: "#17121a", yumtee: "#0b3f3f" };

export function menu(root) {
  const me = place(root, "menu", "A menu", `<div class="table"><div class="lie"></div></div><div class="say"><p class="k"></p><h2 class="hero-glow-text"></h2><p class="l"></p><div class="acts"><div class="go view-all"><button type="button"></button></div><button type="button" class="round back" aria-label="Back a page">${arrow(L)}</button><button type="button" class="round look" aria-label="Read this page up close">${arrow(LOOK)}</button></div><p class="hint"></p></div><div class="reel" role="group" aria-label="More pictures"></div><button type="button" class="round shut" aria-label="Close">${arrow(X)}</button>`), q = me.q;
  const light = bead(me.el), near_ = close_up(me.el), go = button(q(".go button"), "Open the menu"), lie = q(".lie"), table = q(".table"), reel = q(".reel"), back = q(".back"), look = q(".look");
  let W, H, ph, p = null, panels = false, pages = [], pics = [], parts = [], thumbs = [], step = 0, last = 1, pw, phh, x = 0, clock = 0, mx = 0, my = 0, tx = 0, ty = 0, come = 0, row = 0, rv = 0, len = 1, down = null, far = 0, over = false;
  const face = (k, cls) => `<span class="face ${cls}">${k == null ? "" : `<img alt="" src="${pages[k].s}" decoding="async" draggable="false">`}</span>`;
  const build = () => {
    lie.innerHTML = ""; parts = []; const paper = PAPER[p.id]; lie.style.setProperty("--paper", paper);
    if (panels) { let host = lie; pages.forEach((_, k) => { const el = document.createElement("div"); el.className = "leaf fold"; el.innerHTML = face(k, "front") + face(null, "rear"); host.append(el); host = el; parts.push({ el, f: 0, k, at: [k, k] }); }); last = ph ? 2 : 1; }
    // a leaf has a page on either side. the last page lies still at the bottom, and the leaves turn over it
    else { const n = pages.length, leaves = Math.floor(n / 2), base = document.createElement("div"); base.className = "leaf base"; base.innerHTML = face(n % 2 ? n - 1 : 0, "front"); base.dataset.k = n % 2 ? n - 1 : 0; // with nothing left to say, the inside of the back cover signs off with the logo
      lie.append(base); for (let k = 0; k < leaves; k++) { const el = document.createElement("div"); el.className = "leaf"; el.innerHTML = face(k * 2, "front") + face(k * 2 + 1, "rear"); lie.append(el); parts.push({ el, f: 0, k, at: [k * 2, k * 2 + 1] }); } last = leaves; }
  };
  const size = () => {
    W = innerWidth; H = innerHeight; ph = small(); if (!p) return; const was = last; if (panels) last = ph ? 2 : 1; if (was !== last && step > last) step = last; const r = pages[0].r, room = ph ? W * 0.92 : W * 0.625; phh = ph ? H * 0.405 : H * 0.62; pw = phh * r; const wide = panels ? (ph ? 2 : 4) : 2; if (pw * wide * 0.97 > room) { pw = room / wide / 0.97; phh = pw / r; }
    lie.style.setProperty("--pw", pw + "px"); lie.style.setProperty("--ph", phh + "px"); const h = ph ? H * 0.115 : clamp(H * 0.165, 96, 210), gap = ph ? 10 : 16; let a = 0; thumbs.forEach((t) => { t.w = h * t.p.r; t.h = h; t.x = a; a += t.w + gap; Object.assign(t.el.style, { width: t.w + "px", height: h + "px" }); }); len = a / (thumbs.length / pics.length) || 1; reel.style.height = h + "px";
    if (thumbs.length && len * (thumbs.length / pics.length) < W + len) { hang(Math.ceil((W + len) / len) + 0); return size(); }
  };
  const hang = (times) => { reel.innerHTML = ""; thumbs = []; for (let t = 0; t < times; t++) pics.forEach((o, i) => { const el = document.createElement("button"); el.type = "button"; el.className = "shot"; el.setAttribute("aria-label", `Look closer at picture ${i + 1} of ${pics.length}`); if (t) { el.tabIndex = -1; el.setAttribute("aria-hidden", "true"); } el.innerHTML = `<img alt="${t ? "" : html(o.alt)}" src="${o.s}" decoding="async" draggable="false">`; const c = { el, p: o, i }; el.onclick = () => { if (far < 9) near_.show(o, pics, (n) => { const f = thumbs.find((b) => b.p === n && b.at && b.at.x > -b.w * 0.5 && b.at.x < W - b.w * 0.5); return f?.at; }); }; reel.append(el); thumbs.push(c); }); };
  const words = () => { go.set(step === 0 ? "Open the menu" : step < last ? (panels ? "The other half  →" : "Turn the page  →") : "Close the menu"); back.hidden = look.hidden = step === 0; q(".hint").textContent = step ? (step < last ? "Tap it to turn the page." : "Tap it once more to close it.") : ph ? "Or tap the cover." : "Or press the cover."; };
  const set = (n) => { step = clamp(n, 0, last); words(); };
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
    x = calm || me.fresh ? goal : damp(x, goal, 4.4, dt); me.fresh = false; const cx = ph ? W / 2 : W * 0.655, cy = ph ? H * 0.55 : H * 0.425, bob = calm ? 0 : Math.sin(clock * 0.8) * 5;
    lie.style.transform = `translate3d(${(cx + x).toFixed(1)}px,${(cy - phh / 2 + bob + (1 - e) * H * 0.6).toFixed(1)}px,0) rotateX(${(7 - my * 4).toFixed(2)}deg) rotateY(${(mx * 6).toFixed(2)}deg) rotateZ(${(calm ? 0 : Math.sin(clock * 0.5) * 0.5 + (step ? 0 : -3)).toFixed(2)}deg)`; table.style.opacity = Math.min(1, e * 1.6);
    if (!down) { const still = calm || over || near_.open ? 0 : ph ? 22 : 30; rv = damp(rv, still, 2.4, dt); row += rv * dt; } const all = len * (thumbs.length / pics.length); for (const t of thumbs) { const px = ((((t.x - row) % all) + all + t.w + 40) % all) - t.w - 40, y = (calm ? 0 : Math.sin(clock * 0.9 + t.x * 0.01) * 4) + (1 - e) * 160; t.at = { x: px, y: reel.offsetTop + y, w: t.w, h: t.h }; const v = px < W + 20; if (v !== t.v) t.el.style.visibility = (t.v = v) ? "visible" : "hidden"; if (v) t.el.style.transform = `translate3d(${px.toFixed(1)}px,${y.toFixed(1)}px,0)`; }
  };
  me.el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; } if (!down) return; const d = down.x - e.clientX, dt = Math.max(8, e.timeStamp - down.m) / 1000; far += Math.abs(d); row += d; rv = rv * 0.6 + d / dt * 0.4; down.x = e.clientX; down.m = e.timeStamp; });
  reel.addEventListener("pointerdown", (e) => { far = 0; down = { x: e.clientX, m: e.timeStamp }; }); const up = () => { down = null; rv = clamp(rv, -1800, 1800); }; for (const n of ["pointerup", "pointercancel", "pointerleave"]) me.el.addEventListener(n, up); reel.addEventListener("pointerover", (e) => { over = e.pointerType === "mouse"; }); reel.addEventListener("pointerleave", () => { over = false; });
  me.el.addEventListener("wheel", (e) => { e.preventDefault(); if (!near_.open) rv = clamp(rv + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 2.6, -1800, 1800); }, { passive: false });
  me.key = (e) => { if (near_.key(e)) return; if (e.key === "Escape") me.hide(); if (e.key === "ArrowRight") set(Math.min(last, step + 1)); if (e.key === "ArrowLeft") set(step - 1); }; me.size = () => { size(); words(); near_.size(); }; me.wet = true;
  me.show = (project) => {
    if (me.open) return; p = project; panels = FOLD[p.id] === "panels"; const Z = SIZES.menu[p.id], of = (list, tag, what) => list.map(([w, h], i) => { const s = `/menu/${p.id}-${tag}${tag ? i : i + 1}.webp`; return { i, w, h, r: w / h, name: what ? `${p.name}: ${what}` : p.name, alt: `${p.name}, ${what ? "menu, " + (i ? "page " + i : "cover") : "picture " + (i + 1)}`, s, l: s }; });
    pages = of(Z.pages, "p", "the menu"); pics = of(Z.pics, "", ""); ph = small(); step = 0; come = 0; row = 0; rv = 0; me.fresh = true; el_words(); build(); hang(1); me.el.hidden = false; size(); words(); light.on(true); me.on(q(".go button"));
  };
  const el_words = () => { me.el.setAttribute("aria-label", p.name); q(".say .k").textContent = p.kind; q(".say h2").textContent = p.name; q(".say .l").textContent = p.line; };
  me.hide = (now) => { if (!me.open) return; near_.hide(true); light.on(false); me.off(now); }; const end = me.end; me.end = () => { light.end(); end(); }; me.set = set; Object.defineProperty(me, "step", { get: () => step });
  return me;
}
