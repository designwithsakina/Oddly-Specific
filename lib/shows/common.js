// What the three full-screen places have in common (the logofolio, the wheel and the shoal): small sums, icons, one large picture up close, and spray.
export const calm = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion:reduce)").matches;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt)), ease = (x) => x * x * (3 - 2 * x);
export const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, L = "M14.5 6l-6 6 6 6", R = "M9.5 6l6 6-6 6", X = "M7 7l10 10M17 7L7 17", UP = "M6 14.5l6-6 6 6", DOWN = "M6 9.5l6 6 6-6";
export const phone = () => innerWidth < 760;
export const html = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* A place that opens over the tunnel. It draws only while it is open, keeps the keyboard inside, and gives the focus back when it closes */
export function place(root, id, label, inside) {
  const el = document.createElement("section"); el.id = id; el.className = "show"; el.hidden = true; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", label); el.innerHTML = inside; root.append(el);
  const me = { el, open: false, rest: false, q: (s) => el.querySelector(s), all: (s) => [...el.querySelectorAll(s)], tick: null, key: null, size: null, closed: null }; let raf = 0, last = 0, back = null, wait = 0;
  const run = (n) => { raf = requestAnimationFrame(run); const dt = Math.min(0.05, (n - last) / 1000); last = n; if (!document.hidden && dt > 0 && !me.rest) me.tick?.(dt, n); };
  const key = (e) => { if (!me.open || me.rest) return; if (e.key === "Tab") { const all = me.all("button,a[href]").filter((b) => b.offsetParent && b.tabIndex >= 0), i = all.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation(); all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus(); return; } me.key?.(e); if (["Escape", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", " "].includes(e.key) && !(e.key === " " && e.target.closest?.("button,a"))) e.stopPropagation(); }, size = () => me.open && me.size?.(), wheel = (e) => e.stopPropagation();
  addEventListener("keydown", key, true); addEventListener("resize", size); el.addEventListener("wheel", wheel, { passive: true }); el.addEventListener("touchmove", wheel, { passive: true });
  me.on = (focus) => { clearTimeout(wait); back = document.activeElement; el.hidden = false; me.open = true; el.getBoundingClientRect(); el.classList.add("on"); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(run); focus?.focus({ preventScroll: true, focusVisible: false }); };
  me.off = (now) => { if (!me.open) return; me.open = false; el.classList.remove("on"); const end = () => { el.hidden = true; cancelAnimationFrame(raf); me.closed?.(); }; if (now || calm) end(); else wait = setTimeout(end, 480); if (back?.isConnected) back.focus?.({ preventScroll: true, focusVisible: false }); };
  me.end = () => { cancelAnimationFrame(raf); removeEventListener("keydown", key, true); removeEventListener("resize", size); el.remove(); };
  return me;
}

/* one picture, close up. It grows out of the one you pressed; swipe, arrows or the keys go on to the next */
export function close_up(host) {
  const el = document.createElement("div"); el.className = "near"; el.hidden = true; el.innerHTML = `<div class="shade"></div><figure><img alt="" draggable="false"></figure><div class="cap"><p></p><div class="turn"><button type="button" class="round" aria-label="Previous picture">${arrow(L)}</button><span aria-live="polite"></span><button type="button" class="round" aria-label="Next picture">${arrow(R)}</button></div></div><button type="button" class="round out" aria-label="Close the picture">${arrow(X)}</button>`; host.append(el);
  const q = (s) => el.querySelector(s), fig = q("figure"), im = q("img"), [prev, next] = el.querySelectorAll(".turn button"), out = q(".out"), me = { open: false, now: null }; let list = [], at = null, back = null, turn = 0;
  const room = (p) => { const W = innerWidth, H = innerHeight, m = phone(), aw = W * (m ? 0.92 : 0.82), top = m ? 76 : 40, ah = H - top - (m ? 130 : 110), k = Math.min(aw / p.w, ah / p.h, 1.4), w = p.w * k, h = p.h * k; return { w, h, x: (W - w) / 2, y: top + (ah - h) / 2 }; };
  const seat = (r) => Object.assign(fig.style, { width: r.w + "px", height: r.h + "px", transform: `translate(${r.x}px,${r.y}px)` }), pose = (r) => ({ transform: `translate(${r.x}px,${r.y}px)`, opacity: 1 });
  const from = (r) => { const a = at?.(me.now); return a && { transform: `translate(${a.x + a.w / 2 - r.w / 2}px,${a.y + a.h / 2 - r.h / 2}px) scale(${a.w / r.w},${a.h / r.h})` }; };
  const fill = (p) => { const t = ++turn; me.now = p; im.src = p.s; const l = new Image(); l.src = p.l; l.decode().then(() => { if (t === turn) im.src = p.l; }).catch(() => {}); im.alt = p.alt; q(".cap p").textContent = p.name; q(".turn span").textContent = `${list.indexOf(p) + 1} / ${list.length}`; q(".turn").style.visibility = list.length > 1 ? "" : "hidden"; };
  /** p: the picture. all: its companions. where(p): the box it sits in, so it can grow out of it and go back */
  me.show = (p, all, where) => { if (me.open) return; list = all; at = where; back = document.activeElement; me.open = true; el.hidden = false; fill(p); const r = room(p), f = from(r); seat(r); if (!calm && f) fig.animate([f, pose(r)], { duration: 720, easing: "cubic-bezier(.16,1,.3,1)" }); el.getBoundingClientRect(); el.classList.add("on"); out.focus({ preventScroll: true, focusVisible: false }); };
  me.turn = (n) => { if (!me.open || list.length < 2) return; const p = list[(list.indexOf(me.now) + n + list.length) % list.length]; fill(p); const r = room(p); seat(r); if (!calm) fig.animate([{ transform: `translate(${r.x + n * 90}px,${r.y}px)`, opacity: 0 }, pose(r)], { duration: 520, easing: "cubic-bezier(.16,1,.3,1)" }); };
  me.hide = (now) => { if (!me.open) return; const r = room(me.now), f = from(r), end = () => { el.hidden = true; }; me.open = false; el.classList.remove("on"); if (now || calm || !f) end(); else fig.animate([pose(r), { ...f, opacity: 0.4 }], { duration: 420, easing: "cubic-bezier(.5,0,.2,1)" }).onfinish = () => { if (!me.open) end(); }; if (back?.isConnected) back.focus?.({ preventScroll: true, focusVisible: false }); me.closed?.(); };
  prev.onclick = () => me.turn(-1); next.onclick = () => me.turn(1); out.onclick = () => me.hide(); let sx = null, far = 0; el.addEventListener("pointerdown", (e) => { sx = e.clientX; far = 0; }); el.addEventListener("pointerup", (e) => { if (sx === null || e.target.closest("button")) return; const d = e.clientX - sx; sx = null; far = Math.abs(d); if (far > 40) me.turn(d < 0 ? 1 : -1); }); q(".shade").onclick = () => far < 9 && me.hide();
  me.key = (e) => { if (!me.open) return false; if (e.key === "Escape") me.hide(); if (e.key === "ArrowRight") me.turn(1); if (e.key === "ArrowLeft") me.turn(-1); return true; }; me.size = () => me.open && seat(room(me.now));
  return me;
}

/* the drops a bubble leaves when it pops */
export function spray(host) {
  let air = []; const go = (x, y, r, n = 14) => { if (calm) return; for (let i = 0; i < n; i++) { const el = document.createElement("i"), q = r * (0.03 + Math.random() * 0.07) + 1, a = Math.random() * 6.28, v = r * (0.7 + Math.random() * 2.2); el.className = "drop"; el.style.width = el.style.height = q * 2 + "px"; host.append(el); air.push({ el, x: x + Math.cos(a) * r * 0.9, y: y + Math.sin(a) * r * 0.9, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: q, t: 0, l: 0.8 + Math.random() * 0.8 }); } };
  return { go, clear() { air.forEach((d) => d.el.remove()); air = []; }, tick(dt) { for (let i = air.length; i--;) { const d = air[i]; d.t += dt; if (d.t > d.l) { d.el.remove(); air.splice(i, 1); continue; } d.vx *= Math.exp(-3.4 * dt); d.vy = d.vy * Math.exp(-3.4 * dt) - 150 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.el.style.transform = `translate(${d.x - d.r}px,${d.y - d.r}px)`; d.el.style.opacity = 1 - (d.t / d.l) ** 2; } } };
}
