import {localVector,forward} from './touch.js'
import {leverClick} from './sound/mix.js'
// Left collective + yaw, right cyclic only. My picks; centimetres and ms.
export const schema={steering:'range',wrist:'range',settle:'range',liftReach:'range',slack:'range',damping:'range',expo:'range'}
export const starts={steering:{min:0,max:1,value:.78},wrist:{min:.5,max:1.6,value:1},settle:{min:0,max:1,value:.78},liftReach:{min:8,max:21,value:14},slack:{min:1,max:4,value:2.4},damping:{min:35,max:175,value:92},expo:{min:.2,max:.95,value:.79}}
let left=null,right=null,blockL=false,blockR=false,recoverDown=false
let L,R
function ride(hand,mount){
 if(!hand){if(mount)destroy(mount);return null}
 if(!mount||mount.at.space!==hand){if(mount)destroy(mount);return spawn({at:[hand,0,0,0],passable:true,handMount:true})}
 return mount
}
// The same fixed cabin frame for both hands and switches. Do NOT subtract
// the moving head: leaning to read a gauge was a full cyclic command.
// Incoming poses are in world metres. Compare this packet to recent
// cabin transforms: at cruise even a single frame can dwarf stick travel.
// Match by head continuity, not heading. Looking / leaning still cannot
// drag the sticks. Both hands and the switch ray share the chosen frame.
const trail=[]
let lean=[0,0,0],priorAge=1
function frameFor(f,i){
 let c=f.cabin,A=c.at,r=c.rotation,h=i.head?.pos
 if(!h||!Number.isFinite(h[0]+h[1]+h[2])){trail.length=0;return null}
 if(!trail.length||trail[0].elapsed>f.elapsed||i.center||f.reseat){trail.length=0;lean=[0,0,0];priorAge=1}
 const row=trail.length===7?trail.pop():{at:{},rotation:{}}
 row.elapsed=f.elapsed
 row.at.x=A.x;row.at.y=A.y;row.at.z=A.z
 row.rotation.x=r.x;row.rotation.y=r.y;row.rotation.z=r.z
 trail.unshift(row)
 let best=0,fit=Infinity,chosen
 for(let n=0;n<trail.length;n++){
  const a=trail[n].at,v=localVector(h[0]-a.x,h[1]-a.y,h[2]-a.z,trail[n].rotation)
  const score=(v[0]-lean[0])**2+(v[1]-lean[1])**2+(v[2]-lean[2])**2+1.25*(v[0]**2+v[1]**2+v[2]**2)+.00000004*Math.abs(n-priorAge)
  if(score<fit){best=n;fit=score;chosen=v}
 }
 if(!chosen)return null
 lean=chosen;priorAge=best
 return trail[best]
}
function sample(c,pad){
 if(!pad)return null
 let {q,pos}=pad,[qx,qy,qz,qw]=q,r=c.rotation,A=c.at
 let [x,y,z]=localVector(pos[0]-A.x,pos[1]-A.y,pos[2]-A.z,r)
 // Touch reports the grip pose. Use the axis of the extended index,
 // not the top of the handle (~45 degrees apart). Mirror the inward
 // knuckle angle on the other glove. Capture wrist trim in this frame
 // too, away from the pitch pole, so a tilted fist cannot cause a roll.
 const sign=pad.right?1:-1
 const ax=-.382,ay=.0564*sign,az=-.0234*sign,aw=.9222
 const X=qw*ax+qx*aw+qy*az-qz*ay,Y=qw*ay+qy*aw+qz*ax-qx*az,Z=qw*az+qz*aw+qx*ay-qy*ax,W=qw*aw-qx*ax-qy*ay-qz*az
 const [u,v,w]=localVector(...forward([X,Y,Z,W]),r)
 const [a,b]=localVector(2*(X*Y-Z*W),1-2*(X*X+Z*Z),2*(Y*Z+X*W),r)
 if(!Number.isFinite(x+y+z+u+v+w+a+b)||Math.hypot(x,y,z)>1.65||Math.abs(Math.hypot(...q)-1)>.1)return null
 return {...pad,x,y,z,u,v,w,pitch:Math.atan2(v,Math.hypot(u,w)),bank:Math.atan2(a,b),az:Math.atan2(-u,-w)}
}
export function tick(pad,ms,force){
 const fallback=()=>haptic(ms,force,.8)
 try{
  const a=pad?.actuator
  if(a?.pulse)a.pulse(force,ms)?.catch?.(fallback)
  else if(a?.playEffect)a.playEffect('dual-rumble',{duration:ms,startDelay:0,strongMagnitude:force,weakMagnitude:force*.6})?.catch?.(fallback)
  else fallback()
 }catch{fallback()}
}
function latch(f,pad,closed){
 leverClick(f,pad.right,closed);tick(pad,closed?35:12,closed?.68:.24)
 f.gripNotice=f.elapsed+1.15
 return {...pad,age:0,axes:[0,0]}
}
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
function axis(d,z,span){return Math.sign(d)*Math.min(1,Math.max(0,(Math.abs(d)-z)/(span-z)))}
// Low pass BEFORE exponential shaping so hand noise does not rectify to
// a steady input. Centre returns quicker; a new grip never inherits trim.
function shape(g,k,target,dt,cfg){
 const l=cfg?.damping?.value||92,e=cfg?.expo?.value||.79,old=g.axes[k]
 let tau=l*.001*(target*old<=0||Math.abs(target)<Math.abs(old)?.63:1)
 let n=old+(target-old)*(1-Math.exp(-dt/tau))
 if(!target&&Math.abs(n)<.022)n=0
 if(Math.abs(target)===1&&Math.abs(n)>.994)n=target
 g.axes[k]=n
 let blend=Math.min(1,g.age/.145)
 return blend*n*(1-e+e*Math.abs(n))
}
export function controlsInSeat(f,i,t,dt){
 L=ride(me.left,L);R=ride(me.right,R)
 const mode=!!(i.vr&&t.pilot.grab),cfg=t.gyro
 f.handMode=mode;f.settle=mode?(cfg?.settle?.value??.78):0
 const gl=!!i.brake,gr=!!i.lock
 const flying=i.vr&&f.scene==='fly'&&!f.result&&!f.xrHold&&!i.pause
 const frame=flying&&mode?frameFor(f,i):null
 const lp=f.portPose=frame?sample(frame,i.port):null,rp=f.starPose=frame?sample(frame,i.starboard):null
 if(!mode||!flying){
  left=right=null;blockL=gl;blockR=gr;recoverDown=false
  f.grabL=f.grabR=false;f.wristX=f.wristY=f.handLift=f.handYaw=f.squeezeL=f.squeezeR=f.gripNotice=0;return
 }
 const recover=i.lift<-.8
 i.recover=recover&&!recoverDown;recoverDown=recover
 i.stickLock=i.pitch>.55;i.lock=i.stickLock||i.ord&&f.weapon==='MSL';i.brake=i.pitch<-.55
 i.pitch=i.strafe=i.lift=0
 if(!lp||!gl||i.center){if(left&&lp&&!gl&&!i.center)latch(f,lp,false);left=null;blockL=gl}
 else if(!left&&!blockL)left=latch(f,lp,true)
 if(!rp||!gr||i.center){if(right&&rp&&!gr&&!i.center)latch(f,rp,false);right=null;blockR=gr}
 else if(!right&&!blockR)right=latch(f,rp,true)
 f.grabL=!!left;f.grabR=!!right
 f.squeezeL=left?1:blockL?0:(lp?.squeeze||0)*.45
 f.squeezeR=right?1:blockR?0:(rp?.squeeze||0)*.45
 const z=(cfg?.slack?.value||2.4)*.01,w=cfg?.wrist?.value??1
 if(left){
  left.age+=dt
  const up=lp.y-left.y,across=lp.x-left.x
  const span=.236-.096*(cfg?.steering?.value??.78)
  i.lift=f.handLift=shape(left,0,axis(up,z+Math.min(.008,Math.abs(across)*.06),(cfg?.liftReach?.value??14)*.01),dt,cfg)
  f.handYaw=shape(left,1,axis(-across,z+.004+Math.min(.012,Math.abs(up)*.09),span),dt,cfg)
  if(Math.abs(i.yaw)<.08)i.yaw=f.handYaw
 }else f.handLift=f.handYaw=0
 if(right){
  right.age+=dt
  const dx=rp.x-right.x,dz=right.z-rp.z
  // Keep the larger gesture. A bent wrist and a push are usually the
  // SAME motion, never sum them. Wrist alone remains available.
  const steer=(move,angle,span)=>{
   let tilt=axis(angle,z*4.5,span/w)
   return Math.abs(tilt)>Math.abs(move)?tilt:move
  }
  let side=steer(axis(dx,z+Math.min(.012,Math.abs(dz)*.08),.158),delta(rp.bank,right.bank),.65)
  let push=steer(axis(dz,z+Math.min(.01,Math.abs(dx)*.07),.165),delta(right.pitch,rp.pitch),.57)
  i.strafe=f.wristX=shape(right,0,side,dt,cfg)
  i.pitch=f.wristY=shape(right,1,push,dt,cfg)
 }else f.wristX=f.wristY=0
}
