// The ending: up past the sharks, through the surface, into the glowing river from the opening scene, and out again into its first shot.
// One screen-sized shader and two of the site's own clips. Later this is one component between Testimonials and the hero.
const FRAG = /* glsl */ `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uSea,uValley,uMap,uNet,uWind,uPuff,uMist; uniform vec2 uR,uLean; uniform float uP,uT,uSnap,uPush; uniform vec3 uSw;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
// real light patterns, simulated once and played back: 32 frames in one picture
float cell(vec2 p,float f){ f=mod(f,32.); vec2 t=vec2(mod(f,8.),floor(f/8.)); p=clamp(fract(p),.004,.996); return textureLod(uNet,(t+p)/vec2(8.,4.),0.).r; }
float net(vec2 p,float t){ t*=7.; float a=floor(t); return mix(cell(p,a),cell(p,a+1.),t-a); }
// both clips fill the screen the way the site shows them. c: which column stays in the middle on a tall phone
vec2 fit(vec2 s,float c){ float a=uR.x/uR.y/(16./9.); vec2 k=vec2(min(1.,a),min(1.,1./a)); return vec2(c+(s.x-.5)*k.x+(.5-c)*k.x*step(1.,a),.5+(s.y-.5)*k.y); }
vec3 sea(vec2 s){ vec2 u=uSnap>.5?s:fit(s,.52); u=abs(mod(u+1.,2.)-1.); u=clamp(u,.002,.998); return texture(uSea,vec2(u.x,u.y)).rgb; }

// the painted valley. the map beside it knows how far away everything is (r), where the water is (g), its light (b), and which way it runs (lower half)
vec3 map(vec2 u){ return textureLod(uMap,vec2(u.x,clamp(u.y,.001,.999)*.5),0.).rgb; } vec2 run(vec2 u){ return (textureLod(uMap,vec2(u.x,.5+clamp(u.y,.001,.999)*.5),0.).rg-.5)*3.; }
vec2 plate(vec2 s,float S,float push){ vec2 u=fit(vec2(.53+(s.x-.53)/S,s.y/S),.53); vec2 c=vec2(.53,.52); float d=map(clamp(u,.002,.998)).r; u=c+(u-c)/(1.+push*(.25+d)); u+=uLean*(d-.30)*vec2(.0085,.0050); return clamp(u,.002,.998); }
vec3 air(vec2 s,float S,float push){ vec2 u=plate(s,S,push); vec3 c=texture(uValley,u).rgb, m=map(u); float T=uT;
  // the water runs: its own painted currents, carried along the bends
  float g=m.g*ss(.02,.16,c.b-c.r); if(g>.01){ vec2 F=run(u)*vec2(1.,16./9.)*.024; float p=T*.24+n(u*vec2(26.,40.))*.55, p1=fract(p), p2=fract(p+.5); vec3 a=textureGrad(uValley,u-F*(p1-.5),dFdx(u),dFdy(u)).rgb, b=textureGrad(uValley,u-F*(p2-.5),dFdx(u),dFdy(u)).rgb, r=mix(a,b,abs(p1*2.-1.));
    vec2 q=u*vec2(46.,64.)-run(u)*T*.22; float l=net(q*.32,T*.8), l2=net(q*.75+.4,T); r+=vec3(.16,.58,.80)*(l*l*.36+l2*l2*.16)*(.35+r.b); c=mix(c,r,g); }
  c+=c*vec3(.05,.50,.75)*m.b*m.b*(.38+.10*sin(T*.5))*(1.-g);
  { vec3 b4=textureLod(uValley,u,4.).rgb, b6=textureLod(uValley,u,6.).rgb; c+=vec3(.10,.62,.95)*(max(b4.b-b4.r-.22,0.)*.34+max(b6.b-b6.r-.10,0.)*.55)*step(.02,m.r); }
  float day=max(c.r,max(c.g,c.b)); vec2 ce=floor(u*vec2(430.,242.)); if(m.r<.02){ vec3 sk=textureLod(uValley,u,4.5).rgb; float st=day-max(sk.r,max(sk.g,sk.b)); c+=c*sin(T*(1.2+3.*h(ce))+40.*h(ce+7.))*.75*ss(.10,.42,st); }          // stars breathe
  else c*=1.+ss(.08,.30,c.r-c.b)*(n(vec2(T*1.7,h(floor(u*18.))*50.))-.5)*.55;                                                                             // lantern light
  return c; }

float cloud(vec2 p){ return texture(uPuff,p*.115).r; }
// the sharks' water, pulling away from you
vec3 under(vec2 s,float k){ vec2 c=vec2(.53,.56); float z=mix(1.,.34,ss(0.,1.,k/.62)); vec3 v=sea(c+(s-c)/z); return mix(v,v*vec3(.62,.92,1.08)+vec3(.0,.05,.10),ss(.1,.5,k)); }

// open water, seen from just above it. yl: where it meets the valley
vec3 water(vec2 s,float yl,float S,out float mist){ float A=uR.x/uR.y, y=max(s.y-yl,.0008), d=.105/(y+.010); vec2 w=vec2((s.x-.53)*A*d*1.9,d); float far=1./(1.+d*.55); vec2 N=vec2(0.); vec2 dr[5]=vec2[5](vec2(.6,.8),vec2(-.7,.72),vec2(.15,.99),vec2(.93,.36),vec2(-.35,.94));
  float f=5.; float a=.36; for(int i=0;i<5;i++){ float ph=dot(w,dr[i])*f+uT*(.9+float(i)*.23)+n(w*1.3+float(i)*7.)*3.; N+=dr[i]*cos(ph)*a; f*=1.72; a*=.70; } N*=far;
  // wind over the water is wide and slow: the reflection leans with it and swings back
  vec4 wi=texture(uWind,s)*2.-1.; N+=wi.zw*vec2(.8,.5)*far+vec2(n(w*1.6-wi.zw*1.2+uT*.25)-.5,n(w*1.6+9.-uT*.2)-.5)*length(wi.xy)*.5*far;
  // the valley, upside down and out of focus: only its light and dark reach the water, never an outline
  float v=yl-(y*1.02), so=mix(3.6,5.4,ss(0.,.22,y)); vec2 u0=plate(vec2(s.x+N.x*.012,max(v,.003)),S,0.); vec3 c=vec3(0.); for(int i=0;i<8;i++){ float q=float(i),r=sqrt((q+.5)/8.)*(.012+.050*ss(0.,.25,y)); c+=textureLod(uValley,clamp(u0+vec2(cos(q*2.4),sin(q*2.4)*1.5)*r,.002,.998),so).rgb; } c=c*.125*mix(.95,.62,ss(0.,.36,y))+vec3(.001,.010,.024);
  // the river's glow, broad and soft, breathing as it comes towards you
  vec2 pz=vec2((s.x-.53)*A,y+.16), cp=vec2(atan(pz.x,pz.y),log(length(pz)))*1.75-wi.zw*vec2(.9,.5)+vec2(uT*.020,-uT*.026);
  float me=sin(w.y*.9+.4)*.18*ss(.25,3.,d); vec2 fl=cp*.8; float b1=cloud(fl*1.6+vec2(uT*.020,uT*.050)), b2=cloud(fl*3.4-vec2(uT*.030,-uT*.035)+5.); float path=exp(-pow((w.x-me)/(.34+.10*ss(.2,1.4,d)),2.)), beat_=ss(.20,.85,b1*.65+b2*.35); c+=vec3(.03,.34,.62)*path*(.10+.42*beat_)*(.45+.55*ss(.42,.02,y))+vec3(.03,.30,.55)*exp(-pow((w.x-me)/.95,2.))*.07;
  // clouds lying on the water. big and slow near you, finer far away, thinning to nothing at every edge
  vec2 cw=vec2(cloud(cp*1.7+3.),cloud(cp*1.7+11.))-.5; float c1=cloud(cp+cw*.8), c2=cloud(cp*2.3-cw*1.3+vec2(-uT*.014,4.)); float de=ss(.30,.88,c1*.76+c2*.24)*ss(.0,.07,y); de=de*(1.-.45*length(wi.xy)); vec3 cc=mix(vec3(.070,.125,.220),vec3(.350,.445,.625),ss(.40,.92,c1*.6+c2*.4)); cc+=vec3(.02,.26,.42)*path*(.35+.65*de)+vec3(.16,.09,.12)*exp(-pow((s.x-.84)/.16,2.))*.55; c=mix(c,cc,de*mix(.78,.60,ss(.0,.36,y)));
  // a few stars still reach the water, as soft points
  vec2 sg=vec2(s.x*A,y)*34.,si=floor(sg); float sr=h(si); c+=vec3(.62,.80,1.)*step(.955,sr)*exp(-dot(fract(sg)-.5,fract(sg)-.5)*70.)*(.35+.65*pow(.5+.5*sin(uT*(.6+h(si+3.))+sr*50.),2.))*(1.-de)*.55*ss(.02,.10,y);
   mist=exp(-y*20.); return c; }

vec3 stand(float up){ return vec3(mix(1.13,1.,up),mix(.600,1.22,up)+(1.-up)*sin(uT*.55)*.004,uPush*up); }
vec3 above(vec2 s,float up){ vec3 k=stand(up); float S=k.x,yl=k.y; vec3 c; float m=0.; if(s.y<yl) c=air(s,S,k.z); else c=water(s,yl,S,m); vec4 fo=texture(uMist,vec2(s.x,1.-s.y)); c=c*(1.-fo.a)+fo.rgb;
  // the swarm lights the mist and the water around it
  if(uSw.z>.01){ float A=uR.x/uR.y; vec2 q=(s-uSw.xy)*vec2(A,1.); float r=dot(q,q), damp=.35+.65*fo.a; c+=(vec3(.10,.30,.42)*exp(-r*42.)+vec3(.12,.14,.13)*exp(-r*11.)*.55)*uSw.z*damp*(.55+.45*ss(-.10,.06,s.y-yl))*(1.-up); vec2 j=(s-vec2(uSw.x,2.*yl-uSw.y+.02))*vec2(A*1.7,.55); if(s.y>yl) c+=vec3(.10,.30,.40)*exp(-dot(j,j)*30.)*uSw.z*.45*ss(0.,.10,s.y-yl)*(1.-up); } return c; }

// flying through the cloud above the valley
float bank(vec2 s,float j){ float A=uR.x/uR.y, d=0.; for(int i=0;i<4;i++){ float f=float(i), ph=fract(j*1.45+f*.25+.1), z=mix(3.6,.30,ph*ph*(3.-2.*ph)*.6+ph*.4); vec2 p=(s-vec2(.53,.47))*vec2(A,1.)*z+vec2(f*7.3,f*3.1-j*.6); float c=cloud(p*1.5+vec2(cloud(p*2.2+uT*.04),0.)*.5); d+=ss(.36,.74,c)*sin(ph*3.1416)*.62; } return d; }

void main(){ vec2 s=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uR; float k=clamp(uP,0.,1.), up=ss(0.,1.,uP-1.), A=uR.x/uR.y; vec3 c;
  if(uSnap>.5&&up<=0.){                                                                            // coming up for air: you rush at the light, the surface breaks apart in ripples around it, and the night comes through and into focus
    vec2 c0=vec2(.51,.46), q=(s-c0)*vec2(A,1.); float r=length(q), open=ss(0.,.62,k), T=uT;
    float cl=cloud(s*vec2(A,1.)*2.6+vec2(T*.05,-T*.09)), c2=cloud(s*vec2(A,1.)*6.3-vec2(T*.07,T*.05)+4.), e=cl*.72+c2*.34-r*.46, m=ss(-.34,.34,mix(-1.15,1.30,open)+e-.33), b=m*(1.-m)*4.;
    vec3 o=vec3(0.),w=vec3(0.);
    if(m>.002){ float wet=1.-ss(.36,1.,k), a1=n(vec2(s.x*A*13.,s.y*2.4-T*1.1)), a2=n(vec2(s.x*A*13.+.6,s.y*2.4-T*1.1)); vec2 off=vec2(a2-a1,(a1-.5)*.4)*.075*wet+vec2(c2-.5,cl-.5)*.16*b; vec2 f=vec2(.53,.62); o=above(f+(s+off-f)/(1.+.34*pow(1.-k,2.)),0.); o+=vec3(.08,.20,.27)*wet*(.25+a1)*.40; }
    if(m<.998){ float go=ss(0.,.62,k)*.7+k*.5; vec2 rip=vec2(n(vec2(s.x*7.,s.y*6.-T*1.4))-.5,n(vec2(s.x*6.+9.,s.y*7.+T*1.2))-.5)*.055*ss(0.,.35,k); w=sea(c0+(s+rip-c0)/(1.+1.5*go)); float glow=ss(.02,.42,k); w=mix(w,w*vec3(.66,.84,.98)+vec3(.006,.022,.050),ss(0.,.34,k)*.9); w+=vec3(.20,.40,.52)*exp(-r*r*5.)*glow*.26; }
    c=mix(w,o,m); float g=net(s*vec2(A,1.)*1.5+vec2(cl,c2)*.3,T*1.1); c+=vec3(.45,.80,.95)*b*(.05+g*g*.55)*(1.-ss(.55,.85,k)*.7); }
  else { float x=ss(.30,.56,k); if(x>=1.) c=vec3(0.); else c=under(s,k);
  if(x>0.){ vec2 o=vec2(.53,.70); float e=clamp((k-.26)/.74,0.,1.), Z=1.+8.5*pow(1.-e,2.6);          // out of the glowing water, back to the whole valley
    if(up<=0.) c=mix(c,above(o+(s-o)/Z,0.),x);
    else { float j=uP-1., t=ss(.40,.60,j); vec2 v=vec2(.53,.47); c=vec3(0.); if(t<1.) c=above(v+(s-v)/(1.+.75*j*j*2.),0.); if(t>0.){ float zz=1.+.34*pow(1.-ss(.38,1.,j),1.6); c=mix(c,above(v+(s-v)/zz,1.),t); }
      // lift off through the cloud, and the valley opens underneath
      if(j<1.){ float cov=ss(.02,.36,j)*(1.-ss(.60,.97,j)), b=bank(s,j), d=clamp(b*cov*1.45+pow(cov,3.)*.62,0.,1.); vec3 lit=mix(vec3(.045,.085,.165),vec3(.36,.40,.58),ss(.15,1.25,b)); lit=mix(lit,vec3(.42,.36,.56),ss(.7,.1,s.y)*.35*ss(.3,1.,b)); lit+=vec3(.03,.24,.38)*exp(-pow(length((s-vec2(.53,.78))*vec2(1.3,1.6)),2.)*3.)*(.35+.8*b); c=mix(c,lit,d); } } }
  if(uSnap<.5) c+=vec3(.05,.20,.30)*exp(-pow((k-.43)/.15,2.))*.55; }
  c*=1.-mix(.32,.20,up)*pow(length((s-.5)*vec2(1.05,1.)),2.6)*2.; c+=(h(gl_FragCoord.xy+fract(uT))-.5)/160.; o=vec4(c,1.); }`;

// the fog, drawn small because it is soft. seven veils stand at different distances. each one hides only what is behind it, thins out as it climbs, and has no edge to see
const MIST = FRAG.slice(0, FRAG.indexOf("// the sharks' water")).replace("vec3 sea(", "vec3 sea_(") + /* glsl */ `
vec4 wisp(vec2 p){ return texture(uPuff,p); }
void main(){ vec2 s=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uR; float up=step(.5,uP-1.), A=uR.x/uR.y; float S=mix(1.13,1.,up), yl=mix(.600,1.22,up)+(1.-up)*sin(uT*.55)*.004; vec2 u=plate(s,S,uPush*up); vec3 m=map(u);
  float zl=m.r<.34?20.+(.34-m.r)*90.:.677/(m.r-.31), zw=.40/(max(s.y-yl,0.)+.012), z=up>.5?zl:mix(mix(zl,max(zl,26.),exp(-max(yl-s.y,0.)*22.)),zw,ss(yl-.006,yl+.006,s.y)); float hor=mix(yl-.035,.445,up), ch=mix(.30,1.,up);
  vec4 wi=texture(uWind,s)*2.-1.; float blow=length(wi.xy)*(1.-up); vec2 D=wi.zw*(1.-up); vec3 acc=vec3(0.); float T=1.;
  for(int i=0;i<LAYERS;i++){ float f=float(i)*STEP, zi=1.15*pow(1.62,f), vis=ss(zi*.72,zi*1.45,z); if(vis<.01) continue; float hi=ch-(s.y-hor)*zi*mix(.92,1.18,up), x=(s.x-.53)*A*zi; vec2 p=vec2(x*.050+f*.37+uT*(.0040+.0012*f)-D.x*.11*A,-hi*.105+f*.61-D.y*.07);
    vec2 w=wisp(p*.7+vec2(uT*.0021,f*.2)).gb-.5; float a=wisp(p+w*.16).r, b=wisp(p*2.7-w*.22+vec2(-uT*.0035,0.)).r; float d=a*.68+b*.32; d=ss(.36,.92,d); d*=d*1.55; float low=exp(-max(hi,0.)*mix(2.6,2.7,up)/(1.+.05*zi))*ss(-1.1,.0,hi); d*=low*(1.-.55*blow);
    float al=1.-exp(-d*vis*mix(1.75,2.2,up)*STEP); float gl=textureLod(uMap,vec2(clamp(fit(vec2(.53+(s.x-.53)/S,(s.y+.02)/S),.53).x,.002,.998),clamp(u.y+.015,.01,.99)*.5),0.).b, fr=ss(1.,20.,zi);
    vec3 co=mix(vec3(.050,.105,.185),vec3(.185,.255,.400),fr)*(.75+.75*a); co+=vec3(.02,.36,.62)*gl*gl*(.30+.55*a)*(1.-.55*fr)*up+vec3(.01,.12,.20)*exp(-pow((s.x-.53)/.17,2.))*(1.-up)*(.15+1.1*b*b); co+=vec3(.20,.11,.16)*exp(-pow((s.x-.82)/.17,2.))*fr*.75; acc+=T*al*co; T*=1.-al; }
  if(up<.5){ float a=wisp(vec2((s.x-.53)*A*.55+uT*.006-D.x*.25,uT*.004)).r, b=wisp(vec2((s.x-.53)*A*1.3-uT*.009-D.x*.3,.4+s.y*.9)).r, y=(s.y-yl)/(.030+.055*a); float e=exp(-y*y)*(.34+.60*b)*(1.-.5*blow); vec3 co=mix(vec3(.060,.125,.215),vec3(.175,.270,.400),b)+vec3(.01,.16,.26)*exp(-pow((s.x-.53)/.14,2.))*(.2+b); acc+=T*min(e,.94)*co; T*=1.-min(e,.94); }
  o=vec4(acc,1.-T); }`;

// the homescreen's own blur: 8px over the whole picture with a breath of dark on it, exactly as HeroOverlay.tsx lays it down. it clears as you move ahead
const SOFT = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex; uniform vec2 uR; uniform float uSig,uO;
void main(){ vec2 s=gl_FragCoord.xy/uR, t=1./vec2(textureSize(uTex,0)); vec3 a=vec3(0.); float w=0., l=max(0.,log2(uSig*.62)); for(int i=0;i<22;i++){ float r=sqrt((float(i)+.5)/22.)*2.2, f=float(i)*2.39996, g=exp(-r*r*.5); a+=textureLod(uTex,s+vec2(cos(f),sin(f))*r*uSig*t,l).rgb*g; w+=g; } a/=w; a=mix(a,vec3(.0392,.0353,.0863),.10); vec3 c=uO<.999?mix(textureLod(uTex,s,0.).rgb,a,uO):a; float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5; o=vec4(c+n/200.,1.); }`;

// the blur of pulling back: streaks towards the middle, plus everything going soft
const BLUR = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex; uniform vec2 uR; uniform float uB; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ vec2 s=gl_FragCoord.xy/uR, c=vec2(.53,.36), v=(s-c)*uB*.42; float j=h(gl_FragCoord.xy); vec3 a=vec3(0.); float w=0.; for(int i=0;i<18;i++){ float t=(float(i)+j)/18.-.5, g=1.-abs(t)*1.1; a+=textureLod(uTex,clamp(s+v*t,.001,.999),uB*4.6).rgb*g; w+=g; } o=vec4(a/w+(j-.5)/200.,1.); }`;

export function scene(cv, { lite, calm }) {
  const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return null;
  const VERT = "#version 300 es\nvoid main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(p,0.,1.); }", sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, pr = gl.createProgram();
  const link = (p, f) => { gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return p; }; link(pr, FRAG); const pb = link(gl.createProgram(), BLUR), ps = link(gl.createProgram(), SOFT), pm = link(gl.createProgram(), MIST.replaceAll("LAYERS", lite ? "5" : "7").replaceAll("STEP", lite ? "1.42" : "1.")); gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
  const U = (n) => gl.getUniformLocation(pr, n), u = Object.fromEntries(["uR", "uP", "uT", "uSnap", "uSw", "uPush", "uLean"].map((n) => [n, U(n)]));
  const clip = (i, name, still, file) => { const t = gl.createTexture(), put = (x) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x); }; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([2, 14, 34]));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1i(U(name), i);
    const im = Object.assign(new Image(), { crossOrigin: "anonymous" }); let moving = false; im.onload = () => { if (!moving) put(im); }; if (still) im.src = still; const v = Object.assign(document.createElement("video"), { crossOrigin: "anonymous" }); if (file) Object.assign(v, { src: file, muted: true, loop: true, playsInline: true, preload: "auto" }); let last = -1;
    return { put, run(on) { if (calm || !file) return; if (on && v.paused) v.play().catch(() => {}); else if (!on && !v.paused) v.pause(); if (on && v.readyState >= 2 && !v.seeking && v.currentTime !== last && v.currentTime > 0) { last = v.currentTime; moving = true; put(v); } } }; };
  const sea = clip(0, "uSea", "", "");
  const um = Object.fromEntries(["uR", "uP", "uT", "uPush", "uLean"].map((n) => [n, gl.getUniformLocation(pm, n)])), us = Object.fromEntries(["uTex", "uR", "uSig", "uO"].map((n) => [n, gl.getUniformLocation(ps, n)])), unit = (name, i) => { for (const p of [pr, pm]) { gl.useProgram(p); gl.uniform1i(gl.getUniformLocation(p, name), i); } gl.useProgram(pr); };
  const still = (i, name, file, mip) => { const t = gl.createTexture(), im = Object.assign(new Image(), { crossOrigin: "anonymous" }); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([4, 9, 22])); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); unit(name, i);
    im.onload = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } }; im.src = file; };
  still(1, "uValley", lite ? "/opening/valley-m.webp" : "/opening/valley.webp", true); still(5, "uMap", "/opening/valley-map.webp");
  /* one tile of soft cloud, made once. looking it up is far cheaper than working it out for every pixel, which is what lets old phones have fog */
  { const Z = 256, px = new Uint8Array(Z * Z * 4), lat = (k, o) => { const a = new Float32Array(k * k); for (let i = 0; i < k * k; i++) { const v = Math.sin(i * 12.9898 + o * 78.233 + k * 3.1) * 43758.5453; a[i] = v - Math.floor(v); } return a; }, q = (x) => x * x * x * (x * (x * 6 - 15) + 10); for (let c = 0; c < 3; c++) { const f = new Float32Array(Z * Z); let am = 1, sum = 0; for (let k = c ? 5 : 7, o = 0; o < (c ? 3 : 5); o++, k *= 2) { const L = lat(k, o + c * 9); for (let y = 0, i = 0; y < Z; y++) { const Y = y / Z * k, y0 = Y | 0, fy = q(Y - y0), a = y0 * k, b = (y0 + 1) % k * k; for (let x = 0; x < Z; x++, i++) { const X = x / Z * k, x0 = X | 0, fx = q(X - x0), x1 = (x0 + 1) % k; f[i] += am * ((L[a + x0] * (1 - fx) + L[a + x1] * fx) * (1 - fy) + (L[b + x0] * (1 - fx) + L[b + x1] * fx) * fy); } } sum += am; am *= 0.52; } for (let i = 0; i < Z * Z; i++) px[i * 4 + c] = Math.max(0, Math.min(255, ((f[i] / sum - 0.5) * 1.75 + 0.5) * 255)); }
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Z, Z, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); unit("uPuff", 6); }
  const hold = (i, mip) => { const t = gl.createTexture(), b = gl.createFramebuffer(); let w = 0, h = 0; return { b, get w() { return w; }, get h() { return h; }, tex: t, i, fit(W, H) { W = Math.max(2, Math.round(W)); H = Math.max(2, Math.round(H)); if (W === w && H === h) return; w = W; h = H; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); } }; }, mist = hold(7), whole = hold(8, true); unit("uMist", 7);
  { const t = gl.createTexture(), im = Object.assign(new Image(), { crossOrigin: "anonymous" }); im.onload = () => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); }; im.src = "/opening/ripples.webp"; unit("uNet", 2); }
  /* the wind: a small grid that remembers which way the air was pushed (vx, vy) and how far it carried things (dx, dy) */
  const GX = 48, GY = 27, N = GX * GY; let vx = new Float32Array(N), vy = new Float32Array(N), qx = new Float32Array(N), qy = new Float32Array(N); const dx = new Float32Array(N), dy = new Float32Array(N), px = new Uint8Array(N * 4), wt = gl.createTexture();
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, wt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GX, GY, 0, gl.RGBA, gl.UNSIGNED_BYTE, px.fill(128)); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); unit("uWind", 3);
  const at = (f, x, y) => { x = Math.max(0, Math.min(GX - 1.001, x)); y = Math.max(0, Math.min(GY - 1.001, y)); const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * GX + i; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + GX] * (1 - a) + f[k + GX + 1] * a) * b; };
  const blow = (dt) => { const D = Math.exp(-dt * 0.75), F = Math.exp(-dt * 0.30); for (let j = 0, k = 0; j < GY; j++) for (let i = 0; i < GX; i++, k++) { const x = i - vx[k] * dt * 16, y = j - vy[k] * dt * 16; let a = at(vx, x, y), b = at(vy, x, y); a += (at(vx, i - 1, j) + at(vx, i + 1, j) + at(vx, i, j - 1) + at(vx, i, j + 1) - 4 * a) * 0.03; b += (at(vy, i - 1, j) + at(vy, i + 1, j) + at(vy, i, j - 1) + at(vy, i, j + 1) - 4 * b) * 0.03; qx[k] = a * D; qy[k] = b * D; dx[k] = Math.max(-1, Math.min(1, (dx[k] + a * dt * 1.0) * F)); dy[k] = Math.max(-1, Math.min(1, (dy[k] + b * dt * 1.0) * F)); }
    [vx, qx] = [qx, vx]; [vy, qy] = [qy, vy]; for (let k = 0; k < N; k++) { px[k * 4] = 128 + vx[k] * 127; px[k * 4 + 1] = 128 + vy[k] * 127; px[k * 4 + 2] = 128 + dx[k] * 127; px[k * 4 + 3] = 128 + dy[k] * 127; } gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, wt); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GX, GY, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  // somewhere to hold the picture while it is being blurred
  const ft = gl.createTexture(), fb = gl.createFramebuffer(), ub = { R: gl.getUniformLocation(pb, "uR"), B: gl.getUniformLocation(pb, "uB"), T: gl.getUniformLocation(pb, "uTex") }; let W = 0, H = 0, fw = 0, fh = 0; const S = { t: 0, p: 0, sw: 0, sx: 0.5, sy: 0.5, snap: 0, push: 0, soft: 0, lx: 0, ly: 0 };
  return { S, end() { gl.getExtension("WEBGL_lose_context")?.loseContext(); }, start(picture) { if (picture) { sea.put(picture); S.snap = 1; } },
    size(w, h, d) { W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); fw = Math.max(2, Math.round(cv.width * 0.6)); fh = Math.max(2, Math.round(cv.height * 0.6)); mist.fit(cv.width * (lite ? 0.30 : 0.42), cv.height * (lite ? 0.30 : 0.42)); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, ft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ft, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
    // a push of air at a point of the screen, in screens per second
    gust(x, y, gx, gy, r = 5.2) { const cx = x / W * GX - 0.5, cy = y / H * GY - 0.5; for (let j = Math.max(0, cy - r * 2.5 | 0); j < Math.min(GY, cy + r * 2.5); j++) for (let i = Math.max(0, cx - r * 2.5 | 0); i < Math.min(GX, cx + r * 2.5); i++) { const k = j * GX + i, e = Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (r * r)); vx[k] = Math.max(-1, Math.min(1, vx[k] + gx * e)); vy[k] = Math.max(-1, Math.min(1, vy[k] + gy * e)); } },
    air: (x, y) => [at(vx, x / W * GX - 0.5, y / H * GY - 0.5), at(vy, x / W * GX - 0.5, y / H * GY - 0.5)],
    draw(dt) { S.t += dt; sea.run(S.p < 0.6 && !S.snap); if (S.p > 0.8) blow(Math.min(dt, 0.04)); const k = S.p, soft = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, blur = k >= 2 || k <= 0 || k === 1 ? 0 : k > 1 ? 0.30 * soft(1.05, 1.42, k) * (1 - soft(1.55, 1.95, k)) * (1 - S.soft) : (S.snap ? 0.34 : 1) * soft(0.02, 0.40, k) * (1 - soft(0.46, 0.93, k));
      const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3), into = (f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); };
      if (k > 0.02) { gl.useProgram(pm); into(mist.b, mist.w, mist.h); gl.uniform2f(um.uR, mist.w, mist.h); gl.uniform1f(um.uP, k); gl.uniform1f(um.uT, S.t); gl.uniform1f(um.uPush, S.push); gl.uniform2f(um.uLean, S.lx, S.ly); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, null); tri(); gl.bindTexture(gl.TEXTURE_2D, mist.tex); }
      const main = (f, w, h) => { gl.useProgram(pr); into(f, w, h); gl.uniform2f(u.uR, w, h); gl.uniform1f(u.uP, k); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uSnap, S.snap); gl.uniform3f(u.uSw, S.sx, S.sy, S.sw); gl.uniform1f(u.uPush, S.push); gl.uniform2f(u.uLean, S.lx, S.ly); tri(); };
      if (S.soft > 0.003) { const part = S.soft < 0.999, z = part ? 1 : 0.55; whole.fit(cv.width * z, cv.height * z); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, null); main(whole.b, whole.w, whole.h); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, whole.tex); gl.generateMipmap(gl.TEXTURE_2D); gl.useProgram(ps); into(null, cv.width, cv.height); gl.uniform1i(us.uTex, 8); gl.uniform2f(us.uR, cv.width, cv.height); gl.uniform1f(us.uSig, 8 * whole.h / H); gl.uniform1f(us.uO, S.soft); tri(); return; }
      if (blur > 0.004) { main(fb, fw, fh); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, ft); gl.generateMipmap(gl.TEXTURE_2D); gl.useProgram(pb); gl.viewport(0, 0, cv.width, cv.height); gl.uniform1i(ub.T, 4); gl.uniform2f(ub.R, cv.width, cv.height); gl.uniform1f(ub.B, blur); tri(); } else main(null, cv.width, cv.height); } };
}
