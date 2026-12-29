// Cabin utility box — mill labels once, drive lenses, key travel and both
// fingertip cursors directly from the seat. One draw for the complete bank.
import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema='bool',local=true,pointerEvents='none'
export const keys=['SELECT','FLARE','HOVER','PAUSE','LIGHTS','GEAR','RADIO','MFD']
export const states=[['MSL','RKT'],['READY','WAIT','EMPTY'],['OFF','HOLD'],['OPS'],['OFF','ON'],['DOWN','TRAVEL','UP','LOCK'],['LIVE','GUARD'],['TGT','FLIGHT','SYS']]
const sheet=new OffscreenCanvas(1024,1536),ctx=sheet.getContext('2d')
ctx.fillStyle='black';ctx.fillRect(0,0,1024,1536);ctx.textAlign='center'
for(let j=0;j<8;j++)for(let n=0;n<4;n++){
 const x=128+(j%4)*256,y=((j>>2)+2*n)*192
 ctx.fillStyle='#fff';ctx.font='bold 50px sans-serif';ctx.fillText(keys[j],x,y+74,213)
 ctx.fillStyle='#00ff00';ctx.font='bold 39px monospace';ctx.fillText(states[j][n]||'',x,y+137,201)
 ctx.fillStyle='#0000ff';ctx.fillRect(x-82,y+157,164,9)
}
export const textures={capArt:{source:sheet}}
const lights=new Float32Array(40)
export const buffers={switches:lights}
export function paintKeys(f,pads){
 let on=[+(f.weapon==='RKT'),!f.flares?2:f.flareAt>f.elapsed?1:0,+!!f.hover,0,+!!f.flood,f.gearLock>f.elapsed?3:f.extension===0?2:f.extension<1?1:0,+!!f.radioOff,f.mfd||0]
 let dirty=false
 function put(i,v){v=Math.fround(v);if(lights[i]!==v){lights[i]=v;dirty=true}}
 for(let j=0;j<8;j++){
  let age=time.now-(f.keyTime?.[j]??-2)
  let down=age>=0&&age<.21?Math.min(1,.6+age*21,(.21-age)*8):0
  put(j*4,on[j]);put(j*4+1,+(pads[0].aim===j||pads[1].aim===j));put(j*4+2,down);put(j*4+3,+(j===1?on[j]!==0:j===5?on[j]===3:false))
 }
 for(let j=0;j<2;j++){let h=pads[j];put(32+4*j,h.aim>=0?h.x:2);put(33+4*j,h.y||0)}
 if(dirty)gpu.writeBuffer(lights)
}
export const shader=`var<uniform> switches:array<vec4f,10>;
fn keyIndex(p:vec3f)->u32{return u32(clamp(floor(p.x/.105+2.),0.,3.))+select(0u,4u,p.y<0.);}
`+material({},textures,0,{vertex:`
 if(c.local.z>-.021){c.at+=rotate(vec3f(0.,0.,-.008*switches[keyIndex(c.local)].z),k);}
`,fragment:`
 let p=c.local;let j=keyIndex(p);let state=switches[j];
 let rc=vec2f(f32(j%4u),f32(j/4u));
 let rel=p.xy-(rc-vec2f(1.5,.5))*vec2f(.105,-.092);
 let uv=rel/vec2f(.090,-.071)+.5;
 let plate=max(abs(rel.x)/.044,abs(rel.y)/.035);
 let near=state.y;let down=state.z;
 let led=select(vec3f(.065,.96,.59),vec3f(1.,.44,.055),state.w>.5||j==1u||j==3u);
 let rim=select(led,vec3f(.25,.95,1.),near>.5);
 s.roughness=.49;s.metalness=.22;
 s.emissive+=s.color*.27;
 if(p.z>-.021){
  let ink=capArt((rc+clamp(uv,vec2f(.002),vec2f(.998))+vec2f(0.,state.x*2.))/vec2f(4.,8.)).rgb;
  let highlight=near*vec3f(.025,.15,.18)+vec3f(.19,.10,.01)*down;
  if(p.z>-.002){
    let lettering=vec3f(.93,.94,.8)*ink.r+led*(ink.g+ink.b*.85);
    s.color=vec3f(.009,.017,.015);
    s.emissive=lettering+highlight;
    let dist=min(distance(p.xy,switches[8].xy),distance(p.xy,switches[9].xy));
    if(dist<.005){s.emissive=select(vec3f(.005,.045,.03),vec3f(.46,1.25,1.4),dist<.0034);}
  }
  if(plate>.93){s.emissive+=rim*(.08+near*.98+down*.5);}
 }
`})
export function mesh(m){build(m,g=>{
 function box(col,x,y,z,w,h,d,b){g.color(col).box([x-w,y-h,z-d],[x+w,y+h,z+d],b)}
 g.flat()
 // Mount reaches the lower dashboard. Black silicone bellows, captive
 // fasteners and a high divider on the guarded countermeasure key.
 box('#242b26',0,0,-.073,.231,.108,.044,.017)
 box('#536059',0,0,-.033,.226,.106,.009,.007)
 for(let s of [-1,1])for(let t of [-1,1]){
  g.color('#9c967b').cylinder([s*.215,t*.094,-.026],[s*.215,t*.094,-.0215],.006,.006,8)
  box('#171d1a',s*.215,t*.094,-.0214,.004,.001,.0002,0)
 }
 for(let j=0;j<8;j++){
  let x=(j%4-1.5)*.105,y=j<4?.046:-.046
  box('#0c1011',x,y,-.024,.05,.042,.0025,.002)
  box(j===1?'#98482e':j===3?'#8e733e':'#303c3a',x,y,-.009,.045,.036,.009,.004)
 }
})}
