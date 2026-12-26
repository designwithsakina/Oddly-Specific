// A living jellyfish. No model, no video: the bell is a surface that squeezes,
// the arms and tentacles are soft ropes that trail behind it.
// Later this drops into the site as one React Three Fiber component.
import * as THREE from "three";

const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// one beat: a quick squeeze, then a long, slow opening
export const beat = (p) => { p -= Math.floor(p); return p < 0.3 ? sm(p / 0.3) : 1 - sm((p - 0.3) / 0.7); };

const GLOW = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

const SHAPE = /* glsl */ `
  uniform float uPhase, uTime;
  float sm(float x){ x = clamp(x,0.,1.); return x*x*(3.-2.*x); }
  float beat(float p){ p = fract(p); return p < .3 ? sm(p/.3) : 1.-sm((p-.3)/.7); }
  vec3 bell(float u, float v, float k){            // k: 1 outer skin, <1 the inner one
    float c = beat(uPhase - v*.13);                // the squeeze travels from the crown to the rim
    float th = v*1.60, a = mix(1.08,.70,c), b = mix(.50,.80,c);
    float r = sin(th)*a*k + pow(v,5.)*mix(.07,-.09,c);
    float y = cos(th)*b*k - pow(v,7.)*.05;
    float lobe = cos(u*18.);
    y -= pow(v,14.)*.030*(1.-lobe);  r += pow(v,14.)*.012*lobe;
    r *= 1. + .012*sin(u*3.+uTime*.9)*v;
    y += .014*sin(u*2.-uTime*.7)*v;
    return vec3(cos(u)*r, y, sin(u)*r);
  }`;

// the same profile on the CPU, so tentacles hang from the real rim
const rim = (phase, v, u, out) => {
  const c = beat(phase - v * 0.13), th = v * 1.6;
  const r = Math.sin(th) * (1.08 - 0.38 * c) + v ** 5 * (0.07 - 0.16 * c), y = Math.cos(th) * (0.5 + 0.3 * c) - v ** 7 * 0.05;
  return out.set(Math.cos(u) * r, y, Math.sin(u) * r);
};

const NOISE = /* glsl */ `
  float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }`;

function bellMesh(k, uniforms) {
  const U = 144, V = 48, uv = [], idx = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) uv.push(i / U * Math.PI * 2, Math.max(0.004, j / V));
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(uv.length / 2 * 3), 3));
  g.setAttribute("q", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uK: { value: k } }, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, ...GLOW,
    vertexShader: SHAPE + /* glsl */ `
      attribute vec2 q; uniform float uK; varying vec2 vQ; varying vec3 vN, vP; varying float vUp;
      void main(){ vec3 p = bell(q.x,q.y,uK), a = bell(q.x+.02,q.y,uK)-p, b = bell(q.x,q.y+.01,uK)-p;
        vec3 N = normalize(cross(b,a)); vec4 mv = modelViewMatrix*vec4(p,1.);
        vQ=q; vN = normalize(normalMatrix*N); vP = -mv.xyz; vUp = normalize(mat3(modelMatrix)*N).y; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: NOISE + /* glsl */ `
      uniform float uK,uTime,uGlow,uPhase; varying vec2 vQ; varying vec3 vN, vP; varying float vUp;
      void main(){
        float u=vQ.x, v=vQ.y, f=1.-abs(dot(normalize(vN),normalize(vP)));
        float edge=pow(f,2.6);
        float rib=pow(abs(cos(u*9.)),40.)*smoothstep(.18,.75,v);                         // canals running to the rim
        float fine=n(vec2(u*46.,v*5.+uK*9.))*.6+n(vec2(u*110.,v*9.))*.4;                 // muscle fibres
        float rimL=smoothstep(.90,.985,v);
        float four=pow(.5+.5*cos(u*4.),2.)*smoothstep(.13,.0,abs(v-.34));                // the four-leaf heart
        float speck=smoothstep(.80,.96,n(vec2(u*34.,v*42.)))*smoothstep(.05,.5,v);
        vec3 deep=vec3(.05,.24,.62), cyan=vec3(.26,.70,1.), pale=vec3(.78,.95,1.);
        vec3 c = deep*(.10+.20*fine*v) + cyan*edge*.60 + pale*pow(f,6.)*.55;
        c += cyan*rib*.20 + mix(cyan,pale,.4)*rimL*(.32+.25*fine) + cyan*four*.26 + pale*speck*.10;
        c += pale*pow(max(vUp,0.),5.)*(.10+.16*fine)*(1.-v*.5)*step(.99,uK);              // light from the surface catches the crown
        c *= uK<.99 ? .50 : 1.;
        vec3 C=c*uGlow; gl_FragColor=vec4(C,dot(C,vec3(.12,.18,.16)));
      }` }));
  m.frustumCulled = false; return m;
}

// ropes: each point follows the one before it and keeps some of its own momentum
class Ropes {
  constructor(n, len, pts, sub, across, frag, uniforms, width) {      // pts: joints that move. sub: smooth steps drawn between them
    const cols = (pts - 1) * sub + 1; Object.assign(this, { n, pts, sub, cols, across, width });
    this.len = Array.from({ length: n }, (_, i) => len(i) / (pts - 1));
    this.p = new Float32Array(n * pts * 3); this.o = new Float32Array(n * pts * 3); this.ready = false;
    this.rnd = Array.from({ length: n }, (_, i) => hash(i + n * 7));
    const A = across + 1, pos = new Float32Array(n * cols * A * 3), q = [], idx = [];
    for (let r = 0; r < n; r++) for (let j = 0; j < cols; j++) for (let a = 0; a < A; a++) {
      q.push(j / (cols - 1), a / across * 2 - 1, r);
      if (j < cols - 1 && a < across) { const k = (r * cols + j) * A + a; idx.push(k, k + 1, k + A, k + 1, k + A + 1, k + A); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", this.attr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("q", new THREE.Float32BufferAttribute(q, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, ...GLOW,
      vertexShader: `attribute vec3 q; varying vec3 vQ; void main(){ vQ=q; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      fragmentShader: NOISE + frag }));
    this.mesh.frustumCulled = false;
  }
  step(dt, t, anchor, down, S, water, { stiff, bend, curl, sink, grip }) {
    const { p, o, n, pts, len } = this, a = Ropes.a, w = Ropes.w, k = Math.exp(-dt * grip);
    for (let r = 0; r < n; r++) {
      const i = r * pts * 3, R = this.rnd[r]; anchor(r, a);
      if (!this.ready) for (let j = 0; j < pts; j++) for (let c = 0; c < 3; c++) p[i + j * 3 + c] = o[i + j * 3 + c] = a.getComponent(c) + down.getComponent(c) * len[r] * S * j;
      p[i] = a.x; p[i + 1] = a.y; p[i + 2] = a.z;
      const L = len[r] * S * (1 + 0.13 * Math.sin(t * (0.16 + R * 0.14) + r * 2.4));      // living tissue: each one slowly lengthens and shortens
      let ux = down.x, uy = down.y, uz = down.z;
      for (let j = 1; j < pts; j++) {
        const b = i + j * 3, s = j / (pts - 1);
        // the water carries it: its own speed fades and the current takes over, lighter tips most of all
        water(p[b], p[b + 1], p[b + 2], w); const kk = Math.pow(k, 0.7 + s * 0.8), e = 1 - kk, sk = sink * (0.75 + R * 0.5) * (1 - 0.45 * s) * S;
        const vx = (p[b] - o[b]) * kk + w.x * dt * e, vy = (p[b + 1] - o[b + 1]) * kk + (w.y - sk) * dt * e, vz = (p[b + 2] - o[b + 2]) * kk + w.z * dt * e;
        o[b] = p[b]; o[b + 1] = p[b + 1]; o[b + 2] = p[b + 2]; p[b] += vx; p[b + 1] += vy; p[b + 2] += vz;
        let dx = p[b] - p[b - 3], dy = p[b + 1] - p[b - 2], dz = p[b + 2] - p[b - 1];
        const g = stiff * Math.pow(1 - s, 6);
        dx += (down.x * L - dx) * g; dy += (down.y * L - dy) * g; dz += (down.z * L - dz) * g;
        // it wants to carry on the way it was going, with its own lazy curl that grows towards the tip
        const A = R * 40 + s * (3 + R * 5) + t * (R - 0.5) * 0.5, c = curl * s * (0.4 + R);
        dx += ((ux + Math.cos(A) * c) * L - dx) * bend; dy += (uy * L - dy) * bend; dz += ((uz + Math.sin(A) * c) * L - dz) * bend;
        const d = L / (Math.hypot(dx, dy, dz) || 1), X = p[b - 3] + dx * d, Y = p[b - 2] + dy * d, Z = p[b - 1] + dz * d;
        // hand the pull back up the rope, otherwise it slowly winds itself into a knot
        if (j > 1) { o[b - 3] += (X - p[b]) * 0.85; o[b - 2] += (Y - p[b + 1]) * 0.85; o[b - 1] += (Z - p[b + 2]) * 0.85; }
        p[b] = X; p[b + 1] = Y; p[b + 2] = Z; ux = dx * d / L; uy = dy * d / L; uz = dz * d / L;
      }
    }
    this.ready = true;
  }
  draw(t, S) {
    const { p, n, pts, sub, cols, across, width } = this, P = this.attr.array, C = this.c ||= new Float32Array(cols * 3); let k = 0;
    for (let r = 0; r < n; r++) {
      const R = r * pts * 3;
      for (let j = 0; j < cols; j++) {
        const i = Math.min(pts - 2, j / sub | 0), f = j / sub - i, f2 = f * f, f3 = f2 * f;
        const w0 = (-f3 + 2 * f2 - f) / 2, w1 = (3 * f3 - 5 * f2 + 2) / 2, w2 = (-3 * f3 + 4 * f2 + f) / 2, w3 = (f3 - f2) / 2;
        const a = R + Math.max(0, i - 1) * 3, b = R + i * 3, c = b + 3, d = R + Math.min(pts - 1, i + 2) * 3;
        for (let q = 0; q < 3; q++) C[j * 3 + q] = p[a + q] * w0 + p[b + q] * w1 + p[c + q] * w2 + p[d + q] * w3;
      }
      for (let j = 0; j < cols; j++) {
        const b = j * 3, e = Math.min(cols - 1, j + 1) * 3, f = Math.max(0, j - 1) * 3, tx = C[e] - C[f], ty = C[e + 1] - C[f + 1], l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, s = j / (cols - 1);
        for (let a = 0; a <= across; a++) { const w = width(r, s, a / across * 2 - 1, t) * S; P[k++] = C[b] + nx * w; P[k++] = C[b + 1] + ny * w; P[k++] = C[b + 2]; }
      }
    }
    this.attr.needsUpdate = true;
  }
}
Ropes.a = new THREE.Vector3(); Ropes.w = { x: 0, y: 0, z: 0 };

export class Jellyfish {
  constructor({ tentacles = 46, arms = 7 } = {}) {
    this.group = new THREE.Group(); this.body = new THREE.Group();
    this.u = { uPhase: { value: 0 }, uTime: { value: 0 }, uGlow: { value: 1 } };
    this.pos = new THREE.Vector3(0, -0.2, 0); this.vel = new THREE.Vector3(); this.up = new THREE.Vector3(0, 1, 0.16).normalize();
    this.phase = 0; this.spin = 0; this.fear = 0; this.t = 0; this.scale = 0.5; this.rate = 1; this.shy = 1; this.glow = 1;
    this.home = { x: 0, y: -0.15, rx: 1.0, ry: 0.28 }; this.rings = [];

    // uneven on purpose: loose clumps, a few very long ones, many short
    this.root = Array.from({ length: tentacles }, (_, i) => (i + (hash(i * 3 + 1) - 0.5) * 1.5 + 0.55 * Math.sin(i * 1.3)) / tentacles * Math.PI * 2);
    this.thin = new Ropes(tentacles, (i) => 0.9 + 3.0 * Math.pow(hash(i * 5 + 2), 1.5), 20, 4, 2, /* glsl */ `
      uniform float uGlow,uTime; varying vec3 vQ;
      void main(){ float s=vQ.x, id=h(vec2(vQ.z,3.)), e=exp(-vQ.y*vQ.y*4.5);
        float life=.62+.55*n(vec2(s*5.-uTime*.22+id*30.,vQ.z*3.7));                          // slow light moving along it, no dots
        float a=e*pow(1.-s,.8)*smoothstep(1.,.8,s)*life*(.22+.78*id*id);
        vec3 C=mix(vec3(.60,.90,1.),vec3(.16,.50,.98),pow(s,.7))*a*.72*uGlow; gl_FragColor=vec4(C,dot(C,vec3(.12,.18,.16))); }`, this.u, (r, s, u) => u * (0.021 - 0.011 * s) * (0.6 + 0.7 * hash(r * 9 + 4)));

    // frilled arms: a ribbon whose edges ruffle more the further out they are
    this.frill = new Ropes(arms, (i) => 1.1 + 1.5 * hash(i * 11 + 5), 14, 7, 10, /* glsl */ `
      uniform float uGlow,uTime; varying vec3 vQ;
      void main(){ float s=vQ.x,y=vQ.y,a=abs(y),z=vQ.z*17.3; float w=n(vec2(s*7.+z,y*1.5));
        float lace=n(vec2(s*30.+z+w*3.,y*4.))*.6+n(vec2(s*74.+z,y*9.+w*6.))*.4;
        float fold=smoothstep(.35,.95,n(vec2(s*20.+w*5.+z,y*2.2+w*3.)));
        float hem=smoothstep(.62,.95,a)*smoothstep(1.,.96,a), body=smoothstep(1.,.2,a);
        float k=(.05*body+.30*lace*fold*body+hem*(.10+.55*lace*(.4+fold)))*pow(1.-s,.75)*smoothstep(0.,.12,s);
        vec3 C=mix(vec3(.62,.90,1.),vec3(.16,.54,1.),s*.9+.1*lace)*k*1.75*uGlow; gl_FragColor=vec4(C,dot(C,vec3(.12,.18,.16))); }`, this.u, (r, s, u, t) => {
      const R = hash(r * 7 + 1), A = Math.abs(u), sd = u < 0 ? 0 : 2.1, f = 13 + R * 9;
      const w = 0.20 * Math.pow(1 - s, 0.6) * (0.35 + 0.65 * Math.min(1, s * 7));
      // two ruffles of different size that never line up, slowly travelling down
      const ruff = Math.sin(s * f + r * 2.1 + sd - t * 0.9) * 0.6 + Math.sin(s * f * 2.37 + r * 5.3 + sd * 2 - t * 1.4) * 0.4;
      return u * w * (0.72 + 0.34 * Math.sin(s * (5 + R * 4) + r * 1.9 - t * 0.35)) + A * Math.sign(u || 1) * A * 0.075 * (1 - s * 0.7) * ruff;
    });

    const g = document.createElement("canvas"); g.width = g.height = 128; const c = g.getContext("2d"), gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(90,180,255,.55)"); gr.addColorStop(0.35, "rgba(30,110,220,.20)"); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(g), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }));
    this.body.add(bellMesh(0.8, this.u), bellMesh(1, this.u));
    this.group.add(this.halo, this.thin.mesh, this.frill.mesh, this.body);
    this._ = { d: new THREE.Vector3(), a: new THREE.Vector3(), q: new THREE.Quaternion(), y: new THREE.Vector3(0, 1, 0), dn: new THREE.Vector3() };
  }
  // the water around it: every squeeze sheds a rolling ring that travels down through the tentacles,
  // on top of a slow current that is different everywhere
  water = (x, y, z, o) => {
    const S = this.scale, t = this.t, f = 1.5 / S, c = 0.075 * S;
    o.x = c * (Math.sin(y * f + t * 0.41) + 0.8 * Math.sin(z * f * 1.7 - t * 0.33 + 1) + 0.55 * Math.sin(y * f * 2.3 + x * f - t * 0.6));
    o.y = c * 0.6 * (Math.sin(z * f * 1.2 + t * 0.29 + 2) + 0.7 * Math.sin(x * f * 1.9 - t * 0.37));
    o.z = c * (Math.sin(x * f * 1.1 - t * 0.35 + 4) + 0.8 * Math.sin(y * f * 1.4 + t * 0.44));
    for (const v of this.rings) {
      const dx = x - v.p.x, dy = y - v.p.y, dz = z - v.p.z, h = dx * v.d.x + dy * v.d.y + dz * v.d.z;
      const rx = dx - v.d.x * h, ry = dy - v.d.y * h, rz = dz - v.d.z * h, q = Math.hypot(rx, ry, rz) || 1e-4, e = q - v.r, core = 0.26 * S, g = v.g / (e * e + h * h + core * core);
      const ax = -e * g, ra = h * g / q; o.x += v.d.x * ax + rx * ra; o.y += v.d.y * ax + ry * ra; o.z += v.d.z * ax + rz * ra;
    }
  };
  /** put her somewhere else, tentacles and all */
  shift(x, y) { this.pos.x += x; this.pos.y += y; for (const r of [this.thin, this.frill]) for (const a of [r.p, r.o]) for (let i = 0; i < a.length; i += 3) { a[i] += x; a[i + 1] += y; } for (const v of this.rings) { v.p.x += x; v.p.y += y; } }
  startle(x, y) { this.fear = 1.6; this.vel.x += Math.sign(this.pos.x - x || 1) * 0.9 * this.scale; this.vel.y += 0.5 * this.scale; }
  // cur: { x, y, on, speed } in scene units
  update(dt, cur) {
    dt = Math.min(dt, 0.04); this.t += dt; const { d, a, q, y, dn } = this._, t = this.t, S = this.scale, h = this.home, { pos, vel, up } = this;
    const tx = h.x + Math.sin(t * 0.13) * h.rx, ty = h.y + Math.sin(t * 0.19 + 1) * h.ry;
    d.set(tx - pos.x, ty - pos.y, 0); const need = d.y;
    // a slow cursor is only eased away from. A fast one is a threat
    let ax = 0, ay = 0;
    if (cur && cur.on && this.shy > 0) {
      const cx = pos.x - cur.x, cy = pos.y - S * 0.5 - cur.y, r = Math.hypot(cx, cy) || 0.01, R = S * (2.3 + Math.min(1.6, cur.speed * 0.22));
      if (r < R) { const k = (1 - r / R) * this.shy; this.fear = Math.min(1.8, this.fear + k * dt * (0.8 + cur.speed * 0.9)); ax = cx / r * k; ay = cy / r * k;
        const top = Math.max(0, Math.min(1, (pos.y - 0.1) / 0.4)); if (ay > 0) { ax += Math.sign(cx) * ay * top; ay *= 1 - top; } }   // near the fish it slips sideways instead of climbing
    }
    this.fear *= Math.exp(-dt * 0.75);
    d.multiplyScalar(0.26).add(a.set(ax * 2.1, 1.05 + ay * 1.4, 0.16)); d.z = 0.17; d.normalize();
    up.lerp(d, 1 - Math.exp(-dt * (0.9 + this.fear * 1.5))).normalize();
    const f = (0.40 + Math.max(-0.24, Math.min(0.28, need * 0.9)) + this.fear * 0.42) * this.rate, was = beat(this.phase); this.phase += f * dt;
    const push = Math.max(0, beat(this.phase) - was);               // it only moves forward while it squeezes
    vel.addScaledVector(up, push * S * (0.95 + this.fear * 0.75));
    vel.y -= 0.17 * S * dt * (1 + Math.max(0, Math.min(1.6, -need * 4))); vel.x += ax * 2.1 * S * dt; vel.y += ay * 1.6 * S * dt;
    // soft walls, so it never leaves the frame or swims past the camera
    const wall = (p, lim) => -Math.sign(p) * Math.max(0, Math.abs(p) - lim) * 5 * dt;
    vel.x += wall(pos.x, h.rx * 1.35); vel.y -= Math.max(0, pos.y - 0.45) * 3.2 * dt - Math.max(0, -0.8 - pos.y) * 2.4 * dt; vel.z -= (pos.z * 1.2 + vel.z * 0.6) * dt;
    vel.multiplyScalar(Math.exp(-dt * 0.95)); pos.addScaledVector(vel, dt);
    // rings of water
    if (beat(this.phase) > 0.55 && was <= 0.55) this.rings.push({ p: pos.clone().addScaledVector(up, -0.12 * S), d: up.clone().negate(), r: 0.72 * S, g: 0, a: 0, k: 0.20 * S * S * (1 + this.fear * 0.9) });
    for (const v of this.rings) { v.a += dt; v.g = v.k * Math.min(1, v.a * 4) * Math.exp(-v.a * 0.55); v.p.addScaledVector(v.d, dt * S * 0.62 * Math.exp(-v.a * 0.3)); v.r += dt * S * 0.09; }
    if (this.rings.length && this.rings[0].a > 5.5) this.rings.shift();
    this.spin += dt * 0.10;
    q.setFromUnitVectors(y, up); this.body.quaternion.copy(q).multiply(this._.s ||= new THREE.Quaternion()); this._.s.setFromAxisAngle(y, this.spin);
    this.body.position.copy(pos); this.body.scale.setScalar(S); this.body.updateMatrixWorld(true);
    dn.copy(up).negate(); const M = this.body.matrixWorld, n = this.thin.n, m = this.frill.n;
    this.thin.step(dt, t, (i, o) => rim(this.phase, 0.965 + 0.025 * hash(i), this.root[i], o).applyMatrix4(M), dn, S, this.water, { stiff: 0.10, bend: 0.055, curl: 0.55, sink: 0.34, grip: 3.4 });
    this.frill.step(dt, t, (i, o) => { const A = i / m * Math.PI * 2 + hash(i) * 0.6, q = 0.08 + 0.10 * hash(i + 4); o.set(Math.cos(A) * q, 0.20 + 0.22 * beat(this.phase), Math.sin(A) * q).applyMatrix4(M); }, dn, S, this.water, { stiff: 0.20, bend: 0.12, curl: 0.42, sink: 0.42, grip: 3.0 });
    this.thin.draw(t, S); this.frill.draw(t, S);
    const G = this.glow * (0.92 + 0.14 * beat(this.phase) + this.fear * 0.26);
    this.u.uPhase.value = this.phase; this.u.uTime.value = t; this.u.uGlow.value = G;
    this.halo.position.set(pos.x, pos.y - S * 0.25, 0); this.halo.scale.setScalar(S * 5); this.halo.material.opacity = 0.42 * G;
  }
}
