// Sea turtles, built from their real outline: a domed shell, a head that steers, and long front flippers that work like wings.
import * as T from "three";
import SHAPE from "./turtle-shape.js";
const G = 64, W = G + 1;
export function shell(name) {
  const D = SHAPE[name], P = [], U = [], F = [], K = [], idx = [], at = (z, i, j) => z[Math.max(0, Math.min(G, j)) * W + Math.max(0, Math.min(G, i))] / 1000, N = [];
  for (const side of [1, -1]) { const z = side > 0 ? D.t : D.b; for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const u = i / G, v = j / G, gx = (at(z, i + 1, j) - at(z, i - 1, j)) * G / 2, gz = (at(z, i, j + 1) - at(z, i, j - 1)) * G / 2, n = Math.hypot(1, gx, gz); P.push(0.5 - u, side * at(z, i, j), 0.5 - v); U.push(u, 1 - v); N.push(gx / n, side / n, gz / n); F.push(at(D.f, i, j), at(D.r, i, j), at(D.h, i, j)); K.push(side); } }
  const n = W * W; for (let k = 0; k < 2; k++) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = k * n + j * W + i, b = a + W, q = j * W + i; if (!(D.on[q] || D.on[q + 1] || D.on[q + W] || D.on[q + W + 1])) continue; k ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setAttribute("limb", new T.Float32BufferAttribute(F, 3)); g.setAttribute("face", new T.Float32BufferAttribute(K, 1)); g.setIndex(idx); return g;
}
// lift, sweep and twist of a front flipper at one moment of the stroke. down and back is quick and strong, up and forward is lazy
const wing = (c, g) => { c -= Math.floor(c); const th = c < 0.42 ? c / 0.42 * Math.PI : Math.PI + (c - 0.42) / 0.58 * Math.PI; const s = [0.10 + 0.66 * Math.cos(th), 0.04 + 0.34 * Math.cos(th - 0.5), 0.52 * Math.sin(th)], r = [-0.20, -0.24, 0.10]; return s.map((v, i) => v + (r[i] - v) * g); };
// a few strokes, then a long glide with the flippers held back. returns how hard it is pulling right now
export function swimmer(u, { rate = 0.52, rest = 0.45, seed = 0 } = {}) {
  let c = seed, g = 0, bout = 2 + seed * 3 | 0, hold = 0; const near = [0, 0, 0], tip = [0, 0, 0];
  return { pull: 0, get glide() { return g; }, tick(dt, hurry = 0) { if (hold > 0 && hurry < 0.3) { hold -= dt; g += (1 - g) * (1 - Math.exp(-dt * 2.6)); if (hold <= 0) bout = 2 + (Math.sin(c * 91) * 0.5 + 0.5) * 3 | 0; } else { hold = Math.max(0, hold - dt * 4); g += (0 - g) * (1 - Math.exp(-dt * 3.4)); const was = Math.floor(c); c += dt * rate * (1 + hurry * 1.1); if (Math.floor(c) > was && --bout <= 0 && hurry < 0.3) hold = rest / rate * (1.0 + Math.abs(Math.sin(c * 37)) * 1.2); }
      const a = wing(c, g), b = wing(c - 0.085, g); for (let i = 0; i < 3; i++) { near[i] = a[i]; tip[i] = b[i]; } u.uRoot.value.set(...near); u.uTip.value.set(...tip); const f = c - Math.floor(c); this.pull = (f < 0.42 ? Math.sin(f / 0.42 * Math.PI) : 0) * (1 - g); this.rise = Math.cos(f * Math.PI * 2 - 1.0) * (1 - g); u.uKick.value = Math.sin(c * Math.PI * 2) * (1 - g) * 0.5; } };
}
export const uniforms = () => ({ uRoot: { value: new T.Vector3() }, uTip: { value: new T.Vector3() }, uTurn: { value: 0 }, uKick: { value: 0 } });
const [X, Z, RX, RZ, TX, TZ] = SHAPE.treal.root;
export const FLAP = /* glsl */ `attribute vec3 limb; attribute float face; uniform vec3 uRoot,uTip; uniform float uTurn,uKick;
  void spin(inout vec3 p,inout vec3 n,vec3 k,float a){ float c=cos(a),s=sin(a); p=p*c+cross(k,p)*s+k*dot(k,p)*(1.-c); n=n*c+cross(k,n)*s+k*dot(k,n)*(1.-c); }
  void flap(inout vec3 p,inout vec3 n){ float sd=p.x<0.?-1.:1.;
    if(limb.x>0.){ float w=smoothstep(0.,.30,limb.x); vec3 a=mix(uRoot,uTip,limb.x)*w; a.x*=.80+.45*limb.x; a.y-=uTurn*sd*.25*w; vec3 S=vec3(sd*${X.toFixed(3)},.0,.5-${Z.toFixed(3)}), q=p-S, ax=normalize(vec3(sd*${(TX - X).toFixed(3)},0.,-${(TZ - Z).toFixed(3)})); spin(q,n,ax,sd*a.z); spin(q,n,vec3(0.,1.,0.),-sd*a.y); spin(q,n,vec3(0.,0.,1.),sd*a.x); p=S+q; }
    if(limb.y>0.){ vec3 S=vec3(sd*${RX.toFixed(3)},0.,.5-${RZ.toFixed(3)}), q=p-S; spin(q,n,vec3(0.,1.,0.),uTurn*.55*limb.y); spin(q,n,vec3(0.,0.,1.),sd*(uKick*.35-.10)*limb.y); p=S+q; }
    if(limb.z>0.){ vec3 S=vec3(0.,0.,.22), q=p-S; spin(q,n,vec3(0.,1.,0.),uTurn*.45*limb.z); spin(q,n,vec3(1.,0.,0.),-.10*limb.z); p=S+q; } }`;
