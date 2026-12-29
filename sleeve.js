import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema='bool',local=true,pointerEvents='none'
export const shader=material({}, {},0,{fragment:`
 let weave=hash(u32(i32(c.local.x*600.)),u32(i32(c.local.z*400.))).x;
 s.color*=.93+.14*weave;
 s.roughness=.79;s.metalness=.05;s.emissive+=s.color*hourColor(vec3f(.38,.34,.27),vec3f(.34,.26,.26),vec3f(.16,.23,.29));`})
// Unit-length sleeve, cuff at zero. Tapered folds are part of the mesh.
export function mesh(m){build(m,g=>{
 const rib='#222d29',cloth='#485543',light='#646e50'
 g.flat()
 let rings=[[0,.05,rib],[.06,.054,rib],[.067,.056,'#887950'],[.083,.056,rib],[.11,.059,rib],[.13,.063,cloth],[.17,.067,light],[.19,.064,cloth],[.24,.068,cloth],[.37,.073,cloth],[.435,.076,light],[.46,.07,'#303b31'],[.48,.076,cloth],[.59,.078,cloth],[.655,.081,light],[.68,.077,'#3b4939'],[.75,.085,cloth],[1,.094,cloth]]
 for(let j=1;j<rings.length;j++){
   let [z,r]=rings[j-1],[end,to,c]=rings[j];g.color(c).cylinder([0,0,z],[0,0,end],r,to,12)
 }
 for(let i=0;i<9;i++){let z=.23+i*.045;g.color('#969473').cylinder([0,.061+.029*z,z],[0,.061+.029*z,z+.02],.0016,.0016,4)}
 // Black retaining strap with gold chevrons and rolled keeper.
 g.color('#192420').cylinder([0,0,.234],[0,0,.348],.071,.075,12)
 g.color('#252e28').box([-.03,.064,.215],[.03,.079,.36],.004)
 for(let z of [.23,.28])for(let s of [-1,1])g.color('#e6ad52').quad([0,.08,z],[s*.021,.08,z+.036],[s*.021,.08,z+.059],[0,.08,z+.023])
})}
export function sleeve(cabin){return spawn({sleeve:true,passable:true,at:[cabin,0,0,0],rotation:[0,0,0],size:[1,1,.3]})}
// The stick pivots about its socket. The wrist follows the grip and the
// forearm stretches back to the seated elbow, rather than sliding off it.
function pose(hand,glove,arm,side,x,y,z,pitch,lean,pressure,latched,k,tracked,dt){
 const cs=Math.cos(pitch),sn=Math.sin(pitch),c=Math.cos(lean),s=Math.sin(lean)
 function turn(X,Y,Z){let vx=X*c-Y*s,vy=Y*c+X*s;return [vx,vy*cs-Z*sn,vy*sn+Z*cs]}
 let root=turn(0,side<0?-.33:-.351,side<0?.235:0)
 let hx=x-root[0],hy=y-root[1],hz=z-root[2],yaw=0
 hand.at.x=hx;hand.at.y=hy;hand.at.z=hz;hand.rotation=[pitch,0,lean]
 let state=latched==null?0:latched?1:2
 if(hand.clasp!==state)hand.clasp=state
 const open=tracked&&!latched,was=glove.free
 if(open){hx=tracked.x;hy=tracked.y;hz=tracked.z;pitch=tracked.pitch;yaw=tracked.yaw;lean=tracked.roll}
 else if(latched===false){hx+=side*.062;hz+=.05}
 // Cross-fade only at transfer. While holding, the hand and barrel
 // share an exact pivot. All smoothing of stick travel happens upstream.
 if(!!open!==was){glove.free=!!open;glove.take={x:glove.at.x,y:glove.at.y,z:glove.at.z,p:glove.rotation.x,a:glove.rotation.y,b:glove.rotation.z,t:0}}
 const h=glove.take
 if(h){let t=Math.min(1,h.t+=dt/(open?.145:.185)),u=t*t*(3-2*t)
  hx=h.x+(hx-h.x)*u+side*.033*Math.sin(Math.PI*u);hy=h.y+(hy-h.y)*u+.018*Math.sin(Math.PI*u);hz=h.z+(hz-h.z)*u
  pitch=h.p+(pitch-h.p)*u;yaw=h.a+(yaw-h.a)*u;lean=h.b+(lean-h.b)*u
  if(!open)pressure=Math.max(0,(u-.55)/.45)
  if(t===1)glove.take=null
 }
 let d=(glove.clasp||0)+(1-pressure-(glove.clasp||0))*k
 if(d<.005)d=0;else if(d>.995)d=1
 if(glove.clasp!==d)glove.clasp=d
 glove.at.x=hx;glove.at.y=hy;glove.at.z=hz;glove.rotation=[pitch,yaw,lean]
 const tx=side*.046*Math.cos(lean)+.037*Math.sin(lean),ty=side*.046*Math.sin(lean)-.037*Math.cos(lean),tz=ty*Math.sin(pitch)+.093*Math.cos(pitch)
 let wx=hx+tx*Math.cos(yaw)+tz*Math.sin(yaw),wy=hy+ty*Math.cos(pitch)-.093*Math.sin(pitch),wz=hz+tz*Math.cos(yaw)-tx*Math.sin(yaw)
 let dx=side*.284-wx,dy=-.475-wy,dz=.035-wz,len=Math.max(.001,Math.hypot(dx,dy,dz))
 arm.at.x=wx;arm.at.y=wy;arm.at.z=wz;arm.rotation=[-Math.asin(dy/len),Math.atan2(dx,dz),0];arm.size.z=len
}
export function poseArms(parts,f){
 let live=f.handMode
 let dt=Math.max(0,Math.min(.05,time.now-(parts.last??time.now-.016)));parts.last=time.now
 let k=1-Math.exp(-dt*39)
 // Spring return is cosmetic: do not inject residual inputs on release.
 const returnTo=(name,val,held)=>parts[name]=held||!live?val:(parts[name]||0)*Math.exp(-dt*17)
 let lift=returnTo('raise',(live?f.handLift:f.lift)||0,f.grabL),x=returnTo('sx',(live?f.wristX:f.cyclicX)||0,f.grabR),y=returnTo('sy',(live?f.wristY:f.cyclicY)||0,f.grabR)
 let yaw=returnTo('yaw',f.handYaw||0,f.grabL)
 pose(parts.L,parts.gl,parts.left,-1,-.379,-.664,-.244,.22*lift,live?.245*yaw:-.06*(f.turn||0),live?f.squeezeL||0:1,live?!!f.grabL:null,k,f.freeL,dt)
 pose(parts.R,parts.gr,parts.right,1,.355,-.683,-.463,-.224*y,-.205*x,live?f.squeezeR||0:1,live?!!f.grabR:null,k,f.freeR,dt)
}
