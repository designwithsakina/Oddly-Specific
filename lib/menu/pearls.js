// The menu: the oyster from Know Your Designer lies on the sand and its pearls roll out of it. One pearl for every page, the big one is home.
// Everything is placed in screen pixels first and then put into the 3D water, so names and pearls always agree on every screen.
import * as T from "three";
import SH from "../designer/shells.js";
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, V = () => new T.Vector3();
const NT = 96, NV = 22, R = 11.4, K = R / Math.max(...SH.shin.r), EYE = 4.1, DIST = 22.3, WIDE = 0.803; // where you look from, and how wide the shell then is
const OVER = { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };

function half(up, inner, nt = NT, nv = NV) {
  const at = (i) => Math.round(i * NT / nt), P = [], U = [], I = [], s = SH[inner ? "shin" : "shout"], W = nv + 1;
  for (let i = 0; i <= nt; i++) { const t = Math.PI * i / nt, c = -Math.cos(t), f = Math.sin(t), rr = SH.shin.r[at(i)] * K; for (let j = 0; j <= nv; j++) { const v = j / nv, a = Math.pow(Math.max(0, 1 - Math.pow(v, 2.6)), 0.8) * ss(0, 0.42, v) * Math.pow(f, 0.45), rib = Math.cos(t * 30) * v * v * (inner ? 0.05 : 0.13) * f, y = (up ? 1 : -1) * (a * R * (inner ? 0.185 : 0.225) + (inner ? 0 : 0.10 * ss(0, 0.2, v)) + rib * (1 - ss(0.9, 1, v))) + Math.cos(t * 15) * 0.16 * v * v * v * f; P.push(c * rr * v, y, f * rr * v); U.push(s.h[0] + c * s.r[at(i)] * v * 0.992, s.h[1] + f * s.r[at(i)] * v * 0.992); } }
  for (let i = 0; i < nt; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = a + W; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const LIGHT = /* glsl */ `precision highp float; precision highp sampler2DArray; uniform sampler2DArray uNet; uniform float uTime;
  float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  float caustic(vec2 p){ float f=uTime*7., a=floor(f); p*=.21; return mix(texture(uNet,vec3(p,mod(a,32.))).r,texture(uNet,vec3(p,mod(a+1.,32.))).r,f-a)*1.25; }
  vec3 nacre(float k){ return .5+.5*cos(6.2832*(k+vec3(0.,.33,.67))); }
  // a pearl, round, seen from the front. p: -1..1 across it. The same one as in Know Your Designer
  vec3 pearl(vec2 p,float seed){ float r2=dot(p,p), z=sqrt(max(1.-r2,0.)); vec3 N=vec3(p,z); vec2 fl=vec2(ns(p*1.7+uTime*.06+seed),ns(p*1.7+7.-uTime*.05+seed))-.5; float k=N.x*.42-N.y*.58+z*.55+fl.x*.55+uTime*.025+seed*.37; vec3 ir=nacre(k);
    vec3 b=mix(vec3(.86,.84,.86),vec3(.97,.955,.94),smoothstep(-.7,.8,N.y)); b*=mix(vec3(1.),vec3(.74,.82,.96),smoothstep(.2,-1.,N.y)*.9); b+=(ir-.5)*(.09+.17*(1.-z)); b*=.88+.12*z; b*=1.-.26*smoothstep(.8,1.,sqrt(r2))*smoothstep(.5,-1.,p.y); b+=vec3(.55,.80,1.)*pow(1.-z,3.)*.22; return b; }
  vec3 night(vec2 p,float seed){ float r2=dot(p,p), z=sqrt(max(1.-r2,0.)); vec3 N=vec3(p,z); vec2 fl=vec2(ns(p*1.5+uTime*.07+seed),ns(p*1.5+7.-uTime*.06+seed))-.5; float e=1.-z, k=N.x*.30-N.y*.42+z*.50+fl.x*.60+uTime*.02+seed*.37; vec3 ir=nacre(k);
    vec3 b=mix(vec3(.010,.022,.075),vec3(.045,.115,.330),smoothstep(-.9,.75,N.y+fl.y*.5)); vec3 sheen=mix(vec3(.10,.40,.95),vec3(.42,.22,.90),smoothstep(.25,.75,ir.r)); sheen=mix(sheen,vec3(.05,.78,.82),smoothstep(.55,.95,ir.g)*.55); b+=sheen*(.075+.62*pow(e,1.45))*(.55+.75*smoothstep(-.2,.9,ir.b));
    float cup=smoothstep(.10,.95,-p.y+fl.x*.3)*smoothstep(1.,.62,sqrt(r2)); b+=vec3(.16,.46,.95)*cup*.42;                 // the lit shell below, mirrored in it
    b+=vec3(.55,.80,1.)*pow(e,3.2)*.55; b+=vec3(.70,.86,1.)*exp(-dot(p-vec2(-.30,.44),p-vec2(-.30,.44))*13.)*.40; return b; }
  float glint(vec2 p){ vec2 h=p-vec2(-.62,.70); h=mat2(.75,-.66,.66,.75)*h; h.y+=h.x*h.x*.55; float g=exp(-(h.x*h.x*20.+h.y*h.y*900.))*.5; h=p-vec2(.62,-.62); h=mat2(.72,.70,-.70,.72)*h; return g+exp(-(h.x*h.x*70.+h.y*h.y*9.))*.2; }`;

export function pearls(canvas, { count, lite, calm }) {
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" }); gl.debug.checkShaderErrors = !!window.__check; gl.outputColorSpace = T.LinearSRGBColorSpace; gl.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.5, 200); cam.position.set(0, EYE, DIST);
  const L = new T.TextureLoader(), wait = [], pic = (f, rep) => { let t; wait.push(new Promise((r) => { t = L.load(f, r, undefined, r); })); t.anisotropy = 8; t.minFilter = T.LinearMipmapLinearFilter; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const blank = new T.DataArrayTexture(new Uint8Array(32), 1, 1, 32); blank.format = T.RedFormat; blank.needsUpdate = true;
  const time = { value: 0 }, net = { value: blank }, lit = { value: 0 }, at = { value: V() }, sheet = { value: 0 }, A = { uTime: time, uNet: net, uLit: lit, uPearl: at, uSea: sheet, uFrom: { value: new T.Vector2() }, uTo: { value: new T.Vector2() }, uK: { value: 1 } }, mat = (o) => new T.ShaderMaterial({ ...OVER, ...o, uniforms: { ...A, ...o.uniforms } });
  wait.push(new Promise((done) => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); const N = 256, d = new Uint8Array(N * N * 32); for (let f = 0; f < 32; f++) { const p = x.getImageData(f % 8 * N, (f >> 3) * N, N, N).data; for (let i = 0; i < N * N; i++) d[f * N * N + i] = p[i * 4]; }
    const t = new T.DataArrayTexture(d, N, N, 32); t.format = T.RedFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; net.value = t; done(); }; im.onerror = done; im.src = "/opening/ripples.webp"; }));

  /* the water behind, deep enough to read on, with the light still coming down through it */
  const sea = new T.Mesh(new T.PlaneGeometry(2, 2), mat({ depthTest: false, depthWrite: false, uniforms: { map: { value: pic("/shell/sea.jpg") }, uFit: { value: new T.Vector2(1, 1) }, uHead: { value: 0 } }, vertexShader: "varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}", fragmentShader: LIGHT + /* glsl */ `varying vec2 q; uniform sampler2D map; uniform vec2 uFit; uniform float uSea,uHead;
    void main(){ vec2 u=vec2(.5+(q.x-.5)*uFit.x, 1.-(1.-q.y)*uFit.y); vec2 w=vec2(ns(q*vec2(5.,7.)+uTime*.12),ns(q*vec2(5.,7.)+9.-uTime*.1))-.5; vec3 c=textureLod(map,u+w*.010,1.6).rgb; c=pow(c,vec3(1.22))*vec3(.50,.66,.98)+vec3(.004,.014,.048); c*=mix(.42,1.,smoothstep(.05,1.,q.y));
      float x=(q.x-.5)/(1.35-q.y), ray=ns(vec2(x*7.+uTime*.05,uTime*.07))*ns(vec2(x*17.-uTime*.04,3.+uTime*.05)); c+=vec3(.20,.42,.62)*ray*smoothstep(.15,1.,q.y)*.20; c+=(h1(gl_FragCoord.xy)-.5)/255.; gl_FragColor=vec4(c,1.)*uSea; }` })); sea.frustumCulled = false; sea.renderOrder = 0; scene.add(sea);
  /* the sand it lies on */
  const sand = new T.Mesh(new T.PlaneGeometry(150, 90).rotateX(-Math.PI / 2).translate(0, -1.9, -12), mat({ depthWrite: false, uniforms: { map: { value: pic("/shell/sand.jpg", true) } }, vertexShader: "varying vec3 w;void main(){ vec4 m=modelMatrix*vec4(position,1.); w=m.xyz; gl_Position=projectionMatrix*viewMatrix*m; }", fragmentShader: LIGHT + /* glsl */ `varying vec3 w; uniform sampler2D map; uniform float uSea,uLit; uniform vec3 uPearl;
    void main(){ vec3 t=texture(map,w.xz*.045).rgb; float far=length((w.xz-vec2(0.,4.))*vec2(.62,1.)), k=smoothstep(34.,5.,far); vec3 c=t*vec3(.20,.36,.56); c+=t*vec3(.42,.78,.98)*caustic(w.xz*.36)*(.35+.65*k); c+=t*vec3(.80,.86,.98)*uLit*6.4/(4.+dot(w.xz-uPearl.xz,w.xz-uPearl.xz)*.11);
      vec2 o=(w.xz-vec2(0.,5.2))/vec2(11.6,7.4); c*=1.-.80*exp(-pow(length(o),4.)*1.1); float a=k*uSea; gl_FragColor=vec4(c*a,a); }` })); sand.frustumCulled = false; sand.renderOrder = 1; scene.add(sand);

  /* the oyster */
  const VS = "varying vec2 q;varying vec3 w,N;uniform float uSide;void main(){ q=uv; vec4 m=modelMatrix*vec4(position,1.); w=m.xyz; N=mat3(modelMatrix)*normal*uSide; gl_Position=projectionMatrix*viewMatrix*m; }";
  const VS2 = VS.replace("uniform float uSide;", "uniform float uSide;uniform vec2 uFrom,uTo;uniform float uK;").replace(/\}$/, " gl_Position.xy=((gl_Position.xy/gl_Position.w-uFrom)*uK+uTo)*gl_Position.w; }"); // the big oyster in miniature, set down anywhere on the picture
  const FS = LIGHT + /* glsl */ `uniform sampler2D map; uniform float uIn,uLit,uTurn; uniform vec3 uPearl; varying vec2 q; varying vec3 w,N;
    void main(){ vec3 n=normalize(N), v=normalize(cameraPosition-w), t=texture(map,q,-.5).rgb, c; float sun=max(n.y*.8+.35,0.), ca=caustic(w.xz*.36+w.y*.3); vec3 Lp=uPearl-w; float d2=dot(Lp,Lp), near=max(dot(n,normalize(Lp))*.6+.4,0.)*uLit*22./(d2+9.);
      if(uIn>.5){ float k=dot(n,v)*1.6+q.x*2.2+q.y*3.1+sin(q.x*21.+q.y*13.)*.12+uTime*.03; vec3 ir=nacre(k); c=t*mix(vec3(.38,.50,.66),vec3(.86,.93,1.),sun)*(.96+.17*(ir-.5)); vec3 h=normalize(v+vec3(-.15,.9,.35)); c+=vec3(1.,.97,.95)*pow(max(dot(n,h),0.),22.)*.26+ir*pow(max(dot(n,h),0.),5.)*.06; c+=t*(vec3(.80,.95,1.14)+.20*(ir-.5))*near*.62; c+=t*vec3(.6,.85,.95)*ca*.24*sun; }
      else { sun=mix(sun,.95,uTurn); c=t*mix(vec3(.16,.25,.38),vec3(.80,.92,1.),sun*sun)+t*vec3(.70,1.,1.1)*ca*.5*sun; c+=nacre(dot(n,v)*1.4+q.x*2.+uTime*.05)*vec3(.10,.12,.16)*pow(1.-abs(dot(n,v)),1.5); c+=vec3(.14,.34,.52)*pow(1.-abs(dot(n,v)),3.)*.7; float g=dot(c,vec3(.3,.5,.2)); vec3 pl=pow(vec3(g),vec3(1.25))*vec3(1.12,1.30,1.52)+(nacre(q.x*2.6+q.y*1.9+dot(n,v)*.8)-.5)*vec3(.20,.20,.26)*g+vec3(.03,.07,.14); c=mix(c,pl,.82*uTurn); }
      c=mix(c,.78+.22*(1.-exp(-(c-.78)/.22)),step(.78,c)); gl_FragColor=vec4(c,1.); }`;
  const tin = pic("/reef/shin.webp"), tout = pic("/reef/shout.webp"), turn = { value: 1 }, skin = (inner, side) => new T.ShaderMaterial({ uniforms: { ...A, map: { value: inner ? tin : tout }, uIn: { value: inner ? 1 : 0 }, uSide: { value: side }, uTurn: turn }, vertexShader: VS2, fragmentShader: FS, side: T.DoubleSide, transparent: true });
  const part = (up) => { const o = new T.Group(); for (const inner of [false, true]) { const m = new T.Mesh(half(up, inner), skin(inner, (up ? 1 : -1) * (inner ? 1 : -1))); m.frustumCulled = false; m.renderOrder = 3; o.add(m); } return o; }, shell = new T.Group(), low = part(false), top = part(true); shell.add(low, top); scene.add(shell);

  /* the big pearl, with the logo under its skin */
  const HALO = /* glsl */ `vec4 halo(float hl,float k){ vec3 hc=mix(vec3(.80,.92,1.),vec3(.36,.70,1.),smoothstep(0.,.34,hl)); float ha=(exp(-hl*11.)*.34+exp(-hl*3.6)*.26)*smoothstep(.70,.30,hl)*k; return vec4(hc*ha,ha*.10); }`;
  const big = new T.Mesh(new T.PlaneGeometry(2, 2), mat({ depthWrite: false, depthTest: false, uniforms: { uLogo: { value: pic("/shell/logo.webp") }, uP: { value: V() }, uSz: { value: 1 }, uA: { value: 0 }, uSee: { value: 0 } }, vertexShader: "varying vec2 p;uniform vec3 uP;uniform float uSz;uniform vec2 uFrom,uTo;uniform float uK;void main(){ p=position.xy*1.7; vec4 m=viewMatrix*vec4(uP,1.); m.xy+=p*uSz; gl_Position=projectionMatrix*m; gl_Position.xy=((gl_Position.xy/gl_Position.w-uFrom)*uK+uTo)*gl_Position.w; }", fragmentShader: LIGHT + HALO + /* glsl */ `varying vec2 p; uniform sampler2D uLogo; uniform float uA,uSee;
    void main(){ float r=length(p), px=fwidth(r)+1e-5; vec4 o=halo(max(r-1.,0.),1.25+.14*sin(uTime*1.1)); if(r<1.+px){ vec3 c=night(p,0.); c*=mix(.72,1.,smoothstep(.15,.95,r)); vec2 u=(p-vec2(0.,-.015))/vec2(.735,.735*0.7098)*.5+.5; if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ vec4 g=texture(uLogo,u,-.6); c=mix(c,g.rgb*1.04,g.a*uSee); } c+=glint(p); o=mix(o,vec4(c,1.),smoothstep(1.+px,1.-px,r)); } gl_FragColor=o*uA; }` })); big.frustumCulled = false; big.renderOrder = 8; scene.add(big);

  /* the pearls. Each one is a round picture turned to you: place and size, then its own colour and how much it glows */
  const MAX = 420, bg = new T.InstancedBufferGeometry(); bg.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); bg.setIndex([0, 1, 2, 0, 2, 3]);
  const pos = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(T.DynamicDrawUsage), own = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(T.DynamicDrawUsage); const dark = new T.InstancedBufferAttribute(new Float32Array(MAX), 1).setUsage(T.DynamicDrawUsage); bg.setAttribute("dark", dark); bg.setAttribute("at", pos); bg.setAttribute("own", own);
  const string = new T.Mesh(bg, mat({ depthWrite: false, vertexShader: "attribute vec4 at,own;attribute float dark;varying vec2 p;varying vec4 o_;varying float dk;void main(){ o_=own; dk=dark; float e=own.y>.001?1.7:own.y<-.001?1.9:1.12; p=position.xy*e; vec4 m=viewMatrix*vec4(at.xyz,1.); m.xy+=p*at.w*(own.y<-.001?vec2(1.,.34):vec2(1.)); gl_Position=projectionMatrix*m; }", fragmentShader: LIGHT + HALO + /* glsl */ `varying vec2 p; varying vec4 o_; varying float dk;
    void main(){ float r=length(p), px=fwidth(r)+1e-5; vec4 o=vec4(0.); if(o_.y<-.001){ gl_FragColor=vec4(0.,.004,.014,1.)*exp(-r*r*1.9)*smoothstep(1.9,1.2,r)*-o_.y*o_.z; return; } if(o_.y>.001) o=halo(max(r-1.,0.),o_.y*1.25); if(r<1.+px){ vec3 c=pearl(p,o_.x)*mix(.93,1.04,o_.y); if(dk>.002) c=mix(c,night(p,o_.x),smoothstep(dk*1.5,dk*1.5-.45,r)); vec2 t=vec2(cos(o_.w),sin(o_.w)); if(o_.w<50.) c*=1.-.40*smoothstep(.66,1.,abs(dot(p,t))); else c*=1.-.30*smoothstep(.1,-1.,p.y)*(1.-dk);  c+=glint(p)*(.9+.5*o_.y)+exp(-dot(p-vec2(-.34,.42),p-vec2(-.34,.42))*26.)*.34; o=mix(o,vec4(c,1.),smoothstep(1.+px,1.-px*1.5,r)); } gl_FragColor=o*o_.z; }` })); string.frustumCulled = false; string.renderOrder = 6; scene.add(string);

  /* bubbles */
  const NB = lite ? 26 : 44, bp = new T.InstancedBufferAttribute(new Float32Array(NB * 4), 4).setUsage(T.DynamicDrawUsage), bq = new T.InstancedBufferAttribute(new Float32Array(NB * 3), 3).setUsage(T.DynamicDrawUsage), bug = new T.InstancedBufferGeometry(); bug.setAttribute("position", bg.attributes.position); bug.setIndex([0, 1, 2, 0, 2, 3]); bug.setAttribute("at", bp); bug.setAttribute("sz", bq); bug.instanceCount = NB;
  const bub = new T.Mesh(bug, mat({ depthWrite: false, depthTest: false, uniforms: { map: sea.material.uniforms.map, uFit: sea.material.uniforms.uFit, uRes: { value: new T.Vector2(1, 1) } }, vertexShader: "attribute vec4 at;attribute vec3 sz;varying vec2 p;varying float a,sd;void main(){ p=position.xy*1.06; a=at.w; sd=sz.z; vec4 m=viewMatrix*vec4(at.xyz,1.); m.xy+=p*sz.xy; gl_Position=projectionMatrix*m; }", fragmentShader: LIGHT + /* glsl */ `varying vec2 p; varying float a,sd; uniform sampler2D map; uniform vec2 uFit,uRes;
    vec3 water(vec2 q){ q=clamp(q,.01,.99); vec3 c=textureLod(map,vec2(.5+(q.x-.5)*uFit.x,1.-(1.-q.y)*uFit.y),2.).rgb; return pow(c,vec3(1.22))*vec3(.50,.66,.98)+vec3(.004,.014,.048); }
    void main(){ float r=length(p), px=fwidth(r)+1e-5; if(r>1.+px) discard; float z=sqrt(max(1.-r*r,0.)), e=1.-z, wob=(ns(p*2.1+sd+uTime*.5)-.5)*.16; vec3 N=normalize(vec3(p+wob*p.yx,z+.001)); float f=pow(e,2.4);
      vec2 q=gl_FragCoord.xy/uRes; vec3 behind=water(vec2(q.x-N.x*.16,1.-(1.-q.y)*.55-N.y*.26))*1.25;                       // upside down, the way a drop of air shows the sea
      vec3 ir=nacre(e*1.35+N.x*.16+sd*.4+uTime*.03); vec3 c=behind*(.30+.70*f)+vec3(.42,.78,1.)*f*.85+(ir-.42)*vec3(.30,.26,.34)*smoothstep(.15,.95,e);
      vec2 h=mat2(.72,-.69,.69,.72)*(p-vec2(-.42,.47)); h.y+=h.x*h.x*.75; float win=exp(-(h.x*h.x*11.+h.y*h.y*95.)); win=smoothstep(.18,.85,win);     // a curved streak of daylight
      float low=smoothstep(.52,.90,r)*smoothstep(1.,.93,r)*pow(max(dot(normalize(p+1e-4),normalize(vec2(.55,-.84))),0.),4.); float dot2=exp(-dot(p-vec2(.40,-.50),p-vec2(.40,-.50))*70.);
      c+=vec3(.92,.98,1.)*win*.95+vec3(.66,.92,1.)*low*.80+vec3(.9,.98,1.)*dot2*.55; float body=clamp(.10+.62*f+win*.9+low*.6+dot2*.4,0.,1.); body*=smoothstep(1.+px,1.-px*1.5,r)*a; gl_FragColor=vec4(c*body,body); }` })); bub.frustumCulled = false; bub.renderOrder = 5; scene.add(bub);
  const drops = Array.from({ length: NB }, () => ({ t: 1, life: 1, x: 0, y: 0, w: 0, ph: 0, s: 1 }));

  let spots = [], crumbs = [], rAt = null, W = 1, H = 1, D = 1, F = 1, S = 1, seat = { x: 0, y: 0 }, home = { x: 0, y: 0 }, small = 0.1, zed = 6, path = null, pace = 16, frames = 0, bigR = 16;
  const toWorld = (x, y, z, out) => out.set((x - seat.x) * (DIST - z) / F, EYE - (y - (seat.y - F * EYE / DIST)) * (DIST - z) / F, z);
  const curve = (P, n) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, u = t * t, v = u * t; o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v))); } } o.push(P[P.length - 1]); const len = [0]; for (let i = 1; i < o.length; i++) len.push(len[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); return { o, len, L: len[len.length - 1] }; };
  const along = (s) => { const { o, len, L } = path; s = Math.max(0, Math.min(L, s)); let a = 0, b = len.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (len[m] <= s) a = m; else b = m; } const k = (s - len[a]) / Math.max(1e-6, len[b] - len[a]); return [mix(o[a][0], o[b][0], k), mix(o[a][1], o[b][1], k), Math.atan2(o[b][1] - o[a][1], o[b][0] - o[a][0])]; };
  const where = [], glow = Array(count).fill(0), turned = Array(count).fill(0), chosen = Array(count).fill(0), p3 = V();

  /* where a point of the picture lies on the sand: how deep that is */
  const depthAt = (y) => DIST - (EYE + 1.9) * F / Math.max(8, y - (seat.y - F * EYE / DIST));
  const tellName = (i, x, y, inn) => { const w = where[i] ||= {}; w.x = x; w.y = y; w.in = inn; }, pearlGlow = (i, here, t) => Math.max(0.16, glow[i], i === here ? 0.62 + 0.1 * Math.sin(t * 1.1) : 0);
  const loose = {
    // they roll out over the lip and come to rest on the sand. The one you are on lifts off it
    roll(dt, t, o, out, hot, here, put) {
      const all = []; crumbs.forEach((c) => { const k = 1 - (1 - Math.min(1, Math.max(0, (out - c.d) / (1 - c.d)))) ** 2, [x, y] = along(c.s * k), X = x + c.ox * k, Y = y + c.oy * k; if (k > 0.02) all.push({ x: X, y: Y, r: c.r, seed: c.seed + (1 - k) * 6, a: ss(0.02, 0.1, k), g: 0, d: 0, up: 0 }); });
      spots.forEach((q, i) => { const s1 = q.s, k = 1 - (1 - Math.min(1, Math.max(0, (out - (0.30 - 0.05 * i)) / 0.70))) ** 2.2, [x, y] = along(s1 * k), g_ = glow[i], lift = (g_ * 1.15 + 0.05 * chosen[i]) * q.r + Math.sin(t * 1.4) * 3 * g_; tellName(i, x, y, k > 0.93 && out > 0); const big_ = 1 + 0.60 * chosen[i] + 0.20 * g_; where[i].lift = lift; where[i].big = big_; if (k > 0.01) all.push({ x, y, r: rAt(y) * big_, seed: i * 0.9 + (1 - k) * 7, a: ss(0.01, 0.06, k), g: pearlGlow(i, here, t), d: turned[i], up: lift, big: 1 }); });
      all.sort((a, b) => a.y - b.y); for (const p of all) { const z = Math.min(DIST - 4, depthAt(p.y)), far = p.up / Math.max(1, p.r); put(p.x + p.r * 0.12, p.y + p.r * 0.05, z - 0.2, p.r * (1.12 + 0.25 * far), 0, -0.95 / (1 + far * 0.9), p.a, 0); } for (const p of all) { const z = Math.min(DIST - 4, depthAt(p.y)); put(p.x, p.y - p.r * 0.86 - p.up, z, p.r, p.seed, p.g, p.a, p.d); }
    },
  };

  return {
    ready: Promise.all(wait), where,
    /** plan: what the page wants, in pixels. through: the way the pearls roll. spots: where each one comes to rest (in the order of the pages) */
    plan(o) {
      ({ W, H, S, seat, home } = o); spots = (o.spots || []).map((q) => ({ ...q })); rAt = o.rAt; where.forEach((w) => { w.in = false; }); D = Math.min(devicePixelRatio || 1, 2); small = o.icon / S; bigR = o.bead; gl.setPixelRatio(D); gl.setSize(W, H, false);
      F = S * WIDE; cam.fov = 2 * Math.atan(H / 2 / F) * 180 / Math.PI; cam.aspect = W / H; cam.setViewOffset(W, H, W / 2 - seat.x, H / 2 + F * EYE / DIST - seat.y, W, H); cam.updateProjectionMatrix();
      const a = W / H, fit = sea.material.uniforms.uFit.value; a > 1.333 ? fit.set(1, 1.333 / a) : fit.set(a / 1.333, 1); bub.material.uniforms.uRes.value.set(W * D, H * D);
      path = curve(o.through, 24); for (const q of spots) { let best = 1e9; path.o.forEach((c, k) => { const d = Math.hypot(c[0] - q.x, c[1] - q.y); if (d < best) { best = d; q.s = path.len[k]; } }); }
      // small loose pearls that keep the big ones company
      crumbs = []; { const n = lite ? 34 : 64; for (let k = 0, tries = 0; k < n && tries < 900; tries++) { const q = Math.random() ** 0.8 * path.L, [x, y, a] = along(q), w = (Math.random() + Math.random() - 1) * rAt(y) * 5.4, X = x - Math.sin(a) * w * 1.5, Y = y + Math.cos(a) * w * 0.42; if (Y < o.shore || spots.some((p) => Math.abs(X - p.x) < p.r * 2 && Math.abs(Y - p.y) < p.r * 1.2) || (o.keep || []).some(([l, t, rr, b]) => X > l && X < rr && Y > t && Y < b)) continue; crumbs.push({ s: q, ox: X - x, oy: Y - y, r: rAt(Y) * (0.13 + 0.17 * Math.random() ** 2), seed: Math.random() * 3, d: Math.random() * 0.25 }); k++; } }
    },
    /** o: 0 shut in the corner, 1 open. out: how far the pearls have rolled, 0..1 */
    draw(dt, o, out, hot, here) {
      time.value += calm ? 0 : dt; const t = time.value, go = ss(0, 0.62, o), w = ss(0.26, 0.92, o), sway = calm ? 0 : Math.sin(t * 0.6) * 0.012;
      sheet.value = ss(0.05, 0.55, o); const sc = Math.exp(mix(Math.log(small), 0, go)); A.uFrom.value.set(seat.x / W * 2 - 1, 1 - seat.y / H * 2); A.uTo.value.set(mix(home.x, seat.x, go) / W * 2 - 1, 1 - mix(home.y, seat.y, go) / H * 2); A.uK.value = sc; turn.value = 1 - go; const cr = this.crack * (1 - ss(0, 0.45, o)); shell.rotation.set((0.92 - 0.30 * cr) * (1 - go), 0, 0);
      const spring = o > 0.7 && o < 1 ? Math.sin((o - 0.7) * 21) * 0.05 * (1 - o) * 3 : 0; top.rotation.x = -(0.02 + 0.85 * cr + 1.66 * w + spring + sway * w); low.rotation.x = 0.10 * w;
      const e = ss(0.46, 0.96, o), u = big.material.uniforms; at.value.set(0, mix(0.3, 1.35, e) + Math.sin(t * 0.75) * 0.10 * e, 4.7); u.uP.value.copy(at.value); u.uSz.value = mix(1.0, 2.72, e); u.uA.value = ss(0.34, 0.5, o); u.uSee.value = ss(0.74, 1, o); lit.value = 0.60 * ss(0.30, 0.8, o) * (0.94 + 0.06 * Math.sin(t * 1.1)); big.visible = o > 0.34;
      let n = 0; for (let i = 0; i < count; i++) { glow[i] += ((hot === i ? 1 : 0) - glow[i]) * (1 - Math.exp(-dt * 8)); chosen[i] += ((here === i ? 1 : 0) - chosen[i]) * (1 - Math.exp(-dt * 6)); turned[i] += ((hot === i || here === i ? 1 : 0) - turned[i]) * (1 - Math.exp(-dt * 5)); }
      const put = (x, y, z, rad, seed, g_, al, dk, ang = 99) => { if (n >= MAX) return; toWorld(x, y, z, p3); const i = n * 4; pos.array[i] = p3.x; pos.array[i + 1] = p3.y; pos.array[i + 2] = p3.z; pos.array[i + 3] = rad * (DIST - z) / F; own.array[i] = seed; own.array[i + 1] = g_; own.array[i + 2] = al; own.array[i + 3] = ang; dark.array[n] = dk; n++; };
      if (o > 0.35) loose.roll(dt, t, o, out, hot, here, put);
      bg.instanceCount = n; string.visible = n > 0; pos.needsUpdate = own.needsUpdate = dark.needsUpdate = true;
      // bubbles: a breath of them as it opens, then a few now and then, and from the pearl you are on
      drops.forEach((b, i) => {
        if (b.t >= 1 && o > 0.45) { const burst = o < 0.98 && i % 2, own_ = hot >= 0 && where[hot]?.in && i % 4 === 0; if (burst || own_ || Math.random() < dt * 0.10) { b.t = 0; b.s = 3 + Math.random() ** 2.4 * S * 0.034; b.life = 3 + Math.random() * 2.8; b.ph = Math.random() * 6; if (own_) { b.x = where[hot].x + (Math.random() - 0.5) * bigR; b.y = where[hot].y - spots[hot].r * 0.7 - (where[hot].lift || 0) * 1.6; b.s = 2.5 + Math.random() * 6; b.t = Math.random() * 0.2; } else { b.x = seat.x + (Math.random() < 0.5 ? -1 : 1) * S * (0.16 + 0.26 * Math.random()); b.y = seat.y + S * (0.02 + 0.1 * Math.random()); } } }
        // they grow as they rise, and never stay quite round
        b.t = Math.min(1, b.t + dt / b.life); const y = b.y - (b.t * 0.55 + b.t * b.t * 0.45) * H * (0.50 + 0.006 * b.s), x = b.x + Math.sin(t * 1.9 + b.ph) * (4 + b.s * 0.25), z = zed + (i % 5) * 0.4; toWorld(x, y, z, p3); bp.setXYZW(i, p3.x, p3.y, p3.z, ss(0, 0.08, b.t) * ss(1, 0.72, b.t) * ss(0.4, 0.7, o));
        const k = b.s * (0.82 + 0.40 * b.t) * (DIST - z) / F, q = Math.sin(t * 5.2 + b.ph) * 0.045 * Math.min(1, b.s / 9); bq.setXYZ(i, k * (1 + q), k * (1 - q), b.ph); }); bp.needsUpdate = bq.needsUpdate = true;
      gl.render(scene, cam);
      // a device that cannot keep up gets a few pixels less, once or twice
      if (dt > 0 && o > 0.99) { pace = pace * 0.95 + dt * 50; if (++frames > 70 && pace > 34 && D > 1.1) { D = Math.max(1, D * 0.75); frames = 0; gl.setPixelRatio(D); gl.setSize(W, H, false); bub.material.uniforms.uRes.value.set(W * D, H * D); } }
    },
    spotR: (i) => spots[i]?.r || 0,
    /** a still of it, shut, for the corner */
    icon(px, c) { const keep = [seat, home, small], u = big.material.uniforms, m = big.material; home = { x: W / 2, y: H / 2 }; small = px / S; this.crack = c; this.draw(0, 0, 0, -1, -1); const e = ss(0.12, 0.7, c); at.value.set(0, 0.9 + 0.5 * c, 4.7).applyEuler(shell.rotation); u.uP.value.copy(at.value); u.uSz.value = 2.35; u.uA.value = e; u.uSee.value = 0; lit.value = 0.85 * ss(0, 0.6, c); m.depthTest = true; m.needsUpdate = true; big.visible = c > 0.12; gl.render(scene, cam); m.depthTest = false; m.needsUpdate = true; this.crack = 0; [seat, home, small] = keep; },
    crack: 0,
    end() { gl.dispose(); gl.forceContextLoss(); },
  };
}
