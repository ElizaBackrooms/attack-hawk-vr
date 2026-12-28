import {missions} from './operations.js'
import {sanitize} from './pilot.js'
import * as battle from './ordnance.js'
import * as soundFX from './sound/mix.js'
import {floor} from './coast.js'
import {freshFun} from './award.js'
export function clean(f){for(let ring of f.rings||[])if(!ring.done)destroy(ring.body);for(let ev of f.funEvents||[])if(!ev.done&&ev.body)destroy(ev.body);f.funEvents=[];if(f.units)battle.clear(f)}
export function init(f,t,scene){let mission=f.mission||1,settings=sanitize(t.pilot)
 if(!settings.ps2){settings.graphics=3;settings.ps2=true} // one-time: PS2 becomes default, old modes stay selectable
 clean(f);let vr=f.vr,centered=f.centered,seat=f.seat,offset=f.offset||0,cabin=f.cabin,glass=f.glass
 for(let k in f)delete f[k]
 Object.assign(f,{mission,scene,settings,a:t.at,vr,centered,seat,offset,cabin,glass,preset:settings.preset,elapsed:0,units:[],rings:[],pads:[{x:0,z:0}],hp:500,...[{gun:1200,rockets:38,missiles:8,flares:12},{gun:1800,rockets:24,missiles:4,flares:12},{gun:800,rockets:48,missiles:12,flares:8}][settings.preset%3],weapon:'MSL',incoming:[],active:false,title:'',hint:'',warning:'',subtitle:'',target:null,objective:null,hot:false,optics:false,rtl:false,hover:false,shotsFired:0,shotsHit:0,weaponStats:[[0,0],[0,0],[0,0]],convoyGo:false,samDisabled:false,fun:freshFun(),funEvents:[],funSupply:null,popups:[],funScore:0})
 for(let k of 'vx vz vy spool yaw pitch bank roll speed turn aimDebt trim alt lift cyclicX cyclicY cycF cycS reliefAt viewYaw viewPitch heat lock samLock hurt hit shot bearing score kills civilian recover note out bump service visits passed tutorial'.split(' '))f[k]=0
 // M3 ammo floor: no preset may launch into Dawn Hammer below the stores
 // its mandatory roster (incl. gauntlet mains) can plausibly need.
 if(mission===3){f.gun=Math.max(f.gun,1000);f.rockets=Math.max(f.rockets,30);f.missiles=Math.max(f.missiles,6);f.flares=Math.max(f.flares,8)}
 f.loadout=[500,f.gun,f.rockets,f.missiles,f.flares]
 t.at.x=t.at.z=0;t.at.y=scene==='fly'?8.8:2.8;f.alt=scene==='fly'?6:0
}
export function launch(f,t){init(f,t,'fly');page.breather(0)
 const unit=(kind,x,z,main=false,opts={})=>battle.add(f,kind,x,z,{main,...opts})
 unit('bridge',650,-930)
 f.training=f.mission===1&&!t.pilot.trained;f.title=missions[f.mission].name.toUpperCase()
 soundFX.radio?.(['','first','river','dawn','range'][f.mission],f)
 if(f.mission===1){unit('boat',-360,-530,true);unit('boat',-315,-590,true);unit('truck',170,-570,true);unit('truck',170,-650,true);unit('truck',205,-610,true);unit('truck',235,-680);unit('infantry',153,-650);unit('infantry',170,-690);unit('infantry',160,-620);unit('infantry',185,-600)}
 if(f.mission===2){for(let j=0;j<4;j++)unit(j===1?'tank':'truck',650,-1240-j*48,true,{convoy:true});unit('sam',900,-1300,true);unit('aa',760,-1140);unit('tank',860,-1240);unit('aa',340,-1310);unit('infantry',609,-1020);unit('infantry',620,-980);unit('infantry',275,-1240);for(let x of [258,292])for(let z of [-1263,-1297])unit('fuel',x,z,true)}
 if(f.mission===3){for(let [k,x,z] of [['radar',1250,-1550],['sam',1220,-1450],['sam',900,-1300],['hq',1310,-1530],['hangar',1310,-1460],['aa',1130,-1400],['tank',1300,-1380],['tank',1180,-1470],['infantry',1195,-1510],['infantry',1280,-1500],['truck',1000,-1080],['aa',780,-950],['aa',900,-1020],['truck',700,-880]])unit(k,x,z,['sam','radar','hq','hangar'].includes(k))}
 if(f.mission===4){f.pads.push({x:490,z:-460},{x:1060,z:-1060});let route=missions[4].route
 for(let j=1;j<route.length-1;j++){let [x,z]=route[j],[x0,z0]=route[j-1],[x1,z1]=route[j+1],y=Math.max(32,floor(x,z)+46,j===4?85:0),turn=Math.atan2(x0-x1,z0-z1);let body=spawn({at:[1,x,y,z],rotation:[0,turn,0],passable:true,course:true});f.rings.push({x,y,z,body,turn,name:'GATE '+j})}
 for(let [x,z] of [[-48,-345],[50,-380],[290,-520],[345,-533],[770,-885],[1210,-1070],[1210,-1110]])unit('target',x,z)}
 // Optional fun detours (operations fun data): two stunt rings and a
 // rescue hover marker standing, supply only marked here and spawned
 // by mission.js if stores run scarce. Same course mesh as free
 // gates; never the objective, never required to finish or rank.
 let funCfg=missions[f.mission].fun
 if(funCfg){let mark=(kind,x,z,turn,y,name)=>{let body=spawn({at:[1,x,y,z],rotation:[0,turn,0],passable:true,course:true});f.funEvents.push({kind,x,y,z,body,turn,name,done:false,hold:0})}
  const crest=(x,z,r)=>Math.max(floor(x,z),floor(x-r,z),floor(x+r,z),floor(x,z-r),floor(x,z+r),floor(x-r,z-r),floor(x+r,z+r))
  funCfg.rings.forEach(([x,z,turn],j)=>mark('ring',x,z,turn,Math.max(40,crest(x,z,26)+42),'STUNT '+(j+1)))
  let [rx,rz]=funCfg.rescue;mark('rescue',rx,rz,0,crest(rx,rz,18)+22,'RESCUE')
  let [sx,sz,sturn]=funCfg.supply;f.funSupply={x:sx,y:Math.max(40,crest(sx,sz,22)+42),z:sz,turn:sturn,spawned:false}}
 f.objective=f.mission===4?f.rings[0]:f.units.find(u=>u.main)
}
