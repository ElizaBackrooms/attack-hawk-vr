// Painted directly into the distance, behind all valley geometry. A single
// shared centre (not camera.at) keeps the eyes in agreement.
export const schema={seconds:'f32'},local=true,pointerEvents='none'
export const pipeline={blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}},depthWriteEnabled:false}
export const vertexCount=6,instances=d=>24*Math.min(4,Math.max(1,Math.round(4*d*d)))
let horizon
export function skyshow(f,dt){
 if(!horizon)horizon=spawn({at:[1,0,0,0],skyshow:{seconds:0}})
 const a=f.a
 if(a){horizon.at.x=a.x;horizon.at.y=a.y;horizon.at.z=a.z}
 if(!me.reduceMotion&&!f.xrHold&&['fly','title','select'].includes(f.scene))horizon.skyshow.seconds+=dt
}
export const shader=`
struct VertexOutput {at:vec3f,uv:vec2f,ink:vec4f}
fn vertex(v:VertexInput,k:Thing,j:u32)->VertexOutput{
 let t=skyshow_seconds(k);let origin=vec3f(at_x(k),at_y(k),at_z(k));
 let q=quad(v.vertexIndex);let night=hawkWatch.y;
 var az=0.;var h=0.;var ink=vec4f(0.);var uv=q;
 if(night>.02){
  // Folded curtains of polar light, aqua low, violet at the tips.
  let layer=f32(j/24u);let s=(f32(j%24u)+q.x)/24.;
  let phase=layer*4.1+t*.18;
  az=-.94+1.88*s+layer*1.59+.08*sin(phase);
  let wave=sin(10.*s+phase)+.45*cos(25.*s-phase);
  h=.26+.045*wave+q.y*(.145+.055*cos(13.*s+phase));
  let veil=sin(3.14159*s)*(.39+.14*sin(26.*s+phase));
  ink=vec4f(mix(vec3f(.055,.91,.63),vec3f(.58,.14,.92),q.y),veil*night);
  uv=vec2f(200.*s+phase*3.,q.y);
 }else{
  // Six loose chevrons of migrating terns. Glide, beat, settle.
  let i=f32(j%6u);let flock=f32(j/6u);let r=hash(j,53u);
  let back=floor((i+1.)*.5);let side=select(-1.,1.,j%2u==0u);
  let size=(.009+.005*r.x)*select(.67,1.,flock<4.);
  let flap=sin(10.*t+r.z*6.)*smoothstep(-.55,.48,sin(t*1.2+r.w*5.));
  let bank=.17*sin(t*1.7+flock+.6*i);
  uv=vec2f(q.x*2.-1.,(q.y-.5)*1.55-.24);
  az=-.49+flock*2.398+.032*t-.041*back+.009*r.y+size*uv.x;
  h=.205+.17*fract(flock*.71)+.022*side*back+.011*r.w+.011*sin(t*.85+i*.5+flock)+size*(uv.y+bank*uv.x);
  ink=vec4f(hourColor(vec3f(.055,.018,.061),vec3f(.11,.22,.33),vec3f(.08)),.26+.36*flap);
 }
 return VertexOutput(origin+vec3f(sin(az),h,-cos(az))*2900.,uv,ink);
}
fn fragment(c:VertexOutput)->vec4f{
 let x=abs(c.uv.x);let y=c.uv.y;
 if(hawkWatch.y>.02){
  let light=smoothstep(0.,.16,y)*(1.-smoothstep(.16,1.,y));
  return vec4f(c.ink.rgb,c.ink.a*light*(.84+.16*sin(x)));
 }
 let arch=x*(c.ink.a+.88*(1.-x));let d=abs(y-arch);
 let edge=clamp(fwidth(y-arch)*.58,.065,.34);
 let a=1.-smoothstep(.19-.12*x-edge,.19-.12*x+edge,d);
 let glint=smoothstep(.19,.64,c.ink.a)*smoothstep(.48,.92,x);
 return vec4f(mix(c.ink.rgb,vec3f(1.,.84,.63),glint),a*.87);
}`
