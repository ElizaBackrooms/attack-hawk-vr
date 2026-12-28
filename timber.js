import {place,sites} from './hangar.js'
import {floor} from './coast.js'
import {load} from './budget.js'
export const schema={patch:'u8',fitted:'u32'},local=true
export const attributes={fir:'float32x3',branch:'float32x2'}
export const textures={kSpruce:{source:'cdn/value.e4fac893b2099468a3493954282553ada429323e4e1b50786388aded8fb4dd6f.png',format:'rgba8unorm'}}
export const shader=`struct VertexOutput {at:vec3f, fir:vec3f, uv:vec2f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 var c:VertexOutput;let tree=v.branch.x>=0.;let ps=ps2Amt()>.5 && textureDimensions(kSpruce).x>1u;
 // Lane D birds (branch.x=2) bypass the PS2/cone collapse below so the
 // flock shows in every graphics preset: fir carries the flock centre, at the
 // formation offset, branch.y the flap phase plus wing*20. One small
 // flock orbits its patch, roosts at night, and collapses past 680 m.
 if(v.branch.x>1.5){
  if(hawkWatch.y>.55){c.at=camera.at-camera.forward;c.fir=v.fir;c.uv=v.branch;return c;}
  let wing=floor(v.branch.y/20.);let phase=v.branch.y-wing*20.;
  let ang=camera.time*.16+v.fir.x*.013+v.fir.z*.007;
  let fwd=vec3f(-sin(ang),0.,cos(ang));let right=vec3f(cos(ang),0.,sin(ang));
  let flap=sin(camera.time*9.+phase*6.283)*select(.1,.55,wing>.5);
  let centre=v.fir+vec3f(cos(ang)*55.,sin(camera.time*.5+phase)*1.5,sin(ang)*55.);
  let p=toWorld(centre+right*v.at.x+vec3f(0.,v.at.y+flap,0.)-fwd*v.at.z,k);
  if(distance(p,camera.at)>680.){c.at=camera.at-camera.forward;c.fir=v.fir;c.uv=v.branch;return c;}
  c.at=select(retro(p),p,ps);c.fir=vec3f(.05+.03*fract(phase*7.));c.uv=v.branch;return c;
 }
 if(ps!=tree){c.at=camera.at-camera.forward;return c;}
 let p=toWorld(v.at,k);
 // Crown sway: the valley wind made visible. Crown verts only, scaled
 // by the same steady factor that freezes retro wobble for comfort.
 if(v.branch.x>=0.){
  let crown=1.-fract(v.branch.y*2.);let sway=.22*crown*(1.-hawkWatch.w);
  p.x+=sin(camera.time*.8+p.x*.05+p.z*.03)*sway;
  p.z+=cos(camera.time*.63+p.z*.04)*sway*.68;
 }
 c.at=select(retro(p),p,ps);c.fir=v.fir;c.uv=v.branch;return c;
}
fn fragment(c:VertexOutput)->vec4f{
 if(c.uv.x>1.5){
  let col=hourColor(vec3f(.16,.12,.14),vec3f(.07,.08,.11),vec3f(.03,.03,.04));
  return vec4f(col*(.75+2.5*c.fir.x),1.);}
 if(c.uv.x<0.){return vec4f(pbr(c.fir,c.at,c.normal,.94,0.,vec3f(0.)),1.);}
 // Two intersecting cutouts per tree. Pre-painted light and sky fill,
 // one sun key at crown height. No camera-facing spin between eyes.
 let rel=c.at-camera.at;let d=length(rel);
 let lod=clamp(log2(max(.1,d*16./camera.resolution.y)),0.,4.);
 let needles=textureSampleLevel(kSpruce,linearSampler,plateCoord(c.uv,512.,lod),0.).rgb;
 if(needles.b < .45-lod*.039){discard;}
 let crown=fract(c.uv.y*2.);
 let key=hourColor(vec3f(1.48,.67,.29),vec3f(1.08,.95,.58),vec3f(.11,.26,.47));
 let fill=hourColor(vec3f(.28,.31,.45),vec3f(.32,.48,.64),vec3f(.071,.12,.28));
 let light=(.48+crown*.65)*(.27+needles.r*.88);
 let col=c.fir*(fill+light*key)*(.51+.68*needles.g);
 return vec4f(hazeInk(aces(col),rel,d)+blastTint(c.at)*.07,1.);
}`
// Build each forest patch once; fogged patches leave the render space, not memory.
const bins=Array.from({length:36},()=>[]), patches=[]
function scatter(){let seed=844;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
for(let i=0;i<7800;i++){
 let x=rand()*2030-205,z=rand()*2250-1880,y=floor(x,z)
 if(y<0||y>167||y===0&&(Math.sin(x*.023+z*.018)+Math.cos(x*.032-z*.041)<.48||x<305&&z<-413&&z>-810||x>1120&&z<-1350||x<345&&z<-1200||Math.abs(x-650)<40||Math.abs(z+650)<30||Math.abs(z+1278)<40||Math.abs(z+930)<66||Math.abs(x-170)<32||Math.abs(z+257)<30||Math.abs(x)<41&&z>-320||Math.hypot(x-490,z+460)<78||Math.hypot(x-1060,z+1060)<75||Math.hypot(x+182,z+360)<40))continue
 let h=7+rand()*13,r=h*.37,col=rand()<.54?[.05,.10,.07]:[.09,.13,.06]
 let thicket=Math.sin(x*.055+z*.016)+Math.cos(z*.071-x*.032)
 if(thicket<-.85&&i%6)continue
 h*=.86+.18*thicket;r*=.84+.21*thicket
 col=thicket>.65?[.036,.116,.091]:thicket<-.32?[.21,.21,.044]:col
 let a=Math.floor((x+205)/360),b=Math.floor((z+1880)/380)
 bins[a+6*b].push([x-(a*360-25),y,z-(b*380-1690),h,r,col,i])
}}
scatter()
let prevX=0,prevZ=0,prevLimit=0,unchanged=0
export function groves(p){
 if(!patches.length)for(let j=0;j<36;j++)if(bins[j].length){let x=j%6*360-25,z=Math.floor(j/6)*380-1690
 patches.push(spawn({timber:{patch:j+1,fitted:sites.tree},passable:true,at:[1,x,0,z]}))}
 let limit=load.vr?1320:1630
 // None of the patch tests can flip until we have travelled at least
 // the smallest remaining margin. Include the existing 100 m overlap.
 if(limit===prevLimit&&(p.x-prevX)**2+(p.z-prevZ)**2<unchanged*unchanged)return
 prevLimit=limit;prevX=p.x;prevZ=p.z;unchanged=Infinity
 for(let t of patches){let a=t.at,d=(a.x-prevX)**2+(a.z-prevZ)**2,keep=limit+(a.space===1?100:0),space=d<keep*keep?1:2
 if(space!==a.space)a.space=space
 unchanged=Math.min(unchanged,Math.abs(Math.sqrt(d)-limit-(space===1?100:0)))}
}
export function mesh(m,lod,t){for(const [x,y,z,h,r,col,i] of bins[t.timber.patch-1]||[]){
 if(i%113===0&&place(m,t.timber.fitted,'tree',x,y-.2,z,h,i*2.4))continue
 function cone(y0,y1,w,c){let p=[[x+w,y0,z],[x,y0,z+w],[x-w,y0,z],[x,y0,z-w]];for(let j=0;j<4;j++){m.vertex(...p[j],...c,-1,-1);m.vertex(...p[(j+1)%4],...c,-1,-1);m.vertex(x,y1,z,...c,-1,-1)}}
 // Each patch is still shared by all four looks. Collapse the inactive
 // representation at the vertex stage instead of rebuilding at a switch.
 const u=(i%2)*.5,v=((i>>1)%2)*.5,rad=r*1.47,top=y+h*(i%3===0?1.34:1.06)
 for(let side=0;side<2;side++){
  let a=i*2.4+side*Math.PI*.5,X=Math.cos(a)*rad,Z=Math.sin(a)*rad
  function tip(e,t){m.vertex(x+e*X,t?top:y-1.6,z+e*Z,...col,u+(e===1?.499:.001),v+(t?.001:.499))}
  tip(-1,0);tip(-1,1);tip(1,0);tip(1,0);tip(-1,1);tip(1,1)
 }
 cone(y-2,y+h,r,col);if(i%3===0)cone(y+h*.39,y+h*1.31,r*.74,col);
}
// Lane D: one 9-bird flock in every third patch (54 verts, no new
// things or draw calls). Centre is a real tree top in this patch; the
// vertex shader orbits and flaps the V formation around it.
const patch=t.timber.patch-1,list=bins[patch]||[]
if(patch%3===0&&list.length){
 const c=list[(patch*13)%list.length],cx=c[0],cy=c[1]+c[3]+26,cz=c[2]
 for(let j=0;j<9;j++){
  const rank=Math.ceil(j/2),side=j%2?1:-1
  const fx=j?side*rank*4.5:0,fy=(j%3)*.8,fz=rank*5,phase=j*.37
  const nose=[0,0,-1.4],tail=[0,.1,1.3],lt=[-2.1,0,.1],rt=[2.1,0,.1]
  for(const [o,wing] of [[nose,0],[tail,0],[lt,1],[nose,0],[rt,2],[tail,0]])
   m.vertex(fx+o[0],fy+o[1],fz+o[2],cx,cy,cz,2,phase+wing*20)
 }
}}
