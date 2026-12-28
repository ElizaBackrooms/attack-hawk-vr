import "lib/tone/filmic";
// One wrapping strip of pixel art. Red: cloud coverage, green: silver
// lining. No scrolling or screen-space noise: the two eyes see one sky.
const W=768,H=96,ink=new Uint8Array(W*H*4)
let seed=311
const die=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
function stroke(x,y,w,h,alpha,light){
 for(let j=Math.max(0,Math.floor(y-h));j<=Math.min(H-1,y+h);j++){
  let t=(j-y)/h,r=w*Math.sqrt(Math.max(0,1-t*t));if(!r)continue
  for(let i=Math.ceil(x-r);i<=x+r;i++){
   let k=4*(j*W+((i+W)%W));ink[k]=alpha;ink[k+1]=t>.56?245:t>-.04?light:light*.34
  }
 }
}
// Broken billows with a flat shelf underneath. Scattered upper brushstrokes.
for(let i=0;i<30;i++){
 let x=i*26+die()*22,y=5+Math.floor(die()*21),w=16+die()*38,h=3.5+die()*10
 for(let j=0;j<9;j++){
  let t=2*die()-1,r=(.38+die()*.62)*h*(1-.57*Math.abs(t))
  stroke(x+t*w*.87,y+r*.52,3+die()*w*.30,r,172,142)
 }
 stroke(x,y,w,1+die()*1.8,148,82)
 stroke(x-w*.75,y-3,w*.46,1,93,185)
}
for(let i=0;i<76;i++){
 let x=die()*W,y=19+Math.floor(die()*60),w=5+die()*33
 stroke(x,y,w,1+die()*1.8,88,198);stroke(x-w*.58,y+3,w*.48,1,70,232)
}
export const textures={
 kAir:{source:'cdn/value.e21bec18822c402154373e2f26b86888924a628034380a1b2ce30d7efffda8b8.jpg',format:'rgba8unorm'},
 kStone:{source:'cdn/value.0a4829268db209369d53813ccac763c48e878b6b9e76f441f6f22cc7f47c9286.png',format:'rgba8unorm'},
 kestrelPlates:{source:'cdn/value.9b595f4f10d3752a1c77b88b0ad994238c531db3da9dd14ca7548a3860d542f4.png',format:'rgba8unorm'},
 kestrelSky:{source:'cdn/value.ab56ab9e966eca97794bf572f6716299da6139f37697a49a1bec0d0c937762af.png',format:'rgba8unorm-srgb'},
 kestrelContact:{source:'cdn/value.2e58822c19025f4f2e1186b38b7cfff0059ca4bd433ff82ee0a7f00a89532f66.png',format:'rgba8unorm'},
 kestrelNR:{source:'cdn/value.3112e8f063cfb89d81b2c86e475fe833b39dcc4b28060aa8dc792a541888af14.png',format:'rgba8unorm'},
 hawkCloud:{source:ink,size:[W,H],format:'rgba8unorm'}}
// Dusk at the west coast, high sun over the bridge, the last watch at Viper.
// Flight time, not wall time: an interrupted sortie keeps the same light.
const watch=new Float32Array([0,0,-1,0]) // PS2 default, no PS1 first-frame flash
const firelight=new Float32Array(4)
export const buffers={hawkWatch:watch,hawkGlow:firelight}
let flareTime=-1
export function lightGround(x,y,z,s){
 if(me.reduceFlashing)return
 let r=Math.min(74,s*3.1)
 if(flareTime>.22&&firelight[3]>r)return
 firelight.set([x,y,z,r]);flareTime=.46
}
export function afterLight(dt){
 if(flareTime<=0)return
 const v=Math.max(0,flareTime-dt)
 firelight[3]*=v/flareTime;flareTime=v
 if(ready)gpu.writeBuffer(firelight)
}
let ready=false
on('gpu',()=>{ready=true;gpu.writeBuffer(watch)})
export function hour(f){
 let m=f.scene==='title'||f.scene==='select'?0:f.mission
 let dawn=m===3?Math.min(1,Math.max(0,(f.elapsed-35)/125)):0;let day=m===2?1:m===4?.72:m===3?.12+.88*dawn:0,night=m===3?1-dawn:0
 night*=night*(3-2*night)
 let retro=[1,.45,0,-1][(f.settings?.graphics||0)%4]
 // Freeze wobble for reduced motion; soften it in the headset.
 let steady=me.reduceMotion?1:f.vr?.78:f.settings?.comfort?.48:0
 if(watch[3]===steady&&Math.abs(watch[0]-day)<.004&&Math.abs(watch[1]-night)<.004&&watch[2]===retro)return
 watch[0]=day;watch[1]=night;watch[2]=retro;watch[3]=steady
 if(ready)gpu.writeBuffer(watch)
}
export const shader = `
var<uniform> hawkWatch:vec4f;
var<uniform> hawkGlow:vec4f;
fn blastTint(p:vec3f)->vec3f{
 if(hawkGlow.w<.1){return vec3f(0.);}
 let d=p-hawkGlow.xyz;
 let m=max(0.,1.-dot(d,d)/(hawkGlow.w*hawkGlow.w));
 return vec3f(1.85,.44,.035)*m*m;
}
fn retroAmt()->f32{return max(hawkWatch.z,0.);}
fn ps2Amt()->f32{return clamp(-hawkWatch.z,0.,1.);}
fn hourColor(dusk:vec3f,day:vec3f,night:vec3f)->vec3f{
 return mix(mix(dusk,day,hawkWatch.x),night,hawkWatch.y);
}
// Slate shadow, turquoise middle and amber key. Same inks for the
// flight deck, rock, valley mist and the lower edge of the sky strip.
fn valleyLight()->vec3f{return hourColor(vec3f(1.14,.78,.66),vec3f(1.02,1.03,.98),vec3f(.235,.42,.76));}
fn sunDirection()->vec3f{return normalize(hourColor(vec3f(-.227,.134,-.965),vec3f(-.61,.79,-.52),vec3f(-.34,.26,-.91)));}
fn horizonInk(along:f32)->vec3f{
 let sunward=max(along,0.);let u=sunward*sunward*sunward;
 return hourColor(vec3f(.79,.155,.204)+vec3f(.42,.32,.013)*u,
  vec3f(.118,.63,.85)+vec3f(.69,.29,.03)*u,
  vec3f(.069,.087,.255)+vec3f(.012,.186,.23)*u);
}
fn hazeInk(rgb:vec3f,way:vec3f,d:f32)->vec3f{
 // Atmospheric depth: blue wash in the folds first, sunlit air beyond,
 // plus a height layer so valleys pool mist and ridges stay readable.
 let range=smoothstep(mix(520.,205.,retroAmt())+260.*ps2Amt(),mix(2100.,1160.,retroAmt())+900.*ps2Amt(),d);
 let far=mix(range,floor(range*32.+.5)/32.,retroAmt()*.48);
 let middle=hourColor(vec3f(.235,.067,.192),vec3f(.03,.255,.44),vec3f(.023,.056,.155));
 let sunward=dot(way,sunDirection())/max(d,.01);
 let fog=mix(middle,horizonInk(sunward),far);
 // Forward-scatter glow when looking toward the sun through the haze.
 let scatter=fifthPower(max(0.,sunward))*max(0.,sunward)*far*.16;
 // A short integral along the ray, not an opaque veil on the far face.
 let lowY=max(0.,camera.at.y+.69*way.y);
 let heightMist=exp2(-lowY*.011)*smoothstep(200.,1200.,d)*mix(.21,.16,hawkWatch.y);
 let amount=clamp(far+heightMist*(1.-far),0.,.94+.06*retroAmt());
 return mix(rgb,fog+scatter*hourColor(vec3f(1.,.5,.2),vec3f(.95,.85,.65),vec3f(.2,.35,.6)),amount);
}
fn valleyColor(rgb:vec3f,p:vec3f)->vec3f{
 let way=p-camera.at;
 return hazeInk(rgb*valleyLight(),way,length(way));
}
fn skyLight(direction:vec3f,along:f32)->vec3f{
 let bands=mix(160.,24.,sqrt(retroAmt()))+840.*ps2Amt();let y=floor(max(0.,direction.y)*bands)/bands;
 let belt=hourColor(vec3f(.46,.049,.22),vec3f(.006,.188,.74),vec3f(.018,.029,.163));
 let zenith=hourColor(vec3f(.081,.018,.24),vec3f(.003,.062,.39),vec3f(.005,.008,.048));
 let skyHue=mix(mix(horizonInk(along),belt,smoothstep(.0,.245,y)),zenith,smoothstep(.165,.54,y));
 let aureole=exp(min(0.,along-1.)*15.);
 return mix(skyHue,hourColor(vec3f(1.05,.50,.14),vec3f(1.,.88,.60),vec3f(.167,.312,.58)),aureole*.9);
}
fn environment(direction:vec3f)->vec3f{return skyLight(direction,dot(direction,sunDirection()));}
fn sky(direction:vec3f)->vec3f{
 let along=dot(direction,sunDirection());let seen=skyLight(direction,along);
 let night=hawkWatch.y;
 var skyArt=seen;
 if(night>.01 && direction.y>.06 && along<.97){
   let uv=direction.xz*91./(.48+direction.y);let dotId=floor(uv);
   let u=hash(u32(i32(dotId.x)),u32(i32(dotId.y)));
   if(u.x>.979){let pt=length(fract(uv)-.5);let a=(1.-smoothstep(.041,.17,pt))*smoothstep(.06,.32,direction.y)*night;
    skyArt+=a*mix(vec3f(.18,.26,.45),vec3f(.88,.76,.55),u.y);}
 }
 if(along>.97){
   let sep=1.-along;
   let disc=1.-smoothstep(.00053,.00068,sep);
   let moonFade=night*smoothstep(.00032,.00054,sep);
   let light=mix(vec3f(1.56,1.11,.574),vec3f(.70,1.05,1.44),night);
   skyArt=mix(skyArt,light*(1.-.18*moonFade),max(.39*exp(-sep/.0025),disc));
 }
 if(direction.y>.022 && direction.y<.72){
   let u=direction.x/(abs(direction.x)+abs(direction.z));
   let az=select(1.+u,3.-u,direction.z>0.);
   if(ps2Amt()>.5 && textureDimensions(kAir).x>1u){
    let swell=sin(az*4.71239)+.47*cos(az*10.99557);
    let art=textureSampleLevel(kAir,repeatSampler,vec2f(az*.25+.021*swell,direction.y*(1.36+.31*swell)),0.).rgb;
    let fog=hourColor(vec3f(.235,.041,.215),vec3f(.072,.34,.725),vec3f(.028,.031,.117));
    let fringe=hourColor(vec3f(1.35,.49,.126),vec3f(1.16,1.09,.99),vec3f(.124,.31,.59));
    let lace=art.g*art.g;
    // Pick out the ragged upper rim rather than tint the full cloud bank.
    let rimInk=hourColor(vec3f(.91,.265,.062),vec3f(.49,.76,.82),vec3f(.084,.30,.56));
    let bank=mix(fog,fringe,min(1.,lace*(.64+.51*max(0.,along))))+vec3f(.24,.037,.028)*lace*(1.-hawkWatch.x)*(1.-night);
    let edge=smoothstep(.022,.084,direction.y)*(1.-smoothstep(.52,.72,direction.y));
    let air=mix(skyArt,fringe,art.b*.29*edge);
    let rimLight=rimInk*lace*lace*(.16+.52*max(0.,along));
    return mix(air,bank+rimLight,art.r*edge*(.86-.75*smoothstep(.965,.999,along)));
   }
   let pix=vec2i(i32(192.*az)%768,i32(direction.y*154.));
   let bank=textureLoad(hawkCloud,pix,0).rg;
   let base=hourColor(vec3f(.27,.08,.20),vec3f(.09,.36,.66),vec3f(.025,.035,.114));
   let rim=hourColor(vec3f(1.05,.46,.16),vec3f(1.,.94,.80),vec3f(.182,.335,.532));
   let color=mix(base,rim,bank.y*(.60+.4*max(0.,along)));
   skyArt=mix(skyArt,color,bank.x*smoothstep(.022,.09,direction.y)*(1.-smoothstep(.96,1.,along)*.77));
 }
 return skyArt;
}
struct Lit { color: vec3f, at: vec3f, normal: vec3f, roughness: f32, metalness: f32, emissive: vec3f }
// AAA-PS1 material core. Every Lit surface shares this: image-based
// sky lighting (the same sky the player sees, sampled as an HDRI),
// GGX-style sun specular, procedural normal/roughness detail at PS1
// texel scale, contact AO at the ground line, ACES filmic output.
// Matte defaults (roughness 1, metalness 0) get a finish derived from
// albedo so existing paint reads as glass/metal/concrete consistently;
// explicit roughness/metalness from a fragment always wins.
fn finishOf(s:Lit)->vec2f{
  if(s.roughness<.99||s.metalness>.01){return vec2f(clamp(s.roughness,.04,1.),clamp(s.metalness,0.,1.));}
  let c=s.color;let lum=dot(c,vec3f(.299,.587,.114));
  let glass=step(c.r*2.2,c.b)*step(c.r*1.6,c.g)*step(lum,.16);
  let grey=1.-smoothstep(.03,.11,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)));
  let metal=grey*smoothstep(.10,.30,lum)*(1.-smoothstep(.62,.85,lum));
  let rough=mix(mix(.82,.42,metal),.16,glass);
  return vec2f(rough,metal*.72*(1.-glass));
}
// Kestrel radiance atlas. Octahedral directions, three watches; each
// has a sharp image, a GGX-convolved version and cosine irradiance / pi.
// Linear radiance is stored as sRGB(rgb/5), not an LDR sky gradient.
// The silhouettes come from the mission elevation grid, horizon and
// cloud strip. Horizon seam is at the nadir, not through the runway.
fn probeUV(r:vec3f)->vec2f{
 let q=r.xz/max(.0001,dot(abs(r),vec3f(1.)));
 let st=select(q,(1.-abs(q.yx))*select(vec2f(-1.),vec2f(1.),q>=vec2f(0.)),r.y<0.);
 return .5+st*.496;
}
fn probeTex(st:vec2f,level:f32)->vec3f{
 return textureSampleLevel(kestrelSky,linearSampler,vec2f(st.x,(st.y+level)/9.),0.).rgb*5.;
}
fn kestrelProbe(dir:vec3f,level:f32)->vec3f{
 if(textureDimensions(kestrelSky).x<2u){return environment(dir);}
 let uv=probeUV(dir);let t=hawkWatch.xy;
 if(t.x<.002){return probeTex(uv,level);}
 if(t.x>.998){return probeTex(uv,3.+level);}
 if(t.y>.998){return probeTex(uv,6.+level);}
 let d=probeTex(uv,3.+level);
 var mid=mix(probeTex(uv,level),d,t.x);
 if(t.y>.002){mid=mix(mid,probeTex(uv,6.+level),t.y);}
 return mid;
}
fn coatProbe(dir:vec3f,rough:f32)->vec3f{
 if(rough>.52||camera.detail<.74){return kestrelProbe(dir,1.);}
 if(rough<.2){return kestrelProbe(dir,0.);}
 return mix(kestrelProbe(dir,0.),kestrelProbe(dir,1.),smoothstep(.2,.52,rough));
}
// Ground contact and short projected penumbra baked from the actual
// building footprints. RGB = dusk, daylight and predawn. No global
// altitude darkening on the open tarmac or on the helicopter.
// One sample for 4,959 tree roots and the permanent scenery. Atlas
// overlays: 5 px/m flight line, 3 px/m town, 1 px/m shore and hills.
fn earthAO(p:vec3f)->f32{
 let d=distance(camera.at,p);
 if(d>1600.*camera.detail){return 1.;}
 let xz=p.xz;var a=xz+vec2f(212.,1888.);
 if(all(abs(xz-vec2f(0.,-44.))<vec2f(91.,79.))){a=(xz+vec2f(92.,124.))*5.+vec2f(2064.,0.);}
 else if(all(abs(xz-vec2f(170.,-644.))<vec2f(165.,183.))){a=(xz+vec2f(-4.,828.))*3.+vec2f(2064.,1376.);}
 else if(all(abs(xz-vec2f(32.,-560.))<vec2f(351.,271.))){a=xz+vec2f(2384.,1648.);}
 else if(any(a<vec2f(.5))||any(a>vec2f(2055.,2303.))){return 1.;}
 let rgb=textureSampleLevel(kestrelContact,linearSampler,a/vec2f(3072.,2560.),0.).rgb;
 let occ=mix(mix(rgb.r,rgb.g,hawkWatch.x),rgb.b,hawkWatch.y);
 return 1.-occ*(.62-.19*hawkWatch.y+.10*ps2Amt())*(1.-smoothstep(940.,1600.,d/camera.detail));
}
fn groundShade(p:vec3f)->f32{
 if(p.y>4.5||p.y< -1.){return 1.;}
 return mix(earthAO(p),1.,smoothstep(.54,4.5,p.y));
}
// Packed relief. XY: signed slopes; B: roughness deviation. Tiled
// projection in object coordinates, so the paint follows moving parts.
fn coatMap(local:vec3f,tile:f32,band:f32,fade:f32)->vec3f{
 var st=fract((local.xz+local.y*vec2f(.37,-.81))/tile);
 // Coarse relief is distinct from affine interpolation of the ink.
 if(tile>=3.){st=mix(st,(floor(st*32.)+.5)/32.,retroAmt());}
 let uv=vec2f(st.x,(band+.004+.992*st.y)*.25);
 if(textureDimensions(kestrelNR).x<2u){return vec3f(0.);}
 let nr=textureSampleLevel(kestrelNR,linearSampler,uv,0.).rgb*2.-1.;
 return nr*fade;
}
// R: broken turf, G: louvres and riveted plates, B: slab seams,
// A: pan tiles. Authored at 64 square, same ink for both filters.
fn printTile(uv:vec2f)->vec4f{
 if(retroAmt()>.8){return textureLoad(kestrelPlates,vec2i(fract(uv)*64.),0);}
 return textureSampleLevel(kestrelPlates,repeatSampler,uv,0.);
}
// The rasterizer interpolates (uv*w,w) with perspective. Dividing
// cancels its correction. Near-clip triangles and kilometre-long
// road strips get bounded displacement, not a sheet of swimming noise.
fn courseInk(st:vec2f,weighted:vec2f,w:f32,span:f32)->vec2f{
 let slip=weighted/max(.01,w)-st;
 let bend=retroAmt()*(1.-hawkWatch.w)*smoothstep(7.,36.,span);
 return st+slip*(bend*min(1.,.19/max(.001,length(slip))));
}
fn faceChart(pos:vec3f,n:vec3f)->vec2f{
 let side=select(pos.xy,pos.zy,abs(n.x)>abs(n.z));
 return select(side,pos.xz,abs(n.y)>.67);
}
fn stencilled(rgb:vec3f,pos:vec3f,n:vec3f,weighted:vec2f,w:f32,span:f32)->vec3f{
 if(ps2Amt()>.5 && textureDimensions(kStone).x>1u){
   // Bilinear colour with a distance/grazing-angle footprint. Explicit
   // LOD also works in non-uniform material branches on WebGPU.
   if(span>715.*camera.detail){return rgb;}
   let st=faceChart(pos,n)/14.;
   let cosInc=abs(dot(n,normalize(camera.at-pos)));
   let footprint=max(.5,span*21./(camera.resolution.y*max(.32,cosInc)));
   let wear=textureSampleLevel(kStone,linearSampler,plateCoord(fract(st),256.,log2(footprint)),0.);
   let roof=abs(n.y)>.35 && rgb.r>rgb.g*1.95 && pos.y>3.;
   let road=pos.y<.25 && abs(n.y)>.93 && rgb.r<.16;
   let marks=select(select(wear.g,wear.r,abs(n.y)>.94),select(wear.b,wear.a,road),roof||road);
   let fade=1.-smoothstep(328.,715.,span/camera.detail);
   return rgb*(1.+(marks-.61)*fade*1.68);
 }
 if(span>440.*camera.detail){return rgb;}
 let st=faceChart(pos,n)/16.;
 let ink=printTile(courseInk(st,weighted,w,span));
 let terracotta=abs(n.y)>.35 && rgb.r>rgb.g*1.95 && pos.y>3.;
 let panels=select(ink.g,ink.b,abs(n.y)>.9 || rgb.r>.38);
 let tooth=select(panels,ink.a,terracotta)-.62;
 return rgb*(1.+tooth*(1.-smoothstep(100.,440.,span/camera.detail))*1.3);
}
// Hand-packed powers of two with a four-texel gutter around each level.
// Filter in the selected level; no runtime mip builds or atlas bleed.
fn plateCoord(uv:vec2f,size:f32,lod:f32)->vec2f{
 let level=clamp(floor(lod+.42),0.,7.);
 let width=size*exp2(-level);
 let offset=select(vec2f(0.),vec2f(size+8.,size-2.*width+(level-1.)*8.),level>.5);
 return (offset+4.+width*uv)/vec2f(size*1.5+16.,size+64.);
}
fn coatSlope(q:vec2f)->vec3f{return vec3f(q.x,.37*q.x-.81*q.y,q.y);}
fn mapped(n:vec3f,v:vec3f)->vec3f{return normalize(n+v-n*dot(n,v));}
fn fifthPower(x:f32)->f32{let r=x*x;return r*r*x;}
fn aces(x:vec3f)->vec3f{
 // Muse's filmic fit with a small luminance-preserving toe and shoulder
 // blend: keep hot lamps amber, keep the shadow-side cockpit readable.
 let fit=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
 return mix(fit,x/(.46+x),.15);
}
fn lit(s: Lit) -> vec4f {
 let way=s.at-camera.at;let d=max(.001,length(way));let view=-way/d;
 let n=normalize(s.normal);let finish=finishOf(s);
 let metal=finish.y;let rough=clamp(finish.x*(1.-.20*ps2Amt()),.12,1.);
 let sun=sunDirection();let key=hourColor(vec3f(1.30,.64,.337),vec3f(1.03,.947,.80),vec3f(.205,.39,.70));
 var nl=saturate(dot(n,sun));
 nl=mix(nl,floor(nl*7.+.5)/7.,retroAmt()*.8*smoothstep(3.,9.,d));let nv=max(.015,saturate(dot(n,view)));
 let f0=mix(vec3f(.04),s.color,metal);
 let diffuseIBL=kestrelProbe(n,2.);
 let sky=diffuseIBL*hourColor(vec3f(1.24,1.27,1.65),vec3f(1.26,1.26,1.23),vec3f(1.76,1.98,1.91));
 let cavity=mix(.82+.18*n.y,.66+.34*n.y,ps2Amt());
 // A five-bit ramp in display space retains dark painted panels. No
 // world-space noise crawling across the player's moving interior.
 var paint=s.color;
 if(d>3. && s.at.y>2. && s.at.y<15. && s.at.x>49. && s.at.x<291. && s.at.z< -508. && s.at.z> -792.){
  let cell=round((s.at.xz-vec2f(select(64.,86.,s.at.x>170.),select(-776.,-728.,s.at.z> -650.)))/vec2f(38.,34.));
  let dye=fract(dot(cell,vec2f(.624,.283)));
  let tile=select(select(vec3f(.39,.74,.99),vec3f(1.56,.53,.27),dye>.29),select(vec3f(.38,.94,.76),vec3f(1.26,.98,.59),dye>.83),dye>.58);
  let lum=dot(paint,vec3f(.3,.58,.12));
  paint=mix(paint*mix(vec3f(1.),tile,.32),lum*tile,.83*smoothstep(.32,.66,n.y)*smoothstep(3.,5.,s.at.y));
 }
 let lum0=dot(paint,vec3f(.299,.587,.114));
 let pigment=max(vec3f(0.),mix(vec3f(lum0),paint,1.22+.30*ps2Amt()));
 let q=floor(sqrt(pigment)*31.+.5)/31.;
 let albedo=mix(pigment,q*q,retroAmt()*smoothstep(3.,9.,d));
 var raw=albedo*(sky*cavity+nl*key)*(1.-metal*.84);
 // GGX distribution, Schlick-Smith visibility, Schlick Fresnel. Matte
 // materials collapse to a soft lobe past sub-pixel highlight size.
 if(d<1600.*camera.detail && rough<.87 && !(ps2Amt()>.5 && rough>.708 && d>12.)){ // GGX/mirror sub-pixel in far haze
   let h=normalize(sun+view);let nh=saturate(dot(n,h));let vh=saturate(dot(view,h));
   let alpha=max(rough*rough,.068+.063*smoothstep(10.,170.,d));let a2=alpha*alpha;
   let den=nh*nh*(a2-1.)+1.;let k=(rough+1.)*(rough+1.)*.125;
   let visibility=.25/(mix(nl,1.,k)*mix(nv,1.,k));
   let gloss=nl*a2*visibility/(den*den);
   let direct=(f0+(1.-f0)*fifthPower(1.-vh))*gloss;
   let edgeSoft=1.-smoothstep(.67,.87,rough);
   raw+=key*mix(vec3f(.012*nl),direct/(1.+direct*.36),edgeSoft)*(1.+.5*ps2Amt());
   let fresnel=f0+(max(vec3f(1.-rough),f0)-f0)*fifthPower(1.-nv);
   let mirror=coatProbe(reflect(-view,n),rough);
   raw+=mix(mirror,diffuseIBL,rough*rough)*fresnel*(1.-.68*rough)*cavity*edgeSoft*(1.+.55*ps2Amt());
 }else{raw+=.012*nl*key;}
 if(d>4.){
  let patch=textureSampleLevel(kAir,repeatSampler,s.at.xz/vec2f(1200.,610.)+vec2f(.19,.25),0.).r;
  let reach=smoothstep(4.,22.,d);
  raw*=mix(vec3f(1.075,1.04,1.),vec3f(.63,.78,.98),patch*reach);
  // Sky bounce opens the forest shadows without flattening the crop bands.
  let twilight=1.-hawkWatch.x*(1.-hawkWatch.y);
  raw+=reach*(albedo*hourColor(vec3f(.065,.046,.102),vec3f(.018,.049,.065),vec3f(.058,.136,.234))*(.72+.28*n.y)+hawkWatch.y*vec3f(.003,.009,.022));
  // Light the physical surface, never a billboard left after demolition.
  if(s.at.y>1. && s.at.y<50.){
   let delta=abs(s.at.xz-vec2f(650.,-930.));
   if(delta.x<14. && delta.y<69. && s.at.y<22.){
    let steel=smoothstep(5.,9.,delta.x);
    raw+=reach*steel*vec3f(.64,.054,.012)*(.23+.52*twilight)*(.42+.58*abs(n.x));
   }
   if(distance(s.at.xz,vec2f(-182.,-360.))<6. && s.at.y>5.){
    let stripe=smoothstep(.74,.93,cos((s.at.y-13.)*.45));
    raw+=reach*stripe*vec3f(.52,.058,.014)*(1.-smoothstep(30.,37.,s.at.y));
    let lantern=1.-smoothstep(1.4,2.2,abs(s.at.y-40.));
    raw+=reach*(vec3f(2.5,1.21,.19)*lantern*(.42+twilight)+albedo*vec3f(.42,.34,.23));
   }
   if(abs(s.at.z+930.)<74. && abs(s.at.x-1460.)<23. && s.at.y>4.){
    let flood=1.-smoothstep(0.,.36,abs(fract((s.at.z+930.)/18.)-.5));
    raw+=reach*(.17+.83*twilight)*flood*vec3f(.015,.32,.49)*smoothstep(4.,32.,s.at.y);
   }
  }
 }
 raw+=s.color*blastTint(s.at)+s.emissive;
 // Hot-colour guard: pull only near-clip highlights toward their own
 // luminance so saturated reds keep hue instead of blowing to orange.
 let peak=max(raw.r,max(raw.g,raw.b));
 raw=mix(raw,vec3f(dot(raw,vec3f(.299,.587,.114))),smoothstep(.85,1.9,peak)*.38);
 let exposed=aces(max(vec3f(0.),raw)*1.12);
 // Retain radiance in the half-float target for the final bloom gather.
 let glow=min(vec3f(.85),max(raw-1.,vec3f(0.))*.18);
 return vec4f(hazeInk(exposed+glow,way,d),1.);
}
fn pbr(color: vec3f, at: vec3f, normal: vec3f, roughness: f32, metalness: f32, emissive: vec3f) -> vec3f { return lit(Lit(color, at, normal, roughness, metalness, emissive)).rgb; }
`;
