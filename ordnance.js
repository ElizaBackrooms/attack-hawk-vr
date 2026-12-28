import {fitMask} from './hangar.js'
import {points as report} from './dispatch.js'
import {piece,reset,advance,impact,blast,scorch,exhaust,trail,counter,drift,vent,burn,contact,cookoff} from './salvo.js'
import * as terrain from './coast.js'
import * as audio from './sound/mix.js'
import {prepare,finish,signals} from './signals.js'
import {award,breakChain} from './award.js'
const ground=terrain.floor,hyp=Math.hypot,rand=Math.random,shots=[]
// model, health, aim height, hit radius, range, burst damage per round, burst count
const spec={heli:[0,200,65,8,485,10,5],radar:[1,100,23,10],fuel:[2,50,9,10],aa:[3,100,3,5,440,9,6],sam:[4,100,4,5,630,95,1],tank:[5,200,3,5,340,36,1],truck:[6,50,3,5,290,6,4],infantry:[8,12,1.4,2,185,4,3],boat:[9,80,3,7,355,8,4],hq:[10,200,9,17],hangar:[11,150,7,22],bridge:[12,150,4,10],target:[13,40,6,5]}
const dist=(a,b)=>hyp(a.x-b.x,a.y-b.y,a.z-b.z)
// One spare of each visible model key. Spread the specific sortie's mesh
// work over menu ticks. Never advance a spawn, seed or target to warm it.
const staged=[], rosters=[[],[12,9,29,6,26,8],[12,6,26,5,25,4,24,3,23,8,2],[12,1,4,24,10,11,3,23,5,25,8,6,26],[12,13]]
let warmAt=-1
export function stageModels(f){
 if(!canvas.painted||f.scene==='fly'||f.scene==='pause'||time.now<warmAt)return
 const roster=rosters[f.mission];if(!roster)return
 for(let type of roster){if(staged[type])continue
  staged[type]=spawn({hostile:{type,fitted:fitMask(type)},passable:true,at:[3,0,0,0],rotation:[0,0,0]})
  warmAt=time.now+.1;return
 }
}
function model(type,x,y,z,yaw=0){let t=staged[type]
 const livery=Math.abs(Math.round(Math.sin(x*17+z*3)*731))%4
 if(t){staged[type]=null;t.hostile.livery=livery;t.hostile.fitted=fitMask(type);t.at=[1,x,y,z];t.rotation.y=yaw;return t}
 return spawn({at:[1,x,y,z],rotation:[0,yaw,0],passable:true,...(type?{hostile:{type,livery,fitted:fitMask(type)}}:{hawk:true,size:[1.6,1.6,1.6]})})}
export function add(f,kind,x,z,opts={}){
 let [k,hp,h,r,range,power,count]=spec[kind],base=k===12?0:ground(x,z),yaw=opts.yaw??(opts.convoy?Math.PI:0)
 let u={kind,k,x,y:base+h,z,bx:x,bz:z,base,h,hp,r,range,power,count,main:false,dead:false,name:kind==='truck'?'TECH':kind.toUpperCase(),yaw,angle:yaw,state:'idle',sense:0,seen:0,next:0,burst:0,charge:0,smoke:0,vx:0,vy:0,vz:0,phase:rand()*6.28,...opts}
 u.maxHp=u.hp;u.body=model(u.bail?15:k,x,k?base:u.y,z,yaw)
 if(k===9)u.body.seafoam=0
 if(k>=3&&k<=6||k===9)u.turret=model(k+20,x,base+2.5,z,yaw)
 prepare(f,u)
 f.units.push(u);return u
}
export function clear(f){for(let o of shots)destroy(o.t);reset();shots.length=0
 if(!f)return
 for(let u of f.units||[]){finish(u);if(u.body)destroy(u.body);if(u.turret)destroy(u.turret)}
 Object.assign(f,{units:[],incoming:[],samDisabled:false,target:null,lock:0,samLock:0,cannonAt:0,ordAt:0,decoy:0,smokeAt:0,clickAt:0,samRadio:false})}
function message(f,text){f.message=text;f.note=f.elapsed+1.65}
function damage(f,u,p,round){if(u.dead)return;u.d??=dist(f.a,u)
 // Cannon vs armour: tank/HQ shrug it off, rockets/missiles matter.
 if(round&&round.k===0&&!round.enemy)p=Math.max(1,Math.round(p*({5:.3,10:.4,11:.5,3:.6,4:.6,9:.7,0:.8}[u.k]??.95)))
 f.plateHit=round?.k===0&&!round.enemy&&[3,4,5,10,11].includes(u.k)
 u.hp=Math.max(0,u.hp-p);f.hit=f.elapsed+.19;f.struckUnit=u;u.flash=f.hit;contact(f,u,round);if(!(f.elapsed<f.tickAt)){audio.cue('click',f);f.tickAt=f.elapsed+.067}u.seen=f.elapsed+6;u.evade=f.elapsed+2;if(u.k!==4&&f.elapsed>(u.flinchAt||0)){u.flinchAt=f.elapsed+1.4;u.suppressUntil=f.elapsed+1.2;if(u.state==='alert')u.next=Math.max(u.next||f.elapsed,f.elapsed+.3)}if(u.range&&u.state!=='alert'){u.state='alert';u.next=Math.min(u.next||f.elapsed,f.elapsed+.35)}for(let v of f.units)if(v!==u&&v.range&&!v.dead&&v.state==='idle'&&dist(u,v)<([3,4,1].includes(v.k)?300:200)){v.state='suspicious';v.next=Math.min(v.next||f.elapsed+9,f.elapsed+.8);v.seen=f.elapsed+5}if(u.hp<u.maxHp*.6&&[5,6,9].includes(u.k)&&!(u.coverUntil>f.elapsed))seekCover(f,u)
 if(u.hp){audio.cue?.('impact',f,u.d);return}
 finish(u);u.dead=true;f.killAt=f.hit=u.flash=f.elapsed+.45;destroy(u.body);if(u.turret)destroy(u.turret);u.turret=null
 u.body=[8,13].includes(u.k)?null:model(7,u.x,u.k===9?-4.4:ground(u.x,u.z),u.z,u.yaw)
 if(u.k===0)u.base=ground(u.x,u.z)
 if(u.body&&u.r>8)u.body.size=[u.r*.2,2,u.r*.2]
 blast(u.x,u.y,u.z,Math.max(12,u.r*2.5),u.k===2&&!!f.chain);cookoff(u);if(u.body)scorch(u.x,u.z,Math.min(40,u.r*3.25));u.burn=f.elapsed+24
 if(dist(f.a,u)<22&&f.hp>0)f.hp=Math.max(1,f.hp-Math.round(26*(1-dist(f.a,u)/22)))
 audio.cue?.('blast',f,u.d);let points=u.bail?0:u.main?500:150;if(!u.bail){f.kills++;f.score+=points;report(f,u.name,points)
 // Optional chain/style ledger (award.js): base points above are the
 // whole rank story; these bonuses never touch f.score. No round =
 // splash/ignite kill. One tag per kill, best story wins.
 let kd=dist(f.a,u),style=u.k===0?'DUELIST':!round?'CHAIN REACTION':kd>=400?'LONG SHOT':f.alt<=28&&f.speed>=28?'LOW PASS':kd<=85?'POINT BLANK':null
 award(f,{kind:'kill',label:u.name,base:points,chain:true,style,stylePoints:style==='DUELIST'?100:50,x:u.x,y:u.y,z:u.z})}
 if(f.target===u){f.lock=0;f.target=null}
 if(u.k===12){message(f,'BRIDGE DOWN');page.moment('Cut the river crossing',10,8)}
 if(u.k===1){page.moment('Radar down. The valley went quiet.',10,8);f.samDisabled=true;message(f,'RADAR DOWN • SAM OFFLINE')}
 if(u.k===2&&!f.chain){f.chain=true;page.moment('One hit lit up the whole depot',10,8)}
 if(u.convoy&&!f.units.some(v=>v.convoy&&!v.dead))page.moment('Stopped them before town',10,8)
 if(u.kind==='boat'&&f.mission===1&&!f.units.some(v=>v.kind==='boat'&&!v.dead))page.moment('The harbour is clear',10,8)
 if(u.k===2)for(let v of f.units){if(v.k===2&&!v.dead&&!v.ignite&&dist(u,v)<48)v.ignite=f.elapsed+.3+dist(u,v)*.014;else if(!v.dead&&v!==u&&v.k!==12&&dist(u,v)<22)damage(f,v,45)}
 // Crew bails after the blast clears; convoy scatters into lanes.
 if([5,6].includes(u.k))u.bailAt=f.elapsed+.75
 if(u.convoy){let j=0;for(let v of f.units)if(v.convoy&&!v.dead){v.scatterUntil=f.elapsed+3.4;v.lane=j%2?13:-13;v.scatterSpd=j%2?.86:1.14;j++;v.state='suspicious';v.next=Math.min(v.next,f.elapsed+.8);v.seen=f.elapsed+5;if((v.z<u.z&&u.z-v.z<60)||(v.x>u.x&&v.x-u.x<60))v.brakeUntil=f.elapsed+.65}}
}
// Segment vs every solid AABB: town obstacles plus terrain.solids
// (lighthouse, dam, Camp Viper walls/towers, harbour). Town flag marks
// the only blocks that carry a civilian penalty.
const blockers=[...(terrain.obstacles||[]).map(o=>(o.town=true,o)),...(terrain.solids||[])]
// Camp Viper HQ/hangar are live units, not terrain: rebuild their AABBs
// each combat tick so they block LOS and rounds while standing, and stop
// blocking once levelled. Mesh footprints: HQ 31x23, hangar 43x34.
// Conservative contiguous groups preserve Muse's exact first-blocker
// order. Most 4 m projectile steps miss every static group outright.
const groups=[]
for(let start=0;start<blockers.length;){
 const end=start<terrain.obstacles.length?Math.min(start+10,terrain.obstacles.length):Math.min(start+4,blockers.length)
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,h=-Infinity
 for(let j=start;j<end;j++){let o=blockers[j];l=Math.min(l,o.x-o.w*.5);r=Math.max(r,o.x+o.w*.5);b=Math.min(b,o.z-o.d*.5);t=Math.max(t,o.z+o.d*.5);h=Math.max(h,o.h)}
 groups.push({l,r,b,t,h,start,end});start=end
}
let unitBlockers=[]
function refreshBlockers(f){unitBlockers.length=0
 for(let u of f.units||[])if(!u.dead&&(u.k===10||u.k===11))unitBlockers.push({x:u.x,z:u.z,w:u.k===10?31:43,d:u.k===10?23:34,h:u.base+(u.k===10?18:15),unit:u})}
function building(a,b,except){if(Math.min(a.y,b.y)>85)return null
 const loX=Math.min(a.x,b.x)-.000001,hiX=Math.max(a.x,b.x)+.000001,loZ=Math.min(a.z,b.z)-.000001,hiZ=Math.max(a.z,b.z)+.000001,low=Math.min(a.y,b.y)
 for(let i=0;i<=groups.length;i++){
  let g=groups[i];if(g&&(low>g.h||loX>g.r||hiX<g.l||loZ>g.t||hiZ<g.b))continue
  let list=g?blockers:unitBlockers,end=g?g.end:list.length
  for(let j=g?g.start:0;j<end;j++){let o=list[j];if(o.unit&&o.unit===except)continue
 if(Math.min(a.y,b.y)>o.h||Math.abs(a.x-o.x)>Math.abs(b.x-a.x)+o.w*.5||Math.abs(a.z-o.z)>Math.abs(b.z-a.z)+o.d*.5)continue
 let x=(o.x-o.w*.5-a.x)/(b.x-a.x||1e-7),X=(o.x+o.w*.5-a.x)/(b.x-a.x||1e-7),z=(o.z-o.d*.5-a.z)/(b.z-a.z||1e-7),Z=(o.z+o.d*.5-a.z)/(b.z-a.z||1e-7),lo=Math.max(0,Math.min(x,X),Math.min(z,Z)),hi=Math.min(1,Math.max(x,X),Math.max(z,Z))
 if(lo<=hi&&a.y+(b.y-a.y)*(a.y>b.y?hi:lo)<=o.h)return o
 }}return null}
function seekCover(f,u){let a=f.a,best=null,bd=95
 for(let o of blockers){if(o.w>40||o.d>40)continue;let d=hyp(o.x-u.x,o.z-u.z);if(d<bd){bd=d;best=o}}
 u.coverSide=rand()<.5?-1:1
 if(best){let dx=best.x-a.x,dz=best.z-a.z,d=hyp(dx,dz)||1,pad=hyp(best.w,best.d)/2+7
  u.coverX=best.x+dx/d*pad;u.coverZ=best.z+dz/d*pad
  for(let j=0;j<3&&blockers.some(o=>Math.abs(u.coverX-o.x)<o.w/2+4&&Math.abs(u.coverZ-o.z)<o.d/2+4);j++){u.coverX+=dx/d*10;u.coverZ+=dz/d*10}}
 else{let dx=u.x-a.x,dz=u.z-a.z,d=hyp(dx,dz)||1
  u.coverX=u.x+(dx/d*.4-dz/d*u.coverSide)*38;u.coverZ=u.z+(dz/d*.4+dx/d*u.coverSide)*38}
 u.coverUntil=f.elapsed+3}
function visible(u,a){if(building(u,a,u))return false
 for(let j=1,n=Math.ceil(u.d/11);j<n;j++){let q=j/n;if(ground(u.x+(a.x-u.x)*q,u.z+(a.z-u.z)*q)>u.y+(a.y-u.y)*q)return false}return true}
function aim(o,x,y,z){let d=hyp(x,y,z)||1;o.dx=x/d;o.dy=y/d;o.dz=z/d}
function fire(a,x,y,z,k,p,enemy,lock,range){let w=enemy?k===3?5.2:k?4.2:3.15:k?2.05:1.72
 let o={x:a.x,y:a.y,z:a.z,t:piece(k===3?13:enemy?(k===2?16:2):k?14:1,a.x,a.y,a.z,w,k?13:23),k,p,enemy,lock,left:range,speed:enemy?k===3?91:k?126:245:k===0?740:k===1?300:340,travel:0,trail:0}
 aim(o,x,y,z);shots.push(o)}
function countHit(f,o){if(o.counted)return;o.counted=true;f.shotsHit=(f.shotsHit||0)+1;let w=f.weaponStats?.[o.k];if(w)w[1]++}
function projectiles(dt,f){let a=f.a,now=f.elapsed;f.incoming.length=0
 advance(dt,f);drift(f);f.shell=false
 for(let j=shots.length-1;j>=0;j--){let o=shots[j],target=o.lock,hit=false
 if(o.divert)target=o.divert
 if(target&&!target.dead){let wx=target.x-o.x,wy=target.y-o.y,wz=target.z-o.z,wd=hyp(wx,wy,wz)||1,turn=Math.min(1,dt*(o.enemy?1.9:3.2));aim(o,o.dx+(wx/wd-o.dx)*turn,o.dy+(wy/wd-o.dy)*turn,o.dz+(wz/wd-o.dz)*turn)}
 let ds=Math.min(o.left,o.speed*dt),n=Math.ceil(ds/4)
 for(let l=0;l<n&&!hit;l++){
 let prev={x:o.x,y:o.y,z:o.z};o.x+=o.dx*ds/n;o.y+=o.dy*ds/n;o.z+=o.dz*ds/n;o.left-=ds/n
 let house=building(prev,o);o.floor=ground(o.x,o.z);o.surface=o.y<=o.floor;hit=!!house||o.surface||o.left<.001;o.house=!!house
 if(house?.unit&&!o.enemy){damage(f,house.unit,o.p,o);o.direct=true;countHit(f,o);o.killed=house.unit.dead
  if(o.k===1||o.k===2)for(let v of f.units)if(!v.dead&&v!==house.unit&&dist(v,o)<=(o.k===1?14:10)&&!o.counted){countHit(f,o)}for(let v of f.units)if(!v.dead&&v!==house.unit&&dist(v,o)<=(o.k===1?14:10)&&!building(o,v,v))damage(f,v,Math.round((o.k===1?50:40)*(1-dist(v,o)/(o.k===1?14:10))))}
 if(house&&house.town&&!o.enemy){if(!f.struck)f.struck=new Set();if(!f.struck.has(house)){f.struck.add(house);f.score-=400;f.civilian++;breakChain(f);report(f,'CIVILIAN',-400);message(f,'CIVILIAN HIT -400')}}
 if(o.enemy){if(o.divert&&dist(o,o.divert)<5)hit=true
 if(o.p>0&&!house&&dist(o,a)<4.6){hit=true;f.hp=Math.max(0,f.hp-o.p);f.hurt=now+2;f.impactAt=now;f.force=o.k?1:.48;f.bearing=Math.atan2(o.dx,o.dz);audio.cue?.('hit',f);haptic('heavy')}}
 else if(!house){let direct=null
 for(let u of f.units){if(u.dead)continue
 if(o.k===2&&target===u&&dist(o,u)<u.r+4){direct=u;hit=true;break}
 if(Math.abs(o.x-u.x)>u.r+1)continue
 if(u.k===12?Math.abs(o.z-u.z)<67&&(o.y<.4||o.y<14&&Math.abs(o.x-u.x)>8||o.y>12&&o.y<14&&Math.abs(o.z-u.z)<3):u.k===1?Math.abs(o.y-u.y)<21&&hyp(o.x-u.x,o.z-u.z)<9:dist(o,u)<=u.r+.6){direct=u;hit=true;break}}
 if(direct){damage(f,direct,o.p,o);o.direct=true;countHit(f,o);o.killed=direct.dead}
 if(hit&&(o.k===1||o.k===2)){for(let v of f.units)if(!v.dead&&v!==direct&&dist(v,o)<=(o.k===1?14:10)&&!o.counted){countHit(f,o)}for(let v of f.units)if(!v.dead&&v!==direct&&dist(v,o)<=(o.k===1?14:10)&&!building(o,v,v))damage(f,v,Math.round((o.k===1?50:40)*(1-dist(v,o)/(o.k===1?14:10))))}
 }}
 if(hit){if(!o.enemy&&!o.direct&&o.house)contact(f,null,o,o.k!==0)
 if(o.k&&!o.killed){let s=o.k===3?8:o.k===1?14:17
 if(dist(o,a)>2){blast(o.x,o.y,o.z,s);audio.cue('blast',f,dist(o,a),1,o)}
 if(!o.house&&o.y-o.floor<16)scorch(o.x,o.z,s*1.84)
 }else if(!o.k&&!o.direct&&(!o.house||o.enemy)&&(o.surface||o.house))impact(o.x,o.y,o.z,o.house)
 destroy(o.t);shots.splice(j,1);continue}
 if(o.k===3)f.shell=true
 if(o.enemy&&o.lock)f.incoming.push(o)
 o.t.at=[1,o.x,o.y,o.z];o.t.rotation=[Math.asin(o.dy),Math.atan2(-o.dx,-o.dz),0]
 if(o.k===1||o.k===2){o.travel+=ds;trail(o,ds)}
 }}
function move(dt,f,u){let x=u.x,y=u.y,z=u.z,t=f.elapsed
 if(u.convoy&&f.convoyGo){if(z< -930&&f.units.some(b=>b.kind==='bridge'&&b.dead)&&z> -1010){u.state='alert';return}let spd=(f.units.some(v=>v.convoy&&v.dead)?13.5:9.5)*(u.scatterUntil>t?(u.scatterSpd||1):1);if(u.brakeUntil>t)spd*=.32;let laneGoal=u.scatterUntil>t&&(z<-720||z>=-650)?u.lane||0:0;u.laneNow=(u.laneNow||0)+Math.max(-7*dt,Math.min(7*dt,laneGoal-(u.laneNow||0)));if(z<-650){u.z=Math.min(-650,z+spd*dt);u.x=u.bx+u.laneNow;u.yaw=Math.PI}else{u.x=Math.max(285,x-spd*dt);u.z=-650+u.laneNow;u.yaw=Math.PI/2}}
 else if(!u.k){let axis0=u.axis??(u.axis=Math.atan2(f.a.x-u.bx,f.a.z-u.bz));if(shots.some(o=>o.lock===u))u.evade=t+1.2
 u.orbitDir??=(u.phase>3.14?1:-1);u.axis+=(u.evade>t?.11:.055)*u.orbitDir*dt;let rr=u.hp<u.maxHp*.4?320:225+35*Math.sin(t*.13),gx=f.a.x+Math.sin(u.axis)*rr,gz=f.a.z+Math.cos(u.axis)*rr;u.bx+=Math.max(-14*dt,Math.min(14*dt,gx-u.bx));u.bz+=Math.max(-14*dt,Math.min(14*dt,gz-u.bz))
 if(u.hp<u.maxHp*.4&&u.d<300){let dx=u.x-f.a.x,dz=u.z-f.a.z,d=hyp(dx,dz)||1;u.bx+=dx/d*dt*16;u.bz+=dz/d*dt*16}u.bx=Math.max(250,Math.min(1600,u.bx));u.bz=Math.max(-1750,Math.min(-450,u.bz));let w=u.evade>t?1.38:.66;u.phase=(u.phase||0)+w*dt;let p=u.phase
 let axis=u.axis??(u.axis=Math.atan2(f.a.x-u.bx,f.a.z-u.bz)),c=Math.cos(axis),s=Math.sin(axis),side=Math.sin(p)*55,depth=Math.sin(p*2)*18
 u.x=u.bx+c*side+s*depth;u.z=u.bz-s*side+c*depth;u.y=Math.max(ground(u.x,u.z)+29,u.base+u.h+13*Math.sin(p*1.5));u.yaw=u.angle;u.body.rotation.z=Math.cos(p)*w*.21}
 else if(u.k===5&&u.coverX!=null){if(t<u.coverUntil){let dx=u.coverX-x,dz=u.coverZ-z,d=hyp(dx,dz);if(d>2){let s=Math.min(6.5,d/dt);u.x+=dx/d*s*dt;u.z+=dz/d*s*dt;u.yaw=Math.atan2(-dx,-dz)}}else u.coverX=null}
 else if(u.k===9){if(u.coverX!=null&&t<u.coverUntil){let dx=u.coverX-u.bx,dz=u.coverZ-u.bz,d=hyp(dx,dz)||1;u.bx+=dx/d*Math.min(d,7*dt);u.bz+=dz/d*Math.min(d,7*dt)}let p=t*.198+u.phase;u.z=u.bz+Math.sin(p)*28;u.x=u.bx+(1-Math.cos(p))*8;u.yaw=Math.atan2(-8*Math.sin(p),-28*Math.cos(p))}
 else if(u.k===6&&!u.convoy){let street=u.bx===170,r=street?26:13,p=t*(street?.31:.43)+u.phase,v=Math.sin(p)*r
 if(u.coverX!=null&&(t<u.coverUntil||t<u.seen)){let dx=u.coverX-x,dz=u.coverZ-z,d=hyp(dx,dz);if(d>2){let s=Math.min(14.5,d/dt);u.x+=dx/d*s*dt;u.z+=dz/d*s*dt;u.yaw=Math.atan2(-dx,-dz)}}
 else if(u.coverX!=null){u.rx=u.x;u.rz=u.z;u.rejoin=t+1.6;u.coverX=null}
 else{let px=u.bx+(street?0:v),pz=u.bz+(street?v:0);u.yaw=(street?0:Math.PI/2)+(Math.cos(p)>0?Math.PI:0)
  if(u.rejoin>t){let q=1-(u.rejoin-t)/1.6;q*=q*(3-2*q);u.x=u.rx+(px-u.rx)*q;u.z=u.rz+(pz-u.rz)*q}else{u.x=px;u.z=pz}}}
 else if(u.k===1){u.body.rotation.y=t*.7;u.vx=u.vy=u.vz=0;return}
 else if(u.k===8&&!u.bail&&!(u.coverUntil>t)){let p=t*.16+u.phase
  u.x=u.bx+Math.sin(p)*9;u.z=u.bz+Math.cos(p*.83)*7;u.yaw=Math.atan2(-Math.cos(p)*9,Math.sin(p*.83)*5.8)
  u.base=ground(u.x,u.z);u.y=u.base+u.h;u.body.at=[1,u.x,u.base,u.z];u.body.rotation.y=u.yaw;if(!(u.seen>t))u.angle=u.yaw
  u.vx=(u.x-x)/dt;u.vy=0;u.vz=(u.z-z)/dt;return}
 else if(u.k===8&&(u.bailUntil>t||u.coverUntil>t)){let dx=u.x-f.a.x,dz=u.z-f.a.z,d=hyp(dx,dz)||1,px=-dz/d*(u.coverSide||1),pz=dx/d*(u.coverSide||1);u.x+=(dx/d*4.6+px*3.4)*dt;u.z+=(dz/d*4.6+pz*3.4)*dt;u.yaw=Math.atan2(-(dx/d*4.6+px*3.4),-(dz/d*4.6+pz*3.4));u.base=ground(u.x,u.z);u.y=u.base+u.h;u.body.at=[1,u.x,u.base,u.z];u.body.rotation.y=u.yaw;u.vx=(u.x-x)/dt;u.vy=0;u.vz=(u.z-z)/dt;return}
 else return
 if(u.k){u.base=u.convoy?0:ground(u.x,u.z);u.y=u.base+u.h}
 u.vx=(u.x-x)/dt;u.vy=(u.y-y)/dt;u.vz=(u.z-z)/dt;if(Math.abs(u.x-x)+Math.abs(u.z-z)>.001)u.movedAt=t
 u.body.at=[1,u.x,u.k?u.base:u.y,u.z];u.body.rotation.y=u.yaw
 if(u.k===9)u.body.seafoam=Math.min(1,hyp(u.vx,u.vz)*.17)
 if(u.turret)u.turret.at=[1,u.x,u.base+2.5,u.z]}
function think(dt,f,u){let a=f.a,t=f.elapsed,sam=u.k===4,diff=f.settings.difficulty
 if(!f.active||f.mission===4||!u.range||sam&&f.samDisabled)return
 if(u.d>u.range){u.charge=Math.max(0,(u.charge||0)-dt*.5);u.can=false;if(t>u.seen&&u.state!=='idle'){u.state=u.state==='alert'?'suspicious':'idle';u.seen=t+4;u.alerted=false}return}
 if(t>=u.sense){u.sense=t+.15+rand()*.1;u.can=visible(u,a)
 if(u.can){if(u.state==='idle'){u.state='suspicious';u.next=t+[2.6,1.8,1][diff]*(sam?1:(.65+.85*Math.min(1,u.d/(u.range||1)))*(f.alt<25&&f.speed>25?1.35:1))}
 if(t>=u.next&&u.state==='suspicious')for(let v of f.units)if(v.state==='idle'&&dist(u,v)<200){v.state='suspicious';v.next=t+.8}
 u.seen=t+5}else if(t>u.seen)u.state='idle'}
 if(!u.can){u.charge=Math.max(0,(u.charge||0)-dt*.5);return}
 let x=a.x-u.x,y=a.y-u.y,z=a.z-u.z,da=Math.atan2(-x,-z)-u.angle;da=Math.atan2(Math.sin(da),Math.cos(da));let limit=dt*(u.k===5?.98:u.k===8?3.4:2.15);u.angle+=Math.max(-limit,Math.min(limit,da));if(u.turret)u.turret.rotation.y=u.angle;if((u.k===3||u.k===4)&&u.body.hostile?.fitted)u.body.rotation.y=u.angle;if(u.k===8){u.yaw=u.angle;u.body.rotation.y=u.angle}
 if(t<u.next||Math.abs(da)>.21)return
 u.state=u.evade>t?'evasive':'alert'
 if(sam){for(let v of f.units)if(v.k===3&&!v.dead&&dist(u,v)<420&&v.state==='idle'){v.state='suspicious';v.next=Math.min(v.next||t+9,t+.5);v.seen=t+5}u.charge+=dt/[3,2.3,1.65][diff];f.samLock=Math.max(f.samLock,Math.min(1,u.charge));if(u.charge<1)return;u.charge=0;audio.hostile(f,u)}
 let tank=u.k===5,spd=hyp(f.vx||0,f.vz||0,(f.vy||0)*.6),spread=(1+Math.min(1.1,spd/28))*[.029,.019,.012][diff]*u.d*(tank?.8:1)*(t<(u.suppressUntil||0)?1.6:1),err=()=>spread*(rand()*2-1),lead=u.d/(tank?91:245)*(.82+.24*rand())
 if(tank){f.tankUntil=t+.65;audio.hostile(f,u)}
 else if(!sam&&t>=(u.sndAt||0)){u.sndAt=t+.34;audio.hostile(f,u)}
 u.sentAt=t
 // Gunfire alerts the neighbourhood: idle allies within 200 m go
 // suspicious and start their own reaction clock.
 if(!u.alerted){u.alerted=true;for(let v of f.units)if(v!==u&&v.state==='idle'&&v.range&&dist(u,v)<200){v.state='suspicious';v.next=Math.min(v.next||t+9,t+.8);v.seen=t+5}}
 exhaust(u,sam?1:0,sam?10:tank?8:4.6)
 let mz={x:u.x-Math.sin(u.angle)*({3:3.5,4:2.5,5:3.4,6:2.2,9:3.2}[u.k]||1.2),y:u.base+({3:5.2,4:5.8,5:2.6,6:3,9:3.4,0:0}[u.k]??u.h),z:u.z-Math.cos(u.angle)*({3:3.5,4:2.5,5:3.4,6:2.2,9:3.2}[u.k]||1.2)};if(!u.k)mz.y=u.y-1
 fire(mz,x+err()+(f.vx||0)*lead,y+err()+f.vy*lead,z+err()+(f.vz||0)*lead,sam?2:tank?3:0,Math.round(u.power*[.55,1,1.25][diff]),true,sam?a:null,u.d+(sam?365:120))
 u.burst++;u.next=t+.14;if(u.burst>=u.count){u.burst=0;u.next=t+(sam?5:u.k===5?4:2.9)*[1.2,1,.82][diff]}}
export function combat(dt,f,i){if(!f.units||dt<=0)return
 refreshBlockers(f)
 let t=f.elapsed,a=f.a,c=Math.cos(f.viewPitch),dx=-Math.sin(f.viewYaw)*c,dy=Math.sin(f.viewPitch),dz=-Math.cos(f.viewYaw)*c,focus=null,best=99,hold=i.lock||i.ord&&f.weapon==='MSL'
 f.samLock=0
 if(i.flare&&!f.flares&&t>=(f.clickAt||0)){message(f,'FLARES EMPTY');f.clickAt=t+.8;audio.cue?.('click',f)}
 if(i.flare&&f.flares&&t>=(f.flareAt||0)){f.flareAt=t+2.5;f.flares--;f.decoy=t+3;audio.cue('flare',f);f.decoys=[counter(f,-1),counter(f,1)]
 // Flares are a chance, not a delete key: 70% divert, only while the
 // missile is still >60 m out. Pop late and it keeps coming.
 // Read-only feedback for this release. Never infer a successful break
 // from the flare animation: only the actual seeker roll counts.
 f.flareReport=shots.some(o=>o.enemy&&o.lock&&dist(o,a)>60)?'TRACK HELD':shots.some(o=>o.enemy&&o.lock)?'TOO CLOSE':'FLARES OUT'
 for(let o of shots)if(o.enemy&&o.lock&&dist(o,a)>60&&rand()<.7){o.lock=null;o.divert=f.decoys[o.x<a.x?0:1];o.left=Math.min(o.left,dist(o,a)+70);o.p=0;f.spoof=t+1.3}}
 vent(f)
 for(let u of f.units){if(u.bail&&u.bailUntil&&t>u.bailUntil&&!u.dead){u.dead=true;if(u.body)destroy(u.body);u.body=null;continue}if(u.ignite&&t>=u.ignite&&!u.dead)damage(f,u,u.hp)
 if(u.bailAt&&t>=u.bailAt){u.bailAt=0;for(let j=0;j<(u.k===5?3:2);j++){let side=j%2?1:-1,sn=Math.sin(u.yaw),cs=Math.cos(u.yaw)
  let b=add(f,'infantry',u.x+cs*side*6.5+sn*(3+j*2),u.z-sn*side*6.5+cs*(3+j*2),{bail:true,range:0,name:'CREW',yaw:u.yaw})
  b.bailUntil=t+5;b.coverSide=side;b.state='evasive'}}
 if(u.dead||u.ignite||u.hp<u.maxHp*.6)burn(u,t)
 if(u.dead)continue
 move(dt,f,u);u.d=dist(a,u);think(dt,f,u)
 if(u.d>800||u.bail)continue
 if(hold&&f.weapon==='MSL'&&shots.some(o=>o.lock===u)&&shots.reduce((p,o)=>p+(o.lock===u?o.p:0),0)>=u.hp)continue
 let cos=((u.x-a.x)*dx+(u.y-a.y)*dy+(u.z-a.z)*dz)/(u.d||1);u.off=Math.acos(Math.min(1,Math.max(-1,cos)))
 let rank=u.off+u.d*.00004-(hold&&u===f.target?.065:0)-(u===f.objective?.045:0)+(u.k===12?.1:0)
 if(rank<best&&u.off<(hold?(f.preset===2?.46:.42):.21)){
 if(t<(u.visAt||0)?u.vis:(u.visAt=t+.12,u.vis=visible(u,a))){focus=u;best=rank}else if(hold&&u.main)f.blocked=t+.25}}
 f.target=focus;let lockValid=hold&&focus&&focus.d>=80&&focus.d<=650
 if(lockValid&&focus!==f.lockTarget){f.lock=Math.min(f.lock,.35);f.lockTarget=focus}
 f.lock=lockValid?Math.min(1,f.lock+dt/(0.75+focus.d/900)):Math.max(0,f.lock-dt*1.8);if(!f.lock){f.lockTarget=null;f.tone=false}
 f.ccip=null;if(f.weapon==='RKT'){let prev={x:a.x,y:a.y,z:a.z};for(let s=10;s<800;s+=8){let p={x:a.x+dx*s,y:a.y+dy*s,z:a.z+dz*s};if(building(prev,p)||p.y<=ground(p.x,p.z)){f.ccip={x:p.x,y:Math.max(p.y,ground(p.x,p.z)),z:p.z};break}prev=p}}
 if(f.lock>=1&&!f.tone){f.tone=true;f.readyAt=t+.13}else if(f.lock<1)f.tone=false
 if(f.hp>0){let gun=i.fire&&!i.ord&&f.gun>0&&!f.hot
 if(gun&&t>=(f.cannonAt||0)-.00001){f.cannonAt=Math.max(t-.03,f.cannonAt||0)+.1;f.gun--;launch(0);for(let u of f.units)if(!u.dead&&u.range&&u.state==='idle'&&u.d<260){u.state='suspicious';u.next=Math.min(u.next||t+9,t+.9);u.seen=t+4}}
 f.heat=Math.min(1,Math.max(0,f.heat+dt*(gun?.25:-.36)));if(f.heat>=.99999)f.hot=true;else if(f.heat<.18)f.hot=false
 if(i.ord&&t>=(f.ordAt||0)-.00001){if(f.weapon==='RKT'&&f.rockets){launch(1);f.rockets--;f.ordAt=Math.max(t-.03,f.ordAt||0)+.25}
 else if(f.weapon==='MSL'&&f.missiles&&f.lock>=1&&t>=f.readyAt){launch(2);f.missiles--;f.lock=0;f.tone=false;f.ordAt=t+.85}
 else if(t>=(f.clickAt||0)&&(!focus||focus.d<80||focus.d>650||f.weapon==='RKT'||!f.missiles)){message(f,f.weapon==='RKT'||!f.missiles?'EMPTY':f.blocked>t?'MASKED • FLANK':!focus?'AIM AT DIAMOND':'LOCK • 80–650 M');f.clickAt=t+.8;audio.cue?.('click',f)}}}
 projectiles(dt,f);signals(f,visible)
 function launch(k){f.shotsFired=(f.shotsFired||0)+1;let w=f.weaponStats?.[k];if(w)w[0]++;let side=k?((k===2?f.missiles:f.rockets)%2?1.52:-1.52):0,b={x:a.x+dx*3+side*Math.cos(f.yaw),y:a.y+dy*3-.68,z:a.z+dz*3-side*Math.sin(f.yaw)},x=dx,y=dy,z=dz
 if(focus&&focus.off<(k?.125:f.preset===1?.175:.115)){let lead=focus.d/(k===2?340:k?300:740),lv=t-(focus.movedAt||0)<.12?1:0;x=focus.x-b.x+(focus.vx||0)*lead*lv;y=focus.y-b.y+(focus.vy||0)*lead*lv;z=focus.z-b.z+(focus.vz||0)*lead*lv}
 if(k)exhaust(b,Math.sign(side),1.26);else{f.muzzle=t+.068;exhaust(b,0,.69)}
 fire(b,x,y,z,k,[10,68,100][k],false,k===2?focus:null,[450,800,950][k]);audio.cue?.(['gun','rocket','launch'][k],f);f.shot=t+.07;f.recoil=t+.12;f.recoilK=k;f.railSide=Math.sign(side);haptic([5,16,30][k])}
}
