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
function pose(hand,glove,arm,side,x,y,z,pitch,lean,pressure,latched,k){
 const cs=Math.cos(pitch),sn=Math.sin(pitch),c=Math.cos(lean),s=Math.sin(lean)
 function turn(X,Y,Z){let vx=X*c-Y*s,vy=Y*c+X*s;return [vx,vy*cs-Z*sn,vy*sn+Z*cs]}
 let root=turn(0,side<0?-.33:-.351,side<0?.235:0)
 let hx=x-root[0],hy=y-root[1],hz=z-root[2]
 hand.at.x=hx;hand.at.y=hy;hand.at.z=hz;hand.rotation=[pitch,0,lean]
 // Soft take-up to the detent; a shorter final stroke closes the hand.
 let d=(glove.clasp||0)+(1-pressure-(glove.clasp||0))*k
 let state=latched==null?0:latched?1:2
 if(hand.clasp!==state)hand.clasp=state
 if(d<.005)d=0;else if(d>.995)d=1
 if(glove.clasp!==d)glove.clasp=d
 hx+=side*.041*d;hz+=.063*d;hy-=.009*d
 glove.at.x=hx;glove.at.y=hy;glove.at.z=hz;glove.rotation=[pitch,0,lean]
 let w=turn(side*.046,-.037,.093)
 let wx=hx+w[0],wy=hy+w[1],wz=hz+w[2]
 let dx=side*.284-wx,dy=-.475-wy,dz=.035-wz,len=Math.hypot(dx,dy,dz)
 arm.at.x=wx;arm.at.y=wy;arm.at.z=wz;arm.rotation=[-Math.asin(dy/len),Math.atan2(dx,dz),0];arm.size.z=len
}
export function poseArms(parts,f){
 let live=f.handMode
 let lift=(live?f.handLift:f.lift)||0,x=(live?f.wristX:f.cyclicX)||0,y=(live?f.wristY:f.cyclicY)||0
 let k=1-Math.exp(-Math.max(0,Math.min(.12,time.now-(parts.last??time.now-.1)))*22);parts.last=time.now
 pose(parts.L,parts.gl,parts.left,-1,-.379,-.664,-.244,.22*lift,live?.245*(f.handYaw||0):-.06*(f.turn||0),live?f.squeezeL||0:1,live?!!f.grabL:null,k)
 pose(parts.R,parts.gr,parts.right,1,.355,-.683,-.463,-.224*y,-.205*x,live?f.squeezeR||0:1,live?!!f.grabR:null,k)
}
