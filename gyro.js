import {localVector,forward} from './touch.js'
import {leverClick} from './sound/mix.js'
// Seated split controls: left collective + yaw; right cyclic only.
export const schema={steering:'range',wrist:'range',settle:'range',liftReach:'range'}
export const starts={steering:{min:0,max:1,value:.78},wrist:{min:.5,max:1.6,value:1},settle:{min:0,max:1,value:.78},liftReach:{min:8,max:21,value:14}}
let left=null,right=null,blockL=false,blockR=false,recoverDown=false
let L,R
function ride(hand,mount){
 if(!hand){if(mount)destroy(mount);return null}
 if(!mount||mount.at.space!==hand){if(mount)destroy(mount);return spawn({at:[hand,0,0,0],passable:true,handMount:true})}
 return mount
}
function soft(v,zero,span){let t=Math.min(1,Math.max(0,(Math.abs(v)-zero)/(span-zero)));return Math.sign(v)*t*(.66+.34*t)}
// Grip zero is the pilot's own comfortable resting position; the cabin
// and head may move many metres between packets, so use simultaneous
// head-relative translations. Head rotation never drives the helicopter.
function sample(i,pad,r){
 let h=i.head?.pos
 if(!pad||!h)return null
 let {q,pos}=pad,[qx,qy,qz,qw]=q
 let [x,y,z]=localVector(pos[0]-h[0],pos[1]-h[1],pos[2]-h[2],r)
 const [u,v,w]=localVector(...forward(q),r)
 const [a,b]=localVector(2*(qx*qy-qz*qw),1-2*(qx*qx+qz*qz),2*(qy*qz+qx*qw),r)
 if(!Number.isFinite(x+y+z+u+v+w+a+b))return null
 return {x,y,z,pitch:Math.atan2(v,Math.hypot(u,w)),bank:Math.atan2(a,b),az:Math.atan2(u,-w)}
}
function latch(f,pad,closed){
 leverClick(f,pad.right,closed)
 const ms=closed?35:12,force=closed?.68:.24
 const fallback=()=>haptic(ms,force,.8)
 try{
  const a=pad.actuator
  if(a?.pulse)a.pulse(force,ms)?.catch?.(fallback)
  else if(a?.playEffect)a.playEffect('dual-rumble',{duration:ms,startDelay:0,strongMagnitude:force,weakMagnitude:force*.6})?.catch?.(fallback)
  else fallback()
 }catch{fallback()}
 f.gripNotice=f.elapsed+1.15
}
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
export function controlsInSeat(f,i,t,dt){
 L=ride(me.left,L);R=ride(me.right,R)
 const mode=!!(i.vr&&t.pilot.grab),cfg=t.gyro
 f.handMode=mode;f.settle=mode?(cfg?.settle?.value??.78):0
 const gl=!!i.brake,gr=!!i.lock
 if(!mode||f.scene!=='fly'||f.result||f.xrHold||i.pause){
  left=right=null;blockL=gl;blockR=gr;recoverDown=false
  f.grabL=f.grabR=false;f.wristX=f.wristY=f.handLift=f.handYaw=f.squeezeL=f.squeezeR=f.gripNotice=0;return
 }
 // Grips are dedicated to the levers. Retain all combat buttons; no
 // inherited brake, lock or two-grip rescue while holding the controls.
 const recover=i.lift<-.8
 i.recover=recover&&!recoverDown;recoverDown=recover
 i.lock=i.pitch>.55||i.ord&&f.weapon==='MSL';i.brake=i.pitch<-.55
 i.pitch=i.strafe=i.lift=0
 const r=mainCamera?.rotation||f.cabin.rotation
 const lp=sample(i,i.port,r),rp=sample(i,i.starboard,r)
 // A partial squeeze moves the glove up to the catch, but never flies.
 if(!lp||!gl||i.center){if(left&&lp&&!gl&&!i.center)latch(f,lp,false);left=null;blockL=gl}
 else if(!left&&!blockL){left=lp;latch(f,lp,true)}
 if(!rp||!gr||i.center){if(right&&rp&&!gr&&!i.center)latch(f,rp,false);right=null;blockR=gr}
 else if(!right&&!blockR){right=rp;latch(f,rp,true)}
 f.grabL=!!left;f.grabR=!!right
 f.squeezeL=left?1:blockL?0:(lp?.squeeze||0)*.86
 f.squeezeR=right?1:blockR?0:(rp?.squeeze||0)*.86
 const ease=1-Math.exp(-dt*15),w=cfg?.wrist?.value??1
 const filter=(v,n)=>{let x=(v||0)*(1-ease)+n*ease;return Math.abs(x)<.012&&n===0?0:x}
 if(left){
  // The collective moves in a vertical plane. Cross-axis slack lets
  // the elbow describe a shallow arc on a straight lift without yaw.
  const up=lp.y-left.y,across=lp.x-left.x
  const span=.21-.096*(cfg?.steering?.value??.78)
  const turn=soft(-across,.022+Math.min(.016,Math.abs(up)*.1),span)
  i.lift=f.handLift=filter(f.handLift,soft(up,.018+Math.min(.011,Math.abs(across)*.08),(cfg?.liftReach?.value??14)*.01))
  f.handYaw=filter(f.handYaw,turn)
  // Preserve the left thumb as a direct pedal override, not another sum.
  if(Math.abs(i.yaw)<.08)i.yaw=f.handYaw
 }else f.handLift=f.handYaw=0
 if(right){
  // No twist or assisted yaw. Push/pull for speed, lean to translate.
  let side=(rp.x-right.x)/.135+delta(rp.bank,right.bank)/.56
  let push=(right.z-rp.z)/.14+delta(right.pitch,rp.pitch)/.44
  i.strafe=f.wristX=filter(f.wristX,soft(side,.15+.065*Math.min(1,Math.abs(push)),1/w))
  i.pitch=f.wristY=filter(f.wristY,soft(push,.13+.055*Math.min(1,Math.abs(side)),1/w))
 }else f.wristX=f.wristY=0
}
