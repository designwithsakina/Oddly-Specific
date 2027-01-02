// The dive. From the edge of the waterfall pool the camera leans in, falls, breaks the surface and levels out under water.
// The pool is laid out as real water in front of a real camera, so the shells rush up at you. Nothing below the surface is drawn: it is the work section's own
// underwater footage. For the first moment you see its still, smeared by the speed you come in at and pale with air, and it settles into the film itself.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const TOUCH = 0.36, UNDER = 0.47;                     // where the water reaches the lens, and where it has closed over it
/** height over the water, how far forward, how far it looks down, how far to the right (clear of the stone steps) */
export const fall = (d) => {
  const a = clamp(d / TOUCH), h = d < TOUCH ? 1 + 0.07 * Math.sin(Math.PI * clamp(a / 0.42)) - 0.70 * Math.pow(clamp((a - 0.12) / 0.88), 1.9) : 0.30 - 0.48 * (d - TOUCH) / (UNDER - TOUCH);
  return [Math.max(h, -0.4), 5.4 * Math.pow(clamp(d / UNDER), 1.32), 0.70 * ss(0.03, 0.28, d) * (1 - 0.50 * ss(0.25, UNDER, d)), 0.95 * ss(0, 0.24, d)];
};
export const DIVE = /* glsl */ `precision highp float; out vec4 o; uniform sampler2D uTex,uSea; uniform vec2 uR,uFit,uLev; uniform float uWet; uniform float uT,uD,uYh,uCalm; uniform vec4 uCam,uWas;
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
// the footage's still, placed exactly where the film plays
vec3 film(vec2 s,float l){ return textureLod(uSea,clamp(vec2(.5)+(s-.5-vec2(0.,uLev.y))/uLev.x*uFit,.002,.998),l).rgb*.8+vec3(.0031,.0031,.0141); }   // the same veil the page lays over the film
void main(){ vec2 s=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uR; float A=uR.x/uR.y; vec2 q=(s-.5)*vec2(A,1.);
  vec3 r=ray(s,uCam); float X=q.x;
  // the water against the lens: a slow swell with a fast lip on it
  float wv=.013*sin(X*1.9+uT*1.7)+.004*sin(X*4.3-uT*2.6+1.)+(ns(vec2(X*3.1,uT*1.3))-.5)*.010, near=.30, m=(uCam.x+near*r.y-wv)/(near*1.06), line=uD<${TOUCH.toFixed(2)}-.12?1.:m;      // >0 above, <0 below, in screen heights
  float e=clamp((uD-.33)/.67,0.,1.); vec4 c=vec4(0.);
  if(line>-.02){ vec3 w,w2; vec2 b=s; b.y+=.05*exp(-max(line,0.)*26.); vec2 u=seen(b,uCam,w), u0=seen(b,uWas,w2);
    // close to the water you start to see its own small waves, and the light caught in them
    float close=ss(.75,.16,uCam.x)*w.z; vec2 g=vec2(0.); vec3 lit=vec3(0.); if(close>0.){ vec2 p=vec2(w.x,-w.y); float f=2.6,a=1.; for(int i=0;i<5;i++){ float z=float(i); vec2 d=vec2(cos(z*2.4+.5),sin(z*2.4+.5)); float ph=dot(p,d)*f+uT*(1.6+z*.5)+ns(p*1.7+z*5.)*3.; g+=d*cos(ph)*a; f*=1.83; a*=.66; } g*=exp(-max(w.y-uCam.y-2.,0.)*.35); float cr=ss(1.1,2.3,length(g)); lit=vec3(.16,.52,.80)*cr*.30+vec3(.55,.88,1.)*pow(max(dot(normalize(vec3(g,1.6)),normalize(vec3(-.35,.75,.55))),0.),42.)*.8; u+=g*vec2(.0045,.0030)*close/max(uCam.x+.35,.35); }
    vec2 v=(u-u0)*(1.-uCalm); float L=length(v*uR); v*=min(1.,uR.y*.16/max(L,1.)); vec3 k=vec3(0.); float j=h1(gl_FragCoord.xy)*.8; for(int i=0;i<8;i++) k+=pic(u-v*(float(i)+j)/8.,clamp(log2(max(L/8.,1.)),0.,3.)); k/=8.; k+=lit*close; k*=mix(1.,.86,ss(.5,.1,uCam.x));
    // where it climbs the lens: the water right at the glass is out of focus, so it is a soft dark band with a little light in it, never an outline
    k=mix(k,k*.50+vec3(.03,.13,.21),exp(-max(line,0.)*26.)*.75); k+=vec3(.30,.56,.70)*exp(-pow((line-.010)*70.,2.))*.16*(.4+.6*ns(vec2(X*3.+uT*.6,uT*.8))); c=vec4(k,1.)*ss(-.012,.010,line); }
  if(line<.02&&uD>${TOUCH.toFixed(2)}-.12){ float in_=ss(.010,-.012,line), rush=1.-ss(.02,.80,e), show=ss(.86,.52,e);
    // still moving fast: everything is drawn out the way you fall, and the light swims
    vec2 w=vec2(ns(q*2.3+vec2(0.,uT*.9))-.5,ns(q*2.1+vec2(7.,uT*1.1))-.5)*.050*rush, z=vec2(.5,.20)+(s-vec2(.5,.20))*(1.-.06*rush)+w; float L=.26*rush*rush, j=h1(gl_FragCoord.xy); vec3 k=vec3(0.); for(int i=0;i<TAPS;i++){ float a=(float(i)+j)/float(TAPS)-.5; k+=film(z+vec2(a*(s.x-.5)*.10*rush,a*L),clamp(log2(max(L*uR.y/float(TAPS)*.9,1.)),0.,4.)); } k/=float(TAPS);
    // the air you drag in with you: no shapes, only paler water that clears from the bottom up, brightest under the surface
    float air=exp(-max(e-.06,0.)*7.)*(.62+.38*ss(1.,.05,s.y)), soft=.78+.44*(ns(q*1.3+vec2(uT*.3,-uT*.8))*.65+ns(q*2.9+vec2(3.,-uT*1.3))*.35-.15); k=mix(k,vec3(.30,.56,.70),clamp(air*soft*.66,0.,.72)); k+=vec3(.20,.46,.60)*exp(line*7.)*.30*ss(.62,.42,uD);
    vec4 b=vec4(k,1.)*show*uWet; c=b*in_+c*(1.-in_); if(line>-.02) c.a=max(c.a,1.-in_); }
  c.rgb+=(h1(gl_FragCoord.xy+fract(uT))-.5)/200.*c.a; o=vec4(c); }`;
