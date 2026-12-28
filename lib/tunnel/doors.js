// Round submarine hatches. Five are doors into the work, one is the gift shop, and the last is the open way out.
import * as THREE from "three";
import { place, yaw, wet, hash, COMMON, WATER, LITE, GAP, SLOTS, HATCH } from "./sea.js";
import { display, sans } from "../type.js";
import { BRANDING, WEBSITES, STRIPS, BEYOND } from "./work.js";
export const ROOMS = [
  { name: "Branding & Print", kind: "Identity, packaging and print", line: "Names, logos, packaging and everything that gets printed.", work: BRANDING },
  { name: "Websites", kind: "Design and build", line: "Sites designed and built, with the shoot to match.", work: WEBSITES },
  { name: "Campaigns & Social", kind: "Launches and feeds", line: "Match nights, launches and feeds.", work: [], show: "helm" },
  { name: "Pitches & Treatments", kind: "Decks and direction", line: "Director’s treatments and pitch decks.", work: [], show: "pair", strips: STRIPS },
  { name: "Beyond the Brief", kind: "Self-started", line: "Work nobody asked for. Best kind.", work: BEYOND },
  { name: "Gift Shop", kind: "Everything is free", line: "Shoplifting encouraged.", work: [], show: "shop", warm: 1 },
];
const V = () => new THREE.Vector3(), load = new THREE.TextureLoader();
// lettering set the way the site sets it: small tracked eyebrow with a hairline, light uppercase Fraunces
const label = (a, b) => { const c = document.createElement("canvas"); c.width = 1400; c.height = 300; const x = c.getContext("2d"); a = a.toUpperCase(); b = b.toUpperCase(); x.textAlign = "center"; x.letterSpacing = "9px"; x.font = "500 30px " + sans(); x.fillStyle = "rgba(255,255,255,.78)"; x.fillText(a, 704, 84); const w = x.measureText(a).width / 2 + 24; x.fillStyle = "rgba(255,255,255,.4)"; x.fillRect(700 - w - 52, 72, 52, 2); x.fillRect(700 + w, 72, 52, 2);
  x.letterSpacing = "1px"; x.font = "300 104px " + display(); x.shadowColor = "rgba(255,255,255,.35)"; x.shadowBlur = 14; x.fillStyle = "rgba(226,240,255,.95)"; x.fillText(b, 700, 216, 1360); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };

// what you see through the porthole: bright open water, bent by thick old glass
const INSIDE = WATER + /* glsl */ `varying vec2 p; varying vec3 w; uniform float uTime,uLit,uSeed,uGlass,uWarm; void main(){ float r=length(p); if(r>1.) discard; vec3 v=normalize(w-cameraPosition);
  float bend=mix(1.,1.35+.5*r*r*r,uGlass); vec2 q=p*bend+vec2(sin(p.y*5.+uTime*.7+uSeed),cos(p.x*5.+uTime*.6))*.012; vec2 u=vec2(.5,.60)+q*vec2(.17,.30)+v.xy*vec2(.10,.06)+vec2(sin(uSeed)*.03,0.);
  vec3 c=texture2D(uFilm,u).rgb*.75+texture2D(uFilm,u+vec2(.004,.003)).rgb*.25; c=c*(.55+uLit*.75)+vec3(.03,.10,.14)*uLit; if(uWarm>0.){ vec2 k=(p-vec2(.10,.30))*vec2(1.,1.25); float d=dot(k,k), g=mix(.55,1.,uGlass); c*=mix(vec3(1.),vec3(1.02,.80,.62),.75*g); c+=vec3(1.16,.49,.12)*exp(-d*2.1)*(.24+.34*uLit)*g+vec3(1.,.82,.52)*exp(-d*46.)*(.35+.5*uLit)*uGlass; } c*=1.-.72*pow(r,4.5);
  if(uGlass>.5){ float cres=smoothstep(.80,.90,r)*smoothstep(.985,.93,r); c+=vec3(.55,.80,.92)*cres*smoothstep(.15,1.,p.y+.25*p.x)*.55; c+=vec3(.6,.85,.95)*smoothstep(.09,.0,abs(length(p-vec2(-.10,-.34))-.98))*smoothstep(.2,.8,p.y)*.10;
    float salt=ns(p*7.+uSeed)*.5+ns(p*23.)*.3+ns(p*61.)*.2; c=mix(c,vec3(.20,.32,.36),smoothstep(.62,1.,r+salt*.35-.12)*.55); c+=vec3(.05,.08,.09)*smoothstep(.62,.8,salt); }
  gl_FragColor=vec4(sink(c,w),1.); }`;
const PV = `varying vec2 p; varying vec3 w; uniform float uR; void main(){ p=position.xy/uR; vec4 W=modelMatrix*vec4(position,1.); w=W.xyz; gl_Position=projectionMatrix*viewMatrix*W; }`;
// light leaking round the edge of the door
const LEAK = `varying vec2 p; uniform float uA,uTime,uWarm; void main(){ float r=length(p)*1.15, a=atan(p.y,p.x), e=r-.737; float g=exp(-abs(e)/(e>0.?.055:.030))*(.75+.25*sin(a*9.+uTime*.8)*sin(a*4.-uTime*.5)); gl_FragColor=vec4(mix(vec3(.45,.80,.95),vec3(1.,.66,.34),uWarm*.7)*g*uA*smoothstep(1.15,.95,r),1.); }`;

export function doors() {
  const g = new THREE.Group();
  const T = (n, srgb) => { const t = load.load(`/tunnel/tex/${n}.webp`); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }, col = T("hatch", 1), nor = T(LITE ? "hatch-n-m" : "hatch-n"), orm = T(LITE ? "hatch-orm-m" : "hatch-orm");
  const M = (o) => wet(new THREE.MeshStandardMaterial({ normalMap: nor, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, ...o }));
  const hull = M({ map: col, aoMap: orm, normalScale: new THREE.Vector2(0.55, 0.55), envMapIntensity: 1.7 }), dark = wet(new THREE.MeshStandardMaterial({ color: 0x0c1a22, metalness: 0.5, roughness: 0.6, side: THREE.DoubleSide })), rubber = wet(new THREE.MeshStandardMaterial({ color: 0x07090b, roughness: 0.92 }));
  const brass = M({ color: 0xd9a050, metalnessMap: null, metalness: 0.9, roughness: 0.58, normalScale: new THREE.Vector2(0.22, 0.22), envMapIntensity: 2.4, side: THREE.DoubleSide }), steel = M({ color: 0x93a2a8, metalnessMap: null, metalness: 0.9, roughness: 0.7, envMapIntensity: 1.6, normalScale: new THREE.Vector2(0.4, 0.4) }), shell = wet(new THREE.MeshStandardMaterial({ color: 0x5f6f6c, roughness: 0.95 }));
  // every part is mapped flat from the front, so rust and streaks line up across the whole hatch
  const flat = (g, k = 1) => { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) * k / 2.1 + 0.5 + p.getZ(i) * 0.12; u[i * 2 + 1] = p.getY(i) * k / 2.1 + 0.5 + p.getZ(i) * 0.12; } g.setAttribute("uv", new THREE.BufferAttribute(u, 2)); return g; };
  const lathe = (pts, seg = 96) => { const q = new THREE.LatheGeometry(pts.map((a) => new THREE.Vector2(...a)), seg); q.rotateX(Math.PI / 2); return flat(q); };
  // corners are doubled up so edges stay crisp but catch a thin line of light
  const crisp = (pts, b = 0.008) => { const o = []; pts.forEach((c, i) => { const a = pts[i - 1], d = pts[i + 1]; if (!a || !d) return o.push(c); const f = (q) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]), k = Math.min(b, l * 0.4) / l; return [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]; }; const s = f(a), e = f(d); o.push(s, [(s[0] + e[0]) / 2 * 0.5 + c[0] * 0.5, (s[1] + e[1]) / 2 * 0.5 + c[1] * 0.5], e); }); return o; };
  const frame = lathe(crisp([[0.745, -0.18], [0.745, 0.035], [0.775, 0.085], [0.845, 0.095], [0.868, 0.045], [0.985, 0.040], [1.000, 0.018], [1.035, 0.012], [1.035, -0.10], [0.97, -0.18], [0.745, -0.18]])), neck = lathe([[0.80, -0.14], [0.80, -0.6], [0.77, -0.62], [0.77, -0.68], [0.80, -0.70], [0.80, -1.1], [0.77, -1.12], [0.77, -1.18], [0.80, -1.2], [0.80, -1.5]]);
  const leaf = lathe(crisp([[0.440, 0.0], [0.440, 0.062], [0.555, 0.070], [0.580, 0.048], [0.655, 0.036], [0.690, 0.010], [0.728, -0.004], [0.728, -0.085], [0.44, -0.085]])), bezel = lathe(crisp([[0.425, 0.045], [0.432, 0.100], [0.455, 0.118], [0.500, 0.118], [0.522, 0.100], [0.526, 0.060]], 0.010)), seal = lathe([[0.726, -0.02], [0.737, 0.012], [0.748, -0.02]]);
  const glass = new THREE.SphereGeometry(0.95, 48, 16, 0, Math.PI * 2, 0, Math.asin(0.44 / 0.95)); glass.rotateX(Math.PI / 2); glass.translate(0, 0, -Math.cos(Math.asin(0.44 / 0.95)) * 0.95); const hole = new THREE.CircleGeometry(0.78, 56);
  const cyl = (r, h, n, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, h, n); g.rotateX(Math.PI / 2); g.translate(0, 0, h / 2); return flat(g, 3); }, washer = cyl(0.044, 0.010, 24, 0.040), nut = cyl(0.031, 0.034, 6, 0.029), stud = cyl(0.015, 0.058, 12, 0.013), screw = cyl(0.013, 0.008, 14, 0.009), boss = cyl(0.056, 0.045, 28, 0.050);
  const sh = new THREE.Shape(); sh.moveTo(-0.036, -0.04); sh.quadraticCurveTo(0, -0.066, 0.036, -0.04); sh.lineTo(0.022, 0.150); sh.quadraticCurveTo(0, 0.176, -0.022, 0.150); sh.closePath(); const dog = flat(new THREE.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.007, bevelSegments: 3, curveSegments: 10 }), 3);
  const barn = new THREE.LatheGeometry([[0.030, 0], [0.026, 0.012], [0.015, 0.027], [0.011, 0.028], [0.008, 0.020], [0, 0.016]].map((a) => new THREE.Vector2(...a)), 9); barn.rotateX(Math.PI / 2); const hinge = flat(new THREE.CylinderGeometry(0.045, 0.045, 0.17, 20), 2), pin = flat(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 14), 2), arm = flat(new THREE.BoxGeometry(0.24, 0.085, 0.034), 2);
  const all = [], O = new THREE.Object3D(), t0 = V(), t1 = V(), names = [...ROOMS.map((r) => r.name), "Services"];
  for (let i = 0; i < SLOTS; i++) {
    const d = new THREE.Group(), exit = i == ROOMS.length, warm = ROOMS[i]?.warm || 0, lit = { value: 0 }, mk = (geo, mat, p = d) => { const m = new THREE.Mesh(geo, mat); p.add(m); return m; }, mat = (R, u, gls) => new THREE.ShaderMaterial({ uniforms: { ...COMMON, uLit: u, uSeed: { value: i * 3.1 }, uWarm: { value: warm }, uR: { value: R }, uGlass: { value: gls } }, vertexShader: PV, fragmentShader: INSIDE });
    const ring = (geo, m, n, r, z, p = d, off = 0, spin = 0) => { const q = new THREE.InstancedMesh(geo, m, n); for (let b = 0; b < n; b++) { const a = b / n * Math.PI * 2 + off; O.position.set(Math.cos(a) * r, Math.sin(a) * r, z); O.rotation.set(0, 0, spin ? hash(b * 3 + i) * 6 : a); O.scale.setScalar(1); O.updateMatrix(); q.setMatrixAt(b, O.matrix); } q.frustumCulled = false; p.add(q); return q; };
    mk(frame, hull); mk(neck, dark); mk(seal, rubber); const back = { value: 1 }, far = mk(hole, mat(0.78, back, 0)); far.position.z = -1.45;
    ring(washer, steel, 18, 0.93, 0.040); ring(nut, steel, 18, 0.93, 0.050, d, 0, 1); ring(stud, steel, 18, 0.93, 0.050);
    // barnacles grow in clumps, mostly low down and on the rim
    const B = new THREE.InstancedMesh(barn, shell, 34); for (let b = 0; b < 34; b++) { const c = Math.floor(hash(b + i * 13) * 3), a = -Math.PI / 2 + (hash(c * 7 + i * 5) - 0.5) * 4.6 + (hash(b * 3 + i) - 0.5) * 0.42, r = 1.012 + (hash(b * 5 + i * 2) - 0.62) * 0.16; O.position.set(Math.cos(a) * r, Math.sin(a) * r, r > 1.0 ? 0.008 : 0.036); O.rotation.set((hash(b * 2) - 0.5) * 0.5, (hash(b * 4) - 0.5) * 0.5, hash(b) * 6); O.scale.setScalar(0.28 + hash(b * 9 + i) ** 2 * 0.55); O.updateMatrix(); B.setMatrixAt(b, O.matrix); } B.frustumCulled = false; d.add(B);
    const la = { value: 0 }, leak = mk(new THREE.PlaneGeometry(2.3, 2.3), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...COMMON, uA: la, uWarm: { value: warm } }, vertexShader: "varying vec2 p; void main(){ p=position.xy/1.15; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: LEAK })); leak.position.z = 0.13; leak.renderOrder = 6;
    const hs = i & 1 ? 1 : -1, swing = new THREE.Group(); swing.position.set(hs * 0.80, 0, 0.05); d.add(swing); const L = new THREE.Group(); L.position.set(-hs * 0.80, 0, 0.0); swing.add(L); swing.visible = !exit;
    mk(leaf, hull, L); mk(bezel, brass, L); ring(screw, brass, 16, 0.478, 0.117, L, 0.1, 1); mk(glass, mat(0.44, lit, 1), L).position.z = 0.055; const dogs = [];
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.52, q = new THREE.Group(); q.position.set(Math.cos(a) * 0.622, Math.sin(a) * 0.622, 0.038); mk(boss, steel, q); mk(dog, brass, q).position.z = 0.046; mk(nut, steel, q).position.z = 0.074; q.userData.a = a - Math.PI / 2; L.add(q); dogs.push(q); }
    for (const y of [-0.22, 0.22]) { mk(hinge, steel, swing).position.set(hs * 0.085, y, 0.055); mk(arm, steel, swing).position.set(-hs * 0.03, y, 0.045); } mk(pin, steel, swing).position.set(hs * 0.085, 0, 0.055);
    const tag = mk(new THREE.PlaneGeometry(2.7, 0.578), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false })); tag.position.set(0, 1.27, 0.1); tag.renderOrder = 9;
    Object.assign(d, { i, exit, warm, open: 0, want: 0, hot: 0, lit, back, swing, dogs, la, tag, hs, normal: V(), slot: null }); g.add(d); all.push(d);
  }
  // drawn after the glass, so nothing of a door is ever doubled in it
  g.traverse((m) => { if (m.isMesh && m.renderOrder === 0) { m.renderOrder = 8.6; m.material.transparent = true; } if (m.renderOrder === 6) m.renderOrder = 8.7; });
  const relabel = () => all.forEach((d) => { d.tag.material.map?.dispose(); d.tag.material.map = label(d.exit ? "The way on" : `Door ${d.i + 1} of ${ROOMS.length}`, names[d.i]); d.tag.material.needsUpdate = true; }); relabel();
  const update = (dt, s, hot) => {
    for (const d of all) {
      const lap = Math.round((s + 12 - 8 - d.i * GAP) / (GAP * SLOTS)), slot = Math.max(0, lap) * SLOTS + d.i; d.s = 8 + slot * GAP; d.visible = Math.abs(d.s - s - 14) < 34;
      if (d.slot !== slot) { d.slot = slot; place(d.s, d.hs * 1.72, 0.02, d.position); d.rotation.set(0, yaw(d.s) - d.hs * 0.72, 0); d.normal.set(0, 0, 1).applyEuler(d.rotation); d.open = d.want = 0; HATCH.p[d.i].copy(d.position); HATCH.n[d.i].copy(d.normal); }
      const h = hot === d; d.hot += ((h ? 1 : 0) - d.hot) * Math.min(1, dt * 6); const target = Math.max(d.want, h ? 0.16 : 0); d.open += (target - d.open) * Math.min(1, dt * (d.want ? 3.4 : 4.5));
      d.swing.rotation.y = d.hs * d.open * 1.95; d.lit.value = 0.40 + d.hot * 0.55 + d.want * 0.4; d.back.value = 0.75 + d.hot * 0.3 + d.want * 0.4; d.la.value = d.exit ? 0.5 : d.hot * 0.85 * (1 - Math.min(1, d.open * 1.2)) + d.want * 0.25 + d.warm * 0.16 * (1 - d.hot);
      const turn = Math.min(1, d.hot * 1.2 + d.open * 2); d.dogs.forEach((q) => (q.rotation.z = q.userData.a + turn * 1.45)); { const q = Math.max(0, Math.min(1, (d.s - s - 6.2) / 1.2)); d.tag.material.opacity = q * Math.max(0, Math.min(1, (17 - d.s + s) / 3)) * (0.85 + d.hot * 0.15); d.tag.visible = q > 0 && d.s - s < 17; }
    }
  };
  const ray = new THREE.Raycaster(), sph = new THREE.Sphere();
  const pick = (ndc, cam) => { ray.setFromCamera(ndc, cam); let best = null, bd = 17; for (const d of all) { if (!d.visible) continue; sph.set(d.position, 1.0); const h = ray.ray.intersectSphere(sph, t0); if (h) { const q = h.distanceTo(cam.position); if (q < bd && t1.copy(d.position).sub(cam.position).dot(ray.ray.direction) > 0.6) { bd = q; best = d; } } } return best; };
  return { group: g, all, update, pick, relabel };
}
