// Touch in xr-standard order. Read the head only as a reference for the seat.
let prior={},untilUp=0,seeded=0,prevScene='',pointerHand=2,gripState={},chordAt=0,chordFired=false
const expo=x=>Math.sign(x)*Math.abs(x)**1.5
const dead=x=>Math.abs(x)<.14?0:Math.sign(x)*Math.min(1,(Math.abs(x)-.14)/.86)
export function touch(pads,scene){
 let i={vr:true,pan:0,tilt:0,yaw:0,pitch:0,strafe:0,lift:0,fire:false,ord:false,lock:false,brake:false},held={},X=0,Y=0,stickX=0,stickY=0
 // A head packet is not a controller connection. The two hands may arrive independently.
 let mask=0,buttons=0,axes=0,rayL,rayR
 for(const pad of pads){if(!pad||pad.connected===false)continue
  const pose=pad.pose,q=pose?.orientation,pos=pose?.position
  if(pad.hand==='head'&&q){i.head={q,pos};continue}
  const right=pad.hand==='right';if(!right&&pad.hand!=='left')continue
  const a=pad.axes||[],b=pad.buttons||[],x=dead(a[a.length-2]||0),y=dead(a[a.length-1]||0),down=n=>{let v=b[n]?.value??(b[n]?.pressed?1:0),k=pad.hand+n;gripState[k]=gripState[k]?v>.35:v>.6;return gripState[k]}
  let bit=right?2:1
  if(b.length)buttons|=bit
  if(a.length>=2)axes|=bit
  mask=buttons|axes
  if(right){i.pitch=expo(-y);i.strafe=expo(x);i.fire=down(0);i.lock=down(1);held.cycle=down(4);held.flare=down(5);held.optics=down(3)}
  else{i.lift=expo(-y);i.yaw=expo(-x);i.ord=down(0);i.brake=down(1);held.hover=down(4);held.pause=down(5);held.center=down(3)}
  if(q&&pos){
   const squeeze=Math.max(0,Math.min(1,b[1]?.value??(b[1]?.pressed?1:0)))
   const ray={q,pos,right,squeeze,actuator:pad.hapticActuators?.[0]||pad.vibrationActuator}
   if(right)rayR=ray;else rayL=ray
  }
  if(Math.abs(y)>Math.abs(Y)){Y=y;stickY=bit}if(Math.abs(x)>Math.abs(X)){X=x;stickX=bit}
 }
 held.confirm=held.cycle;held.back=held.flare;held.prev=Y<-.5;held.next=Y>.5;held.minus=X<-.5;held.plus=X>.5;held.recover=false;if(i.brake&&i.lock){if(!chordAt)chordAt=time.now;if(time.now-chordAt>=.35&&!chordFired){held.recover=true;chordFired=true}}else{chordAt=0;chordFired=false}
 held.leftTrigger=i.ord;held.rightTrigger=i.fire
 i.hands=mask;i.leftKeys=!!(buttons&1);i.port=rayL;i.starboard=rayR
 // Suppress wake presses, not stick input. A second pad must not erase
 // a real button edge on the already-connected hand in the same tick.
 let fresh=buttons&~seeded,sticks=axes&~(seeded>>2)
 if(fresh&1){for(let k of ['hover','pause','center','leftTrigger'])prior[k]=held[k];if(i.ord)untilUp|=1}
 if(fresh&2){for(let k of ['cycle','flare','optics','back','confirm','rightTrigger'])prior[k]=held[k];if(i.fire)untilUp|=2}
 // Grips held during wake must not accidentally fire the rescue chord.
 if(fresh){prior.recover=held.recover;if(i.brake&&i.lock)chordFired=true}
 if(sticks&stickY){prior.prev=held.prev;prior.next=held.next}
 if(sticks&stickX){prior.minus=held.minus;prior.plus=held.plus}
 // A sleeping grip must start at the press threshold, never the release threshold.
 const goneKeys=seeded&3&~buttons
 if(goneKeys)for(const hand of ['left','right'])if(goneKeys&(hand==='left'?1:2))for(const n of [0,1,3,4,5])delete gripState[hand+n]
 seeded=buttons|(axes<<2)
 for(let k in held)i[k]=!!held[k]&&!prior[k]
 // Left X and right A own separate edges. A held button on a joining
 // controller cannot steal the other hand's click or shoot through a menu.
 if(scene!=='fly')i.confirm=!!(i.cycle||i.hover)
 if(i.leftTrigger||i.hover)pointerHand=1
 if(i.rightTrigger||i.cycle)pointerHand=2
 if(!rayR&&rayL)pointerHand=1
 if(!rayL&&rayR)pointerHand=2
 i.ray=pointerHand===2?rayR:rayL
 // Menu presentation only: allow a pointing hand to take the laser
 // without having to pull its trigger on an unseen target first.
 if(scene!=='fly'){i.menuLeft=rayL;i.menuRight=rayR}
 i.trigger=!!(i.leftTrigger||i.rightTrigger)
 i.drag=pointerHand===2?i.fire:i.ord;i.centerDown=!!held.center;i.pauseDown=!!held.pause
 // Each trigger rearms on its own release. A held LT no longer blocks RT.
 let pressed=(i.ord?1:0)|(i.fire?2:0)
 if(scene!=='fly'||prevScene!=='fly')untilUp|=pressed
 untilUp&=pressed
 prevScene=scene
 if(untilUp&1)i.ord=false
 if(untilUp&2)i.fire=false
 prior=held;return i
}
export function release(){prior={};untilUp=0;seeded=0;prevScene='';pointerHand=2;gripState={};chordAt=0;chordFired=false}
export function forward([x,y,z,w]){return [-2*(x*z+w*y),2*(w*x-y*z),2*(x*x+y*y)-1]}
export function localVector(dx,dy,dz,r){let c=Math.cos(r.y),s=Math.sin(r.y),x=dx*c-dz*s,z=dx*s+dz*c
 let y=dy*Math.cos(r.x)+z*Math.sin(r.x),a=z*Math.cos(r.x)-dy*Math.sin(r.x)
 return [x*Math.cos(r.z)+y*Math.sin(r.z),y*Math.cos(r.z)-x*Math.sin(r.z),a]}
// Cabin * inverse seated heading, including the bank at calibration time.
export function rig(pitch,yaw,roll,offset){
 if(!offset)return [pitch,yaw,roll]
 let x=Math.sin(offset),z=-Math.cos(offset),a=x*Math.sin(roll),b=x*Math.cos(roll),d=a*Math.sin(pitch)+z*Math.cos(pitch)
 return [Math.asin(Math.max(-1,Math.min(1,a*Math.cos(pitch)-z*Math.sin(pitch)))),yaw+Math.atan2(-b,-d),Math.atan2(Math.cos(pitch)*Math.sin(roll)*(-z)-Math.sin(pitch)*x,Math.cos(pitch)*Math.cos(roll))]
}
