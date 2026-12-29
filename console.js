import {card,drills,board,swatch} from './carnival.js'
let guideFrom='help',quiz=0,answer=-1
import {patchBar,patchRow,styleLine} from './patches.js'
import {lesson,lessonArt,startLesson} from './lesson.js'
import {eventWall,roster,report,recommended,clock,dossier,ledger,legNote,dispatchCard,toyLine} from './flightlog.js'
import {titleArt} from './flyby.js'
import {point} from './laser.js'
import {pixels,dot,flightStrip} from './terminal.js'
import {missions,grades,presets} from './operations.js'
import {guide} from './handbook.js'
import * as mix from './sound/mix.js'
const g=pixels.getContext('2d'),mint='#92f7c6',gold='#ffc465',ink='#0b191a',grey='#9ab3ab',paper='#f5f0d3',red='#f97451'
let origin='select',firstRun=false,destination='select',returnRow=0,slideX=null,sticky=null,flash='',flashEnd=0
let ready=false,panel=null,boxes=[],cache='',cursor=0,parent='title',help=0,oldScene='',handMode=true,lastHit=-1,slide=-1,dragRow=-1
on('gpu',()=>{ready=true;cache=''})
function line(x,y,X,Y,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function block(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function text(s,x,y,n=14,c=paper,align='left'){g.fillStyle=c;g.font='bold '+n+'px monospace';g.textAlign=align;g.fillText(s,x,y,318)}
function render(f,rows,foil,hover){let s=f.scene,p=f.settings,m=f.mission,cfg=missions[m];g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,336,460)
 const title=s==='title'
 // Gold always means committed. Mint and the laser border are focus only.
 const kit=presets[p.preset].toUpperCase()
 const manifest=[[1200,38,8,12],[1800,m===3?30:24,m===3?6:4,12],[m===3?1000:800,48,12,8]]
 function stores(y,pack,chosen=''){
  for(let [j,key] of ['GUN','RKT','MSL','FLR'].entries()){
   let x=16+77*j,arm=key===chosen
   block(x,y,73,52,arm?'#4b3516':'#10322e');block(x,y,73,2,arm?gold:mint)
   text(key,x+36,y+19,15,arm?gold:mint,'center');text(String(pack[j]),x+36,y+45,24,!pack[j]?red:paper,'center')
  }
 }
 if(title){block(6,6,4,122,gold);block(6,6,324,2,gold);text('KESTREL  /  07',20,26,12,mint);g.save();g.translate(12,0);g.scale(.77,1);g.transform(1,0,-.12,1,11,0);g.font='italic 900 39px sans-serif';g.fillStyle=paper;g.fillText('ATTACK',5,65);g.fillStyle=gold;g.font='italic 900 48px sans-serif';g.fillText('HAWK',2,108);g.restore();block(151,84,33,24,gold);text('VR',167,102,19,ink,'center')
  // Progress strip: the tour at a glance before a single press.
  let tour=[0,1,2].filter(j=>p.grades[j]>=2).length,medalCount=[0,1,2].reduce((n,j)=>n+[1,2,4].filter(bit=>p.medals[j]&bit).length,0),next=recommended(p)
  // Progress rides the lower trim; never cover the moving gunship.
  block(11,109,319,19,'#061d2afd')
  for(let [j,part] of ['TOUR '+tour+'/3','MEDALS '+medalCount+'/9','GATES '+p.rings+'/7',tour===3?'CHASE S':'NEXT 0'+next].entries()){
   const x=[14,89,183,260][j];text(part,x,123,12,j===3?gold:mint)
  }
  block(12,168,312,21,'#0c2430fb');g.save();g.translate(0,-20);patchBar(g,p);g.restore()
 }
 else{block(5,6,326,449,'#061614fa');block(5,6,326,4,gold);if(s!=='pins'&&s!=='log'&&s!=='debrief'&&s!=='lesson'){text(s==='pause'?'':s==='center'?'':s==='settings'?'SETTINGS   /   '+(parent==='pause'?'IN FLIGHT':'TITLE'):'AH  /  07     •     KESTREL COMMAND',19,30,13,mint);text(({select:'Flight roster',brief:cfg.name,load:'Select loadout',center:'Seated calibration',settings:'Pilot settings',restart:'Restart sortie?',end:'Leave flight?',credits:'Credits',help:guide[help][0],pause:'Paused',debrief:f.result})[s]||'',17,60,24,paper);line(18,66,320,66,'#476259')}}
 function notes(lines,y=99,gap=27){lines.forEach((a,j)=>text(a,18,y+j*gap,13,j===0?mint:paper))}
 if(s==='lesson')lessonArt(g)
 if(s==='field')board(g,p)
 if(s==='school')card(g,quiz,answer)
 if(s==='end'||s==='restart')notes([cfg.name.toUpperCase(),'This flight will not be scored.','Best scores and unlocks stay saved.',s==='end'?'Return to the main menu?':'Start again with this loadout?'],107,32)
 if(s==='settings'){
  block(14,71,308,24,'#173b31');text(flashEnd>time.now?flash:cursor===0?(p.grab?'L LIFT + TURN  /  R TRAVEL':'STICKS: L LIFT + YAW  /  R FLY'):'AUTO-SAVE  /  PILOT PROFILE',168,88,14,mint,'center')
 }
 if(s==='select')roster(g,p)
 if(s==='brief')dossier(g,f)
 if(s==='load'){
  block(16,71,304,27,gold);text('FITTED   /   '+kit,168,91,19,ink,'center')
  stores(102,manifest[p.preset])
  block(16,158,304,24,'#2d3831');text('TIP / '+['','Approach town along the road.','Cut the bridge before they cross.','Radar first. Save two missiles.','Match gate height on approach.'][m],20,174,13,gold)
 }
 if(s==='center'&&f.vr){
  block(17,80,302,124,'#10312c');block(17,80,3,124,mint)
  // A static, binocular horizon reference, not a head-following target.
  for(let j of [-1,1]){line(168+j*18,118,168+j*116,118,mint,2);line(168+j*42,112,168+j*42,124,mint,2);line(168+j*14,118,168,127,gold,3)}
  block(166,108,4,10,gold);text('SIT UPRIGHT  /  FACE AHEAD',168,158,17,paper,'center')
  text('Press A or either trigger',168,184,15,mint,'center')
  text(p.grab?'GRAB  /  SQUEEZE SIDE GRIPS':'ANALOG  /  THUMBSTICKS',18,226,16,gold)
  text(p.grab?'Left: lift or slide to turn.':'Left: lift and turn.',18,247,14,paper)
  text(p.grab?'Right: push, pull or slide.':'Right: forward, back and slide.',18,266,14,paper)
  text('Hold left stick click for menu.',18,285,14,mint)
  text(p.grab?'Grip to fire. Free hand: tap panel.':m===1&&!p.trained?'Hover 30 s at 16–28 m.':'Release sticks to hold position.',18,311,14,mint)
 }else if(s==='center')notes(['Face straight ahead and sit upright.','Quest: tap Enter VR top-right first.','Choose CENTRE AND LAUNCH to start.','',m===1?'Lift to 16–28 m. Hold still 30 s.':'Release both sticks for stable hover.',m===1?'Fly out to skip. You can recentre':'You can recentre',pointer.touch?'by tapping ZERO.':'by pressing T.'])
 if(s==='pause'){
  text(cfg.name.toUpperCase(),18,81,13,mint);text(clock(f.elapsed)+(m===4?'':' / '+clock(cfg.par)),318,81,13,gold,'right')
  text((f.leg?f.leg+'/'+(m===1?3:5)+'  ':'')+f.title,18,100,17,paper)
  text(f.hint,18,118,15,gold);text(legNote(f),18,135,13,grey)
 }
 if(s==='pause'){
  // Keep the objective, mission timer, hull and Touch reconnect card intact.
  block(15,13,306,26,'#10322e')
  text((presets[f.preset]||presets[p.preset]).toUpperCase(),21,32,16,gold)
  const qty=f.weapon==='MSL'?f.missiles:f.rockets
  text(f.weapon+' '+qty+'  /  FLR '+f.flares,315,32,16,qty?paper:red,'right')
 }
 if(s==='center'){
  text('FITTED  /  '+kit,18,30,16,gold)
 }
 if(title||s==='pause'){
  let y=title?129:141,h=title?39:41
  // Help card, not a button: flat grey edge, plain words, no press styling.
  block(12,y,312,h,'#0a2422e8');block(12,y,3,h,grey)
  if(!f.vr){
   let cy=y+Math.round(h/2)
   for(let j of [0,1]){block(24+j*15,cy-7,14,15,grey);block(27+j*15,cy-4,8,8,ink)}block(32,cy-7,11,4,grey)
   text('QUEST 3  /  HEADSET',65,cy-2,title?16:14,mint)
   text('Enter VR, then wake Touch.',65,cy+15,14,paper)
  }else{
   const missing=f.hands===1?'RIGHT':f.hands===2?'LEFT':'BOTH',waiting=f.hands!==3
   const set=f.justSeated>time.now
   let action=f.xrHint==='sync'?'QUEST  /  SEATED':waiting?(f.xrHint==='connect'?'RELINK ':'WAKE ')+missing+' TOUCH':!f.insideXR?'Y  →  STEP IN':set?'SEAT CENTRED':s==='pause'?'A / TRIGGER: CONFIRM':'A OR EITHER TRIGGER'
   let sub=f.xrHint==='sync'?'Face straight ahead':waiting?(f.xrHint==='connect'?(f.hands?'Reconnect in VR':'Reconnect both in VR'):'Tap a trigger to wake'):
     !f.insideXR?'Aim at Step In, pull trigger':s==='pause'?'B resumes  •  ↓ Main menu':'Stick to move  •  B back'
   for(let j=0;j<2;j++){
    let x=21+j*29,on=f.hands&(1<<j),c=on?mint:gold
    block(x,y+6,25,h-12,on?mint:'#49311b');block(x,y+6,25,2,c);block(x,y+h-8,25,2,c)
    text(j?'R':'L',x+12,y+h/2+6,18,on?ink:c,'center')
   }
   text(action,85,y+h/2-1,title?18:16,waiting?gold:mint)
   text(sub,85,y+h/2+16,14,paper)
  }
 }
 if(s==='help'){['TOUCH','QUEST','PC','NOTES'].forEach((a,j)=>{let x=18+j*76;block(x,72,72,18,j===help?mint:'#17372f');text(a,x+36,85,11,j===help?ink:grey,'center')});notes(guide[help][1],106,16)}
 if(s==='credits')notes(['ATTACK HAWK VR','Direction     @ElizaBackrooms','Flight deck   Savi + Spawn','Setting       Kestrel Valley','Sound         Original synth score','','For the pilots who bring it home.'])
 if(s==='debrief'){report(g,f,foil);if(rows.length<4)dispatchCard(g,f)}
 if(s==='pins'){g.save();g.scale(1,.86);eventWall(g,f);g.restore()}
 if(s==='log'){g.save();g.scale(1,.86);ledger(g,f);g.restore()}
 rows.forEach(({label,y,disabled,slider,h},j)=>{
  const active=j===cursor&&!disabled,aimed=hover===j,bg=active?mint:disabled?'#182a2a':'#102923fa',fg=disabled?'#a2b9b4':active?ink:paper,mid=y+h*.5
  block(12,y,312,h,bg);block(12,y,4,h,active?gold:'#456962')
  if(title){let tint=j===0?gold:mint;block(12,y,4,h,tint);if(!active){block(16,y,36,h,j===0?'#402f30':'#153a34');for(let k=0;k<3;k++){g.fillStyle=tint+'22';g.beginPath();let x=258+k*17;g.moveTo(x,y+h);g.lineTo(x+21,y);g.lineTo(x+32,y);g.lineTo(x+11,y+h);g.fill()}}patchRow(g,j,y,active,p)}
  if(aimed){let c=disabled?red:gold;block(12,y,312,2,c);block(12,y+h-2,312,2,c);block(320,y,4,h,c)}
  if(s==='load'&&j<3){
   const fitted=p.preset===j
   text(presets[j].toUpperCase(),22,mid+6,16,fg)
   if(fitted){block(212,y+7,81,h-14,gold);text('FITTED',252,mid+6,16,ink,'center')}
   else text(['Recommended','More cannon','Heavy arms'][j],289,mid+5,15,fg,'right')
   text(active?'▶':'›',314,mid+6,14,fg,'right')
  }else if(s==='settings'&&j===4){swatch(g,p.graphics,y,fg)}else if(slider!=null){text(label,22,mid+5,14,fg);text(String(slider),119,mid+5,14,fg,'right');
   for(let k of [0,1]){let x=130+k*150;block(x,y+4,37,h-8,active?'#6ed7ac':'#265148');text(k?'+':'−',x+18,mid+7,21,fg,'center')}
   block(174,mid-2,99,4,'#456962');block(174,mid-2,slider*.99,4,active?ink:mint);block(171+slider*.99,mid-9,6,18,active?ink:gold)
  }else if(s==='load'&&j===3){text('LAUNCH  /  '+kit,26,mid+6,18,fg);text(active?'▶':'›',308,mid+6,16,fg,'right')}else{g.fillStyle=fg;g.font='bold 15px monospace';g.textAlign='left';g.fillText(label,title?56:26,mid+(rows[j].sub?-3:5),title?238:266);if(rows[j].sub){g.font='bold 12px monospace';g.fillStyle=active?'#194642':disabled?'#96afa9':grey;g.fillText(rows[j].sub,title?56:26,mid+14,title?238:264)};text(disabled?'×':active?'▶':'›',308,mid+6,16,fg,'right')}
 })
 if(f.vr&&s!=='pause'){
  let missed=f.hands===1?'RIGHT':f.hands===2?'LEFT':'BOTH'
  let tip=f.xrHint==='sync'?'L  +  R     /     TOUCH':f.hands!==3?(title?(f.hands?'STICK + TRIGGER TO CONFIRM':f.xrHint==='connect'?'WHEN BOTH GREEN  /  Y → STEP IN':'TAP BOTH TRIGGERS'):'WAKE '+missed+'  /  RECONNECT IN VR'):!f.insideXR?'Y OPENS THE WINDOW MENU':f.justSeated>time.now?'SEAT CENTRED':s==='lesson'?'PRACTICE ONLY   /   B BACK':hover>=0?rows[hover].disabled?'LOCKED   /   CLEAR PRIOR MISSION':'LASER + TRIGGER   /   B BACK':'STICK + TRIGGER   /   B BACK'
  block(12,435,312,22,'#071c1bee');text(tip,168,451,14,f.hands!==3?gold:mint,'center')
 }
 gpu.writeTexture(pixels,[0,0,0],[672,920,1])}
function clear(){for(let b of boxes)destroy(b);boxes=[]}
export function menu(f,i,t,cam,launch,quit){let s=f.scene,p=t.pilot,m=f.mission
 if(s==='fly'){if(panel){point(null);dot(null,false)}if(panel){destroy(panel);panel=null;clear();cache='';oldScene=''}return}
 if(!ready)return
 if(s==='title')titleArt(flightStrip)
 for(let panelFace of having('panel'))if(panelFace.size.x>.1)panelFace.size=[.001,.001,.001]
 let hit=point(f.vr&&f.insideXR?i:null,f.cabin);
 let rows=[],lessonKey='',go=k=>{f.scene=k},resume=()=>{go('fly');page.breather(0)}
 const back=()=>{
  if(s==='pause')resume()
  else if(s==='school')go('field')
  else if(s==='field')go(guideFrom)
  else if(s==='lesson')go(firstRun?'title':'help')
  else if(s==='end'||s==='restart')go('pause')
  else if(['help','settings','credits'].includes(s))go(parent)
  else if(s==='pins')go('log')
  else if(s==='log')go('debrief')
  else if(s==='debrief'){quit();if(m!==4)go('select')}
  else if(s==='brief')go(origin)
  else if(s==='load')go('brief')
  else if(s==='center')go('load')
  else go('title')
 }
 const row=(label,action,disabled=false,slider,note)=>rows.push({label,action,disabled,slider,sub:note}),sub=k=>()=>{parent=s;returnRow=cursor;help=f.vr?1:pointer.touch?0:2;flashEnd=0;go(k)}
 // Quick start: the dry run is optional (HOW TO PLAY), never a forced gate.
 function enter(dest){destination=dest;firstRun=false;go(dest)}
 if(s==='title'){
  let fresh=!p.briefed&&!p.trained&&!p.rings&&!p.grades[0],tour=[0,1,2].filter(j=>p.grades[j]>=2).length
  row(fresh?'QUICK START  /  FIRST FLIGHT':'CAMPAIGN',()=>{if(fresh){origin='title';f.mission=1;p.preset=0;enter('brief')}else{origin='select';enter('select')}},false,null,fresh?'First Flight  •  hover, harbour, home':tour===3?'Tour clear  •  replay for S ranks':'Next  /  0'+recommended(p)+' '+missions[recommended(p)].name+'  •  '+tour+'/3 clear')
  row('FREE FLIGHT',()=>{origin='title';f.mission=4;enter('brief')},false,null,'Gates '+p.rings+'/7 · '+toyLine(p))
  row('PILOT SETTINGS',sub('settings'),false,null,['Cadet','Normal','Ace'][p.difficulty]+'  •  '+['PS1','PS1 Soft','Dreamcast','PS2'][p.graphics%4]+'  •  radio text '+(p.hideRadio?'off':'on'))
  row('HOW TO PLAY',sub('help'),false,null,'Dry run  •  Gates, rescues & chains');row('CREDITS',sub('credits'),false,null,'Kestrel Valley  •  Savi + Spawn')
 }
 if(s==='lesson')lessonKey=lesson(f,i,t,row,()=>{if(firstRun)go(destination);else go('help')},back,()=>mix.cue?.('click',f))
 if(s==='select'){for(let j=1;j<=3;j++){let open=p.unlocked>=j;row('0'+j+'  '+missions[j].name+(open&&p.grades[j-1]?'  •  '+grades[p.grades[j-1]]:''),()=>{origin='select';f.mission=j;go('brief')},!open,null,open?'par '+clock(missions[j].par)+' · S '+missions[j].rank[2]+' · medals '+[1,2,4].map(b=>p.medals[j-1]&b?'●':'○').join('')+(p.best[j-1]?' · PB '+p.best[j-1]:' · not flown'):'Locked  •  clear 0'+(j-1)+' '+missions[j-1].name+' first')}row('04  Free Flight',()=>{origin='select';f.mission=4;go('brief')},false,null,'Gates '+p.rings+'/7 · '+toyLine(p));row('BACK',back)}
 if(s==='brief'){row('CHOOSE LOADOUT',()=>go('load'));row(origin==='title'?'BACK TO TITLE':'BACK TO ROSTER',back)}
 if(s==='load'){presets.forEach((a,j)=>row((p.preset===j?'◆ ':'  ')+a.toUpperCase()+(j===0?'  /  RECOMMENDED':''),()=>{p.preset=j}));row('LAUNCH  /  '+presets[p.preset].toUpperCase(),()=>{if(!p.trained&&m===1||f.vr&&!f.centered)go('center');else launch()});row('BACK',back)}
 if(s==='center'){row('CENTRE AND LAUNCH',()=>{launch();f.reseat=true;f.centered=true;f.checkSeat=!!f.vr});row('BACK',back)}
 if(s==='pause'){row('RESUME',resume);row('MAIN MENU',()=>go('end'),false,null,'Leave flight  /  Keep saved progress');row('PILOT SETTINGS',sub('settings'));row('HOW TO PLAY  /  DRY RUN',sub('help'));row('CREDITS',sub('credits'));row('RESTART',()=>go('restart'))}
 if(s==='restart'||s==='end'){row('CANCEL  /  BACK TO PAUSE',back);row(s==='restart'?'YES  /  RESTART':'YES  /  MAIN MENU',s==='restart'?launch:quit)}
 if(s==='settings'){
  row('VR FLIGHT    '+(p.grab?'GRAB  /  HANDS':'ANALOG  /  STICKS'),()=>{p.grab=!p.grab})
  row('DIFFICULTY   '+['CADET','NORMAL','ACE'][p.difficulty],d=>p.difficulty=(p.difficulty+d+3)%3)
  row('COMFORT      '+['STANDARD','GENTLE','SNAP YAW'][p.comfort%3],d=>p.comfort=(p.comfort+d+3)%3)
  row('INVERT AIM   '+(p.invert?'ON':'OFF'),()=>p.invert=!p.invert)
  row('GRAPHICS     '+['PS1','PS1 SOFT','DREAMCAST','PS2'][p.graphics%4],d=>{p.graphics=(p.graphics+d+4)%4;p.ps2=true})
  row('RADIO TEXT   '+(p.hideRadio?'OFF':'ON'),()=>p.hideRadio=!p.hideRadio)
  for(let key of ['master','music','effects','voice'])row(key.toUpperCase(),(d,x)=>{
   let q=x==null?p[key]+5*d:x<169?p[key]-5:x>278?p[key]+5:Math.round((x-174)/.99)
   p[key]=Math.min(100,Math.max(0,q))
  },false,p[key]);row('PATCHES  /  CHAINS  /  TOYS',()=>{guideFrom=s;go('field')});row(parent==='pause'?'BACK TO PAUSE':'BACK TO TITLE',back)
 }
 if(s==='help'){row('DRY RUN   /   5 CONTROLS',()=>{firstRun=false;startLesson(false);go('lesson')});row('NEXT PAGE    '+(help+1)+' / 4',d=>help=(help+d+4)%4);row('FIELD SCHOOL  /  PATCHES + TOYS',()=>{guideFrom=s;go('field')});row(parent==='pause'?'BACK TO PAUSE':'BACK TO TITLE',back)}
 if(s==='field'){
  const drill=j=>()=>{quiz=j;answer=-1;go('school')}
  row('TOYS   /   GATES + RANGE',drill(0));row('STUNTS  /  RESCUE + SUPPLY',drill(2));row('CHAINS  /  PATCH DRILLS',drill(5));row(guideFrom==='settings'?'BACK TO SETTINGS':'BACK TO GUIDE',back)
 }
 if(s==='school'){
  let d=drills[quiz];lessonKey=quiz+':'+answer
  if(answer===d[8]){row(quiz===drills.length-1?'FINISH  /  FIELD SCHOOL':'NEXT  /  '+drills[quiz+1][0],()=>{if(quiz===drills.length-1)go('field');else{quiz++;answer=-1}cursor=0});row('REPLAY CARD',()=>{answer=-1;cursor=0})}
  else for(let n of [0,1])row((answer===n?'×  ':'')+d[6+n],()=>{answer=n;if(n===d[8])cursor=0})
  row('BACK TO FIELD SCHOOL',back)
 }
 if(s==='credits')row('BACK',back)
 if(s==='debrief'){if(f.win&&m<3)row('NEXT  /  '+missions[m+1].name.toUpperCase(),()=>{quit();origin='select';f.mission=m+1;go('brief')},false,null,missions[m+1].site+'  •  par '+clock(missions[m+1].par)+'  •  S '+missions[m+1].rank[2]);row((f.win?'REPLAY':'RETRY')+'  /  '+missions[m].name.toUpperCase(),launch,false,null,m===4?toyLine(p):'Best '+(p.best[m-1]||'—')+'  •  S '+missions[m].rank[2]);row(f.newPins?'FLIGHT LOG  /  '+f.newPins+' NEW PATCH'+(f.newPins>1?'ES':''):'FLIGHT LOG  /  BREAKDOWN',()=>go('log'),false,null,f.patchLead?f.patchLead+(f.newPins>1?' +'+(f.newPins-1):'')+(f.newPins?'':' REPEAT')+'  •  '+(f.chainUp?'RECORD ×'+f.fun.bestChain:'STYLE '+f.fun.score):styleLine(f));row(m===4?'MAIN MENU':'MISSION SELECT',()=>{quit();if(m!==4)go('select')})}
 if(s==='log'){row('BACK TO DEBRIEF',back);row('EVENT PATCHES  /  '+(f.pinCount||0)+' OF 7',()=>go('pins'),false,null,(f.newPins||0)+' NEW   /   '+(f.repeatPins||0)+' REPEAT   •   CHAIN +'+(f.fun?.chainPaid||0))}
 if(s==='pins'){row('BACK TO FLIGHT LOG',back);row('MAIN MENU',quit)}
 let W=canvas.width,H=canvas.height,vr=f.vr,scale=Math.min((W-46)/336,(H-28)/460,1.24),x=W/2-(W/H>1.28&&s==='title'?W*.235:12),y=H/2
 let changedPage=s!==oldScene||s==='lesson'&&lessonKey.startsWith('end')&&!cache.includes('|end')
 if(changedPage){
  dragRow=slide=lastHit=-1;slideX=null;handMode=true;sticky=null
  cursor=s==='load'?p.preset:s==='select'?(oldScene==='brief'?m:recommended(p))-1:0
  if((s==='title'||s==='pause')&&['help','settings','credits'].includes(oldScene))cursor=returnRow
  if(s==='title'&&(oldScene==='brief'||oldScene==='lesson'&&destination==='brief'))cursor=1
  if(s==='pause'&&['restart','end'].includes(oldScene))cursor=oldScene==='end'?1:5
  if(s==='debrief'&&oldScene==='log')cursor=rows.length-2
  if(oldScene==='field')cursor=s==='settings'?10:s==='help'?2:cursor
  if(oldScene==='school'&&s==='field')cursor=quiz>=5?2:quiz>=2?1:0
  oldScene=s;cache=''
 }
 cursor=Math.min(rows.length-1,cursor)
 const stride=s==='settings'&&rows.length===12?28:s==='settings'&&rows.length>=11?31:s==='settings'&&rows.length===10?34:s==='settings'&&rows.length>=9?38:s==='settings'&&rows.length===8?42:s==='settings'?47:49
 rows.forEach((r,j)=>{r.h=s==='settings'?stride-4:43;r.y=s==='pause'?184+j*44:s==='debrief'?250+(4-rows.length+j)*46:435-(rows.length-j)*stride})
 let key=[s,W,H,vr,help,m,f.xrHint,f.hands,f.insideXR,f.justSeated>time.now,rows.length].join(' ')
 if(!panel)panel=spawn({terminal:true,passable:true,at:[cam,0,0,-.27],rotation:[0,0,0],size:[1,1,.001]})
 let factor=2*.27*Math.tan(cam.camera/2)/H
 panel.at=vr?[f.cabin,0,0,-.78]:[cam,(x-W/2)*factor,0,-.27];panel.size=vr?(f.insideXR?[.52,.712,.001]:[.423,.579,.001]):[336*scale*factor,460*scale*factor,.001]
 if(boxes.length!==(!vr?rows.length:0)||!cache.startsWith(key+'|')){clear();if(!vr)for(let r of rows)boxes.push(spawn({press:{},style:`position:absolute;left:${x-156*scale}px;top:${y+(r.y-230)*scale}px;width:${312*scale}px;height:${r.h*scale}px;cursor:pointer;z-index:12;background:#0000;&:active{background:#ffb1564a}` }))}
 // Hover and click share the same projection. A still ray cannot steal
 // focus on the next page or flicker on a row seam.
 let px=vr?hit:!pointer.touch?{x:(pointer.x-x)/scale+168,y:(pointer.y-y)/scale+230}:null
 let over=px&&px.x>=12&&px.x<=324?rows.findIndex(r=>px.y>=r.y&&px.y<r.y+r.h):-1
 let old=rows[lastHit]
 if(vr&&old&&handMode&&px&&px.x>=12&&px.x<=324&&px.y>=old.y-2&&px.y<=old.y+old.h+2)over=lastHit
 const nav=s!=='lesson'&&(i.prev||i.next||i.minus||i.plus)
 if(changedPage||nav){handMode=false;sticky=px}
 else if(!handMode&&px){
  if(vr&&!sticky&&!i.trigger)sticky=px
  else if(!sticky||i.trigger||Math.hypot(px.x-sticky.x,px.y-sticky.y)>9)handMode=true
 }
 lastHit=over
 if(handMode&&over>=0&&slide<0&&!rows[over].disabled)cursor=over
 if(nav&&(i.prev||i.next)){let step=i.next?1:-1;for(let j=0;j<rows.length;j++){cursor=(cursor+rows.length+step)%rows.length;if(!rows[cursor].disabled)break}}
 let tap=boxes.findIndex(b=>b.press.pressed),start=tap>=0
 let tx=(pointer.x-x)/scale+168
 if(start)dragRow=rows[tap].slider!=null&&tx>=169&&tx<=278?tap:-1
 else if(dragRow>=0&&boxes[dragRow]?.press.held)tap=dragRow
 else dragRow=-1
 if(!i.drag){slide=-1;slideX=null}
 // Live triggers are training inputs, not menu confirmation, in dry run.
 const trainer=s==='lesson'&&!lessonKey.startsWith('end')
 const practising=trainer&&(lessonKey.startsWith('2:')&&i.rightTrigger||lessonKey.startsWith('3:')&&i.leftTrigger)
 const trigger=i.trigger&&(!trainer||handMode&&over>=0&&!practising)
 const aiming=handMode&&over>=0&&(i.rightTrigger?i.menuRight:i.menuLeft)
 if(trigger&&aiming&&rows[over].slider!=null&&hit.x>=169&&hit.x<=278)slide=over
 let picked=hit&&slide>=0?slide:trigger&&aiming?over:-1
 let hover=slide>=0?slide:handMode?over:-1
 dot(hit,i.drag,hover>=0)
 let confirm=(!trainer||!vr)&&i.confirm // off-panel trigger never confirms the cursor row
 if(trainer&&vr&&i.confirm&&!lessonKey.startsWith('3:'))confirm=true
 if(picked>=0)cursor=picked
 if(tap>=0)cursor=tap
 const adjust=nav&&(i.plus||i.minus)&&(s==='settings'&&cursor<10||s==='help'&&cursor===1)
 if(i.back||i.pause&&!trainer){mix.cue?.('click',f);back()}
 else if(confirm||tap>=0||picked>=0||adjust){
  let r=rows[cursor],initial=picked>=0?trigger:tap<0||start
  let location=picked>=0?hit.x:tap>=0?tx:null
  if(!initial&&location!=null)location=Math.min(273,Math.max(174,location))
  if(initial)mix.cue?.('click',f)
  if(!r.disabled&&(initial||slideX==null||Math.abs(location-slideX)>1.5)){
   r.action(i.minus?-1:1,location)
   if(s==='settings'&&cursor<10){flash='SAVED  /  '+[p.grab?'Grab • squeeze side grips':'Analog sticks','Cadet Normal Ace'.split(' ')[p.difficulty],['Standard','Gentle','Snap yaw'][p.comfort],p.invert?'Inverted':'Normal aim',['PS1','PS1 Soft','Dreamcast','PS2'][p.graphics],p.hideRadio?'Radio text off':'Radio text on','Master '+p.master+'%','Music '+p.music+'%','Effects '+p.effects+'%','Voice '+p.voice+'%'][cursor];flashEnd=time.now+1.45;slideX=location}
  }
 }
 let foil=s==='debrief'&&!me.reduceMotion&&!me.reduceFlashing?Math.min(10,Math.max(0,Math.floor((time.now-(f.debriefStart??f.endAt))*9))):10
 let stamp=key+'|'+lessonKey+' '+hover+' '+(flashEnd>time.now?flash:'')+' '+foil+' '+cursor+' '+rows.map(r=>r.label+r.slider+(r.sub||'')).join()+'|'+f.hp+' '+f.score+' '+f.title+' '+f.hint
 if(stamp!==cache&&s===f.scene){cache=stamp;render(f,rows,foil,hover)}
}
