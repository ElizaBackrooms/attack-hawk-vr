import * as land from './coast.js'
import {cue} from './sound/mix.js'
import * as battle from './ordnance.js'
export const cap=(x,n=1)=>Math.max(-n,Math.min(n,x))
export const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
// Lane D event director (gust fronts, daily modifier, convoy ambush).
// Everything here is telegraphed, capped and optional: fronts are
// announced 4 s out and countered by brake/hover, the daily modifier
// only steers the wind (no score, no save field, no FOMO best), and
// the ambush spawns through ordnance.add as non-main units so mission
// completion, AI numbers and Savi saves are untouched.
const MODS=[{name:'WESTERLY',dir:Math.PI/2,str:1},{name:'NORTHERLY',dir:0,str:.9},
 {name:'EASTERLY',dir:-Math.PI/2,str:1},{name:'CALM',dir:Math.PI/4,str:.45}]
function dailyMod(){let d=new Date()
 let day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)
 return MODS[((day%4)+4)%4]}
const streaks=[];let streakElapsed=0
function director(dt,f,slow,braking,cut){
 let t=f.elapsed,a=f.a
 if(t<streakElapsed-1){for(let s of streaks)destroy(s.t);streaks.length=0}
 streakElapsed=t
 // Streaks drift and die even between fronts; hard cap 14 quads.
 for(let j=streaks.length-1;j>=0;j--){let s=streaks[j]
  if(t>s.until){destroy(s.t);streaks.splice(j,1);continue}
  s.t.at.x+=s.vx*dt;s.t.at.z+=s.vz*dt}
 if(f.training){f.gustWarnAt=t+46;return}
 if(f.result)return
 let mod=f.dailyModObj||(f.dailyModObj=dailyMod())
 if(!f.dailyTold&&t>4&&t<40&&f.note<t){f.dailyTold=true;f.dailyMod=mod.name
  f.message=mod.name==='CALM'?'DAILY CALM • LIGHT GUSTS':'DAILY '+mod.name+' • GUST FRONTS';f.note=t+3}
 if(t>=40)f.dailyTold=true
 // Gust front schedule: warn, 7 s envelope, ~60-75 s quiet between.
 if(f.gustWarnAt==null)f.gustWarnAt=46+(f.mission*7)%13
 if(!f.gustStart&&t>=f.gustWarnAt){f.gustStart=t+4
  f.gustDir=mod.dir+Math.sin((f.gustIndex||0)*2.39)*.5
  let from=Math.abs(Math.sin(f.gustDir))>Math.abs(Math.cos(f.gustDir))?(Math.sin(f.gustDir)>0?'WEST':'EAST'):(Math.cos(f.gustDir)>0?'NORTH':'SOUTH')
  if(f.note<t){f.message='GUST FROM '+from+' IN 4S • BRAKE/COUNTER';f.note=t+3.4}}
 let env=0
 if(f.gustStart){
  if(t>=f.gustStart+7){f.gustIndex=(f.gustIndex||0)+1
   f.gustWarnAt=f.gustStart+58+((f.gustIndex*17)%19);f.gustStart=0}
  else if(t>=f.gustStart)env=Math.sin(Math.PI*(t-f.gustStart)/7)
 }
 f.gustFront=env
 if(env>0&&!cut&&f.alt>18){
  let accel=1.7*mod.str*env*Math.min(1,(f.alt-18)/35)
   *(slow?.5:f.settings.comfort===2?.65:1)*(braking?.45:1)
  f.vx+=Math.sin(f.gustDir)*accel*dt;f.vz+=Math.cos(f.gustDir)*accel*dt}
 // Blowing-dust streaks telegraph the front from the warn onward.
 if(f.gustStart&&!me.reduceMotion&&detail>=.6&&streaks.length<14&&t>=(f.streakAt||0)){
  f.streakAt=t+.35;let wx=Math.sin(f.gustDir),wz=Math.cos(f.gustDir)
  let back=55+((streaks.length*37)%70),side=Math.sin(t*2.7)*46
  let x=a.x-wx*back+wz*side,z=a.z-wz*back-wx*side
  let y=Math.max(a.y+Math.sin(t*3.1)*9,land.floor(x,z)+8)
  streaks.push({t:spawn({wash:true,passable:true,at:[1,x,y,z],size:[26,3,7],rotation:[0,f.gustDir,0]}),
   vx:wx*15,vz:wz*15,until:t+3.5})}
 // Convoy ambush (mission 2, once, Normal/Ace): radio warning 5 s
 // ahead, two technicals at flank just outside their 290 m range.
 // Optional score, never objective blockers; called off if hurt.
 if(f.mission!==2||f.ambushDone||f.settings.difficulty<1)return
 if(f.ambushAt){
  if(t<f.ambushAt)return
  f.ambushDone=true
  if(f.hp<=120||cut)return
  let rx=Math.cos(f.yaw),rz=-Math.sin(f.yaw),fx=-Math.sin(f.yaw),fz=-Math.cos(f.yaw)
  for(let side of [1,-1]){
   let x=a.x+rx*305*side,z=a.z+rz*305*side
   if(x<140||x>1050||z<-1450||z>-300||land.floor(x,z)<1)continue
   for(let j=-1;j<=1;j+=2){
    let ux=x+fx*18*j,uz=z+fz*18*j
    let u=battle.add(f,'truck',ux,uz,{yaw:Math.atan2(-(a.x-ux),-(a.z-uz))})
    u.ambush=true;u.name='AMBUSH TECH';u.state='suspicious'
    u.next=t+2.8;u.seen=t+7;u.angle=u.yaw}
   f.message='AMBUSH • 2 TECHNICALS — OPTIONAL';f.note=t+3;return}
  return}
 if(t<(f.ambushCheck||0))return
 f.ambushCheck=t+.5
 let fighting=f.units.some(u=>!u.dead&&(u.convoy||u.kind==='boat'))
 let shooters=f.units.filter(u=>!u.dead&&u.range).length
 if(f.convoyGo&&fighting&&t>55&&f.kills>=1&&f.hp>180&&shooters<=6){
  f.ambushAt=t+5
  if(f.note<t){f.message='RADIO • TECHNICALS TO YOUR FLANK';f.note=t+3.4}}
}
function surface(f,x,z){
 let y=land.floor(x,z)
 for(let list of [land.obstacles,land.solids])if(list)for(let b of list){if(Math.abs(b.x-x)<b.w*.5+2&&Math.abs(b.z-z)<b.d*.5+2)y=Math.max(y,b.h)}
 for(let u of f.units){if(u.dead)continue
 let w=u.kind==='bridge'?9:u.kind==='hangar'?23:u.kind==='hq'?16:u.kind==='fuel'?12:u.kind==='radar'?4:0
 if(w&&Math.abs(u.x-x)<w+2&&Math.abs(u.z-z)<(u.kind==='bridge'?40:w)+2)y=Math.max(y,u.kind==='bridge'?3:u.y*2-land.floor(u.x,u.z))}
 return y
}
export function fly(dt,f,i){if(!(dt>0)||!isFinite(dt))return;dt=Math.min(dt,.05)
 // NaN guard: a bad stick sample must never poison velocity/attitude.
 for(let k of ['pitch','strafe','yaw','lift'])i[k]=isFinite(i[k])?cap(i[k]):0
 for(let k of ['pan','tilt'])if(!isFinite(i[k]))i[k]=0
 let a=f.a,slow=f.settings.comfort===1||me.reduceMotion,snap=f.settings.comfort===2
 const ease=k=>1-Math.exp(-dt*k)
 const cut=f.hp<=0,power=cut?0:f.hp<100?.53:f.hp<200?.8:1
 if(i.hover){f.hover=!f.hover;f.message=f.hover?'AUTO HOVER':'CYCLIC FREE';f.note=f.elapsed+1.4}
 if(i.recover&&!cut){f.recover=1.7;f.hover=true;f.message='STABILIZING';f.note=f.elapsed+1.7}
 let rescue=f.recover>0&&!cut;f.recover=Math.max(0,f.recover-dt)
 if(f.hover&&Math.hypot(i.pitch,i.strafe)<.18)f.released=true
 if(i.hover||rescue)f.released=false
 if(f.released&&!rescue&&Math.hypot(i.pitch,i.strafe)>.28)f.hover=false
 let braking=i.brake||rescue||f.hover
 let lift=cut?-1:rescue?(f.alt<22?1:0):i.lift
 // Collective: slow spool up to a 6.5 m/s climb cap in the hover band,
 // cap rising to 10 m/s by 60 m. Fast dump down/neutral. Neutral = hold.
 let coll=cap(f.spool||0)
 coll=cap(coll+cap(lift-coll,dt*(lift>coll?(rescue?3:coll<0?4:.8):4)))
 f.spool=cut?0:coll;f.lift=cut?-1:coll
 let climb=Math.min(slow?7:10,(6.5+3.5*Math.max(0,cap((f.alt-30)/30)))*power)
 let cushion=!cut&&lift>0&&f.alt<15?(15-f.alt)*.16*Math.max(0,coll):0
 let trans=!cut&&lift>0&&f.speed>12?Math.min(1.6,(f.speed-12)*.05)*Math.max(0,coll):0
 // Autorotation: forward speed keeps the rotor turning; a collective
 // flare (lift held) under 18 m trades speed for a survivable touchdown.
 let flare=cut&&i.lift>.25&&f.alt<18?Math.min(5.5,f.speed*.2)*i.lift:0
 let target=cut?Math.max(flare&&f.alt<10?-3.5:-9,-8+Math.min(4,f.speed*.08)+flare):lift>0?Math.min(climb,climb*coll+cushion+trans):lift<0?Math.max(slow?-6:-10,10*Math.min(0,coll)):0
 if(rescue)target=Math.max(target,f.alt<10?2.5:0)
 if(f.alt<3&&lift<.35&&!cut)target=Math.min(target,Math.max(0,f.alt*.35))
 f.vy+=(target-f.vy)*ease(lift?4:7)
 let canDrive=f.alt>.1&&!rescue
 // Brake/hover is not a drone snap-stop: cyclic stays alive at fine
 // authority (~16%) so the pilot can nudge/position while braking.
 let fine=(f.alt<8?.45+.55*f.alt/8:1)*(cut?.35:1)*(braking?.16:1),fore=canDrive?i.pitch*fine:0,side=canDrive?i.strafe*fine:0
 const settle=i.vr&&!cut&&!braking?f.settle||0:0
 f.cyclicX=side;f.cyclicY=fore
 // Jerk ease: cyclic spools in (slower applying power than releasing it),
 // so acceleration builds like a heavy airframe instead of stepping.
 // Attitude below still follows the raw stick, so the nose leads velocity.
 const spool=(cur,tgt,up,down)=>cur+(tgt-cur)*ease(Math.abs(tgt)>Math.abs(cur)&&tgt*cur>=0?up:down)
 f.cycF=spool(f.cycF||0,fore,2.4+settle*1.6,3.4+settle*5);f.cycS=spool(f.cycS||0,side,2.8+settle*1.6,3.6+settle*5)
 // A lateral command also coordinates the nose when the pilot flies forward.
 const maxYaw=(slow?30:45)*Math.PI/180
 if(!i.vr){if(Math.abs(i.yaw)>.1||rescue)f.aimDebt=0;else f.aimDebt=cap(f.aimDebt+i.pan,1.55)}
 let manual=cap(i.yaw+f.aimDebt*9/maxYaw),bankTurn=f.bank*1.15*Math.min(1,f.speed/25),rate=cap(manual+bankTurn/(maxYaw||1)*.42-side*Math.max(0,fore)*.18)*maxYaw
 // Split Grab: heading belongs entirely to the left hand. No bank
 // coupling, even in a forward slide; keep the comfort turn-rate cap.
 if(f.handMode)rate=snap?0:cap(i.yaw)*maxYaw
 if(rescue||f.alt<=.05&&lift<=0)rate=0;else if(cut)rate*=.35
 f.turn=cap(f.turn+(rate-f.turn)*ease(slow?6:10),maxYaw)
 if(Math.abs(f.aimDebt)>0){let applied=cap(f.turn*dt,Math.abs(f.aimDebt));if(applied*f.aimDebt>0)f.aimDebt-=applied}
 f.yaw=wrap(f.yaw+f.turn*dt)
 // Snap-yaw comfort preset: a hard pedal flick steps the nose 30 degrees
 // instead of sweeping; smooth yaw is suppressed while it is armed.
 f.snapCd=Math.max(0,(f.snapCd||0)-dt)
 if(snap&&!cut&&f.alt>.1){if(Math.abs(i.yaw)<.3)f.snapArmed=true
  if(Math.abs(i.yaw)>.72&&f.snapArmed&&!f.snapCd){f.yaw=wrap(f.yaw+Math.sign(i.yaw)*Math.PI/6);f.turn=0;f.snapCd=.8;f.snapArmed=false;f.message='SNAP TURN';f.note=f.elapsed+.8}
  if(Math.abs(i.yaw)>.3)f.turn*=.25}
 f.trim=cap(f.trim+(f.settings.invert?-1:1)*i.tilt,1.04)
 if(i.center||rescue){f.trim=0;f.aimDebt=0}
 // Pitch presence: ~9.7deg nose-down at full cyclic (was ~6deg), leading
 // the spooled velocity so speed feels earned, not teleported.
 f.pitch+=((-fore*(slow?.1:.17)+f.trim)-f.pitch)*ease(rescue?4:5.5)
 let grounded=f.alt<=.05&&lift<=0
 f.bank+=(cap(grounded?0:-side*.34+f.turn*.3,(slow?12:25)*Math.PI/180)-f.bank)*ease(slow?3.4:4.2)
 f.roll=f.bank*(slow?.45:.7)
 // Reverse/strafe caps well under forward: 14 / 20 m/s (was 26 / 32).
 const s=Math.sin(f.yaw),c=Math.cos(f.yaw),drive=f.cycF*(f.cycF>0?(slow?30:35)+(slow?12:20)*Math.abs(f.cycF)**4:(slow?11:14))*power,slip=f.cycS*(slow?16:20)*power,scale=(slow?42:55)/Math.max(slow?42:55,Math.hypot(drive,slip))
 // Weight: 0-35 m/s in ~2.1s with spool (was ~1s), coast keeps
 // momentum, brake 55->5 m/s in ~1s neutral (was 55->2 in 0.5s).
 let drag=ease(cut?.18:grounded?8:braking?(rescue?3:2.3):canDrive&&(fore||side)?.72:1.05)
 if(settle&&canDrive){
  // Active leveling settles the rotor quicker on release and reversals,
  // but retains a short glide, distinct from the dedicated air brake.
  const reversing=(drive*(-s*f.vx-c*f.vz)+slip*(c*f.vx-s*f.vz))<0
  let effort=Math.min(1,Math.hypot(fore,side)*4)
  drag=ease(((fore||side)?.72:1.05)+settle*(reversing?1.18:1.1-.76*effort))
 }
 {let th=f.turn*dt*(f.handMode&&!snap&&!cut&&!braking?.84:.55),cs=Math.cos(th),sn=Math.sin(th),vx=f.vx*cs-f.vz*sn;f.vz=f.vx*sn+f.vz*cs;f.vx=vx}
 f.vx+=((slip*c-drive*s)*scale-f.vx)*drag;f.vz+=((-slip*s-drive*c)*scale-f.vz)*drag
 // Subtle valley gust above 18 m: slow deterministic push, halved in
 // gentle comfort, never on the pad or in autorotation.
 if(cut&&flare>0){let bleed=ease(1.6,dt);f.vx*=(1-bleed*.5);f.vz*=(1-bleed*.5)}
 if(!cut&&f.alt>18){let g=(slow?.45:.9)*Math.min(1,(f.alt-18)/40),ph=f.elapsed*.23
  f.vx+=Math.sin(ph)*g*dt;f.vz+=Math.cos(ph*.77)*g*.7*dt;f.gust=Math.sin(ph)*g}else f.gust=0
 // Lane D fronts/ambush/daily ride on top of the baseline gust; the
 // director caps its own push and never fires on the pad (alt gate
 // inside) or in autorotation (cut).
 director(dt,f,slow,braking,cut)
 // Landing precision: skids settle — horizontal drift bleeds off fast
 // in the last 2 m when collective is low, so pads are stickable.
 if(!cut&&f.alt<2&&lift<.3){let settle=ease(3.2*(.38+.62*(f.extension??1)),dt);f.vx*=(1-settle*.55);f.vz*=(1-settle*.55)}
 f.speed=Math.hypot(f.vx,f.vz)
 let x=a.x+f.vx*dt,z=a.z+f.vz*dt,y=Math.min(420,a.y+f.vy*dt),base=surface(f,x,z)+2.8
 // Terrain catches the skids; a fast collision costs hull and arrests horizontal travel.
 if(y<=base+.001){if(f.alt>.3){f.touchVy=f.vy;f.touchSpeed=f.speed}let hard=((f.touchVy??f.vy)<-6.5&&f.alt>.05||f.speed>10&&base>a.y+.02||f.speed>16&&f.alt>.05||land.floor(x,z)<-3.8&&(f.touchVy??f.vy)<-3.5)
 if(hard&&!cut&&f.elapsed>f.bump){f.hp=Math.max(0,f.hp-Math.min(120,40+Math.max(0,-f.vy-4.5)*18+Math.max(0,f.speed-10)*3));f.bump=f.elapsed+1.25;f.hurt=f.elapsed+2;f.bearing=f.yaw;f.message='SKID IMPACT';f.note=f.elapsed+1.5;f.recover=1.6;f.hover=true;cue('skid',f)}
 if(base>a.y+.65&&!cut){let bx=surface(f,x,a.z)+2.8,bz=surface(f,a.x,z)+2.8 // wall slide: keep the tangential axis
  if(bx<=a.y+.65){z=a.z;base=bx;f.vz=0}else if(bz<=a.y+.65){x=a.x;base=bz;f.vx=0}
  else{x=a.x;z=a.z;base=surface(f,x,z)+2.8;f.vx=f.vz=0}}
 y=Math.max(base,y);f.vy=Math.max(0,f.vy)
 }
 if(y>=420)f.vy=Math.min(0,f.vy)
 a.x=x;a.z=z;a.y=y;f.alt=Math.max(0,y-base)
 f.vrs=!cut&&(f.vrs?(f.vy<-4.5&&f.speed<14&&f.alt>8):(f.vy<-7&&f.speed<9&&f.alt>12));if(f.vrs)f.vy-=dt*2.2;if(f.alt>1.2)f.touchVy=f.touchSpeed=undefined
 f.pull=f.alt>0&&(f.alt<10&&f.vy< -5||f.speed>10&&surface(f,x+f.vx*1.4,z+f.vz*1.4)+8>y+Math.max(0,f.vy)*1.2)
 f.out=x< -550||x>1850||z< -1900||z>500?f.out+dt:0
}
