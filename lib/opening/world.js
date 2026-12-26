// the valley and its fog, taken from the homescreen page unchanged
export const VALLEY = `#version 300 es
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

`;
export const MIST = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uSea,uValley,uMap,uNet,uWind,uPuff,uMist; uniform vec2 uR,uLean; uniform float uP,uT,uSnap,uPush; uniform vec3 uSw;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
// real light patterns, simulated once and played back: 32 frames in one picture
float cell(vec2 p,float f){ f=mod(f,32.); vec2 t=vec2(mod(f,8.),floor(f/8.)); p=clamp(fract(p),.004,.996); return textureLod(uNet,(t+p)/vec2(8.,4.),0.).r; }
float net(vec2 p,float t){ t*=7.; float a=floor(t); return mix(cell(p,a),cell(p,a+1.),t-a); }
// both clips fill the screen the way the site shows them. c: which column stays in the middle on a tall phone
vec2 fit(vec2 s,float c){ float a=uR.x/uR.y/(16./9.); vec2 k=vec2(min(1.,a),min(1.,1./a)); return vec2(c+(s.x-.5)*k.x+(.5-c)*k.x*step(1.,a),.5+(s.y-.5)*k.y); }
vec3 sea_(vec2 s){ vec2 u=uSnap>.5?s:fit(s,.52); u=abs(mod(u+1.,2.)-1.); u=clamp(u,.002,.998); return texture(uSea,vec2(u.x,u.y)).rgb; }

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
export const puffs = () => { const Z = 256, px = new Uint8Array(Z * Z * 4), lat = (k, o) => { const a = new Float32Array(k * k); for (let i = 0; i < k * k; i++) { const v = Math.sin(i * 12.9898 + o * 78.233 + k * 3.1) * 43758.5453; a[i] = v - Math.floor(v); } return a; }, q = (x) => x * x * x * (x * (x * 6 - 15) + 10); for (let c = 0; c < 3; c++) { const f = new Float32Array(Z * Z); let am = 1, sum = 0; for (let k = c ? 5 : 7, o = 0; o < (c ? 3 : 5); o++, k *= 2) { const L = lat(k, o + c * 9); for (let y = 0, i = 0; y < Z; y++) { const Y = y / Z * k, y0 = Y | 0, fy = q(Y - y0), a = y0 * k, b = (y0 + 1) % k * k; for (let x = 0; x < Z; x++, i++) { const X = x / Z * k, x0 = X | 0, fx = q(X - x0), x1 = (x0 + 1) % k; f[i] += am * ((L[a + x0] * (1 - fx) + L[a + x1] * fx) * (1 - fy) + (L[b + x0] * (1 - fx) + L[b + x1] * fx) * fy); } } sum += am; am *= 0.52; } for (let i = 0; i < Z * Z; i++) px[i * 4 + c] = Math.max(0, Math.min(255, ((f[i] / sum - 0.5) * 1.75 + 0.5) * 255)); } return px; };
