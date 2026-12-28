export const schema='bool', local=true,vertexCount=6
export const pipeline={depthCompare:'always',depthWriteEnabled:false,blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}
export const pixels=new OffscreenCanvas(672,920)
export const flightStrip=new OffscreenCanvas(162,61)
export const textures={posterStrip:{source:flightStrip},opsScreen:{source:pixels}}
const tip=new Float32Array([-5,-5,0,0])
export const buffers={hawkLaser:tip}
export function dot(hit,pressed,active=false){let x=hit?.x??-5,y=hit?.y??-5,b=pressed?1:0
 if(x===tip[0]&&y===tip[1]&&b===tip[2]&&Number(active)===tip[3])return
 tip[0]=x;tip[1]=y;tip[2]=b;tip[3]=Number(active);gpu.writeBuffer(tip)}
export const shader=`var<uniform> hawkLaser:vec4f;
fn fragment(c:VertexOutput)->vec4f{
 let d=distance(c.uv*vec2f(336.,460.),hawkLaser.xy);
 let pointerInk=mix(vec3f(.005,.025,.024),vec3f(.25,.042,.004),hawkLaser.z);
 let edge=mix(7.5,6.,hawkLaser.z);
 if(d<edge+1.15 && (d>edge-2.6 || d<2.75)){
  let col=mix(vec3f(.97,1.,1.),vec3f(1.,.52,.035),max(hawkLaser.w,hawkLaser.z));
  return vec4f(select(pointerInk,col,d<1.7||(d<edge && d>edge-1.65)),1.);
 }
 let bg=opsScreen(c.uv);
 let xy=c.uv*vec2f(336.,460.)-vec2f(6.);
 if(all(xy>=vec2f(0.))&&all(xy<vec2f(324.,122.))&&bg.a<.999 && opsScreen(vec2f(.5,.025)).a<.15){
 let v=posterStrip((floor(xy*.5)+.5)/vec2f(162.,61.));
 return vec4f(mix(v.rgb,bg.rgb,bg.a),1.);}
 return bg;}`
