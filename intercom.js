import {tick} from './gyro.js'
import {leverClick,cue} from './sound/mix.js'
import {paintKeys} from './quadrant.js'
// One tilted plane for rendering, near-touch and either ray. Local +Z
// faces the eyes; the closed glove is never a switch pointer.
const Y=-.461,Z=-.508,T=.64,C=Math.cos(T),S=Math.sin(T)
const clamp=(v,n)=>Math.max(-n,Math.min(n,v))
const pads=[{aim:-1},{aim:-1}]
let bank
function release(h){
 if(h.beam){destroy(h.beam);h.beam=null}
 h.aim=-1;h.armed=false;h.prev=null;h.free=null
}
function project(x,y,z){return {x,y:C*(y-Y)-S*(z-Z),z:S*(y-Y)+C*(z-Z)}}
function point(p,h,side,f,i,dt){
 const rt=side===1,button=rt?'fire':'ord',trigger=rt?i.rightTrigger:i.leftTrigger
 const caught=rt?f.grabR:f.grabL
 if(!i[button])h.consume=false
 if(h.consume)i[button]=false
 if(!p||caught||i.center||!f.handMode){release(h);return null}
 // A released trigger hand is a cabin interactor, never a weapon. A held
 // trigger must come up again before it can fire through a re-grab.
 if(i[button])h.consume=true
 i[button]=false
 if(!rt)i.lock=!!i.stickLock
 if(Math.hypot(p.x,p.y,p.z)<.195||p.z>-.04){release(h);return null}
 // Aim from the distal pad of the index, not the wrist. Approx. 12 cm
 // of knuckle + finger beyond the controller. Keep it clear of the eyes.
 const pitch=clamp(p.pitch,1.26),yaw=clamp(p.az,1.47),roll=clamp(-p.bank*.55,.7)
 const u=-Math.sin(yaw)*Math.cos(pitch),v=Math.sin(pitch),w=-Math.cos(yaw)*Math.cos(pitch)
 const across=-.004*side*Math.cos(roll)-.016*Math.sin(roll)
 const up=.016*Math.cos(roll)-.004*side*Math.sin(roll)
 let x=p.x+.169*u+across*Math.cos(yaw)+up*Math.sin(pitch)*Math.sin(yaw)
 let y=p.y+.169*v+up*Math.cos(pitch)
 let z=Math.min(-.158,p.z+.169*w-across*Math.sin(yaw)+up*Math.sin(pitch)*Math.cos(yaw))
 const last=h.prev
 if(last){let k=1-Math.exp(-dt*56);x=last.x+(x-last.x)*k;y=last.y+(y-last.y)*k;z=last.z+(z-last.z)*k}
 const tip=project(x,y,z),D=S*v+C*w
 const dist=D<-.095?-tip.z/D:-1
 const near=tip.z<.067&&tip.z>-.077&&Math.abs(tip.x)<.22&&Math.abs(tip.y)<.104
 let hit=near?tip:dist>0&&dist<1.3?{x:tip.x+dist*u,y:tip.y+dist*(C*v-S*w)}:null
 let j=-1
 if(hit){
  const col=Math.floor(hit.x/.105+2),row=+(hit.y<0),n=col+row*4
  if(col>=0&&col<4&&Math.abs(hit.y-(row?-.046:.046))<.044&&Math.abs(hit.x-(col-1.5)*.105)<.051)j=n
  if(h.aim>=0&&Math.abs(hit.x-h.x)<.006&&Math.abs(hit.y-h.y)<.006)j=h.aim
  h.x=hit.x;h.y=hit.y
 }
 if(j!==h.aim&&j>=0&&(!h.tick||time.now>h.tick)){tick(p,10,.15);h.tick=time.now+.09}
 h.aim=j
 // Arm only on the near side, not a tracking recovery inside a button.
 // One press per penetration; sliding across the panel never fires again.
 if(tip.z>.044)h.armed=true
 const touch=near&&h.armed&&last&&tip.z<=.009&&last.depth>.009
 if(near&&tip.z<=.009)h.armed=false
 if(j>=0&&(trigger||touch)){
  i[button]=false
  if(!f.keyTime||time.now-(f.keyTime[j]??-1)>.26){
   (f.keyTime??=[])[j]=time.now;tick(p,24,.46);leverClick(f,rt,true)
   i[['cycle','flare','hover','pause','flood','gear','radio','pageMfd'][j]]=true
  }
 }
 if(j>=0&&!near){
  if(!h.beam)h.beam=spawn({laser:true,passable:true,at:[f.cabin,0,0,0],rotation:[0,0,0],size:[.003,.003,1]})
  h.beam.at=[f.cabin,x+u*dist*.5,y+v*dist*.5,z+w*dist*.5];h.beam.size.z=dist;h.beam.rotation=[pitch,yaw,0]
 }else if(h.beam){destroy(h.beam);h.beam=null}
 h.prev={x,y,z,depth:tip.z}
 if(near&&tip.z<.008){let d=.008-tip.z;y+=S*d;z+=C*d}
 // Inverse transform of the extended fingertip in the glove mesh.
 const tx=side*.024*Math.cos(roll)-.034*Math.sin(roll),ty=side*.024*Math.sin(roll)+.034*Math.cos(roll)
 const tz=ty*Math.sin(pitch)-.122*Math.cos(pitch)
 return {x:x-tx*Math.cos(yaw)-tz*Math.sin(yaw),y:y-ty*Math.cos(pitch)-.122*Math.sin(pitch),z:z+tx*Math.sin(yaw)-tz*Math.cos(yaw),pitch,yaw,roll}
}
export function switchesInSeat(f,i,dt){
 const flight=f.scene==='fly'&&!f.result&&!f.xrHold&&!i.pause
 f.freeL=f.freeR=null
 if(!flight||!i.vr){
  for(const h of pads){release(h);h.consume=false}
  if(bank){destroy(bank);bank=null}
 }else{
  if(!bank)bank=spawn({quadrant:true,passable:true,at:[f.cabin,0,Y,Z],rotation:[-T,0,0]})
  f.freeL=point(f.portPose,pads[0],-1,f,i,dt)
  f.freeR=point(f.starPose,pads[1],1,f,i,dt)
  if(f.handMode){
   if(!f.grabR)i.fire=false
   if(!f.grabL)i.ord=false
   i.lock=!!(i.stickLock||i.ord&&f.weapon==='MSL')
  }
 }
 if(!flight)return
 if(i.flood)f.flood=!f.flood
 f.floodIntensity=(f.floodIntensity||0)+(+!!f.flood-(f.floodIntensity||0))*(1-Math.exp(-dt*12))
 if(i.radio)f.radioOff=!f.radioOff
 if(i.pageMfd)f.mfd=((f.mfd||0)+1)%3
 if(f.extension==null)f.extension=1
 if(i.gear){
  if(f.alt<3&&!f.gearUp){f.gearLock=f.elapsed+1.2}
  else{f.gearUp=!f.gearUp;f.gearLock=0}
 }
 // Weight-on-wheels interlock and automatic approach deployment. No new
 // crash/mission failure if a pilot forgets to lower the wheels.
 if(f.gearUp&&f.vy<-.2&&f.alt<Math.max(3,-f.vy*1.55)){f.gearUp=false;cue('click',f)}
 const old=f.extension
 f.extension=Math.min(1,Math.max(0,old+(f.gearUp?-1:1)*dt/.95))
 if(f.extension!==old&&(f.extension===0||f.extension===1))leverClick(f,false,true)
 if(!i.vr&&(i.flood||i.gear||i.radio||i.pageMfd))cue('click',f)
 if(bank)paintKeys(f,pads)
}
