// Services on a phone: the six glass cards on an endless band. The middle one is flat and clear. Towards the sides of the screen the band runs
// into thick glass: cards stretch, flare and split into a little colour, and melt off the edge. One canvas and one shader, so it stays light on old phones.
const VS = "attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}";
const FS = /* glsl */ `precision highp float; varying vec2 v; uniform sampler2D uText; uniform vec2 uSize,uCard,uJelly; uniform float uPos,uPitch,uPop,uAlpha,uTime,uBeat,uRing,uShine,uPush,uFine,uPx;
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float ball(vec2 p,vec2 c,float r){ float d=length(p-c)/r; return smoothstep(1.,.3,d); }
// one point of the band, before the thick glass. l: how much light falls here. flat_: 1 in the middle of the screen
vec4 band(vec2 p,float l,float mid,float wide){
  float x=p.x+uPos*uPitch, n=floor(x/uPitch+.5), id=mod(n,6.); vec2 q=vec2(x-n*uPitch,p.y), h=uCard*.5; float d=box(q,h,18.), in_=smoothstep(wide,-wide,d); if(d>14.) return vec4(0.);
  float g=clamp((q.x/uCard.x+q.y/uCard.y)+.5,0.,1.), lift=mix(mix(.07,.15,smoothstep(0.,.4,g)),.05,smoothstep(.4,1.,g));
  vec3 c=vec3(.050,.170,.340)*.46+vec3(.62,.84,1.)*lift; float a=.46+lift*.4, deep=smoothstep(-.05,.75,q.y/h.y)*.36; c=c*(1.-deep*.5)+vec3(.016,.070,.170)*deep; a+=(1.-a)*deep;                                   // blue glass, brighter across the middle like the cards on a big screen
  float top=smoothstep(3.,0.,-d)*smoothstep(-.2,-1.,q.y/h.y); c+=vec3(.9,.97,1.)*top*.22; a+=top*.15; c+=vec3(.51,.84,1.)*l*.42; a+=l*.12;
  float ang=atan(q.y,q.x)/6.2832+uTime*.085, turn=.5+.5*cos(ang*12.566), line=smoothstep(wide*1.2+.75,0.,abs(d+.75)); vec3 rim=mix(vec3(.62,.82,1.),vec3(1.),turn); float ra=line*mix(.30,.42+.50*turn,mid); c=c*(1.-ra)+rim*ra; a=a+(1.-a)*ra;
  // the words. red: the number, green: the name, blue: the line under it
  vec2 t=q/uCard+.5; vec2 cell=vec2(mod(id,3.),floor(id/3.)); vec3 m=texture2D(uText,(cell+clamp(t,.004,.996))/vec2(3.,2.)).rgb;
  float w=uTime*1.047, sx=sin(w)*.5+.5; float sh=max(ball(q,vec2(mix(-1.3,1.3,sx)*h.x,h.y*.18),62.),.8*ball(q,vec2(mix(1.5,-1.5,sx)*h.x,h.y*.18),80.));
  float see=.5+.5*mid; vec4 name=vec4(mix(vec3(.80,.894,1.),vec3(1.),sh*mid),mix(.80,1.,max(sh*mid,l))*see); float ta=m.r*(.42+.25*l)*see; c=c*(1.-ta)+vec3(1.)*ta; a+=(1.-a)*ta; ta=m.g*name.a; c=c*(1.-ta)+name.rgb*ta; a+=(1.-a)*ta; ta=m.b*.96*see; c=c*(1.-ta)+vec3(.85,.92,.98)*ta; a+=(1.-a)*ta;
  float halo=smoothstep(14.,0.,d)*(1.-in_)*(.05+.10*l)*mid; return vec4(c,a)*in_+vec4(vec3(.35,.72,1.)*halo,halo*.3); }
void main(){ vec2 p=v*uSize*.5*vec2(1.,-1.); float hx=uSize.x*.5, a0=hx*.50, t=max(0.,(abs(p.x)-a0)/(hx-a0)), s=sign(p.x), k=t*t; 
  vec2 b=p; b.x=s*(abs(p.x)-.40*(hx-a0)*k*(1.+.10*t)); b.y=p.y/(1.+.62*k*t+.10*k); b.x+=uPush*(1.-pow(p.y/uCard.y*2.,2.))*(1.-t)*9.; b.y*=1.+abs(uPush)*.05*pow(p.x/hx,2.);
  float grow=mix(.88,1.,uPop); b/=grow; float wide=max(fwidth_(t),.6);
  float mid=1.-smoothstep(.0,.55,t); vec2 J=p-uJelly; float far=length(J), l=uBeat*exp(-far*far/52000.)*.85; if(uShine>0.){ float e=far-uRing; l+=uShine*(exp(-e*e/(e>0.?500.:5200.))); } l=min(l,1.25);
  vec4 o; float e=k*11.*uFine; if(e<.25) o=band(b,l,mid,wide); else { vec4 A=band(b+vec2(s*e,0.),l,mid,wide), B=band(b,l,mid,wide), C=band(b-vec2(s*e,0.),l,mid,wide); o=vec4(A.r,B.g,C.b,(A.a+B.a+C.a)/3.); }
  { float g1=exp(-pow((t-.62)/.10,2.)), g2=smoothstep(.72,1.,t); o.rgb+=(vec3(.62,.90,1.)*g1*.10+vec3(.50,.62,1.)*g2*.16)*o.a; } float edge=1.-.35*smoothstep(.75,1.,t), y=smoothstep(uSize.y*.5,uSize.y*.5-26.,abs(p.y)), in1=smoothstep(0.,.45,uPop*1.45-abs(p.x)/hx*.9); gl_FragColor=o*(edge*y*in1*uAlpha); }`
  .replace("fwidth_(t)", "(1.+.62*t*t*t)*.5/uPx*2.2"); // how soft an edge has to be, from how far the glass stretches it
const CHARS = "!<>-_\\/[]{}=+*^?#";

/**
 * @param {HTMLElement} box  the strip it fills
 * @param {{name:string,line:string}[]} cards
 * @param {{lite?:boolean, calm?:boolean, display:string, sans:string}} o
 */
export function carousel(box, cards, o) {
  const canvas = document.createElement("canvas"); canvas.setAttribute("aria-hidden", "true"); canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; const u = (n) => (U[n] ??= gl.getUniformLocation(pr, n)); gl.clearColor(0, 0, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  box.append(canvas);

  const cell = document.createElement("canvas"), c = cell.getContext("2d", { willReadFrequently: true }), best = Math.min(devicePixelRatio || 1, o.lite ? 2 : 2.5); let dpr = best, W = 0, H = 0, CW = 0, CH = 0, pitch = 0, D = 2, fine = o.lite ? 0 : 1;
  const wrap = (text, max) => { const out = []; let l = ""; for (const w of text.split(" ")) { const t = l ? l + " " + w : w; if (c.measureText(t).width > max && l) { out.push(l); l = w; } else l = t; } out.push(l); return out; };
  /** One card's words, drawn into its place on the sheet. n: how many letters of the name have settled. */
  const write = (i, n = 1e9) => {
    const d = cards[i], pad = CW * 0.095; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, CW, CH); c.globalCompositeOperation = "lighter"; c.textBaseline = "alphabetic";
    c.fillStyle = "#f00"; c.textAlign = "right"; c.font = `100 ${CW * 0.27}px ${o.display}`; c.fillText("0" + (i + 1), CW - pad, pad + CW * 0.20);
    c.textAlign = "left"; c.fillStyle = "#00f"; const fs = CW * 0.0585, lh = fs * 1.42; c.font = `400 ${fs}px ${o.sans}`; const lines = wrap(d.line, CW - pad * 2.1); let y = CH - pad - (lines.length - 1) * lh; lines.forEach((l, k) => c.fillText(l, pad, y + k * lh));
    c.fillStyle = "#0f0"; const ns = CW * 0.093, nh = ns * 1.2; c.font = `300 ${ns}px ${o.display}`; if ("letterSpacing" in c) c.letterSpacing = ns * 0.025 + "px"; const words = d.name.toUpperCase().split(" "); y -= fs + CW * 0.062 + (words.length - 1) * nh; let at = 0;
    words.forEach((w, k) => c.fillText([...w].map((q) => (q === "\u00a0" || at++ < n ? q : CHARS[(Math.random() * CHARS.length) | 0])).join(""), pad, y + k * nh)); if ("letterSpacing" in c) c.letterSpacing = "0px"; c.globalCompositeOperation = "source-over";
    gl.texSubImage2D(gl.TEXTURE_2D, 0, (i % 3) * cell.width, ((i / 3) | 0) * cell.height, gl.RGBA, gl.UNSIGNED_BYTE, cell);
  };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const size = () => {
    const r = box.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; CW = Math.min(W * 0.57, 300); CH = Math.min(CW * 1.16, H / 1.34); pitch = CW + Math.max(18, W * 0.055); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    D = Math.min(devicePixelRatio || 1, o.lite ? 2 : 3); cell.width = Math.round(CW * D); cell.height = Math.round(CH * D); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cell.width * 3, cell.height * 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); cards.forEach((_, i) => write(i));
    gl.uniform2f(u("uSize"), W, H); gl.uniform2f(u("uCard"), CW, CH); gl.uniform1f(u("uPitch"), pitch); gl.uniform1f(u("uPx"), dpr);
  };

  /* how it moves. On its own it drifts: almost still while a card is in the middle, then on to the next. A finger takes over at once,
     a flick carries it to the card it was heading for, and it only sets off again when it has been left alone for a moment */
  const LAP = 4.6, PULL = 0.93, ease = (x) => { const n = Math.floor(x), f = x - n; return n + f - (Math.sin(f * 6.28318) / 6.28318) * PULL; };
  let pos = 0, T = 0, rate = 0, wait = 1.2, goal = null, vel = 0, held = false, push = 0, pop = 0, at = -1, scr = null, time = 0, slow = 0, frames = 0, was = 0;
  const near = () => Math.round(pos);
  return {
    canvas, size, get pos() { return pos; }, get at() { return ((near() % 6) + 6) % 6; }, get held() { return held; }, get height() { return CH; },
    grab() { held = true; goal = null; vel = 0; }, drag(dx) { pos -= dx / pitch; },
    drop(v) { held = false; const p = pos - v * 0.16 / pitch; goal = Math.max(near() - 2, Math.min(near() + 2, Math.round(Math.abs(v) > 260 ? pos - Math.sign(v) * Math.max(0.5, Math.abs(p - pos)) : p))); vel = -v / pitch; wait = 2.4; },
    /** pressed without a swipe: a card at the side comes to the middle, the one in the middle waits to be read */
    tap(x) { held = false; const d = (x - W / 2) / pitch; goal = near() + (Math.abs(d) > 0.45 ? Math.sign(d) : 0); vel = 0; wait = Math.abs(d) > 0.45 ? 2.4 : 5; },
    go(n) { goal = near() + n; vel = 0; wait = 5; },
    start() { pop = 0; at = -1; wait = 1.6; rate = 0; },
    /** jelly: where she is on the strip, in pixels. beat, ring and shine: her light. */
    draw(ms, alpha, jelly, beat, ring, shine) {
      const dt = Math.min(0.05, ms / 1000), before = pos; time += dt; pop = Math.min(1, pop + dt / 1.5);
      if (held) rate = 0;
      else if (goal !== null) { vel += ((goal - pos) * 62 - vel * 14.5) * dt; pos += vel * dt; rate = 0; if (Math.abs(goal - pos) < 0.002 && Math.abs(vel) < 0.02) { pos = goal; goal = null; vel = 0; } }
      else if (wait > 0) { wait -= dt; T = near(); }
      else if (!o.calm) { if (!rate) { pos = near(); T = pos; } rate = Math.min(1, rate + dt / 1.4); T += (dt / LAP) * rate; pos = ease(T); }
      push += (Math.max(-1, Math.min(1, ((pos - before) / Math.max(dt, 0.004)) * 0.22)) - push) * (1 - Math.exp(-dt * 9));
      const now = ((near() % 6) + 6) % 6; if (pop > 0.35 && now !== at) { if (scr && scr.i !== now) write(scr.i); at = now; scr = o.calm ? null : { i: now, n: 0, t: 0 }; }
      if (scr) { scr.t += dt; if (scr.t > 0.036) { scr.n += scr.t * 17; scr.t = 0; const done = scr.n > cards[scr.i].name.length; write(scr.i, done ? 1e9 : scr.n); if (done) scr = null; } }
      const e = 1 - (1 - pop) ** 3; gl.uniform1f(u("uPos"), ((pos % 6) + 6) % 6); gl.uniform1f(u("uPop"), e); gl.uniform1f(u("uAlpha"), alpha); gl.uniform1f(u("uTime"), time); gl.uniform2f(u("uJelly"), jelly[0] - W / 2, jelly[1] - H / 2); gl.uniform1f(u("uBeat"), beat); gl.uniform1f(u("uRing"), ring); gl.uniform1f(u("uShine"), shine); gl.uniform1f(u("uPush"), push); gl.uniform1f(u("uFine"), fine);
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      // a phone that struggles (not one saving battery, which draws half as many frames) gets the simpler glass, then fewer pixels
      if (++frames > 40) { slow = slow * 0.96 + ms * 0.04; if (slow > 40 && frames - was > 90) { was = frames; if (fine) fine = 0; else if (dpr > 1.5) { dpr = 1.5; size(); } } } else slow = 16;
    },
    end() { canvas.remove(); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
