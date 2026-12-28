import {sound} from 'lib/sound'
export const local=true
export const schema='bool'
let started=false
export function step(dt){if(!started && canvas.painted){started=true;spawn({arrival:true,hawk:true,passable:true,at:[1,-3,2,-12],rotation:[0,2.18,0],ends:time.now+13})}
for(const t of having('arrival','hawk')){if(!t.ends)continue;let u=13-(t.ends-time.now),p=t.at,r=t.rotation
if(!t.air&&u>=2.1){t.air=sound('rotor',t,{gain:0,loop:true})}
let v=Math.max(0,u-2.4),l=Math.max(0,u-4.55);p.y=2+Math.min(v*v*.6,3.3)+l*2.5;p.x=-3+Math.min(9.5,v*v*1.52)-l*l*1.12;p.z=-12+Math.sin(Math.min(3.14,v*1.15))*5.9-l*l*7;r.y=2.18+2.25*Math.min(1,v*.46)+1.86*Math.min(1,l*.74);r.x=-.18*Math.min(1,l);r.z=.19*Math.sin(l*1.6)
if(v>.4&&v<4.8 && Math.random()<dt*52*Math.min(1,detail*detail)*((me.left||me.right) ? .45 : 1)){let a=u*16;spawn({arrival:true,passable:true,wash:true,at:[1,p.x+Math.sin(a)*2,.19,p.z+Math.cos(a)*2],size:[1,1,1],rotation:[0,a,0],ends:time.now+1.25})}}
for(let t of having('arrival','wash')){let u=1.25-t.ends+time.now;t.at.x+=Math.sin(t.rotation.y)*dt*10;t.at.z+=Math.cos(t.rotation.y)*dt*10;t.at.y+=dt*1.86;t.size=[7+u*2,4+u*3,2]}}
