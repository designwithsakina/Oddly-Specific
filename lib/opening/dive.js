// The dive. From the edge of the waterfall pool the camera leans in, falls, breaks the surface and levels out under water.
// The pool is laid out as real water in front of a real camera, so the shells rush up at you. Below the surface this picture is clear glass
// with bubbles in it: what you see through it is the work section's own underwater footage.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const TOUCH = 0.36, UNDER = 0.47;                     // where the water reaches the lens, and where it has closed over it
/** height over the water, how far forward, how far it looks down, how far to the right (clear of the stone steps) */
export const fall = (d) => {
  const a = clamp(d / TOUCH), h = d < TOUCH ? 1 + 0.07 * Math.sin(Math.PI * clamp(a / 0.42)) - 0.70 * Math.pow(clamp((a - 0.12) / 0.88), 1.9) : 0.30 - 0.48 * (d - TOUCH) / (UNDER - TOUCH);
  return [Math.max(h, -0.4), 5.4 * Math.pow(clamp(d / UNDER), 1.32), 0.70 * ss(0.03, 0.28, d) * (1 - 0.50 * ss(0.25, UNDER, d)), 0.95 * ss(0, 0.24, d)];
};
export const DIVE = /* glsl */ `precision highp float; out vec4 o; uniform sampler2D uTex; uniform vec2 uR,uLean; uniform float uT,uD,uYh,uCalm; uniform vec4 uCam,uWas;
float ss(float a,float b,float x){ return smoothstep(a,b,x); } float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=ns(p)*a; p=mat2(.8,-.6,.6,.8)*p*2.03+3.1; a*=.5; } return v; }
const float TN=.53, FAR=13.;
// a place on the screen, seen by a camera at height k.x, k.y forward, looking down by k.z -> where that is in the picture
vec3 ray(vec2 s,vec4 k){ float A=uR.x/uR.y,X=(s.x*2.-1.)*A*TN,Y=(uYh-s.y)*2.*TN,c=cos(k.z),n=sin(k.z); return vec3(X,Y*c-n,-c-Y*n); }
vec2 seen(vec2 s,vec4 k,out vec3 w){ float A=uR.x/uR.y; vec3 r=ray(s,k); float dp=1e5,t=0.; if(r.y<-.0005){ t=max(k.x,.015)/-r.y; dp=k.y-r.z*t; }
  if(dp<FAR){ w=vec3(r.x*t+k.w,dp,1.); return vec2(.5+.5*w.x/dp/(A*TN),uYh+.5/(dp*TN)); }
  t=(FAR-k.y)/max(-r.z,.05); w=vec3(r.x*t+k.w,FAR,0.); return vec2(.5+.5*w.x/FAR/(A*TN),uYh-(k.x+r.y*t-1.)/FAR*.5/TN); }
vec3 pic(vec2 s,float l){ s=1.-abs(1.-abs(s)); return textureLod(uTex,vec2(clamp(s.x,.002,.998),1.-clamp(s.y,.002,.998)),l).rgb; }
// one sheet of bubbles. mostly fine, now and then a big one that flattens and wobbles. clear in the middle, dark where the edge throws the light away,
// a thin crescent of the surface on top and a breath of light coming back up from below
vec4 bubbles(vec2 q,float n,float rise,float seed,float many,float soft){ q=q*n; q.y+=rise*n; q.x+=sin(q.y*.9+seed)*.22+(ns(q*.7+seed)-.5)*.5; vec2 i=floor(q),f=fract(q); float a=h1(i+seed),b=h1(i+seed+17.),c=h1(i+seed+41.); if(a>many) return vec4(0.);
  float R=.035+.30*b*b*b*b, big=ss(8.,26.,R*uR.y/n); vec2 m=vec2(mix(R+.06,.94-R,c),mix(R+.06,.94-R,h1(i+seed+63.))); m.x+=sin(uT*(5.+c*5.)+a*40.)*.05*(1.-b); vec2 e=(f-m)/R; float tl=cos(uT*4.+a*30.)*.28*big; e=mat2(cos(tl),sin(tl),-sin(tl),cos(tl))*e; e*=vec2(1.-.14*big,1.+.16*big); float an=atan(e.y,e.x), d=length(e)/(1.-big*(.035*sin(an*2.+uT*6.+a*9.)+.022*sin(an*3.-uT*8.+a*20.)));
  float px=1.8*n/(uR.y*R)+soft; float in_=ss(1.+px,1.-px,d); if(in_<=0.) return vec4(0.); float up=-e.y/max(d,.01), fine=ss(6.,2.,R*uR.y/n);
  float edge=ss(.60,.98,d)*in_, cap=ss(.68,.92,d)*ss(1.02,.94,d)*pow(max(up,0.),2.2), low=ss(.40,.85,d)*ss(.98,.82,d)*pow(max(-up,0.),3.); vec2 h=mat2(.88,-.47,.47,.88)*(e-vec2(-.30,-.56)); float sp=ss(1.,.2,length(h*vec2(5.,11.)))*(1.-fine);
  float g=.35+.65*h1(i+seed+91.); vec3 k=vec3(.030,.14,.22)*edge*.75+vec3(.74,.93,1.)*cap*.72+vec3(1.)*sp*.55+vec3(.26,.56,.70)*low*.16+vec3(.42,.66,.76)*fine*in_*.30*(.6+.4*up); return vec4(k,clamp(edge*.62+cap*.4+sp*.5+fine*in_*.25+in_*.03,0.,1.))*g; }
void main(){ vec2 s=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uR; float A=uR.x/uR.y; vec2 q=(s-.5)*vec2(A,1.);
  vec3 r=ray(s,uCam); float X=q.x;
  // the water against the lens: a slow swell with a fast lip on it
  float wv=.024*sin(X*2.3+uT*1.9)+.009*sin(X*5.7-uT*3.1+1.)+.003*sin(X*14.+uT*5.)+(ns(vec2(X*6.,uT*1.6))-.5)*.016, near=.30, m=(uCam.x+near*r.y-wv)/(near*1.06), line=uD<${TOUCH.toFixed(2)}-.12?1.:m;      // >0 above, <0 below, in screen heights
  float e=clamp((uD-.33)/.67,0.,1.); vec4 c=vec4(0.);
  if(line>-.02){ vec3 w,w2; vec2 b=s; b.y+=.05*exp(-max(line,0.)*26.); vec2 u=seen(b,uCam,w), u0=seen(b,uWas,w2);
    // close to the water you start to see its own small waves, and the light caught in them
    float close=ss(.75,.16,uCam.x)*w.z; vec2 g=vec2(0.); vec3 lit=vec3(0.); if(close>0.){ vec2 p=vec2(w.x,-w.y); float f=2.6,a=1.; for(int i=0;i<5;i++){ float z=float(i); vec2 d=vec2(cos(z*2.4+.5),sin(z*2.4+.5)); float ph=dot(p,d)*f+uT*(1.6+z*.5)+ns(p*1.7+z*5.)*3.; g+=d*cos(ph)*a; f*=1.83; a*=.66; } g*=exp(-max(w.y-uCam.y-2.,0.)*.35); float cr=ss(1.1,2.3,length(g)); lit=vec3(.16,.52,.80)*cr*.30+vec3(.55,.88,1.)*pow(max(dot(normalize(vec3(g,1.6)),normalize(vec3(-.35,.75,.55))),0.),42.)*.8; u+=g*vec2(.0045,.0030)*close/max(uCam.x+.35,.35); }
    vec2 v=(u-u0)*(1.-uCalm); float L=length(v*uR); v*=min(1.,uR.y*.16/max(L,1.)); vec3 k=vec3(0.); float j=h1(gl_FragCoord.xy)*.8; for(int i=0;i<8;i++) k+=pic(u-v*(float(i)+j)/8.,clamp(log2(max(L/8.,1.)),0.,3.)); k/=8.; k+=lit*close; k*=mix(1.,.86,ss(.5,.1,uCam.x));
    // where it climbs the lens: the bright lip, and the dark under it
    k=mix(k,k*.55+vec3(.05,.22,.34),exp(-max(line,0.)*46.)*.8); float lip=.35+.65*ns(vec2(X*4.+uT*.7,uT*.9)); k+=vec3(.55,.84,1.)*exp(-pow((line-.004)*260.,2.))*.60*lip+vec3(.20,.50,.74)*exp(-max(line,0.)*24.)*.12; float px=1.4/uR.y; c=vec4(k,1.)*ss(-px,px,line); }
  if(line<.02&&uD>${TOUCH.toFixed(2)}-.12){ float in_=ss(1.4/uR.y,-1.4/uR.y,line), way=1.-pow(1.-e,2.6), rise=2.7*way+uT*.10, left=ss(1.,.42,e); vec4 b=vec4(0.);
    // the cloud of air you drag in with you: thick for a moment, then torn upwards
    float burst=exp(-max(e-.08,0.)*6.), f1=fb(q*vec2(2.6,1.9)+vec2(sin(uT*.4)*.2,rise*1.5)), f2=fb(q*vec2(6.,4.4)+vec2(f1*1.4,rise*3.4)+7.), air=ss(.50-.40*burst,.98-.30*burst,f1*.62+f2*.55)*ss(0.,.8,burst); vec3 ac=mix(vec3(.10,.40,.62),vec3(.80,.95,1.),ss(.35,.80,f2*.7+f1*.4)); b=vec4(ac,1.)*air*.92;
    float dim=burst*.55+.30*left; vec3 deep=mix(vec3(.010,.085,.180),vec3(.030,.260,.430),ss(.9,.0,s.y)); b=b+vec4(deep,1.)*dim*(1.-b.a);
    vec4 z; z=bubbles(q,34.,rise*.70,3.,.62*left*(.35+burst),.05); b=vec4(z.rgb*.8,z.a*.7)+b*(1.-z.a*.7); z=bubbles(q,19.,rise*.9,11.,.52*left*(.4+burst),.02); b=z+b*(1.-z.a); z=bubbles(q+.13,9.,rise*1.2,23.,.36*left*(.5+burst),.02); b=z+b*(1.-z.a); z=bubbles(q+.31,4.2,rise*1.5,37.,.26*left*(.3+burst),.02); b=z+b*(1.-z.a);
    // just under the surface it is all light
    b.rgb+=vec3(.35,.75,.95)*exp(line*14.)*.34*ss(.60,.40,uD); b*=ss(1.,.80,e); c=b*in_+c*(1.-in_*b.a); if(line>-.02) c.a=max(c.a,1.-in_); }
  c.rgb+=(h1(gl_FragCoord.xy+fract(uT))-.5)/200.*c.a; o=vec4(c); }`;
