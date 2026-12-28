// Somebody you adopted in the gift shop, on a later visit. It comes up to the glass, says hello, swims beside you for a bit and goes about its day.
import * as THREE from "three";
import { place } from "./sea.js"; import { swim, wake } from "../shows/swim.js"; import { mine, met, gone, petOf, swimmer } from "../shows/pets.js";
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function friend(root, scene) {
  const p = mine()[0]; if (!p) return null; const m = swimmer(p.id, 0), L = petOf(p.id).L * 0.92, V = () => new THREE.Vector3(), to = V(), a = V(), was = V(), tag = document.createElement("p"); tag.className = "friend"; tag.innerHTML = "<b></b><span></span>"; tag.firstChild.textContent = p.name; tag.lastChild.textContent = gone(p); tag.setAttribute("role", "status");
  m.scale.set(L * 0.60, L, L); m.v = V(); wake(m, p.id); scene.add(m); let t = 0, wait = 1.6, side = -1, done = false; const me = { m, tag, get t() { return t; } };
  const HELLO = 9.5;
  /** still: nobody is going through a door. next: the door coming up, so it can take the other side */
  me.update = (dt, s, cam, still, next, W, H) => { if (done) return; if (!t) { if (!still || (wait -= dt) > 0) return; side = next ? -next.hs : -1; root.append(tag); }
    if (!still && t < HELLO) t = HELLO; t += dt; const come = ss(0, 2.6, t), off = ss(HELLO, HELLO + 2.6, t), tall = W < H, ahead = 12 - 12 * come + (tall ? 5.2 : 4.4) + off * 7;
    place(s + ahead, side * ((tall ? 1.02 : 2.35) + (1 - come) * 3.4 + off * 4.5) + Math.sin(t * 0.7) * 0.10, (tall ? 0.95 : 0.45) + Math.sin(t * 1.05) * 0.10 + off * 1.2, to); if (t <= dt * 1.5) m.position.copy(to); was.copy(m.position); m.visible = true; m.u.uSeen.value = ss(0.1, 1.5, t) * (1 - ss(HELLO + 1.2, HELLO + 2.8, t));
    // on its way it looks where it goes. beside you, it turns to look in
    const look = come * (1 - off), way = a.set(0, 0, 0); way.copy(cam.position).sub(m.position).normalize().multiplyScalar(0.55).add(was.set(-side * 0.95, 0, -0.25)); if (t <= dt * 1.5) m.h = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z); const gap = m.position.distanceTo(to); swim(m, to, dt, { top: 2.4 + gap * 1.6, hurry: Math.min(1, gap * 0.4) * (1 - look * 0.5), face: way, size: L, tilt: 0.25, turn: 3.6 });
    if (m.u.uPuff) m.u.uPuff.value = ss(3.0, 3.7, t) * (1 - ss(6.0, 7.6, t)) * 0.95;      // so pleased to see you that it shows
    a.copy(m.position); a.y += L * (m.u.uPuff ? 0.20 + 0.14 * m.u.uPuff.value : 0.32); a.project(cam); const w = tag.offsetWidth / 2 + 14, x = Math.max(w, Math.min(W - w, (a.x * 0.5 + 0.5) * W)), y = (0.5 - a.y * 0.5) * H; tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; tag.classList.toggle("on", t > 2.3 && t < HELLO && still);
    if (t > 4 && !me.said) { me.said = true; met(p.id); } if (t > HELLO + 3) { done = true; scene.remove(m); tag.remove(); } };
  me.end = () => { done = true; tag.remove(); }; return me;
}
