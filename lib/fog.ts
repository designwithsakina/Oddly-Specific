// What covers a page change from the menu. First choice: the porthole (lib/porthole.js), one of the tunnel's own doors closing on this page and opening on the next.
// It is prepared while the menu is open. If somebody is quicker than that, or the graphics card says no, the fog covers the change instead:
// the site's own cloud colours, rolling in from both sides, staying until the next place is ready, then opening from the middle.
// Either one only exists while it is needed.
import { quiet } from "@/lib/state";
const FRAG = `precision highp float; uniform vec2 r; uniform float t,k,o,sd;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<OCT;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.7; a*=.5; } return s; }
// round billows on round billows, like the clouds over the stairs
vec2 h2(vec2 p){ return vec2(h(p),h(p+31.7)); }
float puff(vec2 p){ vec2 i=floor(p),f=fract(p); float d=1.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)), o=h2(i+g); o=.5+.38*sin(t*.35+6.283*o); vec2 v=g+o-f; d=min(d,dot(v,v)); } return 1.-min(d,1.); }
float field(vec2 p){ vec2 w=vec2(fb(p*.7+vec2(t*.06,sd)),fb(p*.7+vec2(4.2,-t*.05+sd)))-.5; p+=w*.9; return .24+.60*(puff(p*.85+t*.05)*.50+puff(p*1.9-t*.04+3.1)*.28+puff(p*4.1+7.7)*.10)+.13*(fb(p*1.7)-.3); }
void main(){ vec2 s=gl_FragCoord.xy/r; float A=r.x/r.y; vec2 p=(s-.5)*vec2(A,1.); vec2 q=p*(1.9+.5*o)+sd;
  float f=field(q), g=field(q+vec2(.13,.20)); 
  float side=abs(p.x)/max(A,.7)*1.5+.35*abs(p.y); float in_=k*2.3-1.35+side*.75; float out_=o*(2.3-side*.9);
  float d=smoothstep(-.05,.34,in_+(f-.5)*1.5-out_); float light=clamp(.55+(f-g)*3.3,0.,1.); float hue=smoothstep(.38,.62,n(q*.55+vec2(sd,t*.05)));
  vec3 lit=mix(vec3(.42,.55,.90),vec3(.70,.56,.86),hue), dark=mix(vec3(.060,.095,.280),vec3(.135,.095,.290),hue);
  vec3 c=mix(dark,lit,light*smoothstep(.25,.8,f)*.95+.06); c=mix(c,vec3(.78,.80,.97),smoothstep(.72,1.,light)*smoothstep(.5,.8,f)*.45); c+=(h(gl_FragCoord.xy)-.5)/140.; gl_FragColor=vec4(c*d,d); }`;

let busy: Promise<void> | null = null;

type Door = { canvas: HTMLCanvasElement; ready: boolean; draw(k: number, o: number, t: number): void; size(): void; end(): void; IN: number; HOLD: number; OUT: number };
let door: Door | null = null, making = false;
/** the menu is open: get the porthole ready, once the menu has finished moving */
export async function prepareDoor() {
  if (door || making || busy || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  making = true;
  try {
    await new Promise((r) => setTimeout(r, 450)); await quiet(100);
    // @ts-ignore plain JS
    const { porthole, TIME } = await import("@/lib/porthole.js");
    const canvas = document.createElement("canvas"), made = porthole(canvas, { lite: matchMedia("(pointer: coarse)").matches });
    door = { canvas, ready: false, draw: made.draw, size: made.size, end: made.end, ...TIME };
    canvas.addEventListener("webglcontextlost", () => { if (door?.canvas === canvas && !busy) door = null; });
    const mine = door; await made.warm(); mine.ready = true;
  } catch (e) { console.warn(e); door?.end(); door = null; }
  making = false;
}
/** the menu closed and nobody went anywhere: no device should keep it for nothing */
export function dropDoor() { if (busy || !door) return; const d = door; door = null; d.end(); }


/** Cover the screen, run `move`, wait for `ready`, then clear. */
export function throughFog(move: () => void, ready: () => boolean): Promise<void> {
  if (busy) return busy;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, lite = matchMedia("(pointer: coarse)").matches;
  const hatch = door?.ready ? door : null; if (hatch) { door = null; hatch.size(); hatch.draw(0.001, 0, 0); } else if (door) { door.end(); door = null; }
  const c = hatch ? hatch.canvas : document.createElement("canvas");
  c.className = "page-fog";
  document.body.append(c);
  const gl = calm || hatch ? null : c.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  let draw = (k: number, o: number, _t: number) => { c.style.background = "#1b2a63"; c.style.opacity = String(k * (1 - o)); };
  if (hatch) draw = hatch.draw; else if (gl) {
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }"));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG.replace("OCT", lite ? "4" : "5")));
    gl.linkProgram(p);
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) {
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(p, "p"), 2, gl.FLOAT, false, 0, 0);
      const s = Math.sqrt((lite ? 60000 : 150000) / (innerWidth * innerHeight)); // soft by nature, so a small picture is enough
      c.width = Math.round(innerWidth * Math.min(1, s)); c.height = Math.round(innerHeight * Math.min(1, s));
      gl.viewport(0, 0, c.width, c.height);
      const u = (n: string) => gl.getUniformLocation(p, n), uk = u("k"), uo = u("o"), ut = u("t");
      gl.uniform2f(u("r"), c.width, c.height); gl.uniform1f(u("sd"), Math.random() * 9);
      draw = (k, o, t) => { gl.uniform1f(uk, k); gl.uniform1f(uo, o); gl.uniform1f(ut, t); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    }
  }
  const IN = calm ? 250 : hatch ? hatch.IN : 1050, HOLD = hatch ? hatch.HOLD : 450, OUT = calm ? 300 : hatch ? hatch.OUT : 1300, MOST = 9000;
  busy = new Promise((done) => {
    const born = performance.now(); let t0 = born, last = born, moved = 0, clear = 0;
    const tick = (now: number) => {
      // the next page is being put up behind it. if that holds a picture back, the movement waits with it instead of jumping
      if (hatch && !moved && now - born < 1400 && ((window as any).__shell?.s.k || 0) > 0.04) { t0 = last = now; return requestAnimationFrame(tick); } // the menu is still folding itself away in front of it
      const late = now - last - 50; last = now; if (late > 0 && hatch) { t0 += late; if (clear) clear += late; }
      const k = Math.min(1, (now - t0) / IN), e = hatch ? k : 1 - (1 - k) * (1 - k);
      if (k === 1 && !moved) { moved = now; try { move(); } catch (e) { console.warn(e); } }
      if (moved && !clear && now - moved > HOLD && (ready() || now - moved > MOST)) clear = now;
      const o = clear ? Math.min(1, (now - clear) / OUT) : 0;
      try { draw(e, hatch ? o : o * o * (3 - 2 * o), (now - t0) / 1000); } catch {}
      if (o > (hatch ? 0.5 : 0.35)) { c.style.pointerEvents = "none"; c.classList.add("leaving"); } // thin enough to reach through
      if (o < 1) return requestAnimationFrame(tick);
      gl?.getExtension("WEBGL_lose_context")?.loseContext(); hatch?.end();
      c.remove(); busy = null; done();
    };
    requestAnimationFrame(tick);
  });
  return busy;
}
