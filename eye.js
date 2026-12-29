export const schema={look:'aim',motion:'f32',vr:'f32',flow:'vec3f',turn:'f32',gfx:'f32'}
export const local=true
// One neighbourhood for both highlight scatter and subpixel coverage.
// No stereo history or eye jitter. Retain the flight comfort mask.
export const shader=`
fn post(c:vec3f,uv:vec2f)->vec3f{
 let q=2.*uv-1.;let r=length(q);
 let v=eye_motion(camera.thing);let vr=eye_vr(camera.thing);let range=depth(uv);
 // Keep the cabin at scene resolution. Menus and sight lettering do
 // not need the world raster either.
 let gfx=select(0.,eye_gfx(camera.thing),range>3.2 && hawkScope.z<.5);
 let px=1./vec2f(textureDimensions(scene));
 let mask=smoothstep(1.01-.58*v,1.4-.26*v,r);
 let iris=1.-mask*(.06+.84*v);
 let hi=vec2f(1.)-px;
 let a=scene(clamp(uv+px*vec2f(.86,.38),px,hi)).rgb;
 let b=scene(clamp(uv-px*vec2f(.86,.38),px,hi)).rgb;
 let d=scene(clamp(uv+px*vec2f(-.38,.86),px,hi)).rgb;
 let e=scene(clamp(uv-px*vec2f(-.38,.86),px,hi)).rgb;
 let avg=(a+b+d+e)*.25;
 let lum=vec3f(.27,.62,.11);
 let ab=abs(dot(a-b,lum));let de=abs(dot(d-e,lum));
 let crossEdge=abs(dot(c-avg,lum));
 let contrast=max(ab,de)+crossEdge;
 // The near shell needs much less edge diffusion than the skyline.
 let dial=vr>.5 && range<3.2;
 let weight=smoothstep(.037,.31,contrast)*(.32+.085*v)*select(select(1.,1.35,vr>.5),.52,dial);
 // Bias along an edge, not across it. Isolated points retain their cores.
 let along=select(a+b,d+e,ab>de)*.5;
 var col=mix(c,mix(avg,along,.39),weight*(1.-.65*gfx));
 // Integer scan cells, aligned to the centre, not a second jittering
 // render target. Reject any sample across the edge of the canopy.
 let gridH=mix(select(520.,824.,vr>.5),select(274.,628.,vr>.5),gfx);
 let grid=vec2f(gridH*camera.resolution.x/camera.resolution.y,gridH);
 let cell=floor((uv-.5)*grid);
 if(gfx>.05 && gridH<camera.resolution.y){
  let quv=clamp(.5+(cell+.5)/grid,px,hi);
  if(depth(quv)>3.2){col=mix(col,scene(quv).rgb,gfx*select(.91,.36,vr>.5));}
 }
 // Protect small mid-tone detail on smooth PS2 surfaces. The edge
 // detector and the bloom share their four samples; never sharpen text.
 if(gfx<-.5){
  let unsharp=clamp(c-avg,vec3f(-.054),vec3f(.054));
  col=max(vec3f(0.),col+select(.30,.48,vr>.5)*unsharp*(1.-smoothstep(.08,.29,contrast)));
 }
 let hot=max(avg-.66,vec3f(0.));
 var halo=hot*mix(.15,.24,clamp(-gfx,0.,1.))*select(1.,.62,vr>.5);
 if(dial){
  // Single-pixel type stems keep their cores; no broad bloom on screens.
  col=max(vec3f(0.),col+.29*clamp(c-avg,vec3f(-.033),vec3f(.044)));
  halo*=.22;
 }else if(camera.detail>.83 && (vr<.5 || camera.detail>.94)){
  let b1=scene(clamp(uv+px*vec2f(2.46,2.46),px,hi)).rgb;
  let b2=scene(clamp(uv+px*vec2f(-2.46,2.46),px,hi)).rgb;
  let b3=scene(clamp(uv-px*vec2f(2.46,2.46),px,hi)).rgb;
  let b4=scene(clamp(uv-px*vec2f(-2.46,2.46),px,hi)).rgb;
  halo+=(max(b1-.81,vec3f(0.))+max(b2-.81,vec3f(0.))+max(b3-.81,vec3f(0.))+max(b4-.81,vec3f(0.)))*.034;
 }
 // Project world velocity onto the camera basis, including climb, yaw,
 // side slip and distance. No smear on near hardware, at the sight,
 // when paused, for reduced motion, or on head motion in stereo.
 if(vr<.5 && r>.59 && v>.05 && camera.detail>.73){
  let vel=vec3f(eye_flow_x(camera.thing),eye_flow_y(camera.thing),eye_flow_z(camera.thing));
 
  if(range>3.2 && range<1900.){
   let local=vec3f(dot(vel,camera.right),dot(vel,camera.up),dot(vel,camera.forward));
   let focal=vec2f(camera.resolution.y/camera.resolution.x,-1.)/tan(camera.fov*.5);
   let plane=q/focal;
   let rate=(plane*local.z-local.xy)*(sqrt(1.+dot(plane,plane))/range)
        +eye_turn(camera.thing)*vec2f(1.+plane.x*plane.x,plane.x*plane.y);
   let dir=clamp(rate*focal*.0032,-4.*px,4.*px)*smoothstep(.59,1.18,r);
   let pair=scene(clamp(uv-dir,px,hi)).rgb+scene(clamp(uv+dir,px,hi)).rgb;
   col=mix(col,pair*.5,.42);
  }
 }
 var out=(col+min(halo,vec3f(.23)))*iris;
 // Signed 4x4 ordered offsets in five-bit display space, anchored
 // to virtual pixels rather than the host display. Less grain in VR.
 if(gfx>.05){
  let pc=vec2u(vec2i(cell))&vec2u(3u);
  let bayer=array<f32,16>(-4.,0.,-3.,1.,2.,-2.,3.,-1.,-3.,1.,-4.,0.,3.,-1.,2.,-2.);
  let dith=(bayer[pc.y*4u+pc.x]+.5)*.125*select(1.,.55,vr>.5);
  let code=sqrt(clamp(out,vec3f(0.),vec3f(1.)));
  let q5=floor(code*31.+.5+dith)/31.;
  out=mix(out,q5*q5+max(out-1.,vec3f(0.)),gfx);
 }
 return out;
}`
