// The aquarium tunnel, moved in from its own page. It lives in one element of the site and only draws while it can be seen.
import * as THREE from "three";
import { opening, quiet, travelling } from "@/lib/state";
import { world, place, yaw, time, eye, film, sea as pictures, run, mark, WATER, COMMON, LITE, WEAK, GAP, SLOTS, LAP } from "./sea.js";
import { Jellyfish } from "./jelly.js";
import { animals } from "./animals.js";
import { doors, ROOMS } from "./doors.js";
import { Room } from "./room.js";
import { button } from "../glassButton.js";
import { bead } from "../bead.js";
import { viewer } from "./viewer.js";
import { bubbles as rush } from "./bubbles.js";
import { display, sans } from "../type.js";

export function tunnel(root, { onUp, onServices }) {
let live = false, seen = false; const off = [], bind = (el, name, f, o) => { el.addEventListener(name, f, o); off.push(() => el.removeEventListener(name, f, o)); }, on = (el, name, f, o) => bind(el, name, (e) => { if (live && !view.open) f(e); }, o), kit = {}, view = viewer(root, kit);
const $ = (i) => root.querySelector("#" + i), calm = matchMedia("(prefers-reduced-motion:reduce)").matches, phone = Math.min(innerWidth, innerHeight) < 600, V = () => new THREE.Vector3(), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = (x) => x * x * (3 - 2 * x), damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));

const gl = new THREE.WebGLRenderer({ canvas: $("sea"), antialias: true, powerPreference: "high-performance" }); gl.debug.checkShaderErrors = !!window.__check; gl.autoClear = false; gl.info.autoReset = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, 0.05, 120); let W, H, best = Math.min(devicePixelRatio || 1, WEAK ? 1.5 : LITE ? 2 : 1.5), dpr = best;
const sea = world(phone), life = animals(phone), hatch = doors(), room = new Room(gl, phone); scene.add(sea.group, life.group, hatch.group);

// light for the metal: the same footage wrapped around it, so steel reflects the real water
const reflect = () => { const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ...COMMON }, vertexShader: "varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: WATER + "varying vec3 d; void main(){ vec3 n=normalize(d); vec3 f=n; if(f.z>0.) f.z=-f.z; vec3 c=sky(f); c=c*c; c+=vec3(3.4,4.2,4.4)*smoothstep(.62,.95,n.y); c+=vec3(.10,.22,.26)*smoothstep(-.1,-.7,n.y); c+=vec3(2.2,2.7,2.9)*smoothstep(.95,.99,dot(n,normalize(vec3(-.55,.55,.62)))); gl_FragColor=vec4(c,1.); }" }))); const pm = new THREE.PMREMGenerator(gl); scene.environment?.dispose(); scene.environment = pm.fromScene(env, 0.015).texture; pm.dispose(); };
reflect(); pictures.ready = reflect; if (film.value.image) reflect();
Object.assign(kit, { gl, phone, env: () => scene.environment }); let shop = null; // the gift shop is drawn here, over the room's water
// if you adopted a fish on an earlier visit, it is somewhere out here (friend.js, fetched only then)
let pal = null; try { if (localStorage.getItem("oddly-pets")) import("./friend.js").then((m) => { pal = m.friend(root, scene); }).catch(() => {}); } catch {}
const sun = new THREE.DirectionalLight(0xcdf2ff, 2.2); scene.add(sun, sun.target);

// the Services jellyfish. She is drawn on her own, with a camera that follows her, and hung in the tunnel by the way out
const JS = WEAK ? 512 : 768, js = new THREE.Scene(), jc = new THREE.PerspectiveCamera(30, 1, 0.1, 50), jt = new THREE.WebGLRenderTarget(JS, JS, { samples: LITE ? 2 : 4 }), jelly = new Jellyfish(phone ? { tentacles: 34 } : {}), flow = { x: 0, y: 0 }; js.add(jelly.group); jelly.scale = 0.62; jelly.home = { x: 0, y: -0.1, rx: 1.15, ry: 0.26 };
{ const still = jelly.water; jelly.water = (x, y, z, o) => { still(x, y, z, o); o.x -= flow.x; o.y -= flow.y; };  }      // water streams past her as she travels, so everything trails behind
const jm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { map: { value: jt.texture }, uA: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  // a touch softer and bluer than in Services, so she sits in this daylight water
  fragmentShader: "varying vec2 u; uniform sampler2D map; uniform float uA; void main(){ vec2 e=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(1.),vec2(.88),u); vec3 c=texture2D(map,u).rgb*e.x*e.y; float l=dot(c,vec3(.3,.5,.2)); c=mix(c,vec3(l)*vec3(.80,1.02,1.12),.28); gl_FragColor=vec4(c*uA*.92,clamp(l*.55,0.,.5)*uA); }" })); jm.renderOrder = 8.8; jm.visible = false; jm.frustumCulled = false; scene.add(jm);

const size = () => { W = innerWidth; H = innerHeight; gl.setPixelRatio(dpr); gl.setSize(W, H, false); cam.aspect = room.cam.aspect = W / H; cam.fov = W < H ? 74 : 55; cam.updateProjectionMatrix(); room.cam.updateProjectionMatrix(); sea.points.material.uniforms.uPx.value = dpr * H / 900; sea.glass(gl); };
let stale = false; bind(window, "resize", () => { if (innerWidth !== W || innerHeight !== H) stale = true; }); size();      // resized just before the next frame is drawn, never after, so nothing blinks
// if the graphics chip drops it, come back lighter instead of staying black
$("sea").addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (seen) try { sessionStorage.setItem("tunnel-weak", "1"); } catch {} });      // components/Tunnel.tsx starts it again in place

/* where we are */
const st = { mode: "glide", soft: 0, s: 0, v: 0, push: 0, t: 0, T: 0, door: null, hot: null, near: null, mx: 0, my: 0, ask: 0, over: 0, passed: null }, ptr = { x: 0, y: 0 }, cur = { x: 9, y: 9, on: false, speed: 0 };
const pose = { p: V(), q: new THREE.Quaternion() }, from = { p: V(), q: new THREE.Quaternion() }, look = V(), a = V(), b = V(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), q0 = new THREE.Quaternion();
const glidePose = (dt) => {
  st.mx = damp(st.mx, ptr.x, 2.4, dt); st.my = damp(st.my, ptr.y, 2.4, dt); place(st.s, st.mx * 0.32, -0.12 + st.my * 0.16 + Math.sin(st.T * 0.55) * 0.035, pose.p); place(st.s + 7, st.mx * (W < H ? 1.6 : 2.3), 0.12 + st.my * 1.1, look);
  if (W < H && st.near) { const d = st.near.s - st.s, k = ease(clamp(1 - Math.abs(d - 4.2) / 3.4, 0, 1)) * 0.75; look.lerp(st.near.position, k); }     // on a phone the view turns to each door as it comes up
  M.lookAt(pose.p, look, UP); pose.q.setFromRotationMatrix(M); q0.setFromAxisAngle(a.set(0, 0, 1), -st.mx * 0.025 + clamp(st.v, -9, 9) * 0.002 * Math.sin(st.T * 0.8)); pose.q.multiply(q0);
};

/* going through a door and back, and out with the jellyfish */
// the manta takes you along the tunnel, and waits outside. Behind every portal the cursor is the bead of light
const light = bead(root), veil = $("veil"), set = (m) => { st.mode = m; st.t = 0; root.dataset.mode = m; light.on(m == "room"); root.classList.remove("point"); };
const enter = (d) => { if (st.mode != "glide" || !d) return; if (d.exit) return follow(); st.door = d; if (ROOMS[d.i].show) view.ready(ROOMS[d.i].show); from.p.copy(cam.position); from.q.copy(cam.quaternion); d.want = 1; st.push = st.v = 0; root.classList.toggle("shopping", !!ROOMS[d.i].show); set("enter"); bubbles(); $("say").textContent = "Opening " + ROOMS[d.i].name; };
const leave = () => { if (st.mode != "room") return; view.side?.live && (shop = view.side); set("leave"); };
const follow = () => { if (st.mode != "glide") return; window.dispatchEvent(new Event("services-wake")); from.p.copy(cam.position); from.q.copy(cam.quaternion); if (!jm.visible || !hatch.all[ROOMS.length].visible || jm.dist > 9) { place(st.s + 4.6, -1.75, 0.25, jm.home ||= V()); jm.free = true; } st.push = st.v = 0; set("follow"); bubbles(); $("say").textContent = "Following the jellyfish to Services"; };
const again = () => { st.s = 0; st.soft = 0; st.hot = null; st.passed = null; st.ask = 0; jm.free = false; set("glide"); root.classList.remove("done", "shopping"); shop = null; };
$("back").onclick = leave; $("dive").onclick = follow; $("go").onclick = () => enter(st.near); $("yes").onclick = follow; $("no").onclick = () => pass();
// she has been asked past: carry on gliding, and don't ask again until the next lap
const pass = () => { st.passed = hatch.all[ROOMS.length].slot; st.ask = st.over = 0; st.push = 3.2; $("say").textContent = "Gliding on. The doors come round again."; };
// from the menu: straight to any door
const jump = (s, then) => { st.jv = st.mode == "glide" ? 0 : 1; st.to = s; st.then = then; if (st.door) { st.door.want = 0; st.door = null; } root.classList.remove("done"); st.push = st.v = 0; set("jump"); };
const lapS = () => Math.floor(st.s / LAP) * LAP;

/* input */
bind(root, "pointermove", (e) => { if (!view.side?.live && !view.side?.wet) return; stir(e); if (e.pointerType == "mouse") { const [x, y] = at(e); ptr.x = x; ptr.y = y; } });
const stir = (e) => { const p = room.water.p; p.x = e.clientX / innerWidth; p.y = 1 - e.clientY / innerHeight; };
const at = (e) => { const x = e.clientX / W * 2 - 1, y = 1 - e.clientY / H * 2; return [x, y]; }; let stamp = 0, down = null;
on(window, "pointermove", (e) => { stir(e); const [x, y] = at(e), dt = Math.max(0.008, (e.timeStamp - stamp) / 1000); stamp = e.timeStamp; if (cur.on && dt < 0.2) cur.speed = Math.min(3, Math.max(cur.speed, Math.hypot((x - cur.x) * W / H, y - cur.y) / dt * 0.35)); cur.x = x; cur.y = y; cur.on = true; if (e.pointerType == "mouse") { ptr.x = x; ptr.y = y; }
  if (down) { const dy = down.y - e.clientY; down.y = e.clientY; down.far = Math.max(down.far, Math.hypot(e.clientX - down.x0, e.clientY - down.y0)); if (down.far > 7) nudge(dy * (e.pointerType == "mouse" ? 1.6 : 3.2)); } });
on(document.documentElement, "pointerleave", () => { cur.on = false; room.hover = null; ptr.x = ptr.y = 0; });
on($("sea"), "pointerdown", (e) => { if (e.pointerType != "mouse") room.water.p.hasLast = false; stir(e); down = { y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, far: 0 }; const [x, y] = at(e); cur.x = x; cur.y = y; cur.on = true; cur.speed = Math.max(cur.speed, 0.6); });
on(window, "pointerup", (e) => { const tap = down && down.far < (e.timeStamp - down.t < 350 ? 26 : 12); down = null; if (e.pointerType != "mouse") cur.on = false; if (tap && e.target == $("sea")) { const [x, y] = at(e); if (st.mode == "glide") { if (overJelly(x, y)) follow(); else enter(hatch.pick({ x, y }, cam)); } else if (st.mode == "room") { const c = room.pick({ x, y }); if (e.pointerType == "mouse") room.hover = c; if (c?.p.pics) view.show(c.p, room.rect(c, W, H)); } } }); on(window, "pointercancel", () => { down = null; cur.on = false; });
let upward = 0; const nudge = (px) => { if (st.mode == "glide" && st.s < 1.4 && px < 0 && st.T > 1) { upward -= px; if (upward > 90) { upward = 0; onUp(); } return; } upward = 0; if (st.mode == "glide" && st.ask) { if (px > 0 && st.ask > 0.9 && (st.over += px) > 320) return pass(); if (px > 0) return; } if (st.mode == "glide") st.push = clamp(st.push + px * 0.011, -13, 15); else if (st.mode == "room") room.scroll += px * 0.0011; };
on(window, "wheel", (e) => { e.preventDefault(); nudge(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160)); }, { passive: false });
on(window, "keydown", (e) => { if (e.key == "Escape") return leave(); if (menuOpen()) return; if (e.target.closest?.("button,a,[role=link]")) return; const k = { ArrowDown: 1, ArrowRight: 1, PageDown: 3, ArrowUp: -1, ArrowLeft: -1, PageUp: -3 }[e.key]; if (k) { e.preventDefault(); nudge(k * 130); } });
const overJelly = (x, y) => { if (!jm.visible || jm.dist > 13) return false; a.copy(jm.position).project(cam); return a.z < 1 && Math.hypot((a.x - x) * W / H, a.y - y) < 1.25 / jm.dist; };

/* bubbles when you push through */
const air = rush(gl, { few: phone }), bubbles = () => { if (!calm) air.go(W, H); };

/* words */
let said = "", shown = ""; const put = (k, a, b, c, d) => { $(k + "k").textContent = a; $(k + "t").textContent = b; $(k + "r").textContent = c; $(k + "l").textContent = d; };
const words = () => {
  if (st.mode == "room") { const h = (room.hover || room.read)?.p, k = "r" + st.door.i + (h ? h.id + h.name : ""); if (k !== shown) { const first = !shown; shown = k; const R = ROOMS[st.door.i]; if (!first && !calm) for (const x of ["rk", "rt", "rr", "rl"]) $(x).animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 460, easing: "cubic-bezier(.16,1,.3,1)" }); h ? put("r", R.name, h.name, h.kind, h.line) : put("r", `Door ${st.door.i + 1} of ${ROOMS.length}`, R.name, R.kind, R.line); } return; }
  const n = st.near, k = n ? n.slot + "" : "-"; if (k === said) return; said = k; const box = $("hud"); if (!n || n.exit) { box.classList.remove("on"); return; } box.classList.add("on");
  const R = ROOMS[n.i]; put("h", `Door ${n.i + 1} of ${ROOMS.length}`, R.name, R.kind, R.line);
};

button($("go"), "Swim in  →"); button($("yes"), "Follow the jellyfish  →"); button($("no"), "Keep scrolling  ↓");
const menuOpen = () => false; button($("dive"), "What we can do for you  →"); button($("back"), "←  Back to the tunnel");

const step = (dt) => {
  st.T += dt; st.t += dt; time.value = st.T; cur.speed *= Math.exp(-dt * 4);
  if (st.mode == "room") { room.quiet = !!view.side?.wet && view.side.open; room.update(dt, st.T, ptr, W < H); if (view.side?.live) (shop = view.side).frame(dt); if (cur.on && !down && matchMedia("(hover:hover)").matches) { room.hover = room.pick(cur); root.classList.toggle("point", !!room.hover?.p.pics); } veil.style.opacity = 1 - ease(clamp(st.t / 0.7, 0, 1)); return; }
  if (st.mode == "glide") {
    st.push *= Math.exp(-dt * 1.9); const slow = st.near ? 0.62 : 1, base = (calm ? 0.35 : 1.15) * slow * (st.hot ? 0.35 : 1); st.v = damp(st.v, base * (st.push < -0.4 ? 0 : 1) + st.push, 5, dt); 
    { // the glide eases to a stop as the jellyfish arrives, and waits for an answer
      const e = hatch.all[ROOMS.length], left = e.s - 5 - st.s; if (e.slot !== null && st.passed !== e.slot && left > -0.6 && left < 9) { st.v = Math.min(st.v, Math.max(0, left * 0.95)); if (left < 0.75) st.ask += dt; else if (left > 1.8) st.ask = st.over = 0; } else st.ask = st.over = 0; st.over = Math.max(0, st.over - dt * 60); }
    st.s = Math.max(0, st.s + st.v * dt);
  }
  const jumping = st.mode == "jump"; if (jumping && st.t > 0.45) { st.s = st.to; const f = st.then; set("glide"); if (f) st.after = f; }
  if (st.after && st.mode == "glide" && st.t > 1.0) { const f = st.after; st.after = null; f(); }
  root.classList.toggle("ask", st.mode == "glide" && st.ask > 0.35);
  eye.value = st.s; st.near = null; let best = 99; for (const d of hatch.all) { const q = d.s - st.s; if (d.slot !== null && q > 1.2 && q < 7 && q < best) { best = q; st.near = d; } }
  st.hot = null; if (st.mode == "glide" && cur.on && !down) st.hot = hatch.pick(cur, cam); if (st.mode == "enter") st.hot = st.door; const oj = st.mode == "glide" && cur.on && overJelly(cur.x, cur.y); if (oj) st.hot = hatch.all[ROOMS.length]; root.classList.toggle("point", !!st.hot);
  glidePose(dt); let v = jumping ? Math.max(st.jv, ease(clamp(st.t / 0.4, 0, 1))) : 0;
  if (st.mode == "glide") { cam.position.copy(pose.p); cam.quaternion.copy(pose.q); v = root.classList.contains("done") ? 0 : 1 - ease(clamp(st.t / 0.9, 0, 1)); if (st.T < 1) v = 1 - ease(clamp(st.T, 0, 1)); }
  else if (st.mode == "enter" || st.mode == "leave") {
    const d = st.door, out = st.mode == "leave", k = out ? 1 - clamp((st.t - 0.45) / 1.7, 0, 1) : clamp(st.t / 2.1, 0, 1), e = out ? ease(k) : k * k * (3 - 2 * k) * 0.55 + k * k * k * 0.45;
    if (out && st.t < 0.45) { room.update(dt, st.T, ptr, W < H); shop?.frame(dt); veil.style.opacity = ease(st.t / 0.45); return; }
    a.copy(d.position).addScaledVector(d.normal, 1.5); b.copy(d.position).addScaledVector(d.normal, -1.0); const p0 = out ? pose.p : from.p, w1 = 2 * e * (1 - e), w0 = (1 - e) * (1 - e), w2 = e * e; a.multiplyScalar(2).addScaledVector(p0, -0.5).addScaledVector(b, -0.5); cam.position.set(0, 0, 0).addScaledVector(p0, w0).addScaledVector(a, w1).addScaledVector(b, w2);
    M.lookAt(d.position, b, UP); q0.setFromRotationMatrix(M); cam.quaternion.copy(out ? pose.q : from.q).slerp(q0, ease(clamp(e * 1.7, 0, 1))); v = out ? ease(clamp((k - 0.62) / 0.3, 0, 1)) : ease(clamp((k - 0.76) / 0.2, 0, 1));
    if (!out && k >= 1) { room.hover = null; const R = ROOMS[d.i]; R.show ? room.empty() : room.open(R); shown = ""; if (R.show) view.show({ show: R.show, name: R.name, done: leave }); room.update(0.016, st.T, ptr, W < H); set("room"); $("say").textContent = ROOMS[d.i].name; }
    if (out && k <= 0.35) d.want = 0; if (out && k <= 0) { st.door = shop = null; root.classList.remove("shopping"); set("glide"); st.t = 9; }
  }
  /* jellyfish: she swims in from the left, through the open hatch, as you come near */
  const ex = hatch.all[ROOMS.length]; let jx = 0; if (st.mode == "follow" || st.mode == "end") { const k = st.mode == "end" ? 1 : clamp(st.t / 4.2, 0, 1); jx = k; st.soft = ease(clamp((k - 0.52) / 0.46, 0, 1));
      const c = jm.start ||= V(); if (st.t <= dt * 1.5) c.copy(jm.free ? jm.home : jm.position); jm.position.copy(c); if (jm.free) { place(st.s + 11, 0.05, 0.1, b); jm.position.lerp(b, 1 - (1 - k) ** 2); } else { b.copy(ex.position).addScaledVector(ex.normal, 0.9); const e1 = ease(clamp(k * 1.9, 0, 1)), e2 = ease(clamp((k - 0.4) / 0.6, 0, 1)); jm.position.lerp(b, e1); b.copy(ex.position).addScaledVector(ex.normal, -1.5); jm.position.lerp(b, e2); } jm.visible = true;
      a.copy(jm.position).sub(from.p); const L = a.length(); if (jm.free) cam.position.copy(from.p).addScaledVector(a.normalize(), Math.max(0, ease(k) * (L - 2.3))); else { const e = ease(clamp((k - 0.12) / 0.88, 0, 1)); a.copy(ex.position).addScaledVector(ex.normal, 1.9); cam.position.copy(from.p).lerp(a, ease(clamp(e * 1.6, 0, 1))); b.copy(ex.position).addScaledVector(ex.normal, 0.1); cam.position.lerp(b, e * e * e); } M.lookAt(cam.position, jm.position, UP); q0.setFromRotationMatrix(M); cam.quaternion.copy(from.q).slerp(q0, ease(clamp(k * 2.2, 0, 1))); if (k >= 1 && st.mode == "follow") { set("end"); $("say").textContent = "Services"; onServices(); } }
  else {
    const near = ex.s - st.s; jm.start = null; jm.free = false; if (jm.slot !== ex.slot || near > 16) { jm.slot = ex.slot; jm.k = 0; }
    if (near < 12.5 && near > -3) jm.k = Math.min(1, jm.k + dt / 6 * (1 + Math.max(0, 6.5 - near) * 0.3)); const e = 1 - (1 - jm.k) ** 2.2;
    a.copy(ex.position).addScaledVector(ex.normal, -1.25); b.copy(ex.position).addScaledVector(ex.normal, 0.75); place(ex.s - 1.5, ex.hs * 0.42, 0.14, look); const i = 1 - e; jm.position.set(0, 0, 0).addScaledVector(a, i * i).addScaledVector(b, 2 * i * e).addScaledVector(look, e * e); jm.position.y += Math.sin(st.T * 0.4) * 0.06 * e;
    if (st.ask) { const w = Math.max(0, Math.sin(st.ask * 0.95 - 0.6)) ** 2 * Math.min(1, st.ask / 2); jm.position.lerp(b, w * 0.34); jm.call = w; } else jm.call = 0;      // while she waits she drifts towards the opening and back, asking you along
    jm.visible = ex.visible && ex.slot !== null && jm.k > 0 && near > -3;
  }
  jm.dist = jm.position.distanceTo(cam.position); if (jm.visible) {
    const out = st.mode == "follow" || st.mode == "end", since = st.mode == "end" ? 9 : st.t, grow = out ? (jm.free ? Math.min(1, since / 0.9) : 1 - 0.32 * ease(clamp(since / 2.4, 0, 1))) : 0.5 + 0.5 * ease(clamp(jm.k * 1.7, 0, 1)); jm.quaternion.copy(cam.quaternion); jm.scale.setScalar(2.75 * grow);
    // how she is moving across the view, handed to her own water and to the way she leans
    b.copy(jm.position).sub(jm.was ||= jm.position.clone()); jm.was.copy(jm.position); if (b.length() < 0.5) { const sc = 3.97 / jm.scale.x / Math.max(dt, 0.004), r = a.setFromMatrixColumn(cam.matrixWorld, 0), vx = clamp(b.dot(r) * sc, -1.3, 1.3); flow.x = damp(flow.x, vx, 3, dt); flow.y = damp(flow.y, clamp(b.y * sc, -0.8, 0.8), 3, dt); } else flow.x = flow.y = 0;
    { const t = jelly.t; jelly.home.x = clamp(flow.x * 2.4, -0.95, 0.95) + Math.sin(t * 0.46) * 0.85 + Math.sin(t * 0.21 + 1.3) * 0.4; jelly.home.y = -0.1 + Math.sin(t * 0.33 + 0.6) * 0.3; jelly.vel.x += clamp((jelly.home.x - jelly.pos.x) * 0.8, -0.55, 0.55) * dt; } /* she wanders as she does in Services, and her camera goes with her: she leans into every turn and everything trails behind */ jelly.rate = 1.1 + Math.min(0.8, Math.abs(flow.x) * 0.9); jelly.update(dt, null); jc.position.set(damp(jc.position.x, jelly.pos.x + flow.x * -0.12, 5, dt), damp(jc.position.y, jelly.pos.y - 0.52, 5, dt), 7.4);
    jm.material.uniforms.uA.value = Math.exp(-jm.dist * 0.05) * clamp((jm.dist - 0.5) / 1.2, 0, 1) * (1 + (jm.call || 0) * 0.22) * (out ? Math.min(1, jm.free ? since / 0.8 : 1) : ease(clamp(jm.k * 4, 0, 1))); }
  cam.updateMatrixWorld(); sea.update(st.s, cam); hatch.update(dt, st.s, st.hot); life.update(dt, st.s, cam, cur); sun.position.copy(cam.position).add(a.set(-3, 9, 4)); sun.target.position.copy(cam.position); veil.style.opacity = v; if (v < 0.5) pal?.update(dt, st.s, cam, st.mode == "glide" && !root.classList.contains("ask"), st.near, W, H);
};
const render = () => {
  gl.info.reset(); gl.setRenderTarget(null); gl.clear();
  if (st.mode == "room" || (st.mode == "leave" && st.t < 0.45)) { gl.render(room.scene, room.cam); if (shop) { gl.clearDepth(); gl.render(shop.scene, shop.cam); } return; }
  if (jm.visible && jm.dist < 30) { gl.setRenderTarget(jt); gl.setClearColor(0, 0); gl.clear(); gl.render(js, jc); gl.setRenderTarget(null); }
  gl.render(scene, cam);
};
// a picture of one part of the view, drawn again at its own size. everything goes back before the screen is next shown, so nothing is seen to move
kit.shoot = (L, w, h, fn) => { if (!shop) return; const cams = [room.cam, shop.cam]; cams.forEach((c) => c.setViewOffset(W, H, L.x, L.y, L.w, L.h)); gl.setPixelRatio(1); gl.setSize(w, h, false); fn(() => { render(); return gl.domElement; }); cams.forEach((c) => c.clearViewOffset()); gl.setPixelRatio(dpr); gl.setSize(W, H, false); render(); };
const lab = window.__tunnel = { get pal() { return pal; }, st, step, render, cam, hatch, life, room, jm, jelly, gl, ptr, cur, view, enter, leave, follow, words, run: true };
document.fonts.load("300 90px " + display()).then(() => document.fonts.load("500 30px " + sans())).then(() => hatch.relabel()).catch(() => {});

/* Keep it smooth. If frames run long, try fewer pixels once or twice. If that doesn't make them any faster (a phone saving battery
   simply draws half as many frames), put the sharpness straight back and leave it alone. */
let t0 = 0, sum = 0, count = 0, before = 0, done = false; const floor = LITE ? 1.25 : 0.8; set("glide");
const judge = (raw) => { if (done || raw > 0.2 || st.T < 3 || document.hidden) return; sum += raw; if (++count < 80) return; const avg = sum / count; sum = count = 0;
  if (before) { if (avg > before * 0.86) { dpr = best; stale = done = true; return; } best = dpr; before = 0; } if (avg < 0.024 || dpr <= floor) { done = avg < 0.024 ? done : true; return; } before = avg; dpr = Math.max(floor, dpr * 0.82); stale = true; };
let raf = 0; const frame = (t) => { raf = requestAnimationFrame(frame); if (!seen || !lab.run || view.still) { t0 = t; return; } const raw = (t - t0) / 1000 || 0.016, dt = Math.min(0.05, raw); t0 = t; if (stale) { stale = false; size(); } step(dt); words(); render(); air.draw(dt); judge(raw); };
raf = requestAnimationFrame(frame);

return {
  st, lab,
  /** drawn at all, and listening to scroll and clicks */
  see(v) { if (v === seen) return; seen = v; run(v); mark(v); }, listen(v) { live = v; },
  /** from the beginning, with the soft water it opens with */
  reset() { view.hide(true); again(); st.T = 0; st.t = 0; st.push = st.v = 0; room.hover = null; if (st.door) { st.door.want = 0; st.door = null; } },
  /** let go of the graphics card */
  end() { light.end(); pal?.end(); view.end(); cancelAnimationFrame(raf); live = seen = false; run(false); mark(false); off.forEach((f) => f()); gl.dispose(); try { gl.forceContextLoss(); } catch {} },
  async warm() { const calmly = async (ms) => { if (opening.active || travelling()) await quiet(ms); }; /* never while the page is on its way somewhere */ const bits = async (where, list, eye) => { const seen = new Set(); for (const o of list) { const key = []; o.traverse((m) => { for (const k of [m.material].flat()) { const id = k && [k.type, k.vertexShader, k.fragmentShader, k.customProgramCacheKey?.(), !!k.map, !!m.isInstancedMesh, !!m.isSkinnedMesh].join(); if (k && !seen.has(id)) { seen.add(id); key.push(k); } } }); if (!key.length) continue; await calmly(40); await gl.compileAsync(o, eye, where); } };
    // seven seconds of swimming, so she trails naturally from the first look. a little at a time: all at once it stopped the page for a moment
    for (let i = 0; i < 420; i++) { jelly.update(1 / 60, null); if (i % 10 === 9) { await new Promise((r) => setTimeout(r, 4)); if (travelling()) await quiet(120); } }
    await bits(scene, [...sea.group.children, ...life.group.children, ...hatch.group.children], cam); await calmly(40); await gl.compileAsync(scene, cam); await calmly(80); await air.warm(); await calmly(80); room.open(ROOMS[0]); await bits(room.scene, [...room.scene.children], room.cam); await gl.compileAsync(room.scene, room.cam); for (const c of room.cards) c.visible = true;
    // its first picture hands dozens of textures and shapes to the graphics card. they go over a few at a time, each in a moment when nothing moves, so the page never stops for them
    await quiet(200); step(0.016); const tiny = new THREE.WebGLRenderTarget(8, 8), all = [...sea.group.children, ...life.group.children, ...hatch.group.children], was = all.map((o) => o.visible); let gone = false;
    for (let i = 0; i < all.length && !gone && (opening.active || travelling()); i += 3) /* only while you are still at the waterfall. behind the porthole it may take the card for itself */ { all.forEach((o, k) => { o.visible = was[k] && k >= i && k < i + 3; }); gl.setRenderTarget(tiny); gl.render(scene, cam); gl.setRenderTarget(null); all.forEach((o, k) => { o.visible = was[k]; }); await calmly(40); gone = gl.getContext().isContextLost(); }
    tiny.dispose(); await calmly(300); step(0.016); render(); lab.warm = true; },
};
}
