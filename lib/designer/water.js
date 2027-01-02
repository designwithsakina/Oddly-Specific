// Shared water: everything in the scene fades into the picture of the sea that is right behind it.
import * as T from "three";
export const GROUND = -5.7, time = { value: 0 }, plate = { value: null }, view = { value: new T.Vector4(0, 0, 1, 1) }, res = { value: new T.Vector2(1, 1) }, lamp = { value: new T.Vector3() }, home = { value: new T.Vector2(0, -999) }, show = { value: 1 };
const blank = new T.DataArrayTexture(new Uint8Array(32), 1, 1, 32); blank.format = T.RedFormat; blank.needsUpdate = true; export const net = { value: blank };
{ const im = Object.assign(new Image(), { crossOrigin: "anonymous" }); im.onload = () => { const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); const N = 256, d = new Uint8Array(N * N * 32); for (let f = 0; f < 32; f++) { const p = x.getImageData(f % 8 * N, (f >> 3) * N, N, N).data; for (let i = 0; i < N * N; i++) d[f * N * N + i] = p[i * 4]; }
  const t = new T.DataArrayTexture(d, N, N, 32); t.format = T.RedFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = matchMedia("(pointer:coarse)").matches ? 1 : 2; t.needsUpdate = true; net.value = t; }; im.src = "/opening/ripples.webp"; }
export const COMMON = { uTime: time, uNet: net, uPlate: plate, uView: view, uR: res, uLamp: lamp, uShow: show, uHome: home };
export const NOISE = /* glsl */ `float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }`;
export const WATER = /* glsl */ `
  uniform sampler2D uPlate; uniform mediump sampler2DArray uNet; uniform vec4 uView; uniform vec2 uR; uniform vec3 uLamp; uniform float uShow;
  float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
  vec3 tone(vec3 g){ return pow(g,vec3(.98))*vec3(.74,.95,1.22)+vec3(.0,.004,.018); }
  vec3 far(vec2 s,float l){ vec2 u=uView.xy+s*uView.zw; u.y=1.-abs(1.-u.y); return tone(textureLod(uPlate,clamp(u,.002,.998),l).rgb); }
  vec3 sink(vec3 c, vec3 w){ float d=length(w-cameraPosition); vec2 s=gl_FragCoord.xy/uR; vec2 q=(s-uLamp.xy)*vec2(uR.x/uR.y,1.); c*=1.+.55*uLamp.z*exp(-dot(q,q)*26.); c*=exp(-d*vec3(.030,.0085,.0035)); return mix(far(s,5.2),c,exp(-pow(d*.0215,1.55))); }
  float caustic(vec2 p, float t){ float f=t*7., a=floor(f); p*=.21; return mix(texture(uNet,vec3(p,mod(a,32.))).r,texture(uNet,vec3(p,mod(a+1.,32.))).r,f-a)*1.25; }`;
export const BED = /* glsl */ `float lane(float z){ return 1.6*sin(z*.047); } uniform vec2 uHome; float bed(vec2 p){ float x=abs(p.x-lane(p.y)); vec2 o=(p-uHome)/vec2(7.6,6.6); float r=length(o), k=smoothstep(2.0,1.05,r); return mix(${GROUND.toFixed(2)}+(ns(p*.09)*1.9+ns(p*.23+7.)*.6-.5)*smoothstep(2.,11.,x)+smoothstep(13.,46.,x)*6.,${GROUND.toFixed(2)}+(.55+(ns(p*.8)-.5)*.5)*smoothstep(1.6,1.0,r)-2.6*smoothstep(1.0,.62,r),k); }`;
