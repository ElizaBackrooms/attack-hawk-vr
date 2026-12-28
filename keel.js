// Renderer only: lives on the exact same object as each prop, moving
// unit, or wreck. No events, collisions, spare actors or lifetime timers.
import {floor} from './coast.js'
export const schema={width:'f32',length:'f32',hull:'f32',lift:'f32',dx:'f32',dz:'f32',soft:'f32'}
export const local=true,vertexCount=144,pointerEvents='none'
export const bounds=[110,320,166]
export const pipeline={depthWriteEnabled:false,blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}
// Coast's 30 x 20 m triangles. The -5 m clamp is the water receiver.
const grid=new Float32Array(85*151)
for(let j=0;j<=150;j++)for(let i=0;i<=84;i++)grid[j*85+i]=floor(i*30-420,j*20-2230)
export const buffers={keelGround:grid}
export const shader=`var<storage,read> keelGround:array<f32>;
fn footY(pos:vec2f)->f32{
 let h=clamp(pos/vec2f(30.,20.)+vec2f(14.,111.5),vec2f(0.),vec2f(83.999,149.999));
 let k=u32(h.x)+85u*u32(h.y);let a=fract(h);
 let b=keelGround[k+1u];let c=keelGround[k+85u];
 let d=1.-a.x-a.y;
 return select(b*(1.-a.y)+c*(1.-a.x)-keelGround[k+86u]*d,keelGround[k]*d+b*a.x+c*a.y,d>0.);
}
struct VertexOutput{at:vec3f,st:vec2f,extent:f32,pen:vec2f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 let centre=toWorld(vec3f(0.),k);let id=v.vertexIndex/6u;
 var q=(quad(v.vertexIndex%6u)+vec2f(f32(id%4u),f32(id/4u)))*vec2f(.5,1./3.)-1.;
 let kind=keel_hull(k);let shape=vec2f(keel_width(k),keel_length(k));
 let rise=keel_lift(k)*max(0.,centre.y-footY(centre.xz));
 let radius=min(shape.x,shape.y);let blur=min(6.,.63+radius*.51+rise*.055);
 let halfSize=shape+vec2f(blur*1.8);
 let sun=-sunDirection().xz;
 let tail=min(blur*.86,.24+radius*.28+rise*.082);
 // Bank vertices at dry verge and riverbed. No sloping sheet floating
 // above the water beside the breakable span.
 if(kind==3.){
  let row=u32(round((q.y+1.)*3.));
  q.y=array<f32,7>(-1.,-40./halfSize.y,-28./halfSize.y,0.,28./halfSize.y,40./halfSize.y,1.)[row];
 }
 let point=q*halfSize+vec2f(keel_dx(k),keel_dz(k));
 let off=rotate(vec3f(point.x,0.,point.y),k).xz;
 let xz=centre.xz+off+sun*tail*select(1.,0.,kind==3.);
 var y=centre.y+.038;
 if(kind==1.){y=-4.94;}
 else if(kind==2.){y=footY(xz)+.06;
  if(y<.01 && abs(xz.x-650.)<9.25 && abs(xz.y+930.)<67. && centre.y>=0. && rise<1.){y=.18;}
  if(y>=.05 && y<.29){y=.256;}
 }else if(kind==3.){
  // Bridge: split the strip at the two banks, not above the deck.
  y=select(-4.93,.215,abs(xz.y+930.)>=39.99);
  
 }
 let scale=select(1.,.54/(1.+.017*rise),rise>3.);
 return VertexOutput(vec3f(xz.x,y,xz.y),q,scale,halfSize/blur);
}
fn fragment(c:VertexOutput)->vec4f{
 let d=distance(c.at,camera.at);let haze=1.-smoothstep(490.,1440.,d/camera.detail);
 let q=abs(c.st);let r=mix(max(q.x,q.y),length(q),keel_soft(c.thing));
 let margin=(vec2f(1.)-q)*c.pen;
 let edge=min(margin.x,margin.y);
 let penumbra=smoothstep(0.,1.77,edge);
 let core=smoothstep(.89,1.86,edge);
 var alpha=(.41*penumbra+.43*core)*(1.-smoothstep(.76,1.12,r));
 if(keel_hull(c.thing)==1.){
  let wave=sin(c.at.z*2.2+camera.time*2.8);
  alpha=(.56+.05*wave)*(1.-smoothstep(.48,1.,r+wave*.028));
 }
 return vec4f(vec3f(.006,.009,.019),alpha*c.extent*haze*(1.-.22*hawkWatch.y));
}`
// Full contact spans from the lower 19% of the fitted models. Axes are
// local: e.g. the cargo truck and patrol boat both run along X, not Z.
const feet=[[0],[12,11],[20,20],[6,8],[7,9],[5,8],[5,9],[7,8],[1.1,1.3],[8,22],[34,26],[44,34],[21,134],[7,3],[9,17],[1.1,1.2]]
const fit={1:[19,19,0,2.6],2:[20.6,15.8],3:[4,2.6],4:[3.6,1.6],5:[4.6,7.7],6:[10,4],9:[18,4.8],10:[35,31],11:[32.4,48.2]}
const pack={Watertower:[10.5,11],Barracks:[45,15.8],Controltower:[5,5.2],ContainerBlue:[9.7,4.5],Crane:[20,14.5,-9.5,1],Apc:[5.8,3],Technical:[5.4,3,.2,.3],Fueltruck:[7.7,3.2],Cargoship:[48,9],Heli2:[6,4,2.1],Soldier:[.87,.7],Pine:[4,4],Oak:[8,7],Palm:[3,3],Rock1:[14,12.5],Rock2:[26,18.4],Barrels:[4,3],Sandbags:[7.2,3],Barrier:[4.2,1.3],Streetlight:[1.5,1.6,-1.4],Powerpole:[1,1,0,.2],Windmill:[4.7,4.7,1.5],Antenna:[6,6,.9],Wreckcar:[5.2,2.2],Bus:[12.1,4],Tank2:[5.6,2.9,-.6]}
function foot(t,[w,d,dx=0,dz=0],hull=0,soft=.22,lift=0){
 t.keel={width:w*.5,length:d*.5,hull,lift,dx,dz,soft}
}
const props=Object.keys(pack)
export function contactArt(){
 for(const name of props)for(const t of changed('asset'+name))foot(t,pack[name],name==='Cargoship'?1:0,['Oak','Pine','Palm','Rock1','Rock2','Windmill','Soldier'].includes(name)?.89:.16)
 for(const t of changed('hostile')){
  let k=t.hostile.type,a=t.hostile.fitted&&fit[k]||feet[k];if(!a||!k)continue
  if(k===7&&t.size)a=[7*t.size.x,8*t.size.z]
  foot(t,a,k===9?1:k===12?3:2,k===2||k===14||k===8||k===15?.94:k===12?0:.21,k===14?1:0)
 }
 for(const t of changed('arrival','hawk'))foot(t,[5.5,10.8],2,.86,1)
}
