// The oyster menu. Shut, it floats in the corner and peeks open every few seconds. Pressed, it swims to the sand and its pearls roll out, one for every page.
import { always, rest, wake } from "../rest.js";
import { bead } from "../bead.js";
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const ICON = 112, LIFT = 27, PEEK = 15; // the shut oyster's size, how far it sits above its button's middle, and the last of its stills

export function menu(root, places, { onGo, onOpen, where }) {
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, lite = matchMedia("(pointer:coarse)").matches, mouse = matchMedia("(hover:hover) and (pointer:fine)").matches;
  root.innerHTML = `<canvas class="shell-sea" aria-hidden="true"></canvas><nav class="shell-names" aria-label="Pages"></nav><button type="button" class="shell-pearl" aria-label="Oddly Specific, back to the start" tabindex="-1"></button><button type="button" class="shell-hinge" aria-label="Open menu" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button><div class="shell-small" aria-hidden="true"><div class="shell-lean"><canvas width="300" height="300"></canvas><div class="shell-air"></div></div></div>`;
  const $ = (q) => root.querySelector(q), hinge = $(".shell-hinge"), small = $(".shell-small"), pearl = $(".shell-pearl"), nav = $(".shell-names"), off = [], on = (el, n, f, o) => { el.addEventListener(n, f, o); off.push(() => el.removeEventListener(n, f, o)); };
  let W, H, phone, view = null, making = null, open = false, k = 0, m = 0, o = 0, out = 0, hot = -1, here = 0, gapTo = [], side = "b", seat, S, last = 0, run = false, gone = 0, dead = false, spot = { x: 0, y: 0 }, corner = { x: 0, y: 0 };
  let sea = $(".shell-sea");

  const cursor = bead(root);
  const names = places.map((p, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "shell-name"; b.tabIndex = -1; b.innerHTML = "<span></span>"; b.onpointerenter = (e) => { if (e.pointerType === "mouse") light(i); }; b.onpointerleave = () => light(-1); b.onpointerdown = () => light(i); b.onfocus = () => light(i); b.onblur = () => light(-1); b.onclick = () => choose(i); nav.append(b); return b; });
  const light = (i) => { if (!open) i = -1; hot = i; nav.classList.toggle("some", i >= 0); names.forEach((b, j) => b.classList.toggle("on", j === i)); };
  const mark = () => names.forEach((b, j) => { b.classList.toggle("here", j === here); j === here ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); });
  // its pearl grows and turns dark, then everything goes back into the shell
  const choose = (i) => { if (!open) return; here = i; mark(); setTimeout(() => { show(false); onGo(places[i].id); }, 380); };

  function layout() {
    W = innerWidth; H = innerHeight; phone = W < 820; const edge = Math.max(16, Math.min(32, W * 0.024)); corner = { x: W - edge - 32, y: Math.max(14, Math.min(30, H * 0.026)) + 30 }; let fs, spots, through, near, far, y0, y1, keep, shore; const rAt = (y) => far + (near - far) * Math.max(0, Math.min(1.2, (y - y0) / (y1 - y0)));
    if (phone) { // the oyster lies further off, at the top, and the pearls come towards you over the sand
      S = Math.min(W * 0.78, H * 0.42); seat = { x: W * 0.57, y: H * 0.115 + S * 0.40 }; y0 = seat.y + S * 0.335; y1 = H - Math.max(34, H * 0.05); const gap = (y1 - y0) / 6; fs = Math.min(W * 0.068, gap * 0.48, 30); far = Math.min(gap * 0.17, 10); near = Math.min(gap * 0.36, 22); side = "r"; shore = seat.y + S * 0.10;
      spots = places.map((_, i) => { const y = y0 + gap * i; return { x: W * 0.17 + W * 0.055 * Math.sin(i * 1.25 + 0.4) + (6 - i) * 2.2, y, r: rAt(y) }; }); gapTo = spots.map((p) => p.r + 12); through = [[seat.x, seat.y + S * 0.10], [seat.x - S * 0.24, seat.y + S * 0.19], ...spots.map((p) => [p.x, p.y])]; keep = spots.map((p) => [p.x + p.r, p.y - fs, W, p.y + fs * 0.7]);
    } else {
      const h = Math.min(H, W * 0.62), w = Math.min(W, H * 2.05), at = (x, y) => [W * 0.5 + x * w, H * 0.5 + y * h]; fs = Math.min(W * 0.0205, h * 0.038, 30); S = h * 0.80; seat = { x: W * 0.5 - w * 0.215, y: H * 0.5 + h * 0.055 }; near = h * 0.043; far = h * 0.026; y0 = H * 0.5 + h * 0.100; y1 = H * 0.5 + h * 0.345; side = "b"; shore = seat.y + S * 0.02;
      spots = [[0.110, 0.108], [0.250, 0.096], [0.390, 0.118], [0.345, 0.335], [0.165, 0.345], [-0.035, 0.348], [-0.235, 0.342]].map(([a, b]) => { const [x, y] = at(a, b); return { x, y, r: rAt(y) }; }); gapTo = spots.map((p) => p.r * 0.35 + 5);
      through = [[seat.x + S * 0.06, seat.y + S * 0.09], [seat.x + S * 0.30, seat.y + S * 0.14], [seat.x + S * 0.52, seat.y + S * 0.165], ...spots.slice(0, 3).map((p) => [p.x, p.y]), at(0.440, 0.225), ...spots.slice(3).map((p) => [p.x, p.y])]; keep = spots.map((p) => [p.x - fs * 3.6, p.y - 2, p.x + fs * 3.6, p.y + fs * 2.6]);
    }
    view?.plan({ W, H, S, seat, home: { x: spot.x, y: spot.y - LIFT }, icon: ICON, spots, rAt, shore, keep, through, bead: near });
    root.style.setProperty("--fs", fs + "px"); root.style.setProperty("--hit", near * 2 + 16 + "px"); names.forEach((b, i) => { b.dataset.side = side; b.firstChild.innerHTML = !phone && places[i].id === "designer" ? "Know Your<br>Designer" : places[i].name; });
    const r = S * 0.122; Object.assign(pearl.style, { width: r * 2 + "px", height: r * 2 + "px", transform: `translate(${seat.x - r}px,${seat.y + S * 0.012 - r}px)` });
  }
  const put = (x, y) => { spot = { x: Math.max(44, Math.min(innerWidth - 44, x)), y: Math.max(50, Math.min(innerHeight - 24, y)) }; const p = open ? corner : spot; hinge.style.transform = `translate(${p.x}px,${p.y}px)`; small.style.transform = `translate(${spot.x}px,${spot.y}px)`; };
  const settle = () => { layout(); let p = corner; if (mouse) try { const q = JSON.parse(sessionStorage.getItem("shell") || "null"); if (q) p = { x: q.x * W, y: q.y * H }; } catch {} put(p.x, p.y); layout(); if (view && o <= 0) view.draw(0, 0, 0, -1, here); };

  // the 3D is only made when it is first needed, and on a phone it is let go of again after every visit
  const make = () => (making ||= import("./pearls.js").then(async ({ pearls }) => { if (dead) return; view = pearls(sea, { count: places.length, lite, calm }); layout(); await view.ready; if (dead || !view) return; view.draw(0, 0.5, 0, -1, here); view.draw(0, 0, 0, -1, here); }).catch((e) => { console.warn(e); making = null; }));
  const drop = () => { if (!view || open || k > 0) return; view.end(); view = making = null; const c = sea.cloneNode(); sea.replaceWith(c); sea = c; };

  async function show(to) {
    if (to === open) return; open = to; onOpen?.(to); cursor.on(to); light(-1); clearTimeout(gone);
    root.toggleAttribute("data-open", to); hinge.setAttribute("aria-expanded", to); hinge.setAttribute("aria-label", to ? "Close menu" : "Open menu"); names.forEach((b) => (b.tabIndex = to ? 0 : -1)); pearl.tabIndex = to ? 0 : -1; put(spot.x, spot.y);
    if (to) { here = Math.max(0, places.findIndex((p) => p.id === where())); mark(); shell.met = true; shell.rest(); if (!view) shell.move(PEEK); await make(); if (!open || !view) return; layout(); view.crack = shell.f / PEEK; } else wake();
    if (!run && view) { run = true; last = performance.now(); always(tick); } else if (!to && !run) shell.wake();
  }
  function step(dt) { // k: the oyster, m: the pearls, both as time from 0 to 1
    k = Math.max(0, Math.min(1, k + (open ? dt / 1.25 : m > 0.35 ? 0 : -dt / 0.75))); m = Math.max(0, Math.min(1, m + (open ? (k > 0.60 ? dt / 1.7 : 0) : -dt / 0.55))); if (calm) k = m = open ? 1 : 0;
    o = open ? 1 - (1 - k) ** 2 : k * k * (3 - 2 * k); out = open ? 1 - (1 - m) ** 2.4 : m * m; view.draw(dt, o, out, hot, here); sea.style.opacity = ss(0, 0.05, o); small.style.opacity = 1 - ss(0.01, 0.10, o); if (open && k >= 1) rest();
    names.forEach((b, i) => { const p = view.where[i]; if (!p) return; const r = view.spotR(i), big = p.big || 1; b.classList.toggle("in", !!p.in && (open || m > 0.6)); b.style.transform = side === "r" ? `translate(${p.x + gapTo[i] + r * (big - 1)}px,${p.y - r * 0.86 * big - (p.lift || 0) * 0.6}px) translate(0,-50%)` : `translate(${p.x}px,${p.y + gapTo[i]}px) translate(-50%,0)`; });
  }
  function tick(now) { if (dead || !view) { run = false; return; } const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; if (!document.hidden) step(dt); if (open || k > 0) return always(tick); run = false; sea.style.opacity = 0; small.style.opacity = 1; shell.wake(); gone = setTimeout(drop, lite ? 900 : 25000); }

  // The shut oyster. Every few seconds it opens a crack: light, a glimpse of the dark pearl, a few bubbles. Under a mouse it stays open. 16 stills on one sheet, drawn only when the still changes
  const shell = (() => {
    const x = small.querySelector("canvas").getContext("2d"), air = $(".shell-air"), img = new Image(); let f = 0, v = 0, to = 0, shown = -1, going = false, over = false, wait = 0, t0 = 0, later = [];
    const put = () => { const i = Math.max(0, Math.min(PEEK, Math.round(f))); if (i === shown || !img.naturalWidth) return; shown = i; x.clearRect(0, 0, 300, 300); x.drawImage(img, (i % 4) * 300, (i >> 2) * 300, 300, 300, 0, 0, 300, 300); small.style.setProperty("--lit", (i / PEEK).toFixed(2)); };
    const go = (now) => { const dt = Math.max(0, Math.min(0.04, (now - t0) / 1000)); t0 = now; v += ((to - f) * 70 - v * 10.5) * dt; f += v * dt; put(); if (Math.abs(to - f) > 0.05 || Math.abs(v) > 0.3) always(go); else { f = to; v = 0; put(); going = false; } };
    const move = (a) => { to = a; if (calm) { f = a; put(); return; } if (!going) { going = true; t0 = performance.now(); always(go); } };
    const breathe = () => { for (let i = 0; i < 4; i++) { const b = document.createElement("i"), s = 5 + Math.random() * 7; b.style.cssText = `width:${s}px;height:${s}px;left:${-24 + Math.random() * 48}px;--w:${(Math.random() * 16 - 8).toFixed(1)}px;animation-delay:${(0.12 + i * 0.16).toFixed(2)}s;animation-duration:${(1.5 + Math.random() * 0.7).toFixed(2)}s`; b.onanimationend = () => b.remove(); air.append(b); } };
    const then = (ms, a) => later.push(setTimeout(() => { if (!over && !open) move(a); }, ms)), still = () => { later.forEach(clearTimeout); later = []; };
    const next = (ms) => { clearTimeout(wait); if (calm) return; wait = setTimeout(() => { if (open || dead) return; if (document.hidden || getComputedStyle(root).opacity < 0.5) return next(1500); if (!over) { still(); move(12); breathe(); then(850, 3); then(1200, 9); then(1750, 0); } next(me.met ? 7500 : 4200); }, ms); };
    const me = { met: false, get f() { return f; }, rest() { clearTimeout(wait); still(); over = false; }, wake() { f = to = v = 0; put(); next(2500); }, move, enter() { if (open) return; over = true; still(); move(PEEK); if (!calm) breathe(); }, leave() { over = false; if (!open) move(0); }, end() { clearTimeout(wait); still(); } };
    img.onload = () => { put(); next(1100); }; img.src = root.dataset.icon || "/shell/peek.webp"; return me;
  })();

  /* with a mouse the shut one can be carried anywhere, and stays there */
  let d = null; on(hinge, "pointerenter", (e) => { if (e.pointerType === "mouse") { shell.enter(); make(); } }); on(hinge, "pointerleave", () => shell.leave());
  on(hinge, "pointerdown", (e) => { if (open || !mouse || e.button) return; d = { dx: e.clientX - spot.x, dy: e.clientY - spot.y, x: e.clientX, y: e.clientY, far: false }; hinge.setPointerCapture(e.pointerId); });
  on(hinge, "pointermove", (e) => { if (!d) return; if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) { d.far = true; root.classList.add("carried"); } if (!d.far) return; const was = spot.x; put(e.clientX - d.dx, e.clientY - d.dy); root.style.setProperty("--lean", `${Math.max(-26, Math.min(26, (spot.x - was) * 2.2))}deg`); });
  const up = () => { if (!d) return; if (d.far) { root.classList.remove("carried"); root.style.setProperty("--lean", "0deg"); try { sessionStorage.setItem("shell", JSON.stringify({ x: spot.x / innerWidth, y: spot.y / innerHeight })); } catch {} setTimeout(() => { d = null; }, 0); } else d = null; }; on(hinge, "pointerup", up); on(hinge, "pointercancel", up);
  on(hinge, "click", () => { if (!d?.far) show(!open); }); on(pearl, "click", () => { const i = places.findIndex((p) => p.id === "home"); choose(i); });
  on(root, "click", (e) => { if (open && !e.target.closest("button")) show(false); });
  on(window, "keydown", (e) => { if (open && e.key === "Escape") { e.stopPropagation(); show(false); hinge.focus(); } }, true);
  const hold = (e) => { if (open) { e.preventDefault(); e.stopPropagation(); } }; on(window, "wheel", hold, { capture: true, passive: false }); on(window, "touchmove", hold, { capture: true, passive: false }); // the page holds still while the menu is open
  on(window, "resize", settle); settle(); const soon = setTimeout(() => { import("./pearls.js"); for (const f of ["/shell/sand.jpg", "/shell/sea.jpg", "/shell/logo.webp", "/reef/shin.webp", "/reef/shout.webp", "/opening/ripples.webp"]) new Image().src = f; }, 6000);
  window.__shell = { get s() { return { o, out, k, m, open }; }, light, get view() { return view; } };
  return { show, end() { dead = true; cursor.end(); wake(); clearTimeout(soon); clearTimeout(gone); shell.end(); off.forEach((f) => f()); view?.end(); view = null; root.innerHTML = ""; } };
}
