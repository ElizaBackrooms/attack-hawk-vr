// Builder cockpit test log. Local for this page only, no player save,
// no pose history, account data, raw button log or game state changes.
export const schema={vr:'bool',hands:'u8',head:'bool',holds:'u16',entries:'u16',drops:'u16',slow:'u32',worstMs:'u32',faults:'u16',climbed:'bool',flew:'bool',gun:'u32',rocket:'u32',missile:'u32',paused:'u16'}
export const local=true
let unit,clock=0,peak=0,slow=0,lastScene='',wait=0,missing=false,loss=false,oldShots=[0,0,0],oldHold=false,blocked=0,caught=false,valid=true,airborne=0
// Observed display cadence, not simulation dt. Long gaps can include a focus change.
on('frame',(now,dt)=>{if(unit){clock+=dt;peak=Math.max(peak,dt);if(dt>=.05)slow++}})
let lastGap=0
export function observe(f,i){
 if(!me.builds||!room.build)return
 if(!unit){unit=spawn({recorder:{},passable:true});unit.timeline=[]}
 const r=unit.recorder
 function note(s,flag=false){if(flag)r.faults++;let msg=clock.toFixed(2)+'s '+f.scene+' '+s;let q=unit.timeline;if(q.length>=96)q.shift();q.push(msg);console.log('HAWK '+msg)}
 if(peak>.05&&clock-lastGap>=3){let ms=Math.round(peak*1000);r.worstMs=Math.max(r.worstMs,ms);r.slow+=slow;note('frame gaps ≥50ms: '+slow+' worst '+ms+'ms');lastGap=clock;peak=slow=0}
 const fly=f.scene==='fly'&&!f.result&&!f.xrHold,vr=!!i.vr
 if(lastScene!==f.scene){if(f.scene==='pause')r.paused++;note('screen / mission '+f.mission);lastScene=f.scene}
 if(r.vr!==vr){r.vr=vr;if(vr)r.entries++;note(vr?'entered VR':'left VR');wait=clock;missing=false;loss=false}
 // Launch and title transitions clear f.hands after the input read; do not log a phantom disconnect.
 const mask=vr?(f.hands??r.hands):0
 if(r.hands!==mask){if(vr&&r.hands===3&&mask!==3){r.drops++;wait=clock}r.hands=mask;note('Touch '+['none','L','R','both'][mask]);if(mask===3)missing=false}
 r.head=!!i.head
 if(vr&&!i.head&&!loss){note('no head packet',true);loss=true}else if(loss&&i.head){note('head back');loss=false}
 if(vr&&mask!==3&&clock-wait>=2&&!missing){note('waiting for Touch >2s',true);missing=true}
 if(oldHold!==!!f.xrHold){oldHold=!!f.xrHold;if(oldHold)r.holds++;note(oldHold?'tracking hold':'tracking resumed',oldHold)}
 let ok=Number.isFinite(f.a.x+f.a.y+f.a.z+f.speed+f.hp+f.yaw+f.pitch)
 if(valid&&!ok)note('nonfinite aircraft state',true);valid=ok
 if(fly&&!r.climbed&&f.alt>10&&f.vy>0){r.climbed=true;note('climbed above 10m')}
 if(fly&&!r.flew&&Math.hypot(f.vx,f.vz)>6){r.flew=true;note('moving >6 m/s')}
 let fired=false
 for(let j=0;j<3;j++){let n=f.weaponStats?.[j]?.[0]||0,d=n-oldShots[j];oldShots[j]=n;if(d>0){let k=['gun','rocket','missile'][j];if(!r[k])note('first '+k);r[k]+=d;if(j===0)fired=true}}
 const ready=fly&&i.fire&&!i.ord&&!f.hot&&f.gun>0&&f.hp>0&&!fired
 if(!ready){blocked=0;caught=false}else if(!blocked)blocked=f.elapsed
 else if(f.elapsed-blocked>.45&&!caught){note('cannon held without shot',true);caught=true}
}
