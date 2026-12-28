// Read the log before this flight can add a gate or award a ribbon.
// The only durable records are still the pilot's original high-water marks.
import {missions,grades,medals} from './operations.js'
export function previous(p,m){let j=m-1
 return {score:m<4?p.best[j]:0,grade:m<4?p.grades[j]:0,bits:m<4?p.medals[j]:0,open:p.unlocked,rings:p.rings,gateTime:p.gateTime||0,rangeBest:p.rangeBest||0,padTime:p.padTime||0}}
// Free-flight gate-course pars (lane 6): takeoff to gate 7. 0 = no time yet.
export const gatePars=[65,85,110]
export function gateGrade(seconds){return !seconds?'—':seconds<=gatePars[0]?'GOLD':seconds<=gatePars[1]?'SILVER':seconds<=gatePars[2]?'BRONZE':'LOGGED'}
export function toyLine(p){return 'GATE '+(p.gateTime?clock(p.gateTime)+' '+gateGrade(p.gateTime):'— / GOLD '+clock(gatePars[0]))+' · RANGE '+(p.rangeBest||'—')+(p.padTime?' · PAD '+clock(p.padTime):'')}
export function recommended(p){for(let j=0;j<3;j++)if(p.grades[j]<2)return Math.min(j+1,p.unlocked);return 3}
export function clock(seconds){let t=Math.max(0,Math.floor(seconds));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
const mint='#92f7c6',gold='#ffc465',ink='#071b1c',grey='#b4ccc1',paper='#f5f0d3',red='#ff9873',slate='#17372f'
function paint(g){return [(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},(s,x,y,n,c=paper,a='left',w=304)=>{g.font='bold '+n+'px monospace';g.fillStyle=c;g.textAlign=a;g.fillText(s,x,y,w)}]}
function wings(g,x,y,size,c){let [b]=paint(g);g.save();g.translate(x,y);g.scale(size,size)
 for(let s of [-1,1])for(let j=0;j<3;j++)b(s*(7-j),-6+j*5,s*(15-j*4),3,c)
 g.rotate(Math.PI/4);b(-5,-5,10,10,c);b(-2,-2,4,4,ink);g.restore()}
export function roster(g,p){const [b,t]=paint(g),j=recommended(p),cleared=p.grades[2]>=2
 let count=0;for(let k=0;k<3;k++)for(let mask of [1,2,4])if(p.medals[k]&mask)count++
 t(cleared?'CAMPAIGN CLEAR':'OPEN  '+p.unlocked+' / 3',18,86,14,mint);t(count+' / 9 MEDALS',318,86,14,gold,'right')
 for(let k=1;k<=3;k++){
  let x=18+102*(k-1),done=p.grades[k-1]>=2,open=k<=p.unlocked,c=done?gold:open?mint:grey
  b(x,96,96,41,done?'#393221':open?slate:'#132828');b(x,96,96,3,c)
  // Mission photo plate on the card face; locked cards stay dark.
  if(open)chip(g,plates[k][0][0],x+4,103,30,24)
  t(done?'0'+k+' • '+grades[p.grades[k-1]]:open?'0'+k+' OPEN':'0'+k+' LOCK',x+(open?65:48),119,14,c,'center',open?60:92)
  // Medal ribbons along the card foot: colour = earned, slate = still out there.
  for(let j=0;j<3;j++){let got=p.medals[k-1]&(1<<j);b(x+40+j*17,128,13,5,got?[mint,'#78d1ff',gold][j]:'#22403a');b(x+45+j*17,128,3,5,ink)}
  if(open&&!done&&k===p.unlocked){b(x+70,96,26,12,gold);t('NEW',x+83,106,10,ink,'center',24)}
 }
 t(cleared?count===9&&[0,1,2].every(i=>p.grades[i]===5)?'KESTREL ACE  /  ALL S RANKS':'All flights open  /  replay for S':'NEXT  /  0'+j+'  '+missions[j].name.toUpperCase(),18,159,16,paper)
 t(cleared?'Best scores and medals stay saved.':j<3?'Clear 0'+j+' to open '+missions[j+1].name:'Clear Dawn Hammer to finish the tour.',18,181,14,grey)
}
export function report(g,f,step){let p=f.settings,m=f.mission,k=m-1,cfg=missions[m],free=m===4,win=f.win,prev=f.before||previous(p,m)
 let [b,t]=paint(g),accent=win?gold:red,unlock=win&&!free&&m<3&&prev.open<m+1&&p.unlocked>=m+1
 let gradeUp=win&&!free&&f.grade>prev.grade,record=win&&!free&&f.score>prev.score,gateUp=free&&p.rings>prev.rings
 // Toy bests settle here, at debrief, idempotently (report re-renders):
 // range score on any logged free flight, gate time only on a full 7.
 // f.gateAt is stamped by the audio mix when gate 7 threads; without it
 // no time is claimed rather than timing the flight home instead.
 let gateSecs=free&&win&&f.passed===7&&f.gateAt?Math.ceil(f.gateAt):0
 let gateRecord=!!gateSecs&&(!prev.gateTime||gateSecs<prev.gateTime),rangeRecord=free&&win&&f.score>prev.rangeBest
 if(free&&win){p.rangeBest=Math.max(p.rangeBest||0,f.score);if(gateSecs)p.gateTime=p.gateTime?Math.min(p.gateTime,gateSecs):gateSecs}
 t('0'+m+'  /  '+cfg.name.toUpperCase(),17,29,15,mint);t('DEBRIEF',319,29,13,grey,'right')
 let result=f.result==='AUTOROTATION — HAWK SAVED'?'HAWK SAVED • ABORT':f.result
 t(result,17,54,23,win?paper:red)
 // Enamel rank tab. A short stepped foil sweep, with the actual award
 // and all actions readable from the first frame.
 b(17,64,71,71,'#213731');b(17,64,71,3,accent);b(17,132,71,3,accent)
 t(grades[f.grade],52,113,53,step===2?paper:accent,'center');t('RANK',52,129,13,paper,'center')
 t(f.score+' PTS',98,84,21,mint,'left',132)
 t(win?'+1000 LAND':'NO LAND BONUS',319,83,13,win?gold:grey,'right',90)
 let change=free?(gateUp?'GATE BEST  '+prev.rings+' → '+p.rings:'BEST RUN  '+p.rings+' / 7 GATES'):
  !win?prev.grade?'BEST KEPT  '+grades[prev.grade]+'  /  '+prev.score:'SORTIE INCOMPLETE':
  !prev.grade?'FIRST CLEAR   /   RANK '+grades[f.grade]:
  (gradeUp?'RANK '+grades[prev.grade]+' → '+grades[f.grade]:'BEST '+grades[p.grades[k]])+(record?'   PB +'+(f.score-prev.score):'   PB '+p.best[k])
 t(change,98,107,15,gradeUp||record||gateUp?gold:grey,'left',221)
 t((free?'KILLS '+f.kills+'   HULL '+Math.floor(f.hp):'KILLS '+f.kills+'   CIV '+f.civilian)+'   ACC '+(f.shotsFired?Math.round(100*(f.shotsHit||0)/f.shotsFired):0)+'% '+(f.shotsHit||0)+'/'+(f.shotsFired||0)+'   '+clock(Math.ceil(f.elapsed)),98,130,13,paper,'left',221)
 if(free){
  for(let j=0;j<7;j++)b(18+44*j,149,38,7,f.rings[j]?.done?mint:slate)
  t('GATES  '+f.passed+' / 7',18,179,16,mint);t('+'+250*f.passed+' PTS',318,179,15,gold,'right')
  t(f.passed===7?'All gates cleared'+(gateSecs?'  •  '+clock(gateSecs)+' '+gateGrade(gateSecs):''):(7-f.passed)+' more for Through the Eye  •  gold '+clock(gatePars[0]),18,201,14,gateRecord?gold:grey)
 }else if(win){medals.forEach((name,j)=>{
  let bit=1<<j,y=156+21*j,got=!!(f.medals&bit),fresh=got&&!(prev.bits&bit),c=got?[mint,'#78d1ff',gold][j]:grey
  b(17,y-13,21,14,got?c:slate);b(21,y-13,3,14,ink);b(31,y-13,3,14,ink)
  if(got){g.save();g.translate(27.5,y);g.rotate(Math.PI/4);b(-5,-5,10,10,ink);b(-4,-4,8,8,step===3+j?paper:gold);g.restore()}
  t(name+(!got&&(prev.bits&bit)?' • KEPT':''),47,y,14,got?paper:grey,'left',155);let desc=got?(fresh?'NEW  +200':'+200'):['CIV −'+f.civilian*400,'HULL '+Math.floor(f.hp)+'/350','PAR '+clock(cfg.par)][j]
  t(desc,318,y,14,got?gold:j===0?red:grey,'right',110)
 })}else{
  let [main,total]=counts(f)
  t('TARGETS '+main+' / '+total,18,157,15,mint);t(f.civilian?'CIV −'+400*f.civilian:'0 CIV HITS',318,157,15,f.civilian?red:grey,'right')
  b(18,167,300,4,slate);b(18,167,300*main/total,4,mint)
  t(f.autoSaved?'Autorotation saved half your points.':f.result==='OUT OF BOUNDS'?'Turn back before the timer hits zero.':f.result==='CIVILIAN CASUALTIES'?'3 homes hit. Take a clear angle.':f.result==='CONVOY ESCAPED'?'Cut the bridge before they cross.':m===3&&f.visits?'Save flares for the home run.':'Return to the pad for repairs.',18,195,14,paper)
 }
 let message=unlock?'UNLOCKED  /  '+missions[m+1].name.toUpperCase():free?gateRecord?'NEW GATE TIME  /  '+clock(gateSecs):gateUp?'NEW GATE RECORD':rangeRecord?'NEW RANGE BEST  /  '+f.score:win?'FLIGHT LOGGED':'RETRY  /  RANGE':!win?prev.grade?'BEST RANK PRESERVED':m<3?'CLEAR FOR  /  '+missions[m+1].name.toUpperCase():'FINAL SORTIE  /  03':m===3?'CAMPAIGN CLEAR':record?'NEW PERSONAL BEST':'MISSION COMPLETE'
 let c=!win&&!gateUp?red:unlock||gateUp||gateRecord||rangeRecord||m===3?gold:mint
 b(13,211,310,32,c===gold?'#483719':c===mint?slate:'#402824');b(13,211,3,32,c)
 if(unlock){
  chip(g,m===1?'tank':'radar',16,212,62,30)
  t('0'+(m+1)+'  OPEN',85,232,14,gold,'left',69)
  t(missions[m+1].name.toUpperCase(),316,233,19,step===5?gold:paper,'right',153)
 }else{wings(g,42,227,.9,c);t(message,70,232,15,c,'left',245)}
 if(step<10)b(16,241,30*step,2,c)
}

// Mission log only. Count against the full manifest, not just units that
// already spawned. A wingman killed out of sequence still counts once.
const legs=[[],[['boat','Harbour',2],['truck','Town roads',3]], [['convoy','Convoy',4],['sam','Ridge SAM',1],['fuel','Depot',4],['boat','Relief',3]], [['radar','Radar',1],['sam','SAMs',2],['base','Base',2],['heli','Duel',1],['road','Gauntlet',4]],[]]
function key(u,m){return m===3&&['aa','tank','truck'].includes(u.kind)?'road':u.convoy?'convoy':u.kind==='hq'||u.kind==='hangar'?'base':u.kind}
export function recordLegs(f,live){
 if(!f.mission||f.mission===4)return
 let stamp=f.units.length*256+live.length
 if(f.sortieStamp===stamp)return
 f.sortieStamp=stamp
 if(!f.splits)f.splits={}
 for(let [id,,need] of legs[f.mission]){
  if(f.splits[id]!=null)continue
  let n=0;for(let u of f.units)if(u.main&&u.dead&&key(u,f.mission)===id)n++
  if(n===need)f.splits[id]=f.elapsed
 }
}

import {photo} from './recognition.js'
const plates=[[],[['boat','BOAT ×2'],['truck','TRUCK ×3']], [['tank','CONVOY'],['sam','SAM'],['fuel','FUEL ×4'],['boat','RELIEF']], [['radar','RADAR'],['sam','SAM ×2'],['hq','HQ'],['hangar','HANGAR'],['heli','DUEL']],[]]
function chip(g,id,x,y,w,h){let [b]=paint(g)
 b(x,y,w,h,'#122f31');for(let j=4;j<h;j+=7)b(x,y+j,w,.6,'#224143')
 for(let j of [0,1])for(let k of [0,1]){let X=x+j*w,Y=y+k*h;b(X,Y,j?-6:6,k?-1:1,'#70998b');b(X,Y,j?-1:1,k?-5:5,'#70998b')}
 photo(g,id,x+1,y+1,w-2,h-2)
}
const call=[[],['Port','Town','Home'],['Convoy','SAM','Depot','Boats','Home'],['Radar','SAMs','Base','Duel','Road','Home'],[]]
export function legNote(f){
 let m=f.mission,j=f.leg||0,next=m===4?f.passed+'/7 GATES'+(f.passed<7?' · GOLD '+clock(gatePars[0]):' · '+(f.gateAt?clock(Math.ceil(f.gateAt))+' '+gateGrade(Math.ceil(f.gateAt)):'LAND HOME')):f.rtl?'LAND':!j?'PORT':call[m][j]
 if(!f.rtl&&m<4&&j){let l=legs[m];while(j<l.length&&f.splits?.[l[j][0]]!=null)j++;next=call[m][j]}
 return 'HULL '+Math.floor(f.hp)+'  '+f.score+' PTS  /  '+(m===4||f.rtl?'':'NEXT ')+(next||'HOME').toUpperCase()
}
// Briefing chart: projected from sortie coordinates. Stations are not
// waypoints for flight, nor does previewing a dossier advance a save.
function route(g,m){let [b,t]=paint(g),free=m===4,h=free?132:69,top=74
 let plan=missions[m].route
 let pt=([x,z])=>[m===1?175+x*.31:93+x*.136,top+h-9+z*((h-19)/[0,780,1510,1700,1280][m])]
 b(16,top,304,h,'#193a30');g.save();g.beginPath();g.rect(16,top,304,h);g.clip()
 let port=pt([-360,-530]),river=pt([650,-930]),home=pt([0,0]);b(16,top,port[0]+12-16,h,'#123344');b(port[0],river[1]-3,320,6,'#123344')
 for(let x=22;x<320;x+=15)b(x,top,.5,h,'#426053');for(let y=top+4;y<top+h;y+=15)b(16,y,304,.5,'#426053')
 for(let j=0;j<24;j++){let x=68+(j*57)%257,y=top+8+(j*41)%h;g.fillStyle='#315345';g.beginPath();g.moveTo(x-7,y+5);g.lineTo(x,y-3);g.lineTo(x+6,y+5);g.fill()}
 let points=plan.map(pt)
 g.beginPath();for(let [x,y] of points)g.lineTo(x,y);g.strokeStyle=mint;g.lineWidth=1.6;g.stroke()
 points.forEach(([x,y],j)=>{b(x-4,y-4,8,8,ink);b(x-3,y-3,6,6,j&&j<points.length-1?gold:mint)})
 t('FOB',home[0]-8,home[1]+4,12,mint,'right');t(['','PORT','PORT','VIPER','GATE 7'][m],[0,23,20,202,247][m],top+[0,23,34,15,24][m],12,paper)
 if(m===1)t('TOWN',241,top+17,12,paper)
 if(m===2)t('DEPOT',104,top+13,12,paper)
 if(m===4)t('TRUSS',137,top+40,12,paper)
 b(224,top+h-19,96,19,ink);t(['','18:40 DUSK','14:10 DAY','04:30 NIGHT','16:30 DAY'][m],315,top+h-5,13,gold,'right')
 g.restore()
}
export function dossier(g,f){let [b,t]=paint(g),m=f.mission,p=f.settings,cfg=missions[m],cards=plates[m]
 route(g,m)
 cards.forEach(([id,label],j)=>{let w=308/cards.length-4,x=16+(w+4)*j
  chip(g,id,x,147,w,44);t(label,x+w/2,205,13,mint,'center',w)
 })
 let orders=cfg.brief.slice()
 if(m===1)orders=[p.trained?'Fly northwest to the harbour.':'Hover 16–28 m for 30 s or fly out.','Sink both patrol boats at the port.','Hit 3 marked trucks. Spare homes.','3 civ hits fail. Land at FOB.']
 if(m===2)orders=['Stop 4 vehicles before town.','Cut bridge early to trap them.','Hit ridge SAM and 4 fuel tanks.','Sink 3 relief boats. Land at FOB.']
 if(m===3)orders=['Hit radar, then both SAM sites.','Level HQ and hangar. Win the duel.','One service. Save ammo for home.','Clear 4 road threats. Land at FOB.']
 if(m===4)orders=['Thread 7 gates. Gold par '+clock(gatePars[0])+', silver '+clock(gatePars[1])+'.','Range targets pay 150. Chain your shots.','Two satellite pads: full service, no timer.','Land home to log gates, range and time.']
 orders.forEach((s,j)=>{t('0'+(j+1),17,225+j*18,13,gold);t(s,43,225+j*18,14,paper,'left',276)})
 // Medal conditions and rank thresholds up front, not just at debrief.
 if(m===4)t(toyLine(p)+' · S '+cfg.rank[2],168,297,12,mint,'center')
 else{let bits=p.medals[m-1];t(['○CLEAN','○HULL350','○PAR '+clock(cfg.par)].map((s,j)=>bits&(1<<j)?'●'+s.slice(1):s).join(' '),17,297,11,mint);t('B'+cfg.rank[0]+' · A'+cfg.rank[1]+' · S'+cfg.rank[2],318,297,11,gold,'right')}
 let next=m===4?'BEST  '+p.rings+' / 7   •   +250 PER GATE':'PAR '+clock(cfg.par)+'  /  '+(m===3?'CAMPAIGN FINALE':(p.unlocked<=m?'OPENS ':'NEXT  ')+missions[m+1].name.toUpperCase())
 b(14,304,308,26,slate);t(next,168,322,14,gold,'center')
}
function counts(f){let main=0;for(let u of f.units)if(u.dead&&u.main)main++;return [main,legs[f.mission].reduce((n,row)=>n+row[2],0)]}
export function dispatchCard(g,f){let [b,t]=paint(g),m=f.mission,[n,total]=counts(f),p=f.settings
 let desc=m===4?toyLine(p):'TOUR   '+[0,1,2].filter(i=>p.grades[i]>=2).length+'/3   •   '+[0,1,2].reduce((s,j)=>s+[1,2,4].filter(bit=>p.medals[j]&bit).length,0)+'/9 MEDALS'
 b(14,250,308,37,'#112927')
 if(!f.win&&m!==4){
  let u=f.units.find(u=>u.main&&!u.dead),id=u?.kind
  if(id)chip(g,id,17,251,66,35)
  let name=({aa:'AA GUN',boat:'PATROL BOAT',truck:'TRUCK',sam:'SAM SITE',fuel:'FUEL TANK',heli:'GUNSHIP',radar:'RADAR',hq:'HQ',hangar:'HANGAR',tank:'TANK'})[id]
  t(id?'PENDING  /  '+name:'RETURN TO FOB',id?200:168,274,15,mint,'center',215)
 }else t(desc,168,274,16,mint,'center')
}
export function ledger(g,f){let [b,t]=paint(g),m=f.mission,free=m===4,win=f.win,[main,total]=counts(f),p=f.settings
 t('0'+m+'   /   FLIGHT LOG',17,30,16,mint);t(clock(Math.ceil(f.elapsed)),318,30,16,gold,'right')
 t(missions[m].name,17,56,22);t('RANK '+grades[f.grade],318,55,18,win?gold:red,'right')
 if(!free){let list=legs[m];list.forEach(([id,label,need],j)=>{let stride=Math.floor(136/list.length),y=68+j*stride,h=stride-2,group=f.units.filter(u=>u.main&&key(u,f.mission)===id),done=group.filter(u=>u.dead).length,ok=done===need,split=f.splits?.[id]
  b(16,y,304,h,ok?'#153731':'#192b2c');b(16,y,3,h,ok?mint:grey)
  chip(g,id==='road'||id==='convoy'?'tank':group[0]?.kind||(id==='base'?'hq':id),22,y+1,60,h-2)
  t(label,90,y+h/2+5,15,paper,'left',101);t(done+'/'+need,221,y+h/2+5,15,ok?mint:grey,'center');t(ok?(split!=null?clock(Math.ceil(split)):'CLEAR'):!group.length?'WAIT':'OPEN',311,y+h/2+5,15,ok?gold:grey,'right')
 })}else{
  t('GATE RUN   '+f.passed+' / 7',17,88,17);t('BEST   '+p.rings,318,88,16,gold,'right')
  f.rings.forEach((r,j)=>{let x=17+44*j;b(x,102,38,40,r.done?mint:slate);t('0'+(1+j),x+19,128,17,r.done?ink:paper,'center')})
  t('TARGETS   '+f.kills+' / 7',17,170,16);t('HULL   '+Math.floor(f.hp),318,170,16,mint,'right')
  t(toyLine(p),17,194,14,mint);t('S '+missions[m].rank[2],318,194,14,grey,'right')
 }
 let medals=[1,2,4].filter(b=>f.medals&b).length,extra=f.kills-main
 let rows=[[free?'GATES   × '+f.passed:'PRIMARY   × '+main,free?f.passed*250:main*500],[free?'KILLS   × '+extra:'OTHER   × '+extra,extra*150],['CIV HITS   × '+f.civilian,-400*f.civilian],['LANDING',win?1000:0],['MEDALS   × '+medals,200*medals]]
 for(let j=0;j<rows.length;j++){
  let [s,v]=rows[j],x=17+j%2*155,y=222+Math.floor(j/2)*23
  b(x,y-16,149,20,'#102b29');t(s,x+4,y,13,grey,'left',92);t(String(v),x+144,y,15,v<0?red:mint,'right',49)
 }
 t('TOTAL '+f.score,318,269,17,gold,'right',144)
 b(17,280,302,1,'#487364')
 t(f.autoSaved?'TOTAL AFTER 50% RESCUE CUT':win?free?'HOME  /  FLIGHT LOGGED':'HOME  /  '+main+' OF '+total+' DESTROYED':f.result,17,301,15,win?mint:red)
 let tip=free?'Gates can be flown in any order.':!win?'Replay keeps your best and medals.':f.civilian?'Clean skies: avoid civilian hits.':f.hp<350?'Iron hull: land with 350+ hull.':f.elapsed>missions[m].par?'Beat '+clock(missions[m].par)+' for the time medal.':'All medals  /  target extra units.'
 if(win&&f.grade<5){let needed=missions[m].rank[f.grade-2]-f.score;tip=grades[f.grade+1]+' RANK  /  '+needed+' MORE PTS  •  '+(f.civilian?'SPARE HOMES':free?'GATES + HITS':'EXTRAS +150')}else if(f.grade===5&&medals===3)tip='Top rank  /  all three medals.'
 t(tip,17,319,14,paper)
 const h=f.fun||{}
 b(16,323,304,60,'#123334');t('STYLE '+(h.score||0)+'   /   SEPARATE FROM RANK',22,339,14,gold,'left',288)
 t('CHAIN ×'+(h.bestChain||0)+'   STUNTS '+(h.rings||0)+'   RESCUE '+(h.rescues||0)+'   SUPPLY '+(h.supply||0),22,350,12,mint,'left',290)
 let ws=f.weaponStats||[[0,0],[0,0],[0,0]],wp=j=>ws[j][0]?Math.round(100*ws[j][1]/ws[j][0])+'% '+ws[j][1]+'/'+ws[j][0]:'—';t('GUN '+wp(0)+'   RKT '+wp(1)+'   MSL '+wp(2),22,365,12,mint,'left',290)
 t(f.eventText||'EVENT LOG',22,380,12,paper,'left',290)
}
// Optional field patches count even on a failed flight. No grade or objective reads these.
const badges=['HOT PAIR','TRIPLE','STORM RIDER','COUNTERSTRIKE','ACE BREAKER','LIFELINE','RUNNER']
const hints=['Chain 2 kills','Chain 3 kills','Ride out a gust','Beat the ambush','Down Viper Ace','Rescue a pilot','Collect supplies']
export function stampEvents(f,p){
 let h=f.fun,n=h.bestChain||0,amb=f.units.filter(u=>u.ambush),ace=f.units.find(u=>u.ace),clear=amb.length&&amb.every(u=>u.dead)
 let now=0,old=p.fieldPins||0
 ;[n>=2,n>=3,f.gustIndex,clear,ace?.dead,h.rescues,h.supply].forEach((v,j)=>{if(v)now|=1<<j})
 f.currentPins=now; f.freshPins=now&~old;p.fieldPins=old|now
 f.newPins=badges.filter((_,j)=>f.freshPins&(1<<j)).length
 f.pinCount=badges.filter((_,j)=>p.fieldPins&(1<<j)).length
 f.previousChain=p.chainRecord||0;f.repeatPins=badges.filter((_,j)=>now&old&(1<<j)).length
 f.patchLead=badges.find((_,j)=>f.freshPins&(1<<j))||badges.find((_,j)=>now&(1<<j))
 f.chainUp=n>=2&&n>p.chainRecord;p.chainRecord=Math.max(p.chainRecord||0,n>=2?n:0)
 let event=ace?'VIPER ACE '+(ace.dead?'DOWN':'SEEN'):amb.length?'AMBUSH '+(clear?'STOPPED':'SEEN'):f.chain?'DEPOT CHAIN':h.rescues?'RESCUE':h.supply?'SUPPLY PICKUP':h.rings?'STUNT RUN':'PATROL'
 f.eventText=event+'   /   '+(f.gustIndex||0)+(f.gustIndex===1?' GUST SURVIVED':' GUSTS SURVIVED')
}
export function eventWall(g,f){let [b,t]=paint(g),p=f.settings,h=f.fun||{}
 t('FIELD PATCHES',17,34,22,mint);t((f.pinCount||0)+' / 7',318,34,18,gold,'right')
 t(f.eventText||'EVENT LOG',17,59,15,paper)
 b(16,71,304,44,'#373223');t((f.chainUp?'NEW BEST':'BEST')+' ×'+(p.chainRecord||0),23,91,17,gold);t('THIS RUN ×'+(h.bestChain||0),312,91,15,paper,'right')
 t((f.chainUp?'WAS ×'+f.previousChain+'  →  ':'')+'CHAIN +'+(h.chainPaid||0)+' STYLE  /  UNRANKED',23,109,13,mint,'left',290)
 badges.forEach((name,j)=>{let mask=1<<j,y=122+j*37,got=p.fieldPins&mask,fresh=f.freshPins&mask,c=got?[gold,'#ff9765','#91dfff','#ff977a','#e3bcff',mint,'#ecdb92'][j]:grey
 b(16,y,304,34,got?'#163839':'#102625');b(16,y,3,34,c)
 g.save();g.translate(39,y+17);g.rotate(Math.PI/4);b(-10,-10,20,20,c);b(-8,-8,16,16,ink);g.restore()
 if(got){for(let i=0;i<3;i++)if((j+1)&(1<<i))b(32+i*5,y+12,4,10,c)}else t('?',39,y+5+17,14,c,'center')
 t(name,60,y+22,15,c,'left',130)
 const run=f.currentPins&mask
 t(fresh?'★ NEW':run?'REPEAT':got?'SAVED':'LOCKED',312,y+14,13,fresh?gold:run?mint:grey,'right',112)
 const why=['×'+h.bestChain+' chain','×'+h.bestChain+' chain','Gusts held: '+f.gustIndex,'Ambush beaten','Ace down','Pilot rescued','Supply taken']
 t(run?why[j]:hints[j],312,y+29,13,paper,'right',115)
 })}
