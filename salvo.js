import {lightGround,afterLight} from './look.js'
import {load} from './budget.js'
import {floor} from './coast.js'
import {metalCue} from './sound/mix.js'
const chips=[],charges=[]
const fx=[],scars=[],idle=[],spent=[],records=[]
// Keep vacant quads out of space 1. Park for a complete tick before reuse
// to avoid interpolation between unrelated explosions. The cap applies only
// to cached sprites: never stall or drop an effect because the cache is cold.
const store=3
function slot(space,x,y,z,k,w){return spawn({flare:{type:k,fade:1},at:[space,x,y,z],size:[w,w,w],rotation:[0,0,0],passable:true})}
function rent(k,x,y,z,w){let t=idle.pop();if(!t)return slot(1,x,y,z,k,w)
 t.flare.type=k;t.flare.fade=1;t.rotation=[0,0,0];t.size=[w,w,w];t.at=[1,x,y,z];return t}
function recycle(o){o.t.at.space=store;spent.push(o.t);o.t=null;records.push(o)}
let lastWarm=-1
export function warmEffects(f){
 if(spent.length){for(let t of spent){if(idle.length<164)idle.push(t);else destroy(t)}spent.length=0}
 if(!canvas.painted||f.scene==='fly'||f.scene==='pause'||time.now-lastWarm<.049)return
 lastWarm=time.now
 let goal=load.vr?74:110
 if(!fx.length&&idle.length<goal)for(let j=0;j<2;j++)idle.push(slot(store,0,0,0,3,1))
}
export function piece(type,x,y,z,w,d=w){if(type===1||type===2){w*=1.4;d*=1.18}else if(type===13||type===16){w*=1.28;d*=1.12}return spawn({flare:{type,fade:1},at:[1,x,y,z],size:[w,w,d],rotation:[0,0,0],passable:true})}
export function reset(){afterLight(1);for(let t of chips)destroy(t);chips.length=charges.length=0;for(let o of fx)recycle(o);for(let t of scars)destroy(t);fx.length=scars.length=0}
const dial=()=>load.fx
function bright(k){return k===11||k===12||k===23||k===15||k===17||k===18||k===20||k===21||k===24}
function puff(k,x,y,z,s,life,vx=0,vy=0,vz=0,tall=1,priority=false){
 let cap=load.vr?Math.round(32+72*dial()):Math.round(50+112*dial())
 if(fx.length>=cap-(priority?0:18)){if(!priority)return;let j=fx.findIndex(o=>!o.pri&&(o.k===3||o.k===5||o.k===22||o.k===6));if(j<0)j=fx.findIndex(o=>!o.pri);if(j<0)return;recycle(fx[j]);fx.splice(j,1)}
 if(!priority&&mainCamera&&((x-mainCamera.at.x)**2+(z-mainCamera.at.z)**2>1440000))return
 const t=rent(k,x,y,z,s*.52);if(k===18){let v=Math.hypot(vx,vz);t.rotation=[Math.atan2(vy,v),Math.atan2(-vx,-vz),0]}
 if(me.reduceFlashing&&bright(k))t.flare.fade=.27
 let o=records.pop()||{};o.k=k;o.t=t;o.s=s;o.life=life;o.x=x;o.y=y;o.z=z;o.vx=vx;o.vy=vy;o.vz=vz;o.tall=tall;o.age=0;o.pri=priority
 fx.push(o);return t
}
export function advance(dt,f){afterLight(dt);
 for(let j=chips.length-1;j>=0;j--){let t=chips[j];t.spall.age+=dt;if(t.spall.age>1.03){destroy(t);chips.splice(j,1)}}
 for(let j=charges.length-1;j>=0;j--){let c=charges[j];if((c.wait-=dt)<=0){charges.splice(j,1);ignite(c,f)}}
 for(let i=fx.length-1;i>=0;i--){let o=fx[i],q=(o.age+=dt)/o.life,t=o.t,k=o.k
 if(q>=1){recycle(o);fx.splice(i,1);continue}
 if(k===11||k===8||k===7||k===12||k===18||k===19)o.vy-=dt*(k===12?6:29)
 o.x+=dt*o.vx;o.y+=dt*o.vy;o.z+=dt*o.vz
}}
// Physics may advance twice per tick. Publish just the final pose and fade.
export function presentEffects(){let quiet=me.reduceFlashing
 for(let i=fx.length-1;i>=0;i--){let o=fx[i];if(!o.age)continue
 let t=o.t,k=o.k,q=o.age/o.life,p=t.at;p.x=o.x;p.y=o.y;p.z=o.z
 if(k===18){
  let v=Math.hypot(o.vx,o.vz);t.rotation.x=Math.atan2(o.vy,v)
  let w=o.s*(1-.48*q);t.size=[w,w,w+Math.hypot(v,o.vy)*.175]
 }else{
  let w=o.s*(k===9?.24+.76*Math.sqrt(q):k===20||k===21||k===24?.28+.75*Math.sqrt(Math.min(1,2*q)):k===15||k===17?.91+.29*q:k===4?.48+.6*Math.sin(Math.PI*q):k===19?.34+1.03*Math.sqrt(q):k===22?.51+.57*q:k>=11?1-.28*q:.56+.77*q)
  t.size=[w,w*o.tall,w]
 }
 let fade=k===12?Math.min(1,(1-q)*3):k===15||k===17?(1-q)*(1-q*.54):k===20||k===21||k===24?1-q:k===9?(1-q)*(1-q*.35):1-q*q
 t.flare.fade=fade*(quiet&&bright(k)?.27:1)
}}
export function scorch(x,z,s){let y=floor(x,z);if(y<=-4.95)return
 if(scars.length>=56)destroy(scars.shift());let t=piece(10,x,y+.16,z,s*1.18);scars.push(t)
 t.rotation=[Math.atan((floor(x,z-2)-floor(x,z+2))*.25),0,Math.atan((floor(x+2,z)-floor(x-2,z))*.25)]
}
export function blast(x,y,z,s,linked=false){
 lightGround(x,y,z,s)
 let wet=floor(x,z)<=-4.95&&y<7
 if(wet)for(let i=0;i<8*dial();i++){let a=i*2.4,v=9+i;puff(8,x,-4.7,z,4.9,1.19,v*Math.cos(a),18+i*.72,v*Math.sin(a),2.6)}
 let shock=puff(9,x,wet?-4.48:y+.27,z,s*4.65,.62,0,1,0,1,true);if(shock&&!wet&&Math.abs(y-floor(x,z))<4){
  let h=s*1.36
  shock.rotation=[Math.atan((floor(x,z-h)-floor(x,z+h))/(2*h)),0,Math.atan((floor(x+h,z)-floor(x-h,z))/(2*h))]
 }
 puff(linked?24:20,x,y,z,s*2.12,.52,0,s*.82,0,1.08,true)
 puff(3,x,y+s*.41,z,s*1.1,4.1,1.7,9.5,0,1.42,true)
 // Paired star fragments with short trails. Cosmetic velocities do not draw
 // extra numbers from the combat random stream.
 for(let i=0;i<Math.floor(dial()*6);i++){
 let a=i*2.4+x*.21,v=s*(1.35+i*.12);puff(18,x,y,z,1.16,.54+.09*i,v*Math.cos(a),v*.75,v*Math.sin(a),1.9)
 }
 for(let i=0;i<9*dial();i++){let dx=Math.sin(i*2.4),dz=Math.cos(i*2.4),v=s*(.5+Math.random());puff(i%3===2?3:21,x+dx*s*.36,y+v*.32,z+dz*s*.36,s*(.62+Math.random()*.5),i%3===2?2.67:.38+Math.random()*.3,dx*v*.82,v*1.08,dz*v*.82)}
 if(!wet&&Math.abs(y-floor(x,z))<5)for(let i=0;i<3*dial();i++){let a=i*2.4+x*.13;puff(19,x,y+.3,z,s*.72,.62,Math.cos(a)*s*.55,s*.62,Math.sin(a)*s*.55,.9)}
 impact(x,y,z,true)
}
// A visual point on the incoming face, not another hit test. Never
// alter the projectile, damage radius, cover, AI or combat RNG stream.
const metals=[2,2,2,1,1,1,2,0,0,4,3,2,1,2]
function scatter(kind,x,y,z,n,power,az,seed){
 if(chips.length>=Math.ceil(5+11*dial())||me.reduceMotion&&power<1)return
 const count=Math.min(9,Math.ceil(n*(.22+.78*dial())))
 chips.push(spawn({passable:true,at:[1,x,y,z],spall:{kind,count,power,age:0,seed:seed&65535,normal:az,ground:floor(x,z)-y}}))
}
export function contact(f,u,o,extra=false){
 const k=u?u.k:-1,m=u?metals[k]:3
 if(!o||!m){impact(u.x,u.y,u.z,true);return}
 let az=Math.atan2(-o.dx,-o.dz),x=o.x,y=o.y,z=o.z
 if(k<0||k===10||k===11||k===12){
  // Back up one collision substep so chips start on the visible side.
  x-=4*o.dx;y-=4*o.dy;z-=4*o.dz
 }else{
  let radius=k===2?9.35:k===1?2.7:k===13?.55:k===9?5.4:k===0?3.4:3.05
  let angle=az-u.yaw,reach=radius*(1+Math.abs(Math.cos(angle))*(k===9?.68:k===0?.73:k===5?.35:0))
  x=u.x+Math.sin(az)*reach;z=u.z+Math.cos(az)*reach;y=u.y-o.dy*radius*.66
 }
 if(!extra)impact(x,y,z,true,m)
 scatter(m,x,y,z,o.k?9:5,o.k?1.78:1,az,Math.floor(f.elapsed*571)+k)
 if(m===4){for(let j of [-1,1])puff(8,x,-4.65,z,3.15,.63,Math.cos(az)*j*6,13,-Math.sin(az)*j*6,2.6)}
 if(m===3||k===5)puff(m===3?7:19,x,y-1,z,m===3?5.7:3.9,.48,-o.dx*5,3,-o.dz*5,1.18)
 metalCue(f,m,Math.hypot(f.a.x-x,f.a.y-y,f.a.z-z),!!o.k)
}
// Cosmetics only: no blast(), damage, impulse, new score or chain triggers.
export function cookoff(u){
 if(![0,2,3,4,5,6,9,11].includes(u.k)||charges.length>=10)return
 let air=u.k===0,sea=u.k===9,fuel=u.k===2,s=fuel?18:air||sea||u.k===11?12:9
 for(let j=0;j<((fuel||u.k===4)&&dial()>.38?2:1);j++){
  let a=u.yaw+(j?2.15:-.55),w=(air||sea?.52:.38)*s
  charges.push({x:u.x+w*Math.sin(a),z:u.z+w*Math.cos(a),y:air?u.y-4:sea?-3.2:u.base+(fuel?7:2),a,s:j?s*.66:s,wait:(air?.32:sea?.48:u.k===5?.37:.43)+.29*j,m:metals[u.k]})
 }
}
function ignite(c,f){
 const {x,y,z,s,a,m}=c,d=Math.hypot(f.a.x-x,f.a.y-y,f.a.z-z)
 if(d>1080)return
 lightGround(x,y,z,s*.74)
 puff(21,x,y,z,s*1.8,.36,0,s*.82,0,1.42,true);puff(19,x,y,z,s*.6,.55,Math.cos(a)*7,9,Math.sin(a)*7,.9)
 puff(3,x,y+2,z,s*.8,1.85,2,8,0,1.23)
 scatter(m,x,y+1,z,8,2,a,Math.floor(x*13+z*7))
 for(let j=0;j<Math.ceil(5*dial());j++){
  let b=a+j*2.4,dx=Math.cos(b),dz=Math.sin(b)
  puff(18,x,y+1,z,.9,.66,dx*13,16+j*2,dz*13)
  if(m===4)puff(8,x,-4.6,z,4,.83,dx*9,16,dz*9,2.6)
 }
 metalCue(f,5,d,true)
}
export function impact(x,y,z,metal,m=0){let wet=floor(x,z)<=-4.95&&!metal,k=metal?11:wet?8:7
 puff(m===3?7:k,x,y,z,metal?8.4:wet?4.6:6,metal?.17:.55,0,wet?10:6,0,wet?2.8:1.24,true)
 for(let i=0;i<dial()*(metal?8:5);i++){let a=i*2.4+y,v=6+Math.random()*14;let lift=5+Math.random()*18
  puff(m===3?19:m===4&&i%2?8:metal?18:wet?8:19,x,y+.12,z,metal?1.15:wet?2.6:3.7,metal?.44:wet?.72:.58,v*Math.cos(a),metal?lift:wet?lift:lift*.72,v*Math.sin(a),metal?1:wet?1.5:.9)}
}
export function exhaust(b,side,s){// Optical bloom only, above the muzzle so it crests the nose. Never move b.
 puff(side?17:15,b.x,b.y+(side?.12:.235),b.z,s*1.34,side?.18:.115,0,.46,0,1,true);if(side)for(let j=0;j<3*dial();j++)puff(5,b.x,b.y,b.z,s*.52,.6,side*(1+j),-.8+j,0,1,true)}
export function trail(o,ds){
 const step=4.6/Math.max(.43,Math.sqrt(load.fx));o.trail+=ds
 while(o.trail>=step){o.trail-=step;let l=o.trail;let span=o.travel-l;if(!o.enemy&&span<10)continue
 let scale=o.enemy?1:Math.min(1,span*.011);let a=(o.left+l)*.104,b=o.k===2?Math.min(3.6,span*.035):0,r=Math.hypot(o.dz,o.dx)||1
 let v=Math.sin(a)*b,w=Math.cos(a)*b
 puff(o.enemy?5:22,o.x-o.dx*l+v*o.dz/r-w*o.dx*o.dy/r,o.y-o.dy*l+w*r,o.z-o.dz*l-v*o.dx/r-w*o.dz*o.dy/r,step*1.58*scale,o.enemy?1.32:.8,1,1.7,0)
 }}
export function counter(f,side){let a=f.a,dx=Math.cos(f.yaw)*side,dz=-Math.sin(f.yaw)*side,fw=Math.sin(f.yaw),fz=Math.cos(f.yaw)
 let x=a.x+dx*1.2-fw*7,y=a.y-.36+Math.sin(f.pitch)*7,z=a.z+dz*1.2-fz*7
 let t=puff(12,x,y,z,1.6,2.25,dx*12-fw*14,-2,dz*12-fz*14,1,true)
 return {x,y,z,t,side,until:f.elapsed+2.22,next:0,dx,dz,fw,fz}}
export function drift(f){for(let c of f.decoys||[]){let age=f.elapsed-c.until+2.22;if(age<0||age>2.22)continue
 c.x+=(c.dx*12-c.fw*14)*(age-(c.age||0));c.y-=2*(age-(c.age||0))+3*(age*age-(c.age||0)**2);c.z+=(c.dz*12-c.fz*14)*(age-(c.age||0));c.age=age
 if(age>=c.next){c.next=age+.055/Math.max(.34,Math.sqrt(load.fx));puff(23,c.x,c.y,c.z,1.25+age*1.45,.95,1,1,0)}}}
export function vent(f){let a=f.a,t=f.elapsed
 if(f.hot&&!(t<f.steam)){f.steam=t+.085/Math.max(.35,detail);let s=Math.sin(f.yaw),c=Math.cos(f.yaw);for(let j of [-1,1])puff(6,a.x-3.6*s+j*.53*c,a.y-1+3.6*Math.sin(f.pitch),a.z-3.6*c-j*.53*s,.53,.67,j*.38,1.45,0,1.4,true)}
 if(f.hp<250&&!(t<f.smokeAt)){f.smokeAt=t+.14/Math.max(.4,detail);let x=a.x+Math.sin(f.yaw)*4,z=a.z+Math.cos(f.yaw)*4;puff(3,x,a.y,z,6,2.9,1.8,5);if(f.hp<125)puff(4,x,a.y,z,3,.42,0,3)}
}
export function burn(u,t){if(u.k===8||u.k===13||u.smoke>t)return
 // Wrecks smolder as thin smoke columns long after the fire dies, so a
 // cleared valley stays readable from the air. Cheap: one puff / 1.6 s.
 if(u.dead&&t>u.burn+40){if(t>u.burn+110)return
  u.smoke=t+1.6/Math.max(.34,Math.sqrt(load.fx))
  puff(3,u.x,u.base+4,u.z,Math.min(9,u.r),4.2,1.2,5.5,0,1.7);return}
 let heavy=u.burn>t||!u.dead,b=u.dead?u.base+2:u.y,s=Math.min(17,u.r*1.5);u.smoke=t+(heavy?.31:.8)/Math.max(.34,Math.sqrt(load.fx))
 puff(3,u.x,b+s*.36,u.z,s*(heavy?1.44:.86),heavy?3.5:2.25,1.55,heavy?8:4,0,1.35)
 if(u.dead||u.hp<u.maxHp*.28)puff(4,u.x,b,u.z,s*(heavy?1.14:.62),heavy?.68:1.2,1,3.6,0,1.6)
}
