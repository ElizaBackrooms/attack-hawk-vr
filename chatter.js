import {clearAir} from './sound/mix.js'
import {sound} from 'lib/sound'
// Kiwi, Kestrel's dry ground chief. Filtered offline to a narrow radio band.
// Run just after mix: mission VO always owns subtitle first. Same voice bus,
// less gain than dispatch. Yield instantly rather than queue jokes over orders.
const calls=[
 ['Easy, Hawk. I just waxed those skids.',3.53,'cdn/value.d39a1786d9af540f6e2356f3cf99aac94e72538fb2ca4efb5c381af38827c7da.mp3'],
 ['Steady enough to pour tea, Hawk.',3.46,'cdn/value.ccd3fbac579f5163af58a03c105bac5f804afc25068a9e0eb8c8e9d8f5022d48.mp3'],
 ['Two in a blink. Who taught you that?',2.88,'cdn/value.25e124e6e79678716967f8778b74796a95529d41f2016ba4031757b4ea8a7942.mp3'],
 ['Bet you can’t do that six more times.',2.49,'cdn/value.c88b586095eb736d16becc5f54ea6a1f5266bbc405bcdba3bbc37caaf7f8b12a.mp3'],
 ['Harbour says thanks. Fish don’t.',2.74,'cdn/value.a814fdeea03028ac61e5960cfb8c72ab524051b20887cc51feeb62358d3601b7.mp3'],
 ['Four tanks! Saw that from the tower!',3.03,'cdn/value.a81033d0695105f5fa955345b03d9bb50b5127aded4eb6ef6ab2673082f19583.mp3'],
 ['Radar’s blind. We’re ghosts now.',3.17,'cdn/value.7fc91484db2962bf5fd43a3bd88c930ea09443537ec8110ee8b973a8e356689a.mp3'],
 ['Supplies marked. Care package from Mum.',3.32,'cdn/value.b4fca80074a5befdb019a718abb92493959fe8640acdec36f609ed19e574c5a2.mp3'],
 ['Got them, Hawk. They’re waving!',2.67,'cdn/value.1756c1ac5df30c297302cc62fdf237629bcf0800cb01cb0372c08e5d4b35895a.mp3'],
 ['Seven clean through! I owe you lunch.',4.22,'cdn/value.3b3722a96e1d4ad61332808118c53ef12c77d8a7f0ef73557edf29778e357ca9.mp3'],
 ['Through the hoop! The judges give it ten.',3.3,'cdn/value.04fd7acc2286b64e0858007c02491a767601f08fddfbd6a26801cc75ebe90d64.mp3'],
 ['Package collected. Leave me a biscuit.',3.1,'cdn/value.1a27a198806297f264c52390e17003f73237303055d592f6a425d1281d428247.mp3'],
 ['Gust front. Hang on to your coffee.',2.9,'cdn/value.5c5bef53188cb8ab94c65ba343d6e6ab9cd7beed99a332c04419cf9c79d24736.mp3'],
 ['Convoy’s got company. Classic ambush.',3.6,'cdn/value.7bb00ee831966a034ee039768d28dffd5e7ab1d48e61fc12e5ad005b502f1d07.mp3'],
 ['Viper Ace! That show-off owes me a wing.',3.9,'cdn/value.e33a27ab048482a340a8ef901e2d7b1651b6949bc41e8ebbb741c8aa9a5bc74c.mp3'],
 ['Kestrel Tower. Wind easing. Your coffee survived.',4.8,'cdn/value.651b666fa6775ed898ffb17a5e9f07fedc28815bb4aca8259744e93b4c6e06d4.mp3'],
 ['Hawk, Tower here. That ace just lost his crown.',4.5,'cdn/value.be61f5597f9e0a02f282011622dbdeeed7bef6ac2be5415fb48664716689e95a.mp3'],
 ['Tower to Hawk. Hold her steady. We’ve got a swimmer.',3.7,'cdn/value.e1c9399f22ec9f4713f3dc2978df082c206f1fbff8d9229735b35024c51ca468.mp3']
]
let frontIndex=0,coffee=false
let roster,clip,caption='',end=0,seen=0,next=0,pending=-1,due=0,expire=0,kills=0
function stop(f){
 if(clip)clip.stop(.014)
 if(caption&&caption===f.subtitle)f.subtitle=''
 f.airUntil=0;caption='';clip=null
}
function mark(id,t){
 if(seen&(1<<id))return
 seen|=1<<id
 if(id<pending&&t<expire)return
 pending=id;due=t+.55;expire=t+(id>=4?9:4)
}
export function chatter(f,dt){
 let t=f.elapsed
 if(roster!==f.units){
  stop(f);roster=f.units;frontIndex=f.gustIndex||0;coffee=false;seen=kills=0;next=5;pending=-1
 }
 if(f.scene!=='fly'||f.result||f.xrHold||f.radioOff){stop(f);return}
 if(!dt)return
 let busy=!clearAir()||f.warning||f.incoming?.length||f.samLock>.15||f.lock>0||f.hot||f.hp<100||f.pull||f.out||f.hurt>t||f.subtitle&&f.subtitle!==caption
 if(busy)next=Math.max(next,t+.82)
 let danger=!clearAir()||f.pull||f.out||f.hot||f.lock>0||f.warning||f.incoming?.length||f.samLock>.15||f.hp<100
 if(caption&&((danger&&busy)||t>=end||caption!==f.subtitle))stop(f)
 if(t>=expire||pending===3&&f.passed!==1||pending===7&&f.fun?.supply)pending=-1
 if(t>4&&f.speed>24&&f.alt<15&&f.alt>5)mark(0,t)
 if(f.training&&f.tutorial>=9&&f.alt>=16&&f.alt<=28&&f.speed<5)mark(1,t)
 if(f.fun?.chain>=2)mark(2,t)
 if(f.mission===4&&f.rings.length===7){
  if(f.passed===1)mark(3,t)
  if(f.passed===7)mark(9,t)
 }
 if(kills!==f.kills){
  kills=f.kills
  let kind=f.mission===1?'boat':f.mission===2?'fuel':''
  if(kind){let n=0;for(let u of roster)if(u.kind===kind&&u.dead)n++
   if(kind==='boat'&&n===2)mark(4,t)
   if(kind==='fuel'&&n===4)mark(5,t)
  }
 }
 if(f.mission===3&&f.samDisabled)mark(6,t)
 if(f.funSupply?.spawned&&!f.fun?.supply)mark(7,t)
 if(f.fun?.rescues)mark(8,t)
 if(f.fun?.rings)mark(10,t)
 if(f.fun?.supply)mark(11,t)
 if(f.gustStart>t)mark(12,t)
 if(f.ambushAt>t)mark(13,t)
 if(f.mission===3&&!(seen&16384)&&roster.some(u=>u.ace&&!u.dead))mark(14,t)
 if(pending===12&&!(f.gustStart>t+1)||pending===13&&t>f.ambushAt+2||pending===14&&!roster.some(u=>u.ace&&!u.dead))pending=-1
 if((f.gustIndex||0)>frontIndex){frontIndex=f.gustIndex;if(coffee)mark(15,t)}
 if(f.mission===3&&!(seen&65536)&&roster.some(u=>u.ace&&u.dead))mark(16,t)
 const close=f.funEvents?.some(e=>e.kind==='rescue'&&!e.done&&Math.hypot(e.x-f.a.x,e.z-f.a.z)<95&&f.speed<18)
 if(close)mark(17,t)
 if(pending===17&&!close||pending===15&&f.gustStart)pending=-1
 if(pending<0||busy||caption||t<due||t<next-(pending>=12?7:0))return
 if(pending===12)coffee=true
 const [text,length,path]=calls[pending]
 next=t+(pending<4?10:13);pending=-1
 f.airUntil=t+length;caption=f.subtitle=text;end=t+Math.max(length+.45,text.length*.062)
 if(f.settings.hideRadio){pending=-1;return}
 const gain=Math.min(.41,(f.settings.voice??75)*.0041)*Math.min(1,Math.max(0,(f.settings.master??85)*.01))
 if(gain>0)clip=sound(path,undefined,{group:'voice',gain})
}
