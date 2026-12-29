import {switchesInSeat} from './intercom.js'
import {wrists} from './panel.js'
import {observe} from './recorder.js'
import {controlsInSeat} from './gyro.js'
import {dress} from './hangar.js'
import {contactArt} from './keel.js'
import * as events from './mission.js'
import * as battle from './ordnance.js'
import * as audio from './sound/mix.js'
import {controls} from './pad.js'
import {init,launch} from './sortie.js'
import {fly,wrap,cap} from './dynamics.js'
import {draw} from './instruments.js'
import {menu} from './console.js'
room.solo=true
const glass=spawn({instruments:true,passable:true,at:[1,0,0,0],rotation:[0,0,0],size:[1.024,.85333,.001]})
const cabin=spawn({cabin:true,passable:true,at:[1,0,2.8,0],rotation:[0,0,0]})
const cameraRig=spawn({eye:{},at:[1,0,2.8,0],rotation:[0,0,0],camera:1.1})
export const f={glass,cabin}
import {forward,localVector,rig} from './touch.js'
import {hour} from './look.js'
import {skyshow} from './skyshow.js'
import {celebration} from './course.js'
import {fiesta} from './regatta.js'
import {chatter} from './chatter.js'
import {budget,settling} from './budget.js'
import {warmEffects,presentEffects} from './salvo.js'
import {groves} from './timber.js'
function position(f,i,t,dt){let a=f.a,cam=cameraRig
 let yaw=f.yaw,pitch=f.pitch,roll=f.roll
 if(i.vr&&(i.center||!f.seat)){f.reseat=true;f.reseatAt=time.now+1.5}
 if(f.reseat&&time.now>f.reseatAt&&f.seat)f.reseat=false
 if(i.vr&&i.head&&f.reseat){let {q,pos}=i.head
  let [x,y,z]=localVector(...forward(q),cam.rotation)
  // Heading is unstable looking straight up or down. Wait for a valid
  // forward vector and keep the last good seat during tracking loss.
  if(Math.hypot(x,z)>.25&&pos&&Number.isFinite(pos[0]+pos[1]+pos[2])){
   f.seat=localVector(pos[0]-cam.at.x,pos[1]-cam.at.y,pos[2]-cam.at.z,cam.rotation).map((v,j)=>Math.max(j===1?-.25:-.35,Math.min(.35,v)))
   f.offset=Math.atan2(-x,-z);f.reseat=false
   if(f.checkSeat){f.justSeated=time.now+1.3;f.checkSeat=false}
  }
 }
 // Looking round never turns the weapons or the flight glass.
 f.viewYaw=yaw;f.viewPitch=pitch
 let [rx,heading,rz]=rig(pitch,yaw,roll,i.vr?f.offset:0),seat=i.vr&&f.seat||[0,0,0],c=Math.cos(heading),s=Math.sin(heading)
 let sx=seat[0]*Math.cos(rz)-seat[1]*Math.sin(rz),sy=seat[0]*Math.sin(rz)+seat[1]*Math.cos(rz),sz=sy*Math.sin(rx)+seat[2]*Math.cos(rx)
 cam.at=[1,a.x-sx*c-sz*s,a.y-sy*Math.cos(rx)+seat[2]*Math.sin(rx),a.z+sx*s-sz*c];cam.rotation=[rx,heading,rz];cam.camera=canvas.width<canvas.height?1.42:1.10
 let accel=Math.min(.3,Math.abs(f.speed-(f.prevSpeed||0))/Math.max(dt,.001)/180);f.prevSpeed=f.speed
 let motion=f.scene!=='fly'?0:Math.min(.88,cap((Math.abs(f.turn)*.85+f.speed/125+Math.abs(f.vy)*.021+accel)*((f.settings.comfort||me.reduceMotion)?1.45:1)))
 cam.eye.motion+=(motion-cam.eye.motion)*(1-Math.exp(-dt*5));cam.eye.vr=i.vr?1:0;cam.eye.gfx=[1,.45,0,-1][(f.settings.graphics||0)%4]
 // Visual velocity only, never fed back into the flight model.
 if(!i.vr){
  const moving=f.scene==='fly'&&!f.result&&!me.reduceMotion&&!f.settings.comfort
  cam.eye.flow=moving?[f.vx,f.vy,f.vz]:[0,0,0];cam.eye.turn=moving?f.turn:0
 }
 t.rotation=[pitch,yaw,roll];cabin.at=[1,a.x,a.y,a.z];cabin.rotation=[pitch,yaw,roll];glass.at=[cabin,0,-.136,-.8]
}
export function step(rawDt){let dt=Math.min(rawDt,.05);for(let t of having('walk','pilot','player'))if(t.player===me){
 if(!f.scene){f.cabin=cabin;f.glass=glass;init(f,t,'title')}
 f.a=t.at;f.settings=t.pilot;t.sortie=f
 f.simPads=me.builds?t.simulatedTouch:null
 const i=controls(t.walk,f,cameraRig.eye.look)
 if(i.vr!==f.vr){f.reseat=true;f.vr=i.vr;f.centered=false;f.checkSeat=false;f.aimDebt=0
 if(i.vr){f.trim=0;f.pitch=cap(f.pitch,.105)}
 }
 hour(f);skyshow(f,dt);contactArt();budget(f,i.head?.q?forward(i.head.q):null);if(!settling()||f.scene==='fly'){groves(f.a);warmEffects(f);battle.stageModels(f)}
 if(i.vr&&i.hands===2)f.hadHands=true
 if(!i.vr)f.hadHands=false
 // Keep the 1.5 s single-hand grace. With neither controller there is
 // no pilot input at all: protect the sortie as soon as both vanish.
 // Link hold is NOT a menu. A deliberate pause always wins.
 const wasHeld=f.xrHold
 if(i.vr&&(f.hadHands||f.elapsed>2)&&i.hands<2&&f.scene==='fly'&&!f.result&&!i.pause){
  f.lostHands=(f.lostHands||0)+dt
  f.xrHold=!!(wasHeld||!i.hands||f.lostHands>1.5)
 }else{f.lostHands=0;f.xrHold=false}
 controlsInSeat(f,i,t,dt)
 switchesInSeat(f,i,dt)
 if(f.xrHold&&!wasHeld)page.breather(60)
 if(wasHeld&&!f.xrHold&&!i.pause)page.breather(0)
 if(f.scene==='fly'&&i.pause&&!f.result){f.scene='pause';i.pause=i.confirm=i.trigger=i.prev=i.next=i.back=i.plus=i.minus=false;page.breather(60)}
 if(f.scene==='fly'&&!f.xrHold){
 if(!f.result){f.elapsed+=dt
 if(i.cycle){f.weapon=f.weapon==='MSL'?'RKT':'MSL';audio.cue?.('click',f)}
 if(i.optics){f.optics=!f.optics;audio.cue?.('click',f);haptic(f.optics?8:5)}
 if(i.lift||i.pitch||i.strafe||i.yaw||i.ord||i.fire||i.hover||i.lock)f.active=true
 let steps=dt>.022?2:1,h=dt/steps;for(let s=0;s<steps;s++){fly(h,f,i);if(f.hp>0)battle.combat(h,f,i);events.orders(h,f,t,i);if(s===0&&steps===2){i.hover=false;i.flare=false}if(f.result)break}celebration(f,dt);presentEffects();position(f,i,t,dt)
 }else{position(f,i,t,dt);if(time.now>=f.endAt)f.scene='debrief'}
 }else{position(f,i,t,dt)}
 menu(f,i,t,cameraRig,()=>{launch(f,t)},()=>init(f,t,'title'))
 // Use the existing pause hush without changing the pilot's menu or
 // allowing a reconnect to back out of a deliberate pause.
 if(f.xrHold)f.scene='pause'
 audio.mix?.(dt,f)
 chatter(f,dt);fiesta(f)
 if(f.xrHold)f.scene='fly'
 dress(settling())
 draw(f,f.a,f.units)
 wrists(f)
 observe(f,i)
}}
