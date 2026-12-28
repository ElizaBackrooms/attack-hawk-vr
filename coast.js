export const schema='bool'
export const obstacles=[], solids=[]
for(let i=0;i<6;i++)for(let j=0;j<7;j++){
 let n=i*7+j,x=170+(i-2.5)*38+(i<3?-11:11),z=-650+(j-3)*34+(j<3?-24:24)
 if(i===1&&j===1||i===4&&j===4)continue
 obstacles.push({x,z,w:16+n*7%10,d:15+n*3%8,h:9+(n*7%5)*3})
}
for(const [x,z,w,d,h] of [[-32,-29,22,18,10],[39,-18,22,18,10],[19,-41,9,9,18],[-182,-360,11,11,48],[-195,-520,30,72,15],[-230,-600,15,15,32],[1460,-930,22,144,36],[1280,-1600,200,4,7],[1280,-1400,200,4,7],[1380,-1500,4,200,7],[1180,-1557,4,86,7],[1180,-1443,4,86,7]])solids.push({x,z,w,d,h})
for(let x of [1180,1380])for(let z of [-1600,-1400])solids.push({x,z,w:10,d:10,h:23})
export function river(x){return -930}
function height(x,z){
 let west=x+244+14*Math.sin(z*.023)+7*Math.sin(z*.045)
 let channel=Math.max(Math.abs(z+930)-40,-x-250,x-1850)
 let edge=Math.min(west,channel)
 if(edge<0)return Math.max(-10,edge*.42)
 let peak=(a,b,h,w,d)=>h*Math.max(0,1-Math.hypot((x-a)/w,(z-b)/d))
 let ridge=Math.max(peak(900,-1300,84,196,195),peak(1050,-410,217,425,346),peak(1280,-305,292,445,520),peak(390,-1880,334,520,488),peak(110,-1730,255,330,324),peak(-94,-1190,99,231,190),peak(370,-200,74,196,201),peak(885,380,186,930,422),peak(-118,310,82,300,227),peak(1760,-1410,240,350,760),peak(1770,-525,195,366,526),peak(1010,-2020,188,850,380),peak(1530,-942,92,298,238))
 let noise=Math.sin(x*.022+z*.015)*.14+Math.cos(x*.038-z*.025)*.08+Math.cos(x*.081+z*.064)*.06
 let route=Math.min(Math.max(Math.abs(z+650)-38,x-696),Math.max(Math.abs(x-650)-44,z+628,-z-1480),Math.max(Math.abs(x-170)-38,z+210,-z-870),Math.max(Math.abs(z+257)-34,x-212,-x-35),Math.max(Math.abs(x-490)-49,Math.abs(z+460)-48),Math.max(Math.abs(x-1060)-49,Math.abs(z+1060)-48))
 return Math.max(0,Math.min(ridge*(1+noise),edge*.87,route*1.15))
}
const land=[]
for(let j=0;j<=150;j++)for(let i=0;i<=84;i++)land.push(height(i*30-420,j*20-2230))
export function floor(x,z){
 let a=Math.max(0,Math.min(83.999,x/30+14)),b=Math.max(0,Math.min(149.999,z/20+111.5)),i=Math.floor(a),j=Math.floor(b),k=j*85+i,u=a-i,v=b-j
 return Math.max(-5,u+v<1?land[k]*(1-u-v)+land[k+1]*u+land[k+85]*v:land[k+86]*(u+v-1)+land[k+1]*(1-v)+land[k+85]*(1-u))
}
export const textures={kGround:{source:'cdn/value.43ee7b29f708ba69c5e21f85c712eabb2ffffa378860b786c62527360afa7462.jpg',format:'rgba8unorm-srgb'}}
export const attributes={pigment:'float32x3',hill:'float32x3'}
export const shader=`
struct VertexOutput {at:vec3f, pig:vec3f, orig:vec3f, sheet:vec3f}
fn retro(p:vec3f)->vec3f{
 if(retroAmt()==0.){return p;}
 let d=p-camera.at;let scale=max(.01,dot(d,camera.forward));
 let mode=retroAmt()*(1.-hawkWatch.w);
 let grid=mix(640.,232.,mode);let q=vec2f(dot(d,camera.right),dot(d,camera.up))*grid/scale;
 let snap=(round(q)-q)*scale*mode*smoothstep(12.,72.,scale)/grid;
 return p+snap.x*camera.right+snap.y*camera.up;
}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 var c:VertexOutput;c.orig=toWorld(v.at,k);c.at=c.orig;c.pig=v.pigment;
 if(c.pig.r>=0.){
  // Anchor painted roads and the shoreline. Share one snapped position
  // at every ridge vertex, even across a pigment change.
  c.at=mix(c.orig,retro(c.orig),smoothstep(1.,14.,c.orig.y));
  let w=dot(c.at-camera.at,camera.forward);
  c.sheet=select(vec3f(c.orig.xz/48.,1.)*w,v.hill,ps2Amt()>.5);
  let sun=max(0.,dot(v.hill,sunDirection()));
  c.pig*=mix(1.,.72+.55*sun,retroAmt());
 }
 return c;
}
// Rectangular pier in mirror space. Intersect the reflected ray with
// its vertical side planes without rendering a second copy of the world.
fn jetty(p:vec3f,ray:vec3f,at:vec2f,extent:vec2f)->f32{
 let inv=sign(ray.xz)/max(abs(ray.xz),vec2f(.0001));
 let mid=(at-p.xz)*inv;let side=extent*abs(inv);
 let nearT=max(mid.x-side.x,mid.y-side.y);
 let farT=min(mid.x+side.x,mid.y+side.y);
 if(nearT<0.||nearT>farT||nearT>640.){return 0.;}
 let h=nearT*max(0.,ray.y);
 return (1.-smoothstep(4.8,6.1,h))*(1.-smoothstep(280.,640.,nearT));
}
fn chop(p:vec3f,span:f32)->vec3f{
 let phase=camera.time;
 let fine=coatMap(p+vec3f(1.32,0.,-.84)*phase,89.,3.,1.);
 let swell=sin(dot(p.xz,vec2f(.063,.112))+phase*.71);
 let drift=sin(dot(p.xz,vec2f(-.037,.021))-phase*.38);
 // Crush repeating interference patterns near the horizon, preserving
 // a few irregular, horizontally cut PS1 texels closer to the aircraft.
 let gain=1.-smoothstep(72.,755.,span)*.92;
 let slope=(vec2f(.017,.027)*swell+vec2f(-.019,.009)*drift+fine.xy*vec2f(.048,.069))*gain*(1.-.45*ps2Amt());
 return normalize(vec3f(slope.x,1.,slope.y));
}
fn fragment(c:VertexOutput)->vec4f{
 let p=c.orig;let water=c.pig.r<0.;
 if(!water&&p.y< -4.97){discard;}
 var col:vec3f;
 if(water){
  // Physically-flavoured water: procedural ripple normal map, fresnel
  // sky reflection from the same environment the solids sample, GGX
  // sun glint, PS1 sparkle rows kept as the signature.
  let rows=floor(p.z*.95+camera.time*1.6);
  var t=hash(u32(i32(floor(p.x*.16))),u32(i32(rows))).y;
  if(ps2Amt()>.5){t=.50+.165*(t-.5);}
  let span=distance(camera.at,p);
  let wn=chop(p,span);
  let view=normalize(camera.at-p);
  let fresnel=.02+.98*fifthPower(1.-saturate(dot(wn,view)));
  let ray=reflect(-view,wn);
  var refl=mix(kestrelProbe(ray,0.),environment(ray),.29);
  if(ps2Amt()>.5){
   let fleck=textureSampleLevel(kAir,repeatSampler,vec2f(.5+ray.x*.14,clamp(ray.y*1.54,.0,.85)),0.).rg;
   refl=mix(refl,horizonInk(dot(ray,sunDirection()))*(.39+fleck.g),fleck.r*.39);
   refl*=vec3f(.60,.95,1.14);
  }
  if(p.x< -222. && p.x> -947. && p.z> -1020. && p.z< -88.){
    let pier=max(jetty(p,ray,vec2f(-304.,-454.),vec2f(80.,6.5)),jetty(p,ray,vec2f(-236.,-543.),vec2f(29.5,97.5)));
    refl=mix(refl,valleyLight()*vec3f(.046,.05,.078),pier*.87);
  }
  // Short amber glints beneath the harbour beacon. The distorted
  // mirror ray meets the lamp plane, not a view-locked billboard.
  let beacon=normalize(vec3f(-182.,41.,-360.)-p);
  let glimmer=smoothstep(.9968,.9999,dot(ray,beacon))*(1.-smoothstep(-230.,-166.,p.x));
  let sea=hourColor(vec3f(.019,.087,.224),vec3f(.0,.262,.412),vec3f(.003,.058,.163));
  let half=normalize(sunDirection()+view);
  let glint=pow(saturate(dot(wn,half)),mix(250.,440.,ps2Amt()));
  let gleam=hourColor(vec3f(1.,.49,.12),vec3f(.89,.99,.95),vec3f(.35,.688,1.));
  col=mix(sea*(.74+.44*t),refl*mix(.89,1.02,ps2Amt()),clamp(fresnel*1.38,0.,mix(.865,.95,ps2Amt())))
    +gleam*(glint*(.33+.89*t)+step(.986,t)*.12);
  col=aces((col+glimmer*vec3f(1.35,.6,.09)*(.38+t))*1.12);
  if(p.x< -240. && p.x> -319. && p.z< -430. && p.z> -660.){col*=earthAO(p);}
  col=hazeInk(col,p-camera.at,length(p-camera.at));
  return vec4f(col+blastTint(p)*.39,1.);
 }
 // Terrain through the shared PBR core: slope picks roughness, the
 // procedural detail in lit() supplies normal/roughness variation.
 let slope=1.-abs(c.normal.y);
 var n=c.normal;
 if(ps2Amt()>.5){n=normalize(c.sheet);}
 var rough=mix(.90,.965,slope);
 let span=distance(p,camera.at)/camera.detail;
 if(span<220.){
  let grit=coatMap(p,34.,3.,1.-smoothstep(67.,220.,span));
  n=mapped(n,coatSlope(grit.xy)*.124);
  rough=clamp(rough+.083*grit.z,.837,.99);
 }
 var grass=c.pig;
 if(ps2Amt()>.5 && textureDimensions(kGround).x>1u){
  let st=(p.xz+vec2f(420.,2230.))/vec2f(2560.,3072.);
  let ray=normalize(camera.at-p);
  let footprint=max(.5,distance(p,camera.at)*.94/(camera.resolution.y*max(.24,abs(dot(ray,n)))));
  // Mapped onto the exact height grid; farm parcels, windbreaks,
  // root shadows, verges, gravel and shale do not swim with the eye.
  grass=textureSampleLevel(kGround,linearSampler,plateCoord(st,2048.,log2(footprint)),0.).rgb;
  grass=max(vec3f(0.),mix(vec3f(dot(grass,vec3f(.299,.587,.114))),grass,1.34))*vec3f(.94,1.07,.92);
  if(span<216.){
   let chaff=textureSampleLevel(kStone,linearSampler,plateCoord(fract(p.xz/23.),256.,log2(footprint*14.)),0.).a;
   grass*=1.+(chaff-.56)*(1.-smoothstep(84.,216.,span))*.83;
  }
 }else if(span<530.){
  let st=courseInk(p.xz/48.,c.sheet.xy,c.sheet.z,span);
  let cut=printTile(st).r-.62;
  grass*=1.+cut*1.86*(1.-smoothstep(124.,530.,span));
 }
 grass*=hourColor(vec3f(1.12,1.01,.94),vec3f(1.02,1.065,.94),vec3f(.75,1.04,1.24));
 col=pbr(grass*earthAO(p),p,n,rough,0.,vec3f(0.));
 return vec4f(col,1.);
}
`
export function mesh(m){let r=394;const rnd=()=>((r=Math.imul(1664525,r)+1013904223|0)>>>0)/4294967296
// Shared vertex normals for the interpolated diffuse wash. Lighting
// only: no changes to floor, triangles or the collision grid.
const points=land.map((h,k)=>{let i=k%85,j=Math.floor(k/85),x=((i?land[k-1]:h)-(i<84?land[k+1]:h))/60,z=((j?land[k-85]:h)-(j<150?land[k+85]:h))/40,m=1/Math.hypot(x,1,z);return [i*30-420,h,j*20-2230,x*m,m,z*m]})
function pt(i,j){return points[j*85+i]}
function tri(a,b,c){if(a[1]<=-5&&b[1]<=-5&&c[1]<=-5){rnd();return}let y=(a[1]+b[1]+c[1])/3,t=.857+rnd()*.196
 // Baked blocks of straw and sage, then shale, scree and pale granite.
 // Paint only. The triangulation and heights are shared with flight.
 let x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3
 let field=Math.sin(.037*x+.017*z)+.76*Math.sin(.056*z-.012*x)+.54*Math.sin(.095*x+.082*z)
 let belt=y+field*12,grade=Math.max(a[1],b[1],c[1])-Math.min(a[1],b[1],c[1])
 let strata=.82+.36*Math.abs(Math.sin(y*.16+field*1.7))
 let p=y<-.05?(y<-1.4?[.45,.32,.17]:[.68,.50,.26]):belt>237?[.74,.69,.60]:belt>172?[.30*strata,.25*strata,.32*strata]:belt>104||grade>23?[.15*strata,.15*strata,.26*strata]:y>17?[.02,.30,.10]:field>.89?[.52,.40,.07]:field<-.57?[.03,.44,.13]:[.07,.38,.08]
 let parcel=Math.abs(Math.floor(x/173+Math.sin(z*.004)*1.7)*7+Math.floor(z/137)*13)%5
 if(y>=-.05&&y<=17&&belt<=104&&grade<=23){const crop=[[.52,.40,.07],[.05,.42,.10],[.36,.30,.08],[.03,.36,.16],[.14,.44,.06]][parcel];if(field>-.2)p=crop}let R=p[0]*t,G=p[1]*t,B=p[2]*t;m.vertex(a[0],a[1],a[2],R,G,B,a[3],a[4],a[5]);m.vertex(b[0],b[1],b[2],R,G,B,b[3],b[4],b[5]);m.vertex(c[0],c[1],c[2],R,G,B,c[3],c[4],c[5])}
for(let i=0;i<84;i++)for(let j=0;j<150;j++){let a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);tri(a,d,b);tri(b,d,c)}
for(let [x,z] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]])m.vertex(4200*x,-5,4200*z,-1,0,0,0,1,0)
}
