// The water, the glass tunnel and the sea bed. The far water is the site's own underwater video,
// and everything in front of it fades into that same picture.
import { film as reel } from "@/lib/films";
import { filmAt } from "@/lib/media";
import * as THREE from "three";
export const GAP = 12, SLOTS = 6, LAP = GAP * SLOTS, RAD = 1.9, FLOOR = -1.1;
export const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const A = 2.3, K = Math.PI * 2 / 36, B = 0.35, Q = Math.PI * 2 / 72;
// distance along the tunnel, sideways, height -> a point in the world
export const place = (s, side, y, o) => {
  const dx = A * K * Math.cos(s * K), n = Math.hypot(1, dx);
  return o.set(A * Math.sin(s * K) + side / n, B * Math.sin(s * Q) + y, -s + side * dx / n);
};
export const yaw = (s) => -Math.atan(A * K * Math.cos(s * K));
export const PATH = /* glsl */ `
  vec3 place(float s, float side, float y){ float dx=${(A * K).toFixed(5)}*cos(s*${K.toFixed(6)}), n=sqrt(1.+dx*dx);
    return vec3(${A.toFixed(3)}*sin(s*${K.toFixed(6)})+side/n, ${B.toFixed(3)}*sin(s*${Q.toFixed(6)})+y, -s+side*dx/n); }`;

/* Phones get the same scene made a lighter way: a sharp still of the footage moved by the shader instead of a playing video,
   and glass that is laid over the view instead of copying the whole screen to bend it. If a phone ever gives up, the next load is lighter still. */
export const LITE = matchMedia("(pointer:coarse)").matches && Math.min(innerWidth, innerHeight) < 900;
const keep = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} } };
export const WEAK = LITE && (keep.get("tunnel-weak") === "1" || keep.get("tunnel-live") === "1"); if (WEAK) keep.set("tunnel-weak", "1");
export const mark = (on) => { if (LITE) keep.set("tunnel-live", on ? "1" : null); }; if (LITE) addEventListener("pagehide", () => mark(false));
/* pictures shared by everything under water */
const load = new THREE.TextureLoader(), wrapped = (t) => { t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; return t; };
export const time = { value: 0 }, eye = { value: 0 }, haze = { value: wrapped(load.load("/tunnel/tex/haze.png")) }, film = { value: wrapped(load.load(LITE ? "/tunnel/tex/water-m.jpg" : "/tunnel/tex/water.jpg", (t) => sea.ready?.(t))) };
export const sea = { ready: null };
const blank = new THREE.DataArrayTexture(new Uint8Array(32), 1, 1, 32); blank.format = THREE.RedFormat; blank.needsUpdate = true; export const net = { value: blank };
export const COMMON = { uTime: time, uSkyT: time, uHaze: haze, uFilm: film, uNet: net };
{ const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); const N = 256, d = new Uint8Array(N * N * 32); for (let f = 0; f < 32; f++) { const p = x.getImageData(f % 8 * N, (f >> 3) * N, N, N).data; for (let i = 0; i < N * N; i++) d[f * N * N + i] = p[i * 4]; }
  const t = new THREE.DataArrayTexture(d, N, N, 32); t.format = THREE.RedFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; net.value = t; }; im.src = "/opening/ripples.webp"; }
// the still is shown first, the moving footage takes over once it plays
const movie = LITE ? null : document.createElement("video"); if (movie) Object.assign(movie, { muted: true, loop: true, playsInline: true, preload: "auto" });
// the film only runs while you are in here
export const run = (on) => { if (!movie || matchMedia("(prefers-reduced-motion:reduce)").matches) return; movie.want = on; if (!on) return movie.pause(); if (!movie.asked) { movie.asked = true; reel(filmAt("tunnel")).then((src) => { if (!src.startsWith("blob:")) movie.crossOrigin = "anonymous"; movie.src = src; if (movie.want) movie.play().catch(() => {}); }); movie.addEventListener("playing", () => { const v = wrapped(new THREE.VideoTexture(movie)); v.generateMipmaps = false; const go = () => { film.value = v; }; movie.requestVideoFrameCallback ? movie.requestVideoFrameCallback(go) : setTimeout(go, 120); /* only once it holds a picture, so nothing blinks */ }, { once: true }); addEventListener("pointerdown", () => { if (movie.paused && movie.want && movie.src) movie.play().catch(() => {}); }); } if (movie.src) movie.play().catch(() => {}); };

export const WATER = (LITE ? "\n#define LITE\n" : "") + /* glsl */ `
  uniform sampler2D uHaze,uFilm; uniform float uSkyT; uniform mediump sampler2DArray uNet;
  float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  // which part of the footage lies in a direction. x: around, y: 0 at the horizon, 1 at the surface
  vec2 dirUv(vec3 d){ return vec2(.5+atan(d.x,-d.z)/${LITE?"1.30":"1.95"}, asin(clamp(d.y,-1.,1.))/${LITE?".90":".60"}); }
  float dusk(vec3 d){ float a=abs(atan(d.x,-d.z)); return mix(1.,.42,smoothstep(.95,2.3,a)); }
  vec3 water(vec3 d){ vec2 u=dirUv(d); vec3 c=textureLod(uHaze,vec2(u.x,clamp(u.y,0.,1.)),0.).rgb; return c*dusk(d)*mix(1.,.38,smoothstep(0.,-.85,d.y)); }
  // the footage itself. the coral at its edges is swapped for plain water, the real coral stands in the scene
  vec3 sky(vec3 d){ vec2 u=dirUv(d); vec3 far=water(d); if(u.y<-.02) return far; float x=abs(mod(u.x,2.)-1.); x=min(x,1.-x);
    
    #ifdef LITE
    float up=smoothstep(.35,.95,u.y); vec2 z=u+(vec2(ns(u*vec2(16.,34.)+uSkyT*.35),ns(u*vec2(15.,30.)+9.-uSkyT*.30))-.5)*vec2(.016,.022)*up; float ray=ns(vec2((u.x-.5)/(1.25-min(u.y,1.05))*8.,uSkyT*.16));
    vec3 c=textureLod(uFilm,vec2(z.x,.30+.70*clamp(z.y>1.?1.-(z.y-1.)*.55:z.y,0.,1.)),0.).rgb*dusk(d)*(1.+(ray-.5)*.22*smoothstep(.05,.45,u.y));
    #else
    vec3 c=textureLod(uFilm,vec2(u.x,.30+.70*clamp(u.y>1.?1.-(u.y-1.)*.55:u.y,0.,1.)),0.).rgb*dusk(d);
    #endif
    float coral=smoothstep(.31,.20,x)*smoothstep(.46,.30,u.y); return mix(c,far,max(coral,smoothstep(.05,-.02,u.y))); }
  // water swallows red first, then everything turns the colour of the sea behind it
  vec3 sink(vec3 c, vec3 w){ vec3 v=w-cameraPosition; float d=length(v); c*=exp(-d*vec3(.075,.022,.010)); return mix(water(v/d),c,exp(-pow(d*.047,1.4))); }
  float caustic(vec2 p, float t){ float f=t*7., a=floor(f); p*=.21; return mix(texture(uNet,vec3(p,mod(a,32.))).r,texture(uNet,vec3(p,mod(a+1.,32.))).r,f-a)*1.25; }`;

// metal and other standard materials get the same water in front of them
export const wet = (m) => { m.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, COMMON); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWet;").replace("#include <project_vertex>", "#include <project_vertex>\nvec4 ww=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nww=instanceMatrix*ww;\n#endif\nvWet=(modelMatrix*ww).xyz;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWet; uniform float uTime;\n" + WATER).replace("#include <fog_fragment>", "vec3 nW=inverseTransformDirection(normal,viewMatrix); gl_FragColor.rgb+=(gl_FragColor.rgb+.03)*vec3(.9,1.5,1.6)*caustic(vWet.xz*1.9+vWet.y*1.2,uTime)*smoothstep(-.5,.9,nW.y); gl_FragColor.rgb=sink(gl_FragColor.rgb,vWet);");
}; return m; };

export function world(phone) {
  const g = new THREE.Group(), add = (m, o) => { m.renderOrder = o; m.frustumCulled = false; g.add(m); return m; }, S = (o) => new THREE.ShaderMaterial({ ...o, uniforms: { ...COMMON, uS: eye, ...o.uniforms } });

  // open water all around: the site's footage
  add(new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), S({ side: THREE.BackSide, depthTest: false, depthWrite: false,
    vertexShader: `varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); }`,
    fragmentShader: WATER + `varying vec3 d; void main(){ vec3 c=sky(normalize(d)); c+=(h1(gl_FragCoord.xy)-.5)/200.; gl_FragColor=vec4(c,1.); }` })), -20);

  // sand
  const W = 70, Z = 64, pg = new THREE.PlaneGeometry(1, 1, 110, 110);
  const BED = /* glsl */ `float bed(vec2 p){ float x=p.x-2.3*sin(-p.y*${K.toFixed(6)}); return -2.75+(ns(p*.13)*1.0+ns(p*.37+7.)*.34)*smoothstep(1.,6.,abs(x))+smoothstep(8.,30.,abs(x))*1.6; }`;
  add(new THREE.Mesh(pg, S({ side: THREE.DoubleSide, vertexShader: WATER + BED + `uniform float uS; varying vec3 w; void main(){ float z=-floor(uS)+9.-uv.y*${Z}.; vec2 p=vec2(position.x*${W}.,z); w=vec3(p.x,bed(p),p.y); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: WATER + PATH + /* glsl */ `varying vec3 w; uniform float uTime;
      float ripple(vec2 p){ float b=ns(p*.6)*3.4; float s=sin(p.y*7.5+p.x*1.6+b*2.2); return (1.-abs(s))*.55${LITE?'':'+ns(p*11.)*.34'}; }
      void main(){ float d=distance(w,cameraPosition), lod=exp(-d*.10); vec3 N=normalize(cross(dFdx(w),dFdy(w))); if(N.y<0.) N=-N; vec2 e=vec2(.03,0.); float r=ripple(w.xz); vec2 gr=vec2(ripple(w.xz+e.xy)-r,ripple(w.xz+e.yx)-r)/.03*.055*lod; N=normalize(N-vec3(gr.x,0.,gr.y));
      float grain=ns(w.xz*85.), dirt=ns(w.xz*.8+4.)*.6+ns(w.xz*3.1)*.4, bits=smoothstep(.80,.88,ns(w.xz*6.5))*smoothstep(.45,.75,dirt)*lod;
      vec3 sand=mix(vec3(.50,.62,.64),vec3(.74,.82,.80),dirt)*(.86+.28*(grain-.5)*lod+.0); sand=mix(sand,vec3(.10,.15,.17),bits*.8);
      float sun=max(dot(N,normalize(vec3(.10,.80,-.45))),0.); float ca=caustic(w.xz*.95,uTime), c2=caustic(w.xz*.41+3.,uTime*.7);
      vec3 c=sand*(vec3(.10,.20,.25)+vec3(.24,.34,.36)*pow(sun,2.2)); c+=sand*vec3(.72,1.0,1.04)*ca*(.55+.65*c2)*sun*1.25;
      float ax=abs(w.x-2.3*sin(-w.z*${K.toFixed(6)})); c*=mix(.42,1.,smoothstep(.6,2.7,ax));                         // the tunnel's own shadow
      gl_FragColor=vec4(sink(c,w),1.); }` })), -10);

  const wrap = 54, RECYCLE = `uniform float uS; float around(float s){ return s+${wrap}.*ceil((uS-9.-s)/${wrap}.); }`;
  const many = (geo, n, data, vert, frag, o, order) => { const ig = new THREE.InstancedBufferGeometry(); ig.index = geo.index; ig.setAttribute("position", geo.attributes.position); ig.setAttribute("uv", geo.attributes.uv); ig.instanceCount = n; const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set(data(i), i * 4); ig.setAttribute("it", new THREE.InstancedBufferAttribute(a, 4));
    return add(new THREE.Mesh(ig, S({ side: THREE.DoubleSide, vertexShader: WATER + PATH + BED + RECYCLE + `attribute vec4 it; uniform float uTime; varying vec3 w; varying vec2 q; varying float id,d; void main(){ id=it.w; q=uv; vec3 b=place(around(it.x),it.y,0.); ${vert} d=distance(w,cameraPosition); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`, fragmentShader: WATER + `uniform float uTime; varying vec3 w; varying vec2 q; varying float id,d; ${frag}`, ...o })), order); };

  // coral, cut out of the site's own footage and given some body
  const rn = WEAK ? 12 : phone ? 18 : 30;
  many(new THREE.PlaneGeometry(1, 1, 28, 14), rn, (i) => { const big = 2.6 + 6.2 * hash(i * 5 + 1) ** 1.3, sd = i % 2 ? 1 : -1; return [i / rn * wrap + hash(i) * 1.4, sd * (2.35 + big * 0.47 + 6.5 * hash(i * 3 + 2) ** 2), big, hash(i * 7 + 3)]; }, /* glsl */ `
      b.y=bed(b.xz); float W=it.z,H=W*.502*(.85+.4*fract(id*7.)); vec3 f=normalize(vec3(cameraPosition.x-b.x,0.,cameraPosition.z+7.-b.z)); vec3 r=vec3(f.z,0.,-f.x); if(id>.5) q.x=1.-q.x;
      float px=position.x*2., puff=(1.-px*px)*(.30-.22*uv.y)+ns(uv*vec2(7.,5.)+id*20.)*.07; w=b+r*position.x*W+vec3(0.,uv.y*H-H*.13,0.)+f*puff*W;`,
    /* glsl */ `uniform sampler2D map; void main(){ vec4 t=texture2D(map,q); float a=(t.a-.45)/max(fwidth(t.a),.001)+.5; if(a<.05) discard; float l=dot(t.rgb,vec3(.3,.5,.2));
      vec3 c=t.rgb*mix(vec3(1.),id<.3?vec3(1.35,.92,.95):id<.6?vec3(1.25,1.05,.82):vec3(.95,.95,1.12),.75)*(.62+.65*q.y); c+=t.rgb*vec3(1.1,1.7,1.7)*caustic(w.xz*1.1+w.y*.9,uTime)*smoothstep(.12,.45,l)*(.4+.8*q.y); c*=smoothstep(-.02,.16,q.y)*.7+.3; gl_FragColor=vec4(sink(c,w),clamp(a,0.,1.)); }`,
    { alphaToCoverage: true, uniforms: { map: { value: Object.assign(load.load("/tunnel/tex/reef.webp"), { anisotropy: 4 }) } } }, -9);

  // soft shafts standing in the water nearby
  const n = WEAK ? 2 : phone ? 5 : 10;
  many(new THREE.PlaneGeometry(1, 1), n, (k) => [k / n * wrap, (k % 2 ? 1 : -1) * (2.8 + hash(k + 2) * 7), 1.4 + hash(k + 60) * 2.6, hash(k + 31)], /* glsl */ `vec3 r=normalize(vec3(b.z-cameraPosition.z,0.,cameraPosition.x-b.x)); w=b+vec3(0.,(uv.y-.32)*13.,0.)+r*(position.x*it.z*(1.6-uv.y*.9)+(uv.y-.5)*(2.2+sin(uTime*.1+id*9.)*.5));`,
    /* glsl */ `void main(){ float x=q.x*2.-1.; float a=pow(max(0.,1.-x*x),2.)*(.4+.8*ns(vec2(q.x*6.+id*40.,uTime*.22+id*7.)))*smoothstep(0.,.75,q.y)*smoothstep(1.,.86,q.y); a*=smoothstep(1.5,7.,d)*exp(-d*.05)*(.6+.4*sin(uTime*.3+id*20.)); gl_FragColor=vec4(vec3(.12,.40,.55)*a*.42,1.); }`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }, 4);

  // streams of bubbles rising, like the ones in the footage
  const cols = phone ? 7 : 12, per = 34;
  many(new THREE.PlaneGeometry(1, 1), cols * per, (i) => { const c = i / per | 0; return [c / cols * wrap + 2, (c % 2 ? 1 : -1) * (2.7 + hash(c + 90) * 4.5), hash(i * 3.3), hash(i * 1.9 + 5)]; }, /* glsl */ `
      float y=fract(it.z+uTime*(.045+.03*id)), R=(.012+.055*id*id*id)*(.6+y*.8); b.y=bed(b.xz)+y*9.; float k=uTime*2.4+id*50.; b.x+=sin(k+y*22.)*.06+(fract(id*31.)-.5)*(.10+y*.65); b.z+=cos(k*.8+y*19.)*.06+(fract(id*57.)-.5)*(.10+y*.65);
      vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); w=b+(r*position.x*(1.+.18*sin(k*1.7))+u*position.y)*2.*R;`,
    /* glsl */ `void main(){ vec2 p=q*2.-1.; float r=length(p); if(r>1.) discard; float ring=smoothstep(.55,.95,r)*smoothstep(1.,.93,r), hi=smoothstep(.34,.0,length(p-vec2(-.35,.42))); float a=(ring*(.45+.5*p.y)+hi*.9)*exp(-d*.085)*smoothstep(.5,1.5,d); gl_FragColor=vec4(vec3(.72,.92,1.)*a,1.); }`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }, 5);

  // floor you glide over: dark, wet, with a line of light on each side
  const strip = (cols, vert, frag, o, order) => { const rows = 120, L = 46, pos = [], idx = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) pos.push(i / cols, j / rows * L - 4, 0); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i; idx.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); return add(new THREE.Mesh(q, S({ side: THREE.DoubleSide, vertexShader: PATH + `uniform float uS; varying vec3 w; varying vec2 q; varying vec3 nn; void main(){ float s=uS+position.y; ${vert} gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`, fragmentShader: WATER + `varying vec3 w,nn; varying vec2 q; uniform float uTime; ${o.uniforms?'uniform vec3 uD['+SLOTS+'],uN['+SLOTS+']; uniform sampler2D uBehind; uniform vec2 uPx;':''} void main(){ vec3 v=w-cameraPosition; float d=length(v); v/=d; ${frag} }`, ...o })), order); };
  const half = Math.sqrt(RAD * RAD - FLOOR * FLOOR);
  strip(8, `float x=(position.x*2.-1.)*${half.toFixed(3)}; w=place(s,x,${FLOOR}); q=vec2(x,s); nn=vec3(0.,1.,0.);`, /* glsl */ `
      float joint=smoothstep(.018+d*.003,.0,abs(fract(q.y/1.5+.5)-.5)*1.5), grit=ns(q*vec2(30.,30.))*.5+ns(q*90.)*.5, scuff=ns(q*vec2(2.2,.7))*.6+ns(q*vec2(9.,2.))*.4; vec3 N=normalize(vec3((ns(q*5.)-.5)*.07+(grit-.5)*.05,1.,(ns(q*5.+9.)-.5)*.07)), R=reflect(v,N);
      float F=.035+.62*pow(1.-max(dot(-v,N),0.),3.2); vec3 c=vec3(.012,.022,.036)*(.6+.8*scuff+.4*grit)*(1.-.6*joint); c+=${LITE?"water(R)":"mix(water(R),sky(R),.8)"}*vec3(.55,.85,1.)*F*(.55+.6*scuff)*(1.-.6*joint); c+=vec3(.10,.24,.30)*caustic(q*vec2(1.2,1.2),uTime)*.35*(1.-joint);
      float e=${half.toFixed(3)}-.13-abs(q.x), fw=fwidth(e), line=smoothstep(max(.014,fw*1.3),.0,abs(e))*min(1.,.02/max(fw*.8,.02)+.25); c+=vec3(.12,.42,.60)*exp(-abs(e)*7.)*.24; c=mix(c,vec3(.78,.95,1.),line); gl_FragColor=vec4(mix(water(v),c,exp(-pow(d*.040,1.6))),1.);`, { transparent: true }, 8.4);
  /* The glass. You should feel it more than see it: what lies behind bends slightly at the curve, the floor lights and the
     surface slide along it as soft reflections, sun catches the dust on it, and thick panel edges meet at every rib. */
  const a0 = Math.asin(FLOOR / RAD), behind = { value: null }, px = { value: new THREE.Vector2(1, 1) };
  const pane = strip(64, `float a=${a0.toFixed(4)}+position.x*${(Math.PI - 2 * a0).toFixed(4)}; w=place(s,cos(a)*${RAD},sin(a)*${RAD}); q=vec2(a,s); vec3 c0=place(s,0.,0.); nn=c0-w;`, /* glsl */ `
      for(int i=0;i<${SLOTS};i++){ vec3 o=w-uD[i]; float h=dot(o,uN[i]); if(h>-.25&&h<1.6&&length(o-uN[i]*h)<1.02) discard; }
      vec3 N=normalize(nn); if(dot(N,v)>0.) N=-N; float co=clamp(-dot(N,v),0.,1.), g=1.-co, far=smoothstep(40.,16.,d), lod=smoothstep(9.,2.,d); vec2 m=vec2(q.x*${RAD},q.y);
      // panels: 3 long, joined at the ribs and along the top
      float jx=abs(fract((q.y-1.)/3.+.5)-.5)*3., jt=abs(q.x-1.5708)*${RAD}, e=min(jx-.05,jt), fw=fwidth(e)+.0005;
      #ifdef LITE
      vec3 R=reflect(v,N); float F=.035+.80*pow(g,4.6), rx=dot(R,normalize(vec3(1.,0.,${(A * K).toFixed(5)}*cos(q.y*${K.toFixed(6)})))); vec3 refl=water(R)*(.75+.7*ns(vec2(q.x*5.,q.y*.5+uTime*.03)));
      if(R.y<-.02){ float t=(${FLOOR}-sin(q.x)*${RAD})/R.y, x=cos(q.x)*${RAD}+rx*t, k=abs(abs(x)-${(half - 0.13).toFixed(3)}), wd=.022+.02*t; refl+=vec3(.75,.95,1.)*(exp(-k*k/(wd*wd))*1.5+exp(-k*7.)*.10)*smoothstep(9.,1.,t); }
      float sunny=pow(max(dot(v,normalize(vec3(.02,.60,-.80))),0.),7.), wipe=ns(m*vec2(3.,11.)), al=clamp(F,0.,.7)*far; vec3 c=refl*al+refl*.045*far+vec3(.42,.72,.82)*sunny*smoothstep(.45,.9,wipe)*.12*far;
      vec2 du=m*26., di=floor(du); float ds=length(fract(du)-.5-(vec2(h1(di+11.),h1(di+17.))-.5)*.8); c+=vec3(.55,.82,.90)*smoothstep(.09,.02,ds)*step(.86,h1(di+23.))*(.03+.22*sunny)*lod;
      al=al+(1.-al)*(.03+.12*g*g)*far;                                                                   // thickness
      float bev=exp(-abs(e-.028)/.009); c+=mix(vec3(.30,.60,.66),water(R)*1.4,.5)*bev*(.10+.32*g)*far*smoothstep(26.,6.,d); float seal=smoothstep(.012+fw,.010,e)*.62*far; c=mix(c,vec3(.010,.030,.042),seal); al=mix(al,1.,seal); gl_FragColor=vec4(c,al);
      #else
      // bend: strongest where you look along the glass, a lens at each panel edge, and the faint wave cast acrylic always has
      vec2 wave=vec2(ns(m*1.15+4.)-ns(m*1.15+vec2(.35,4.)),ns(m*1.15+9.)-ns(m*1.15+vec2(0.,9.35))); vec3 nv=mat3(viewMatrix)*N; float lens=exp(-max(e,0.)*26.);
      vec2 off=(nv.xy*(g*g*.030+.003)+wave*.0085+nv.xy*lens*.012)*far/(1.+d*.10); vec2 sc=gl_FragCoord.xy/uPx; float ca=(.12+.5*lens)*g;
      vec3 c=vec3(texture2D(uBehind,sc+off*(1.-ca*.35)).r,texture2D(uBehind,sc+off).g,texture2D(uBehind,sc+off*(1.+ca*.35)).b);
      c*=mix(vec3(1.),vec3(.80,.935,.955),min(1.,.22+g*g*1.1)*far);                                            // thickness: a breath of sea green, deeper at an angle
      // reflections
      vec3 R=reflect(v,normalize(N+vec3(wave.x,0.,wave.y)*.10)); float F=.035+.80*pow(g,4.6); vec3 rr=normalize(vec3(1.,0.,${(A * K).toFixed(5)}*cos(q.y*${K.toFixed(6)}))); float rx=dot(R,rr);
      vec3 refl=mix(water(R)*.55,mix(water(R),sky(R),.75),smoothstep(-.10,.16,R.y));
      if(R.y<-.02){ float t=(${FLOOR}-sin(q.x)*${RAD})/R.y, x=cos(q.x)*${RAD}+rx*t, k=abs(abs(x)-${(half - 0.13).toFixed(3)}); float wd=.022+.02*t; refl+=vec3(.75,.95,1.)*(exp(-k*k/(wd*wd))*1.5+exp(-k*7.)*.10)*smoothstep(9.,1.,t); }   // the two floor lights, mirrored in the curve
      c=mix(c,refl,clamp(F,0.,.75)*far); c+=refl*.045*far;
      // light raking across the surface: old wipe marks and dust, visible only towards the sun
      float sunny=pow(max(dot(v,normalize(vec3(.02,.50,-.86))),0.),7.), wipe=ns(vec2(m.x*1.3+ns(m*.8)*2.,m.y*.9)*vec2(1.,3.))*.55+ns(m*vec2(3.,14.)+ns(m)*4.)*.45; c+=vec3(.42,.72,.82)*sunny*smoothstep(.42,.85,wipe)*.16*far;
      vec2 du=m*26., di=floor(du); float dr0=h1(di+3.), ds=length(fract(du)-.5-(vec2(h1(di+11.),h1(di+17.))-.5)*.8); float dust=smoothstep(.05+.07*dr0,.02,ds)*step(.86,h1(di+23.)); c+=vec3(.55,.82,.90)*dust*(.03+.22*sunny)*lod;
      // a few beads of condensation, thicker towards the bottom, each a tiny lens
      vec2 u=m*8.5, id=floor(u); float r1=h1(id), r2=h1(id+31.); vec2 o=fract(u)-.5-(vec2(r2,h1(id+57.))-.5)*.55; float R0=.035+.13*r1*r1, dr=length(o*vec2(1.,1.12)); float on=step(.80+.17*smoothstep(-.4,.5,sin(q.x)),r2)*smoothstep(6.5,2.4,d);
      if(on>0.&&dr<R0){ vec2 b=o/R0; vec3 dc=texture2D(uBehind,sc+vec2(b.y*sign(cos(q.x)),-b.x*sign(cos(q.x)))*.035).rgb; float ed=smoothstep(1.,.78,length(b)); dc=dc*(1.02-.35*b.x*sign(cos(q.x)))+vec3(.7,.9,.95)*smoothstep(.30,.0,length(b-vec2(.38*sign(1.5708-q.x),.2)))*.55; c=mix(c,dc,ed*on*.9); }
      // panel edges: a dark bead of sealant with a bright polished bevel beside it
      float bev=exp(-abs(e-.028)/.009); c+=mix(vec3(.30,.60,.66),water(R)*1.4,.5)*bev*(.10+.32*g)*far*smoothstep(26.,6.,d); float seal=smoothstep(.012+fw,.010,e)*smoothstep(-.06,-.02,e+.02); c=mix(c,vec3(.010,.030,.042),seal*.62*far);
      gl_FragColor=vec4(c,1.);
      #endif
      `, { transparent: true, depthWrite: false, uniforms: { uD: { value: HATCH.p }, uN: { value: HATCH.n }, uBehind: behind, uPx: px } }, 8);
  // take a picture of everything outside just before the glass is drawn, so it can be bent
  if (LITE) { pane.material.blending = THREE.CustomBlending; pane.material.blendSrc = THREE.OneFactor; pane.material.blendDst = THREE.OneMinusSrcAlphaFactor; } else pane.onBeforeRender = (r) => { if (behind.value) r.copyFramebufferToTexture(behind.value); };
  const glass = (gl) => { if (LITE) return; const v = gl.getDrawingBufferSize(new THREE.Vector2()); behind.value?.dispose(); const t = new THREE.FramebufferTexture(v.x, v.y); t.minFilter = t.magFilter = THREE.LinearFilter; behind.value = t; px.value.copy(v); };

  // steel ribs
  const ribN = 17, rib = new THREE.InstancedMesh(new THREE.TorusGeometry(RAD, 0.05, 12, 72, Math.PI - 2 * a0), wet(new THREE.MeshStandardMaterial({ color: 0x40545f, metalness: 0.85, roughness: 0.42, envMapIntensity: 1.2, transparent: true })), ribN); add(rib, 8.5);
  const drift = new THREE.BufferGeometry(), N = phone ? 380 : 800; drift.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: N * 3 }, (_, i) => hash(i * 1.7)), 3));
  add(new THREE.Points(drift, S({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 1 } }, vertexShader: `uniform float uTime,uPx; varying float a; void main(){ vec3 B=vec3(16.,9.,26.); vec3 p=position*B+vec3(sin(uTime*.2+position.y*40.)*.3,uTime*.05*(position.x-.3),cos(uTime*.17+position.x*50.)*.3); vec3 c=cameraPosition+vec3(0.,1.,-11.); p=c+mod(p-c,B)-B*.5; vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; float d=-m.z; a=smoothstep(.4,1.6,d)*smoothstep(20.,5.,d)*(.10+.38*position.z); gl_PointSize=uPx*clamp((9.+12.*position.x)/d,1.,7.); }`, fragmentShader: `varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(.6,.85,.95)*a*pow(max(0.,1.-r),1.5),1.); }` })), 5);

  const o = new THREE.Object3D(); let last = -99;
  const update = (s) => {
    const k = Math.floor(s / 3); if (k === last) return; last = k;
    for (let i = 0; i < ribN; i++) { const q = (k - 1 + i) * 3 + 1; place(q, 0, 0, o.position); o.rotation.set(0, yaw(q), a0, "YXZ"); o.updateMatrix(); rib.setMatrixAt(i, o.matrix); } rib.instanceMatrix.needsUpdate = true;
  };
  return { group: g, update, glass, points: g.children[g.children.length - 1] };
}
export const HATCH = { p: Array.from({ length: SLOTS }, () => new THREE.Vector3(0, -99, 0)), n: Array.from({ length: SLOTS }, () => new THREE.Vector3(0, 0, 1)) };
