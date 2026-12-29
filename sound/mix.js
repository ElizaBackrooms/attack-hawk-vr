import {sound} from 'lib/sound'
// Kestrel • 32 kHz flight stems. Narrow stereo above the bass, dry centred comms
// and alarms. Short fades seal the loops. Leave the last ceiling to lib/sound.
// World-space muzzle reports, kept audible at engagement ranges. A
// compressed travel time keeps a far report close to the tracer in VR.
export const groups={field:{near:305,late:.085}}
export const sounds={
 front:{file:'cdn/value.52fa72de93948d90ee88efa8f7480a76980df9b40303289e672cec523fb033ca.mp3'},
 run0:{file:'cdn/value.82378e0c43c60fee5f2b89f0c99e4fbe2f322e48b16d38123aaf410cf3499698.mp3'},
 run1:{file:'cdn/value.c8573c7c9389304601e69c64fbc708cc30e76d913b9a36328abe76a0a1aa370e.mp3'},
 run2:{file:'cdn/value.3d290be985903c059e1fee8435a743ea9cba73502a935c991d32d328f3bb2c85.mp3'},
 run3:{file:'cdn/value.54e1ad4dd4ec9c8d403359a159eaa52d96b40de029f67375a9f01a4a1b02f122.mp3'},

 breech:{file:'cdn/value.53a04d1a8e5993cff0f2fda12feaeeb5e79be990903223c4a4f81d4879dc1e4d.mp3'},
 chaff:{file:'cdn/value.d27d9b3f373943183a5212e63cc73ee429ca6970ad6f6744cf6db24c45019daa.mp3'},
 split:{file:'cdn/value.6fcbd1cd527fb57e6bc166508f1f253e742f82d533fe1804f703468922d67eb5.mp3'},
 plate:{file:'cdn/value.bf3791e8d431f0a295c2b0f9a023e0e1127148de9f1a5ce9bd41545593109b4c.mp3'},
 foil:{file:'cdn/value.2e279353eabeabe0485bf7cbf4afee4899c23d9d2c057aafe3802df2cb45ea15.mp3'},
 stone:{file:'cdn/value.7b39bb1d8a302c759c3790ba62af01fafd328722737779bf5d6cd7006c50ed12.mp3'},
 wake:{file:'cdn/value.672f012254f2154a712f1e86281f6f3a415c339113165a5b64381dc44560a86d.mp3'},
 cook:{file:'cdn/value.e19e918201bd48820b8033e5998a56bbfe972748817ecb250a666234e8631efa.mp3'},
  apron:{file:'cdn/value.e29667fa39653c13333f0ff0b6e443752c46d2673f8e58836aa496777d465ab9.mp3',group:'music'},
  fieldRifle:{file:'cdn/value.feb23106e1bce3b02c486cd15120a846da44fbe8b537271ff63dc4abb9e45278.mp3',group:'field'},
  fieldTank:{file:'cdn/value.aaa797e0fc3bec352cf052fec239237a027456f69a3d570a4e06de0e4ad0fa3c.mp3',group:'field'},
  fieldGun:{file:'cdn/value.b6e8b0e7b43ca97c2af3c507245fd7a2a771c7e32773230b8b1df30000f66a1a.mp3',group:'field'},
 blast:{file:'cdn/value.0f3bd02df0754ab2700cf2825d31351f7dfc3e9e794c043e20aa3137e69be037.mp3'},
 critical:{file:'cdn/value.49ee3b75825fc45635de814788a2c76de32b59de771272bcfc31afa2c70f1737.mp3'},
 bed:{file:'cdn/value.2e898bcee54c14ea1906cb296cc2fd765f439b406a5a2431309ce9f085a00973.mp3',group:'music'},
 combat:{file:'cdn/value.8c41443af651117d7dfdd56a0858ad01729935883927896133fbe09fc262a7cf.mp3',group:'music'},
 flare:{file:'cdn/value.c8314ba0191c91c9a29b4e269d984dad75656139fcfd3375f06227effb24f553.mp3'},
 click:{file:'cdn/value.9acf8fce715dc76bbd2917ffaedeccaac730ea5b793ca1013a44c1514403ac78.mp3'},
 engine:{file:'cdn/value.db6aea22dbf886a32dc7fdea309e91f03c8e1374a83464454598ffadb97c60f6.mp3'},
 hit:{file:'cdn/value.213e10e65140d043870688687bd97312589ccc3280a4460408e497b730a15fa5.mp3'},
 gun:{file:'cdn/value.c982dafd80142b7cb137f5996d8a7bb1de1b33db8ae17e67b0bb73194f62ddc4.mp3'},
 launch:{file:'cdn/value.71ebb1ba61bed5480bd3cb0eab875ae19d55a621168243c8f4fad4ada48648bd.mp3'},
 impact:{file:'cdn/value.399395860cce3c2b141140cf49fc68fda519dfc842b161b8c5c8168607e32ceb.mp3'},
 inbound:{file:'cdn/value.51409a90bb5f9e3ceb4df89f7318170174b6b7c0102498223f5f2441329bbe5e.mp3'},
 locked:{file:'cdn/value.bad8aca25e5ec6c7a05dbfd4a20e6e839dbb46558458bdac20d969d9c594c304.mp3'},
 loss:{file:'cdn/value.167841d870a53269d29c183131f473d01b92d9224bdaa8d7807f890062f86ab2.mp3'},
 paint:{file:'cdn/value.3fc0616fa0735d3a8493516b99ae5b0f3544edb26d48c3ff61de41f08e7cdfa8.mp3'},
 pull:{file:'cdn/value.c3900e1a83431d6ed9f11a7559a4cc4194a9bf2890dac759466d12d6c5055b30.mp3'},
 radioclear:{file:'cdn/value.014f8c8bb33fa07db99eb2f7a31a9bf9a59d321c82fdf8c49d07e36b4a8d7a8d.mp3',group:'voice'},
 radioconvoy:{file:'cdn/value.13f5e9fc953af9d08f542383264d4914749995e1485033883ffe5254948c29d0.mp3',group:'voice'},
 radiodamaged:{file:'cdn/value.cac5f7b29f8e56a3883fa5edd7fe928a2b20dd74f82061a1e33309c15b22d785.mp3',group:'voice'},
 radiodawn:{file:'cdn/value.5ed8ce998e0c3cf14d7b3c900a2b9b2ff07a3b2c36f525b9ac860fe6ffda15e2.mp3',group:'voice'},
 radioduel:{file:'cdn/value.093bde344cd1799956e4fdca503ede16ca93476813eea296baef50cb554a74bb.mp3',group:'voice'},
 radiofirst:{file:'cdn/value.8b9a43d908ac440760bd22be755d57ace54893edbee876c4bdc606723affdfb0.mp3',group:'voice'},
 radiohome:{file:'cdn/value.f03738aad7378ca2753b56736ce4e96fae098fcb5bb05f8b27dd5ecafbda79d3.mp3',group:'voice'},
 radiorange:{file:'cdn/value.b6080ca072a1fd76f3b2c43e00f3e324fb6b1aa88b9994656cf0990515008e38.mp3',group:'voice'},
 radioreinforce:{file:'cdn/value.9b910ef85f9d87bd79ee72efd749d25d2e098836f5f7b21a2dedee6a6cecc9ac.mp3',group:'voice'},
 radioriver:{file:'cdn/value.eff0ea0aab03a42c81485fdbedd5eac34b02191cb1cdcf51a4283e4f97f0b08f.mp3',group:'voice'},
 radiosam:{file:'cdn/value.44eccdf94ae6fb6506c24ca79638013ce2ffeae2f479fa67ff8c9717d2f7d283.mp3',group:'voice'},
 ring:{file:'cdn/value.8e1f116c9dd6d8f875a85373943b78ffcae52afd9a5dda0e9fddc2e47aaa16b4.mp3'},
 rotor:{file:'cdn/value.6dbfc021caedbc066fb4b81383084e889c433860c222679d22dafd5099832f37.mp3'},
 rocket:{file:'cdn/value.46dc325437c17fead993d38585afe2177de517f1ae71964e328c4c878f8a2f32.mp3'},
 service:{file:'cdn/value.f82a2e233bad8707ac1178777697a9010a1041cfc9aab92422a8684bb2c5e901.mp3'},
 track:{file:'cdn/value.bfb65c32a38d2868f6d50779ad491bb44141308b301ee445dccccd65d6ffc56a.mp3'},
 win:{file:'cdn/value.6e0394563c470fd162638f6955b87f10925f5b5206d31de9add9fca63b0a5469.mp3'},
 hot:{file:'cdn/value.0246db67f95b7909335139450363ac5bc87a0d886594cb027eac9abd47f5e9df.mp3'},
 oob:{file:'cdn/value.ecd09b62d95270a9a0afd3a9eaaea0ae7f615bdfc425cd89609d2b2c745c2125.mp3'},
 skid:{file:'cdn/value.cd4a0f8bb441f1c1e552f01099daf493c29a939a6b3d2689e783f014612caf48.mp3'},
 wind:{file:'cdn/value.df8c01555946f8488c1601c453e01afdf178885af2efaf744561ea632fac543d.mp3'},
}
// Decoded seconds, then a short caption tail. The last 300 ms of a
// transmission are mostly squelch; don't restart that line after a pause.
// Cast: OVERWATCH runs the valley, MAKO is the wingman who never shuts
// up, BISHOP keeps the Hawk flying and the pilot humble. Voiced lines
// keep their clips; banter is subtitle-first (third field = no clip) so
// personality costs no audio budget and never talks over a warning.
const lines={
 first:[3.05,'OVERWATCH: Cleared for takeoff, Hawk. Check your hover.'],
 river:[3.37,'OVERWATCH: Hit the depot. Stop that convoy.'],
 dawn:[3.29,'OVERWATCH: Strike Camp Viper. Watch the radar.'],
 range:[3.45,'MAKO: Range is yours. Good hunting, Hawk.'],
 home:[2.33,'OVERWATCH: Area secure. Bring her home.'],
 reinforce:[2.33,'MAKO: Reinforcements at the harbour!'],
 convoy:[2.33,'MAKO: Convoy moving toward town!'],
 duel:[2.49,'MAKO: Bandit! Attack chopper inbound!'],
 sam:[2.73,'OVERWATCH: Missile launch! Pop flares!'],
 damaged:[2.65,'BISHOP: Hull critical. Get back to base!'],
 clear:[2.49,'OVERWATCH: Good work, Hawk. Stand down.'],
 // Subtitle-only banter, triggered from mix() below. Rank 0: any real
 // call preempts it, and it never queues behind one.
 kill1:[2.6,'MAKO: First one is yours. Nice shot, Hawk.',1],
 kill2:[2.4,'MAKO: Two down. Save some sky for me.',1],
 kill3:[2.6,'BISHOP: Three. Ammo is not free, Hawk.',1],
 kill4:[2.6,'MAKO: Four! The valley is noticing you.',1],
 gate1:[2.6,'MAKO: Gate one. Thread the rest like that.',1],
 gate4:[2.6,'OVERWATCH: Half the course. Keep her smooth.',1],
 gate7:[2.8,'MAKO: All seven! Bring her home, show-off.',1],
 hull:[2.8,'BISHOP: Hull is complaining. A pad is an option.',1],
 serviced:[2.8,'BISHOP: Patched and loaded. Mind the paint.',1],
 calm1:[2.8,'MAKO: Quiet valley. Almost pretty from up here.',1],
 calm2:[2.8,'BISHOP: Rotors sound sweet. Keep them that way.',1],
 calm3:[2.8,'OVERWATCH: Skies are yours, Hawk. Stay sharp.',1],
 calm4:[2.8,'MAKO: I ever tell you about the bridge run?',1],
 calm5:[2.8,'BISHOP: Fuel, flares, patience. In that order.',1],
 calm6:[2.8,'MAKO: Race you home when this is done.',1],
}
const banterKeys=new Set(Object.keys(lines).filter(k=>lines[k][2]))
const level={gun:.39,rocket:.42,launch:.43,flare:.28,blast:.43,impact:.165,hit:.34,click:.115,service:.16,ring:.175,win:.26,loss:.25,track:.145,locked:.19,paint:.29,inbound:.405,pull:.40,critical:.31,hot:.23,oob:.31,skid:.33}
const volume=(f,key)=>Math.min(1,Math.max(0,(f.settings?.[key]??75)*.01))*Math.min(1,Math.max(0,(f.settings?.master??85)*.01))
const ease=(speed,dt)=>1-Math.exp(-speed*dt)
let loops,owner,muted=false
let collective=0,climbing=0,apron=1,flightBed=0,arrival=0,scoreArc=0,standDown=0
let bellAge=0,bellType='' 
let duck=1,action=0,load=0,throttle=0,gust=0,combatHold=0,threat=0,legTime=0,accent=0
let alarm='',alarmHandle,lastBell='',under='',bellFree=0,release=0,lastDanger=false,critical=false
let spoken='',clip,age=0,gap=0,radioWait=0,transmitting=false
let busy=0,frame=0,missileUntil=0,songDuck=1,punchGain=1,washGain=1,master=1,hush=1
// My envelopes: protect the first syllable of danger, not each individual
// beep. The warning owns its rests too, avoiding a bounce with each pulse.
let guard=0,firstTone=0,band=0,radioLevel=0,nearHold=0,heatHold=0,tailBus=1,weaponHold=0,drive=0,cabin=0
// Banter/sting bookkeeping, reset per sortie in check(). prev* start at
// -1 so the first mix() frame syncs instead of firing false events.
let prevKills=-1,prevPassed=-1,prevService=0,killChain=0,lastKillAt=-99,banterAt=0,calmAt=55,calmStep=0,hullWarned=false
const chimes=[],blasts=[],queue=[],voices=[]
function check(f){
 if(owner===f.units)return
 collective=climbing=bellAge=0;bellType=''
 lastChain=0;endRun();owner=f.units;quiet(f);clearBell();prune(true)
 chimes.length=queue.length=blasts.length=0
 for(const key of warningNames)due[key]=echo[key]=0
 lastDanger=critical=false;alarm='';duck=songDuck=punchGain=washGain=1;missileUntil=0
 guard=firstTone=band=radioLevel=nearHold=heatHold=weaponHold=drive=cabin=0;tailBus=master=hush=1
 threat=legTime=accent=load=throttle=gust=busy=action=gap=radioWait=combatHold=0
 prevKills=prevPassed=-1;prevService=killChain=calmStep=0;lastKillAt=-99;banterAt=0;calmAt=55;hullWarned=false
}

// One transmitter. Arbitrate *after* the flight substeps and warnings:
// SAM, hull and a stage change can all be requested in the same tick.
const priority={clear:5,sam:4,damaged:3,home:2}
const rank=k=>banterKeys.has(k)?0:priority[k]??1
function quiet(f){
 clip?.stop(.022);clip=null;spoken='';age=0;f.subtitle='';transmitting=false
}
function enqueue(key,front=false,captionAge=0){
 let j=0
 while(j<queue.length&&rank(queue[j].key)>=(front?rank(key)+1:rank(key)))j++
 queue.splice(j,0,{key,captionAge})
 if(queue.length>4)queue.pop()
}
export function radio(key,f){
 check(f)
 if(f.radioOff&&rank(key)<3)return false
 if(!lines[key]||spoken===key||queue.some(q=>q.key===key))return false
 if(banterKeys.has(key)&&(f.settings?.hideRadio||spoken||queue.length||band||alarm||f.incoming?.length||f.samLock>.15||f.hp<250||f.result))return false
 if(key==='sam'&&f.elapsed<radioWait)return false
 if(key==='clear')queue.length=0
 if(key==='home')while(queue.length&&rank(queue[queue.length-1].key)<2)queue.pop()
 enqueue(key);return true
}
function stillCurrent(key,f){
 if(f.radioOff&&rank(key)<3)return false
 if(f.result)return key==='clear'&&f.win
 if(key==='sam')return f.hp>0&&lastDanger
 if(key==='damaged')return f.hp<100&&f.hp>0
 if(f.hp<=0)return false
 if(key==='home'||key==='clear')return true
 if(banterKeys.has(key))return !f.settings?.hideRadio
 if(f.rtl)return false
 if(key==='convoy')return f.units.some(u=>u.convoy&&!u.dead)
 if(key==='duel')return f.units.some(u=>u.kind==='heli'&&!u.dead)
 if(key==='reinforce')return f.units.some(u=>u.kind==='boat'&&!u.dead)
 return key==='first'?f.training:f.elapsed<9
}
function suspend(f){
 if(!spoken)return
 // Stop, don't let a muted clip run on real time behind Mission Hold.
 // Carry the playhead with the caption so an interrupted call stays in sync.
 if(stillCurrent(spoken,f)&&!banterKeys.has(spoken))enqueue(spoken,true,age) // banter dies quietly when interrupted
 quiet(f)
}
function talkGain(f,key){
 const voice=volume(f,'voice')*.55
 if(!band)return voice
 // Always respect a deliberate mute. Otherwise cap even full-volume speech
 // relative to the active tone, including the pilot's effects preference.
 const fx=volume(f,'effects')
 if(!fx)return voice
 const urgent=key==='sam'||key==='damaged'
 return Math.min(voice,fx*(band===3?(urgent?.206:.089):band===2?(urgent?.174:.128):.20))
}
function transmit(f,dt){
 gap-=dt;age+=dt
 for(let j=queue.length-1;j>=0;j--)if(!stillCurrent(queue[j].key,f))queue.splice(j,1)
 const top=queue[0]?.key
 // A launch/pull-up interrupts routine speech. Save a valid stage call
 // with its offset once; flaring or clearing its objective evicts stale VO.
 if(band===3&&spoken&&rank(spoken)<3){suspend(f);gap=.10;return}
 if(spoken){
  const done=age>=Math.max(lines[spoken][0]+.32,lines[spoken][1].length/17+.5)
  const cut=top&&rank(top)>rank(spoken)
  const valid=stillCurrent(spoken,f)
  if(done||cut||!valid){
   // Only repeat a still-relevant, barely-started tactical call. Never
   // rewind the launch briefing after combat or speak over a later stage.
   if(cut&&valid&&top!=='clear'&&top!=='home'&&age<1.25&&
     (priority[spoken]||spoken==='duel'||spoken==='convoy'||spoken==='reinforce'))enqueue(spoken,true)
   gap=done?(rank(spoken)>=3?.16:.32):.04
   quiet(f)
  }
 }
 if(!spoken&&top){
  if(rank(top)>=3)gap=Math.min(gap,.04)
  // Give the initial warning a clean attack. Missile and hull calls can
  // follow in the same alarm train, never an operational call over red.
  if(gap<=0&&firstTone<=0&&(band<3||rank(top)>=3)){
   const q=queue.shift();spoken=q.key;age=q.captionAge;f.subtitle=lines[spoken][1]
   if(spoken==='sam'&&!age)radioWait=f.elapsed+12
   const gain=radioLevel=Math.min(.5,talkGain(f,spoken)*master) // master ceiling, no radio bypass
   if(lines[spoken][2])radioLevel=.1 // subtitle-only banter: gentle duck, no clip to start
   else if(gain&&age<lines[spoken][0]-.08)clip=sound('radio'+spoken,undefined,{group:'voice',gain,from:age})
  }
 }
 transmitting=!!(spoken&&age<Math.max(lines[spoken][0],lines[spoken][1].length/17)&&(lines[spoken][2]||clip&&clip.playing&&volume(f,'voice')>0))
 if(transmitting){
  const g=Math.min(.5,talkGain(f,spoken)*master)
  radioLevel+=(g-radioLevel)*(g<radioLevel?1:ease(4,dt))
  if(clip&&clip.playing&&Math.abs((clip.gain??radioLevel)-radioLevel)>.0004)try{clip.gain=radioLevel}catch{}
 }
}

// A pulse gets its own refractory period even if the HUD toggles rapidly.
// The second warning may use a rest in the first's pattern. A newly higher
// warning still cuts through; the original pulse cannot cut its own answer.
const spans={inbound:.305,pull:.38,paint:.225,critical:.38,track:.101,locked:.26,hot:.525,oob:.405}
// Locked repeats at its .26 s span with no relief fade: a solid tone
// while the seeker holds, not a 1 Hz chirp that decays (P0#14). The
// HUD lock brackets key off the same beats, so they hold solid too.
const warningNames=['inbound','pull','oob','paint','critical','hot','locked','track']
function priorityBand(k){return k==='inbound'||k==='pull'?3:k==='paint'||k==='critical'||k==='oob'?2:k==='hot'||k==='locked'||k==='track'?1:0}
const due={},echo={}
function clearBell(){
 if(alarmHandle?.playing)alarmHandle.stop(.016)
 alarmHandle=null;lastBell=under='';bellFree=release=0
}
function bell(key,f,secondary){
 clearBell()
 // Leave the onset full; relax the repeats, not the sidechain. An
 // incoming launch keeps a firmer floor than a confirmed seeker tone.
 const repeat=Math.min(1,Math.max(0,(bellAge-.46)/2.4))
 const relief=key==='inbound'?.13:key==='pull'?.17:key==='locked'?0:.25 // solid lock tone: no repeat fade
 // Through the master ceiling like every other voice (P0#14): bells
 // used to bypass it, so bell+radio+loops could sum past full scale.
 // Hard cap as well, for the first frames before master settles.
 const gain=Math.min(.45,level[key]*volume(f,'effects')*(secondary?.84:1)*(1-relief*repeat)*master)
 // Separate descending heat and rising boundary calls; neither reuses
 // terrain or seeker audio. No stacks, even across substeps.
 if(gain>.001)alarmHandle=sound(key,undefined,{gain})
 // Tag the chirps actually selected by warning arbitration, not a parallel
 // HUD timer. The lock file's attacks are spaced by the .13 s arm delay.
 if(key==='track'||key==='locked'){
  f.seekerBeat=f.elapsed;f.seekerFull=key==='locked';f.seekerContact=f.target
 }
 lastBell=key;under=secondary?alarm:'';bellFree=spans[key]
 const beat=key==='track'?.34-.22*f.lock:key==='paint'?.7-.4*f.samLock:key==='locked'?.25:key==='inbound'?.43:key==='critical'?3.5:key==='oob'?.8:key==='hot'?1.4:.61
 due[key]=f.elapsed+beat;echo[key]=f.elapsed+Math.max(beat,1.1)
}
function warnings(f,dt){
 // Combat stops updating missiles, seeker and lock on power loss.
 // Bridge a momentary break between incoming tracks. A confirmed decoy
 // or a dead engine releases the radio immediately, without this tail.
 const live=f.hp>0
 if(!live||f.spoof>f.elapsed)missileUntil=0
 if(live&&f.incoming?.length)missileUntil=f.elapsed+.115
 const danger=f.elapsed<missileUntil
 // Don't signal a clean break when a second missile is still homing.
 if(f.spoof>f.elapsed&&f.spoof!==f.breakHeard){
  f.breakHeard=f.spoof
  if(!danger&&live)oneShot('split',volume(f,'effects')*.254,1)
 }
 if(danger&&!lastDanger)radio('sam',f)
 lastDanger=danger
 if(f.hp<100&&!critical&&live)radio('damaged',f)
 critical=f.hp<100
 const paint=live&&!danger&&f.samLock>.15
 const key=danger?'inbound':f.pull?'pull':f.out>0?'oob':paint?'paint':critical?'critical':f.hot?'hot':live&&f.lock>=1?'locked':live&&f.lock>0?'track':''
 const second=danger&&f.pull?'pull':(danger||f.pull)&&f.out>0?'oob':paint&&key!=='paint'?'paint':critical&&key!=='critical'?'critical':f.hot&&key!=='hot'?'hot':live&&f.lock>=1&&key!=='locked'?'locked':''
 const next=volume(f,'effects')>0?priorityBand(key):0
 guard=Math.max(0,guard-dt);firstTone=Math.max(0,firstTone-dt)
 if(!guard)band=0
 if(next){
  if(next>band||key==='inbound'&&key!==alarm&&!lastBell)firstTone=next===3?.27:next===2?.19:.085
  if(next>=band){band=next;guard=next===3?.24:next===2?.20:.14}
 }
 if(key!==bellType){bellType=key;bellAge=0}else if(key)bellAge+=dt
 alarm=key;bellFree-=dt
 if(!key){
  // Let the two-note lock confirmation finish through auto-launch.
  release+=dt
  if(lastBell&&(bellFree<=0||release>.065&&lastBell!=='locked'))clearBell()
  return
 }
 release=0
 const ready=f.elapsed>=due[key]
 if(bellFree>0&&(!ready||under===key||warningNames.indexOf(key)>=warningNames.indexOf(lastBell)))return
 if(ready)bell(key,f,false)
 else if(second&&f.elapsed>=echo[second]&&(due[key]-f.elapsed>=spans[second]-.02||second==='pull'&&key==='inbound'&&due[key]-f.elapsed>.078))bell(second,f,true)
}

// Dry transients stay on the effects fader. Reduce sustained wash more
// than cannon attack, including tails already sounding at radio key-down.
function sidechain(dt){
 const speech=transmitting
 const punch=Math.min(speech?.65:1,band===3?.38:band===2?.48:band?.70:1)
 const wash=Math.min(speech?.43:1,band===3?.21:band===2?.29:band?.51:1)
 const recover=ease(4.8,dt)
 punchGain+=(punch-punchGain)*(punch<punchGain?1:recover)
 washGain+=(wash-washGain)*(wash<washGain?1:recover)
 // Bound densely overlapping impacts by energy, not the number of
 // sources. Preserve the player's near-field attack above distant tails.
 let power=0
 for(const v of voices){
  v.life=(v.life||0)+dt
  const a=v.gain*(v.wash?1:.65)*Math.max(.23,1-v.life*(v.wash?1:4))
  power+=a*a
 }
 const trim=Math.min(1,.46/Math.sqrt(.001+power))
 tailBus+=(trim-tailBus)*(trim<tailBus?1:ease(3.2,dt))
}
function voiceGain(v){
 let g=(v.wash?washGain:punchGain)*tailBus
 if(v.name==='gun'&&v.direct)g*=1+.4*(1-tailBus)
 if(v.field)g*=1-.10*drive
 else if(v.name==='blast'||v.name==='impact')g*=1-.26*drive
 return g*v.gain
}
function prune(stop){
 for(let j=voices.length-1;j>=0;j--){
  const h=voices[j].h
  if(stop||!h.playing){if(stop&&h.playing)h.stop(.018);voices.splice(j,1)}
 }
}
function oneShot(name,gain,rate,wash=false,direct=false,src=null){
 // Headphone ceiling: no single transient starts above .5, whatever the
 // faders say; the energy trim in sidechain bounds the sum.
 gain=Math.min(gain*master,.42)
 if(gain<=.001||muted)return
 if(voices.length>=20){
  let j=voices.findIndex(v=>!v.direct||v.name==='impact')
  if(j<0)j=voices.findIndex(v=>v.name==='blast')
  voices.splice(j<0?0:j,1)[0].h.stop(.023)
 }
 const h=sound(name,src?[1,src.x,src.y,src.z]:undefined,{gain:gain*tailBus*(wash?washGain:punchGain),rate,group:src?'field':undefined})
 voices.push({name,h,gain,wash,direct,frame,field:!!src})
}
// Snapshot the muzzle, not the moving vehicle. Distinct simultaneous
// bearings must not collapse into a single centred or louder report.
export function hostile(f,u){
 check(f)
 if(muted||!volume(f,'effects')||!Number.isFinite(u.d))return
 const tank=u.kind==='tank',sam=u.kind==='sam',rifle=u.kind==='infantry'
 const file=sam?'launch':tank?'fieldTank':rifle?'fieldRifle':'fieldGun'
 const pitch=sam?.89:tank?.74:rifle?1.11:u.kind==='heli'?1.04:u.kind==='boat'?.86:u.kind==='aa'?.8:.97
 const spread=.034*Math.sin(f.elapsed*71+u.x*.071+u.z*.083)
 const base=sam?.355:tank?.34:rifle?.215:.278
 const amount=base*volume(f,'effects')/((1+u.d/660)*(1+.65*busy))
 busy+=.48*amount
 oneShot(file,amount,pitch+spread,false,true,u)
}
// Debris tails share the existing warning duck, voice cap and ceiling.
const strikeNames=['','plate','foil','stone','wake','cook']
export function metalCue(f,m,d,heavy){
 check(f)
 let blast=m===5,clock=blast?'afterReport':'chipReport'
 if(muted||f[clock]>f.elapsed||!Number.isFinite(d))return
 f[clock]=f.elapsed+(blast?.17:.085)
 let gain=volume(f,'effects')*(blast?.235:heavy?.176:.137)/((1+d/430)*(1+.7*busy))
 oneShot(strikeNames[m],gain,(heavy?.86:1)+Math.sin(f.elapsed*78)*.062,blast)
}
function play(name,f,d,rate=1,src=null){
 const impact=name==='gun'||name==='impact'||name==='hit'||name==='blast'
 const wash=name==='launch'||name==='rocket'||name==='flare'||name==='blast'
 let gain=level[name]*volume(f,'effects')/(1+d/400)
 if(gain<=.001||muted)return
 // Coincident explosions/strikes are phase-coherent copies, not separate
 // voices. Keep the strongest at this arrival time, rather than summing.
 if(name==='blast'||name==='impact'||name==='hit'||name==='launch'){
  for(let j=voices.length-1;j>=0&&voices[j].frame===frame;j--){
   const v=voices[j]
   if(v.name===name&&v.direct){v.gain=Math.max(v.gain,gain/(1+busy));return}
  }
 }
 const near=d<5&&(name==='gun'||name==='rocket'||name==='launch')
 if(near)weaponHold=.27
 if(impact||wash){gain/=1+busy*(near?.43:1);busy+=gain*(wash?.77:.53)}
 const drift=Math.sin(f.elapsed*83)*.055
 oneShot(name,gain,(impact?1+drift-d/4500:1)*rate,wash,true,src&&(name==='blast'||name==='impact')?src:null)
 if(name==='gun'){
  // One impulse on each actual shot, an emphatic first stroke after a rest.
  const open=!(f.boltUntil>f.elapsed);f.boltUntil=f.elapsed+.18
  oneShot('breech',gain*(open?.74:.49),(open?.9:1)+drift)
 }
 if(name==='flare')oneShot('chaff',gain*.97,1+drift*.5)
 if(name==='rocket')oneShot('flare',gain*.32,.82+drift,true)
 if(name==='launch'&&d<5)oneShot('rocket',gain*.36,.77,true)
 if(name==='blast'&&d<320)oneShot('hit',gain*.23,.59,true)
}
// Two differently weighted catches. Short mechanical bite, no warning tones.
export function leverClick(f,right,closed){
 check(f)
 if(muted)return
 const v=volume(f,'effects')*(alarm?.5:1)
 if(v<.001)return
 if(closed)oneShot('breech',.108*v,right?1.38:1.04)
 oneShot('click',(closed?.215:.113)*v,(right?1.3:1)*(closed?1:.72))
}
export function cue(name,f,distance=0,rate=1,src=null){
 check(f)
 if(name==='objective'){
  legTime=2;chimes.length=0
  // F A C F over the valley's D minor pad, one sixteenth apart at 120,
  // resolving up so a cleared leg feels finished, not just noted.
  for(let j=0;j<4;j++)chimes.push({due:f.elapsed+j*.125,pitch:[.7937,1,1.1892,1.5874][j],g:j===3?.7:1})
  return
 }
 if(name==='kill'||name==='gate'){
  // Confirm thunk-chime: pitch climbs a D-minor pentatonic ladder with
  // the chain/gate count (rate carries the step), quieter under alarms.
  const step=Math.min(4,Math.max(0,Math.round(rate)-1))
  chimes.push({due:f.elapsed+.1,pitch:[1,1.1892,1.3348,1.5874,1.7818][step],g:.55})
  if(step>=2)chimes.push({due:f.elapsed+.22,pitch:[1,1.1892,1.3348,1.5874,1.7818][step]*1.5,g:.3})
  chimes.sort((a,b)=>a.due-b.due)
  return
 }
 if(!level[name])return
 const d=Math.min(2200,Math.max(0,distance))
 if(name==='blast'&&d>6){if(blasts.length<16)blasts.push({due:f.elapsed+d/343,d,src:src?{x:src.x,y:src.y,z:src.z}:null});return}
 if(name==='loss'){queue.length=0;quiet(f)}
 play(name,f,d,rate,src)
}
function layer(k,gain,rate=1){
 const h=loops[k]
 gain=Math.max(0,gain)
 if(Math.abs(h.gain-gain)>.001||gain===0&&h.gain)h.gain=gain
 if(Math.abs(h.rate-rate)>.003)h.rate=rate
}
// Personality layer, driven off state the flight already tracks so no
// other system needs new hooks: kills, gates, hull, service, calm air.
// Banter is rate-limited and yields to every real transmission.
let flourish,lastChain=0
function endRun(){if(flourish)flourish.stop(.022);flourish=null}
export function clearAir(){return !band&&!alarm&&!spoken&&!queue.length&&!muted&&!guard}
function personality(f){
 const chain=f.fun?.chain||0
 if(chain!==lastChain){
  lastChain=chain;endRun()
  if(chain>=2&&!band&&!alarm&&volume(f,'music'))flourish=sound('run'+Math.min(3,chain-2),undefined,{group:'music',gain:.16*volume(f,'music')*master*songDuck})
 }

 if(prevKills<0){prevKills=f.kills||0;prevPassed=f.passed||0;prevService=f.service||0;return}
 const say=key=>{if(f.elapsed<banterAt||band||combatHold||!radio(key,f))return false;banterAt=f.elapsed+24;return true}
 if((f.kills||0)>prevKills){
  killChain=chain||1
  lastKillAt=f.elapsed;if(chain<2||!volume(f,'music'))cue('kill',f,0,killChain)
  if(f.kills===1)say('kill1');else if(killChain>=2)say('kill'+Math.min(4,killChain))
  prevKills=f.kills
 }
 if((f.passed||0)>prevPassed){
  cue('gate',f,0,f.passed)
  if(f.passed===7)f.gateAt=f.elapsed // gate-course time for the toy best
  if(f.passed===1)say('gate1');else if(f.passed===4)say('gate4');else if(f.passed===7)say('gate7')
  prevPassed=f.passed
 }
 if(!hullWarned&&f.hp<250&&f.hp>=100){hullWarned=true;say('hull')}
 if(f.hp>=400)hullWarned=false
 if(prevService<13&&(f.service||0)>=13)say('serviced')
 prevService=f.service||0
 // Calm-air banter: only well into a quiet stretch, never in a fight,
 // a warning, or on the way home with the job done.
 if(f.elapsed>=calmAt&&!combatHold&&!band&&!spoken&&!queue.length&&f.hp>250&&!f.rtl){
  if(say('calm'+(1+calmStep%6))!==false)calmStep++;calmAt=f.elapsed+70
 }
}
export function mix(dt,f){
 check(f)
 if(!loops){loops={};for(let k of ['bed','combat','rotor','wind','engine','apron','front'])loops[k]=sound(sounds[k].file,undefined,{loop:true,gain:0,group:sounds[k].group||'sfx'})}
 const fly=f.scene==='fly'&&!f.result
 if(f.scene==='pause')muted=true
 if(f.scene==='title'||f.scene==='fly'||f.scene==='debrief')muted=false
 prune(muted)
 for(let w of having('arrival','hawk'))if(w.air){
  const gain=(fly?.16*duck:.3)*volume(f,'effects')*hush*master*Math.max(0,Math.min(1,(w.ends-time.now-.9)/10))
  if(Math.abs(w.air.gain-gain)>.001||gain===0&&w.air.gain)w.air.gain=gain
 }
 hush+=((muted?0:1)-hush)*ease(muted?70:18,dt);if(muted&&hush<.002)hush=0
 if(muted){
  endRun();clearBell();suspend(f)
  for(let k in loops)if(loops[k].gain)loops[k].gain*=Math.exp(-70*dt)
  alarm='';cabin=0;return
 }
 busy*=Math.exp(-9*dt)
 if(fly){warnings(f,dt);personality(f)}
 else {alarm='';band=guard=firstTone=0;if(lastBell)clearBell()}
 if(fly||f.result)transmit(f,dt)
 else suspend(f)
 if(fly){
  while(chimes.length&&chimes[0].due<=f.elapsed){let c=chimes.shift();oneShot('ring',volume(f,'effects')*(alarm?.11:.2)*(c.g??1),c.pitch)}
  for(let i=blasts.length-1;i>=0;i--)if(blasts[i].due<=f.elapsed){let b=blasts.splice(i,1)[0];play('blast',f,b.d,1,b.src)}
 }
 if(flourish&&(!fly||band||alarm||transmitting||!flourish.playing))endRun()
 frame++;sidechain(dt)
 for(const v of voices){
  const g=voiceGain(v)
  if(v.h.playing&&Math.abs((v.h.gain??g)-g)>.0001)try{v.h.gain=g}catch{}
 }
 const powered=f.hp>0
 const danger=fly&&powered&&(lastDanger||f.hurt>f.elapsed||f.samLock>.15||f.tankUntil>f.elapsed)
 // A single trigger tap puts a pulse under the pad. Exchanges sustain it;
 // close calls open the full drum line. Separate holds bridge AI burst
 // gaps, flickering sight lines and distance thresholds without retriggers.
 const fired=f.shot>0&&f.shot>f.elapsed-.55
 const hostile=u=>u.range&&!u.bail&&!u.dead&&!(u.k===4&&f.samDisabled)
 const near=fly&&f.mission!==4&&f.units.some(u=>hostile(u)&&u.d<u.range+115)
 const engaged=near&&f.units.some(u=>hostile(u)&&(u.state==='alert'||u.state==='evasive')&&u.d<u.range+65)
 nearHold=near?3.4:Math.max(0,nearHold-dt)
 combatHold=fly&&(engaged||danger||fired||f.lock>.12)?4.6:Math.max(0,combatHold-dt)
 heatHold=danger?2.9:Math.max(0,heatHold-dt)
 const intensity=fly?(combatHold>0?.85:nearHold>0?.39:0):0
 const target=fly&&heatHold>0?1:0
 action+=(intensity-action)*ease(intensity>action?1.65:fly?.31:1.4,dt)
 threat+=(target-threat)*ease(target>threat?1.95:fly?.46:1.6,dt)
 legTime=Math.max(0,legTime-dt)
 accent+=(Math.min(1,legTime)-accent)*ease(5,dt)
 weaponHold=Math.max(0,weaponHold-dt)
 drive+=((weaponHold>0?1:0)-drive)*ease(weaponHold>0?24:4.2,dt)
 const v=Math.min(1,(f.speed||0)/55),lift=f.lift||0,power=powered?lift*.54+.38*v+Math.max(0,f.vy||0)*.012:-.7
 throttle+=((powered?lift:-.65)-throttle)*ease(5,dt)
 gust+=((v*v+Math.abs(f.vy||0)*.014)-gust)*ease(2.6,dt)
 load+=(power-load)*ease(3.65,dt)
 // A blade takes pitch before the helicopter rises. Let the governor
 // sag under fresh collective, recover with climb and unload on release.
 const positive=powered?Math.max(0,lift):0
 collective+=(positive-collective)*ease(positive>collective?9:5,dt)
 const rise=powered?Math.min(1,Math.max(0,f.vy||0)/6.5):0
 climbing+=(rise-climbing)*ease(rise>climbing?3:2.1,dt)
 const demand=Math.max(0,collective-climbing)
 const bite=.032*collective+.028*climbing+.026*demand
 cabin+=((fly?1:0)-cabin)*ease(fly?9:5,dt)
 // Min, not multiplied ducks: the voice group already pulls the score
 // down. Smooth, asymmetric recovery around speech and entire alarm trains.
 const speechNow=transmitting||fly&&f.airUntil>f.elapsed
 const duckT=Math.min(speechNow?.45:1,band===3?.245:band===2?.34:band?.60:1)
 duck+=(duckT-duck)*(duckT<duck&&band?1:ease(duckT<duck?26:2.95,dt))
 const songT=Math.min(speechNow?.73:1,band===3?.17:band===2?.26:band?.52:1)
 songDuck+=(songT-songDuck)*(songT<songDuck&&band?1:ease(songT<songDuck?17:1.65,dt))
 const fx=cabin*volume(f,'effects'),music=volume(f,'music')*songDuck
 // A seeker chirp can outlive the lock. Keep its tail in the ceiling
 // estimate when the trigger releases or auto-launch clears the lock.
 // Gust attack, buffeting at the peak and a short lee-side decay.
 const weather=f.dailyModObj?.str??1, crest=f.gustFront||0
 const buff=.5+.3*Math.sin(f.elapsed*6.2)+.2*Math.sin(f.elapsed*11.1)
 const air=fly&&!f.training?weather*(.009+.012*Math.min(1,Math.abs(f.gust||0))):0
 const front=fly&&!f.training&&f.gustStart?Math.max(0,Math.min(1,(f.elapsed-f.gustStart+2)*.5))*weather*(.023+crest*(.093+.055*buff))*Math.min(1,Math.max(0,(f.gustStart+7-f.elapsed)*2)):0
 const voiceEst=Math.min(.46,Math.sqrt(voices.reduce((a,v)=>a+(voiceGain(v)**2),0)))
 const loopEst=voiceEst+(flourish?.playing?.16*music:0)+(front+air)*fx*duck+fx*(.30+(.20+bite)*duck)+music*.32+(transmitting?radioLevel:speechNow?.39*volume(f,'voice'):0)+(alarmHandle?.playing?(level[alarm]??level[lastBell]??0)*volume(f,'effects'):0)
 const ceil=Math.min(1,.86/Math.max(.001,loopEst))
 master+=(ceil-master)*(ceil<master?1:ease(2,dt))
 // Rotor carries load, turbine follows collective, air follows speed.
 // Give weapon attacks space without ducking to each individual round.
 layer('rotor',master*hush*fx*(.10+.90*duck)*(.188+load*.066+.021*v+bite)*(1-.15*drive),.945+.056*load+.017*throttle+.019*climbing-.043*demand)
 layer('engine',master*hush*fx*duck*(.072+.055*load+.022*collective)*(1-.29*drive),.88+.156*load+.079*throttle+.043*collective)
 layer('front',master*hush*fx*duck*front,.83+.27*(f.gustFront||0)+.06*Math.cos((f.gustDir||0)-f.yaw))
 layer('wind',master*hush*fx*duck*(.011+.109*gust+air)*(1-.33*drive),.78+.43*v+.04*Math.abs(throttle))
 // Two continuous, length-matched 32s stems. Equal-power arc with room
 // left for the launch motif. Never restart the phrase as combat ebbs.
 // Clear the downbeat for the result sting. A sparse reprise carries
 // the hangar and debrief; keep its independent clock through restarts.
 const result=!!f.result
 standDown=result?standDown+dt:0
 const leave=result&&standDown<1.4
 const low=fly?0:leave?.12:f.scene==='brief'||f.scene==='load'?.69:1
 apron+=(low-apron)*ease(fly?2.6:leave?3.6:.72,dt)
 flightBed+=((fly?1:0)-flightBed)*ease(fly?1.1:result?2.6:1.5,dt)
 arrival+=((result?1:0)-arrival)*ease(result?4:.85,dt)
 const arc=Math.min(1,action+.15*threat+crest*.19*weather*(1-action))*1.13
 scoreArc+=(arc-scoreArc)*ease(fly?8:1.65,dt)
 const score=master*hush*music
 layer('apron',score*apron*(.155-.022*arrival))
 layer('bed',score*flightBed*(.175*Math.cos(scoreArc)+.017*accent))
 layer('combat',score*flightBed*(.208+.023*threat)*Math.sin(scoreArc)*(1-.15*accent))
}
