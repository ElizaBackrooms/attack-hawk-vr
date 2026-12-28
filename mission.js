import {previous,recordLegs,stampEvents} from './flightlog.js'
import {assess,clearLeg,points} from './dispatch.js'
import * as battle from './ordnance.js'
import * as audio from './sound/mix.js'
import {missions} from './operations.js'
import {award,ensureFun,tickFun} from './award.js'
const home={x:0,z:0,y:3,name:'HOME'}
function finish(f,t,win,reason){let cfg=missions[f.mission],p=t.pilot,m=f.mission,j=m-1,free=m===4
 f.debriefStart=time.now+1.3
 f.win=win;f.result=reason;f.endAt=time.now+1.3;f.title=reason;f.lock=f.samLock=0;f.target=f.objective=null;f.incoming=[];f.warning='';f.hint='';f.subtitle=''
 f.medals=win&&!free?(!f.civilian?1:0)+(f.hp>=350?2:0)+(f.elapsed<=cfg.par?4:0):0
 let n=(f.medals&1)+(f.medals>>1&1)+(f.medals>>2&1)
 if(win)f.score+=1000+200*n
 // Optional style ledger, exposed for the debrief lane. It is not
 // added to f.score, so rank below is exactly the pre-fun balance.
 f.funScore=ensureFun(f).score
 stampEvents(f,p)
 // Rank is score-based (operations rank thresholds), not medal count:
 // medals, extras and civilian penalties all move the same number.
 let rank=cfg.rank||[3600,4100,4500]
 f.grade=!win?1:2+(f.score>=rank[0])+(f.score>=rank[1])+(f.score>=rank[2])
 if(win){page.moment(free?'Back from the ring run':cfg.name+' • back on the pad',10,8);if(!free){p.best[j]=Math.max(f.score,p.best[j]);p.grades[j]=Math.max(p.grades[j],f.grade);p.medals[j]|=f.medals;p.unlocked=Math.max(p.unlocked,Math.min(3,m+1));if(m===1)t.verdict=1}}
 else{p.downed=true;page.moment(reason,10,8)}
 audio.cue?.(win?'win':'loss',f);if(win)audio.radio?.('clear',f);page.breather(60)
}
function service(f,dt,landed){
 let keys=['hp','gun','rockets','missiles','flares'],caps=f.stock&&f.caps?f.caps:(f.loadout||[500,1200,38,8,12])
 if(!landed){f.service=0;f.stock=null;f.serviceCounted=false;return ''}
 if(f.service>=13)return 'SERVICE COMPLETE'
 if(!f.service){if(keys.every((k,j)=>f[k]>=caps[j]))return ''
 // Visit limits: M3 one full service, M1/M2 two. Anti-soft-lock: a
 // completely dry Hawk always gets a partial emergency rearm at a pad,
 // so no mission can become unwinnable on ammo alone (M3 trap).
 let limit=f.mission===3?1:2,empty=!f.gun&&!f.rockets&&!f.missiles
 if(f.visits>=limit&&!empty)return 'SERVICE SPENT'
 if(f.visits>=limit)caps=[f.hp,600,12,2,4]
 f.caps=caps;f.stock=keys.map(k=>f[k]);f.serviceEmpty=empty;audio.cue?.('service',f);page.breather(13)}
 f.service=Math.min(13,f.service+dt);if(!f.serviceCounted&&f.service>=2&&!f.serviceEmpty){f.serviceCounted=true;f.visits++}for(let j=0;j<keys.length;j++)f[keys[j]]=Math.max(f[keys[j]],Math.floor(f.stock[j]+(caps[j]-f.stock[j])*f.service/13))
 if(f.service>=13){audio.cue?.('service',f);f.heat=0;f.hot=false}
 return 'SERVICE  '+Math.round(f.service*100/13)+'%'
}
// Optional detours only: stunt rings, rescue hover, scarcity supply.
// Nothing here touches task, objective, finish conditions or rank;
// every point lands in the separate award.js ledger. Ring threading
// reuses the free-flight gate plane test; centre (<7 m, the cyan
// hoop in course.js) and turbo (>=34 m/s) stack on the 150 base.
function funEvents(dt,f){tickFun(f);if(f.mission>3||f.result)return
 let a=f.a,supply=f.funSupply
 if(supply&&!supply.spawned&&f.elapsed>25&&((f.missiles<=1&&f.rockets<=8)||(f.gun<=200&&f.rockets<=4)||(!f.missiles&&!f.rockets))){
  supply.spawned=true;let body=spawn({at:[1,supply.x,supply.y,supply.z],rotation:[0,supply.turn,0],passable:true,course:true})
  ;(f.funEvents||(f.funEvents=[])).push({kind:'supply',x:supply.x,y:supply.y,z:supply.z,body,turn:supply.turn,name:'SUPPLY',done:false,hold:0})
  award(f,{kind:'supply-mark',label:'SUPPLY',x:supply.x,y:supply.y,z:supply.z,message:'SUPPLY DROP MARKED • OPTIONAL'})}
 for(let ev of f.funEvents||[]){if(ev.done)continue
  if(ev.kind==='rescue'){let near=Math.hypot(a.x-ev.x,a.y-ev.y,a.z-ev.z)<20&&f.speed<9
   ev.hold=near?ev.hold+dt:Math.max(0,(ev.hold||0)-dt*.65) // drift-out decays, never hard-resets
   if(ev.hold>0&&ev.hold<2.5){f.message='RESCUE HOLD '+Math.round(ev.hold*100/2.5)+(near?'%':'% • RETURN');f.note=f.elapsed+.4}
   if(ev.hold>=2.5){ev.done=true;destroy(ev.body);let par=missions[f.mission].par||300,value=Math.max(200,Math.round((500-300*Math.min(1,f.elapsed/par))/10)*10)
    award(f,{kind:'rescue',label:'RESCUE',points:value,x:ev.x,y:ev.y,z:ev.z});audio.cue?.('ring',f)}
   continue}
  let dx=a.x-ev.x,dz=a.z-ev.z,dy=a.y-ev.y,s=Math.sin(ev.turn),c=Math.cos(ev.turn),radial=Math.hypot(dx*c-dz*s,dy)
  if(Math.abs(dx*s+dz*c)>=4||radial>=(ev.kind==='supply'?22:20))continue
  ev.done=true;destroy(ev.body);audio.cue?.('ring',f)
  if(ev.kind==='supply'){let lo=f.loadout||[500,1200,38,8,12],caps={gun:lo[1],rockets:lo[2],missiles:lo[3],flares:lo[4]},grant={gun:300,rockets:8,missiles:2,flares:4}
   for(let k in grant)f[k]=Math.max(f[k],Math.min(caps[k],f[k]+grant[k])) // never remove extra Gunner/Strike stores on pickup
   award(f,{kind:'supply',label:'SUPPLY',x:ev.x,y:ev.y,z:ev.z,message:'SUPPLY DROP • STORES UP'})}
  else{let center=radial<7,turbo=f.speed>=34
   award(f,{kind:'ring',label:'STUNT RING',points:150+(center?100:0)+(turbo?50:0),tag:[center?'CENTER LINE':'',turbo?'TURBO':''].filter(Boolean).join(' • '),x:ev.x,y:ev.y,z:ev.z})}
 }
}
export function orders(dt,f,t,i){let {a,units,mission:m}=f,d=Math.hypot(a.x,a.z),live=units.filter(u=>!u.dead&&u.main),dist=u=>Math.hypot(u.x-a.x,u.z-a.z)
 if(!f.before)f.before=previous(t.pilot,m)
 let grounded=f.alt<.24&&f.speed<4&&f.vy>-3,landed=grounded&&d<17,atPad=grounded&&f.pads.some(p=>dist(p)<17)
 recordLegs(f,live)
 if(f.hp<=0){f.warning='AUTOROTATE';f.hint=f.alt<18?'FLARE — HOLD LIFT':'KEEP SPEED • FLARE LOW'
  if(f.alt<.3){let gentle=(f.touchVy??f.vy)>-6.5&&(f.touchSpeed??f.speed)<17
   if(gentle&&!f.autoSaved){f.autoSaved=true;f.score=Math.floor(f.score/2)}
   finish(f,t,false,gentle?'AUTOROTATION — HAWK SAVED':'HAWK DOWN')}return}
 if(f.out>=10)return finish(f,t,false,'OUT OF BOUNDS')
 if(m<4&&f.civilian>=3)return finish(f,t,false,'CIVILIAN CASUALTIES')
 f.warning=f.incoming.length?'FLARE + TURN HARD':f.vrs?'VORTEX RING - PUSH FORWARD':f.pull?'PULL UP NOW':f.out?'TURN BACK  '+Math.ceil(10-f.out):f.samLock>.15?'BREAK LOCK - GO LOW':f.hot?'CEASE FIRE - GUN HOT':f.hp<100?'LAND NOW - POWER LOSS':''
 assess(f)
 let status=service(f,dt,atPad),tip='',task='',obj=live[0]
 funEvents(dt,f)
 if(m===1){if(f.training){if(f.alt>=16&&f.alt<=28&&f.speed<5&&Math.abs(f.vy)<3)f.tutorial+=dt
 f.skipHold=(i.ord||i.fire)&&f.elapsed>8?(f.skipHold||0)+dt:0;if(f.tutorial>=30||d>180||f.kills||f.skipHold>2.5){f.training=false;t.pilot.trained=true;if(f.tutorial>=30)clearLeg(f,'HOVER PASSED')}
 else {task='HOVER   '+Math.floor(f.tutorial)+' / 30 S';tip=f.alt<16?'LIFT TO 20 M':f.alt>28?'DESCEND TO 20 M':f.speed>=5?'BRAKE TO HOLD':Math.abs(f.vy)>=3?'CENTRE LIFT TO HOLD':'HOLD FIRE 3S TO SKIP'}}
 if(!f.training){let boats=live.filter(u=>u.kind==='boat').length;task=boats?'SINK '+boats+(boats===1?' BOAT':' BOATS'):'TOWN • '+live.length+(live.length===1?' TRUCK':' TRUCKS');tip=boats?f.weapon==='RKT'?'HARBOUR • AIM AHEAD':f.vr?'PORT • R GRIP + L TRIGGER':pointer.touch?'PORT • HOLD MSL':'PORT • HOLD R TO LOCK':f.alt<90?'CLIMB ABOVE ROOFS':'NO CIVILIAN HITS'}}
 if(m===1&&!f.ambush16&&!f.training&&!live.some(u=>u.kind==='boat')&&live.length){f.ambush16=true;for(let [x,z] of [[-210,-560],[-150,-620]])battle.add(f,'truck',x,z,{});f.message='HARBOUR TECHNICALS • OPTIONAL';f.note=f.elapsed+2.5}
 if(m===2){let convoy=live.filter(u=>u.convoy)
 if(!f.convoyGo&&f.active){f.convoyGo=true;audio.radio?.('convoy',f)}
 if(convoy.some(u=>u.x<=285))return finish(f,t,false,'CONVOY ESCAPED')
 if(convoy.length){obj=convoy.reduce((b,u)=>u.x<b.x||u.x===b.x&&u.z>b.z?u:b);task='STOP CONVOY • '+convoy.length+' LEFT';tip=f.units.some(u=>u.kind==='bridge'&&u.dead)&&obj.z< -930?'BRIDGE CUT • FINISH THEM':'BEFORE TOWN  '+Math.round(Math.max(0,obj.x-285)+Math.max(0,-650-obj.z))+' M'}
 else if(live.length){task=obj.kind==='sam'?'HIT RIDGE SAM':obj.kind==='fuel'?'DEPOT • '+live.filter(u=>u.kind==='fuel').length+' LEFT':'SINK RELIEF • '+live.filter(u=>u.kind==='boat').length+' LEFT';tip=obj.kind==='sam'?'BREAK SIGHT - SAVE FLARE':obj.kind==='fuel'?'IGNITE THE FUEL':'HARBOUR • FOLLOW ◆'}
 // Relief triggers 20s after the convoy dies, not after the whole fight:
 // it can arrive while SAM/depot still stand, forcing a priority call.
 if(!convoy.length&&!f.wave){if(!f.reliefAt)f.reliefAt=f.elapsed+20
  if(f.elapsed>=f.reliefAt||!live.length){f.wave=true;for(let x of [-396,-336,-276])battle.add(f,'boat',x,-515,{main:true});audio.radio?.('reinforce',f)
   if(!obj){obj=units[units.length-3];task='SINK RELIEF • 3 LEFT';tip='HARBOUR • INTERCEPT'}}}}
 if(m===2&&!f.ambush16&&f.wave&&!live.some(u=>u.kind==='boat')&&live.length){f.ambush16=true;battle.add(f,'aa',-180,-640,{});f.message='HARBOUR AA • OPTIONAL';f.note=f.elapsed+2.5}
 if(m===3){if(!live.length&&!f.duel){f.duel=true;let x=a.x>1190?950:1290;battle.add(f,'heli',x,-1290,{main:true});audio.radio?.('duel',f);obj=units[units.length-1]
  // Gauntlet spawns with the duel and counts as mains: it can no longer
  // be skipped by simply flying home after the duel.
  f.wave=true;for(let [kind,x,z] of [['aa',670,-705],['tank',465,-515],['truck',305,-335],['aa',285,-320]])battle.add(f,kind,x,z,{main:true});page.moment('Duel joined. Gauntlet on the road home.',10,8)}
 if(!obj&&!f.wave){f.wave=true;for(let [kind,x,z] of [['aa',670,-705],['tank',465,-515],['truck',305,-335],['aa',285,-320]])battle.add(f,kind,x,z,{main:true});obj=units[units.length-4]}
 task=obj?.kind==='heli'?'WIN THE DUEL':obj?.kind==='radar'?'DESTROY RADAR':obj?.kind==='sam'?'SAM SITES • '+live.filter(u=>u.kind==='sam').length+' LEFT':obj?.kind==='hq'?'DESTROY HQ':obj?.kind==='hangar'?'HIT HANGAR':'GAUNTLET • '+units.filter(u=>!u.dead&&u.main).length+' LEFT';tip=!f.gun&&!f.rockets&&!f.missiles?'EMPTY • EMERGENCY REARM AT HOME':f.visits?'SERVICE SPENT':'ONE SERVICE LEFT'}
 if(m===4){for(let ring of f.rings){if(ring.done)continue;let dx=a.x-ring.x,dz=a.z-ring.z,dy=a.y-ring.y,s=Math.sin(ring.turn),c=Math.cos(ring.turn);if(Math.abs(dx*s+dz*c)<4&&Math.hypot(dx*c-dz*s,dy)<20){destroy(ring.body);ring.done=true;f.passed++;f.score+=250;t.pilot.rings=Math.max(t.pilot.rings,f.passed);audio.cue?.('ring',f);points(f,'GATE '+f.passed,250);if(f.passed===f.rings.length){clearLeg(f,'RANGE CLEAR');page.moment('Threaded every gate',10,8)}}}
 obj=f.rings.find(r=>!r.done);task='GATES  '+f.passed+' / '+f.rings.length;tip=obj?(d<65&&f.traveled?'LAND HOME TO LOG':'GATE '+obj.name.slice(5)+' • '+Math.round(obj.y)+' M ASL'):'LAND HOME TO LOG';if(landed&&(f.passed||f.kills||f.traveled))return finish(f,t,true,'FLIGHT LOGGED');if(d>80)f.traveled=true}
 if(!obj){if(!f.rtl){audio.radio?.('home',f);f.rtl=true}obj=home;task=d<17?'OVER HOME PAD':'LAND HOME • '+Math.round(d)+' M';tip=d<17?(f.speed>=4?'BRAKE TO STOP':pointer.touch&&!f.vr?'HOLD LAND':'LOWER COLLECTIVE'):d<65?'BRAKE BELOW 4 M/S':m===3?'RUN THE GAUNTLET':'FOLLOW HOME';if(landed)return finish(f,t,true,'MISSION CLEAR')}
 if(!f.rtl&&m!==4&&!f.training){
  if(!f.missiles&&!f.rockets&&!f.gun){tip=f.visits>=(m===3?1:2)?'EMPTY • EMERGENCY REARM AT HOME':'EMPTY • REARM AT HOME'}
  else if(!f.missiles&&f.weapon==='MSL')tip=f.rockets?(f.vr?'A FOR ROCKETS':pointer.touch?'SWAP FOR ROCKETS':'C FOR ROCKETS'):'CANNON • 450 M'
 }
 // The progress strip follows the existing target order. Never use it
 // for targeting, scoring or deciding when a wave should start.
 f.leg=m===1?(f.training?0:f.rtl?3:obj.kind==='boat'?1:2):m===2?(f.rtl?5:obj.convoy?1:obj.kind==='sam'?2:obj.kind==='fuel'?3:4):m===3?(f.rtl?5:obj.kind==='radar'?1:obj.kind==='sam'?2:obj.kind==='hq'||obj.kind==='hangar'?3:4):0
 // Readouts only: the duel and road share the fourth tab, not a target.
 if(m===2&&obj?.convoy){let path=Math.max(0,obj.x-285)+Math.max(0,-650-obj.z),spd=Math.hypot(obj.vx||0,obj.vz||0);if(spd<2)spd=9.5;tip=tip.startsWith('BRIDGE')?'CUT • HIT '+obj.kind.toUpperCase():'LEAD '+obj.kind.toUpperCase()+' • '+Math.round(path)+' M • ~'+Math.ceil(path/spd)+'S TO TOWN'}
 if(m===2&&!f.rtl&&!obj.convoy&&obj.kind!=='boat'&&(f.wave||f.reliefAt)){
  let boats=live.filter(u=>u.kind==='boat').length
  if(!f.wave)tip='RELIEF IN '+Math.ceil(f.reliefAt-f.elapsed)+' S'
  else if(boats)tip='PORT • '+boats+' RELIEF '+(boats===1?'BOAT':'BOATS')
 }
 if(m===3&&!f.rtl&&(f.gun||f.missiles||f.rockets)){
  let kinds={radar:'DISH • BLIND SAMS',sam:'OFFLINE • HIT SITE',hq:'DOME • USE ROCKETS',hangar:'ARCHED ROOF',heli:'CHECK THE ROAD HOME',aa:'ROAD • AA GUN',tank:'ROAD • TANK',truck:'ROAD • TRUCK'}
  if(obj.kind!=='sam'||f.samDisabled)tip=kinds[obj.kind]||tip
 }
 if(!f.rtl&&!f.training&&m<4&&f.weapon==='RKT'&&!f.rockets&&(f.missiles||f.gun))tip=f.missiles?(f.vr?'A':pointer.touch?'SWAP':'C')+' FOR MISSILES':'CANNON • 450 M'
 if(m<4&&f.civilian===2&&!f.rtl&&f.gun+f.missiles+f.rockets>0)tip='1 MORE CIV HIT FAILS'
 f.objective=f.training?home:obj;f.title=task;f.hint=status||(f.note>f.elapsed?f.message:tip)
}
