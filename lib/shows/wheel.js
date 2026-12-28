// The ship's wheel: old oak that has been on the sea floor for a while. One wheel, shared by the campaigns and by the pitches.
// It was modelled once (height, wood, growth) and is lit here, live: the light stays where it is while the wood turns through it, and the thickness is real, so it shifts as you move.
// public/social/wheel.webp holds six squares: colour, which way the surface faces (across, up), its height, how much open water it sees, and its outline.
import { calm } from "./common.js";
const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=p*1.25; gl_Position=vec4(p,0.,1.); }`;
const FRAG = (fine) => `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uC,uN; uniform float uA,uT,uPx; uniform vec2 uTilt;
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
vec2 at(vec2 q){ return vec2(q.x,-q.y)/2.5+.5; }
float high(vec2 q){ return textureLod(uN,at(q),1.).b*.2; }
// light through moving water: thin bright threads that cross and part
float threads(vec2 p,float t){ p-=250.; vec2 q=p; float c=1.,k=.005; for(int n=0;n<4;n++){ float s=t*(1.-3.5/float(n+1)); q=p+vec2(cos(s-q.x)+sin(s+q.y),sin(s-q.y)+cos(s+q.x)); c+=1./length(vec2(p.x/(sin(q.x+s)/k),p.y/(cos(q.y+s)/k))); } c/=4.; c=1.17-pow(c,1.4); return pow(abs(c),8.); }
void main(){
  float d=length(v); if(d>1.25) discard; mat2 back=rot(-uA); vec2 q=back*v, tilt=back*uTilt;
  // look along the slant until the wood is met
  ${fine ? `float h=.19,s=.19/14.,was=0.; vec2 w=q-tilt*h; for(int i=0;i<14;i++){ float g=high(w); if(g>=h){ float a=g-h,b=h+s-was; h+=s*a/max(a+b,1e-5); break; } was=g; h-=s; w=q-tilt*h; } q-=tilt*max(h,0.);` : `float h=high(q-tilt*.06); q-=tilt*h;`}
  vec4 C=texture(uC,at(q)), N=texture(uN,at(q)); if(C.a<.01) discard;
  vec3 n=vec3(N.rg*2.-1.,0.); n.z=sqrt(max(.04,1.-dot(n.xy,n.xy))); n.xy=rot(uA)*n.xy; n=normalize(n); float open=N.a;
  vec3 L=normalize(vec3(.34,.80,.56)), V=normalize(vec3(-uTilt*.6,1.)); float key=max(dot(n,L),0.);
  ${fine ? `{ vec2 l=back*L.xy/L.z; float z=N.b*.2,sh=0.; for(int i=1;i<7;i++){ float k=float(i)*.016; sh=max(sh,(high(q+l*k)-z-k)*26.); } key*=1.-clamp(sh,0.,.82); }` : ""}
  vec3 wood=pow(C.rgb,vec3(2.2)); float c=threads(v*2.6+vec2(0.,uT*.12),uT*.42+20.);
  vec3 lit=wood*(key*vec3(2.55,2.72,2.60)*(.40+.60*open)*(.80+c*1.15) + open*mix(vec3(.05,.13,.30),vec3(.26,.50,.66),n.y*.5+.5)*1.25);
  vec3 H=normalize(L+V); lit+=pow(max(dot(n,H),0.),34.)*.11*open*vec3(.8,1.,1.1)*(.6+c); // wet
  lit+=pow(1.-max(dot(n,V),0.),3.)*vec3(.03,.13,.22)*open;                                     // the water's own light round the edges
  lit=mix(lit,vec3(.012,.080,.215),clamp(.10-v.y*.13,.04,.30));                                  // and a little of it in between
  lit=lit*(1.+lit*.12)/(1.+lit*.42); o=vec4(pow(lit,vec3(1./2.2)),1.)*C.a;
}`;
let one = null;
const make = () => {
  const el = document.createElement("canvas"), narrow = Math.min(innerWidth, innerHeight) < 760 && matchMedia("(pointer:coarse)").matches; el.className = "wood"; el.setAttribute("aria-hidden", "true"); let gl, U, ready = false, px = 0, last = "", tx = 0, ty = 0;
  const load = async () => {
    const im = new Image(); im.src = narrow ? "/social/wheel-m.webp" : "/social/wheel.webp"; await im.decode(); const S = im.naturalWidth / 3, cv = document.createElement("canvas"); cv.width = cv.height = S; const x = cv.getContext("2d", { willReadFrequently: true }), tile = (i, j) => { x.drawImage(im, i * S, j * S, S, S, 0, 0, S, S); return x.getImageData(0, 0, S, S).data; };
    const a = new Uint8Array(tile(0, 0).buffer), al = tile(2, 1); for (let i = 0; i < a.length; i += 4) a[i + 3] = al[i]; const n = new Uint8Array(tile(1, 0).buffer), y = tile(2, 0), h = tile(0, 1), o = tile(1, 1); for (let i = 0; i < n.length; i += 4) { n[i + 1] = y[i]; n[i + 2] = h[i]; n[i + 3] = o[i]; } return [S, a, n];
  };
  const start = () => {
    gl = el.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" }); if (!gl) return; const sh = (t, s) => { const k = gl.createShader(t); gl.shaderSource(k, s); gl.compileShader(k); if (!gl.getShaderParameter(k, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(k)); return k; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FRAG(!narrow))); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); U = Object.fromEntries(["uA", "uT", "uTilt", "uC", "uN"].map((k) => [k, gl.getUniformLocation(P, k)])); gl.uniform1i(U.uC, 0); gl.uniform1i(U.uN, 1);
    load().then(([S, ...maps]) => { if (gl.isContextLost()) return; maps.forEach((m, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }); ready = true; last = ""; el.classList.add("on"); }).catch((e) => console.warn("wheel", e));
  };
  el.addEventListener("webglcontextlost", (e) => { e.preventDefault(); ready = false; }); el.addEventListener("webglcontextrestored", start); start();
  return {
    el,
    /** r: the rim, in pixels. The handles reach REACH times as far */
    size(r, x, y) { const S = r * 2.5, D = Math.min(devicePixelRatio || 1, 2, (narrow ? 1200 : 1500) / S), n = Math.round(S * D); if (n !== px) { el.width = el.height = px = n; } el.style.width = el.style.height = S + "px"; el.style.transform = `translate(${(x - S / 2).toFixed(1)}px,${(y - S / 2).toFixed(1)}px)`; last = ""; },
    /** a: how far it has turned, clockwise. lx, ly: where you are looking from, -1 to 1 */
    draw(a, t, dt, lx = 0, ly = 0) { if (!ready) return; const f = calm ? 1 : 1 - Math.exp(-dt * 3); tx += ((0.10 + lx * 0.20) - tx) * f; ty += ((-0.16 + ly * 0.14) - ty) * f; const key = a.toFixed(4) + tx.toFixed(3) + ty.toFixed(3) + (calm ? "" : Math.floor(t * (narrow ? 30 : 60))); if (key === last) return; last = key; gl.viewport(0, 0, px, px); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(U.uA, -a); gl.uniform1f(U.uT, calm ? 4 : t); gl.uniform2f(U.uTilt, tx, ty); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  };
};
export const REACH = 1.224, STEP = Math.PI / 4; // eight handles, so one card to a handle is an eighth of a turn
/** the wheel, put into the place that wants it now */
export const wheel = (host) => { one ||= make(); if (host && one.el.parentNode !== host) host.prepend(one.el); return one; };
