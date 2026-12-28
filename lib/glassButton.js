// The site's glass button for the scenes made in plain JS: travelling light, a glow that tracks the cursor, letters that scramble.
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+~`{}|[]\\:\";'<>?,./";
export function button(el, text) {
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  el.className = "glass-btn-sound-styled"; el.innerHTML = '<span class="glass-btn-border-wrap"><span class="glass-btn-border-light"></span></span><span class="glass-btn-sound-content"><span class="glass-btn-sound-text" aria-hidden="true"></span></span>'; const t = el.querySelector(".glass-btn-sound-text"); let to = "", id = 0;
  const run = () => { cancelAnimationFrame(id); if (calm) { t.textContent = to; return; } const q = [...to].map((c) => { const s = Math.floor(Math.random() * 12.5); return { c, s, e: s + Math.floor(Math.random() * 12.5) + 5 }; }); let f = 0; const go = () => { t.textContent = q.map((o) => (f >= o.e || o.c == " " ? o.c : f >= o.s ? CHARS[Math.random() * CHARS.length | 0] : o.c)).join(""); if (f++ < 32) id = requestAnimationFrame(go); }; go(); };
  el.onmousemove = (e) => { const r = el.getBoundingClientRect(); el.style.setProperty("--mouse-x", e.clientX - r.left + "px"); el.style.setProperty("--mouse-y", e.clientY - r.top + "px"); }; el.addEventListener("mouseenter", run); el.addEventListener("mouseleave", run);
  const set = (x) => { x = x.toUpperCase(); if (x === to) return; cancelAnimationFrame(id); to = x; el.setAttribute("aria-label", x.replace(/[→←↓↗]/g, "").trim().toLowerCase()); t.style.minWidth = x.length * 0.98 + "em"; t.textContent = x; }; set(text); return { set };
}
