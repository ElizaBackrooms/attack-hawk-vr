export const job={milestone:true}
export const schema={name:'text'}
// Fun-swarm score ledger (lanes 2-3). One place awards every optional
// point: kill chains, style tags, stunt rings, supply and rescue.
// Deliberately a SEPARATE ledger (f.fun.score) from f.score: rank
// thresholds, medal maths and the debrief rows keep balancing on the
// base score exactly as before, so optional play can never gate rank
// and S never depends on detours. A later lane can surface f.fun.score
// in the debrief (or merge it and retune thresholds) without touching
// any caller here.
export const funCaps={chainWindow:6,chainCap:750,styleCap:300}
export function freshFun(){return {score:0,chain:0,bestChain:0,chainUntil:0,chainPaid:0,stylePaid:0,tags:{},rings:0,supply:0,rescues:0,kills:0,last:null}}
export function ensureFun(f){return f.fun||(f.fun=freshFun())}
// Expire a stale chain and prune popup data. Safe on any f, including
// sorties started before this ledger existed.
export function tickFun(f){let fun=ensureFun(f)
 if(fun.chain&&f.elapsed>fun.chainUntil)fun.chain=0
 if(f.popups)f.popups=f.popups.filter(p=>Math.max(p.until,p.noticeUntil||0)>f.elapsed)
 return fun}
// award(f,{kind,label,base,points,chain,style,stylePoints,tag,x,y,z,message})
// base is the base-score value already paid into f.score by the caller
// (kill/gate points); it is recorded on the popup for a world-popup
// renderer but never paid again here. points is optional-ledger value
// (ring/rescue). Chain kills pay +50/+75/+100 for x2/x3/x4+ inside a
// 6 s window, capped at 750 a sortie; style tags cap at 300 a sortie.
export function award(f,o={}){let fun=tickFun(f),chainBonus=0,styleBonus=0
 if(o.chain){fun.chain=f.elapsed<=fun.chainUntil?fun.chain+1:1;fun.chainUntil=f.elapsed+funCaps.chainWindow;fun.bestChain=Math.max(fun.bestChain,fun.chain)
  chainBonus=Math.min([0,0,50,75,100][Math.min(fun.chain,4)],Math.max(0,funCaps.chainCap-fun.chainPaid));fun.chainPaid+=chainBonus}
 if(o.style&&o.stylePoints){fun.tags[o.style]=(fun.tags[o.style]||0)+1
  styleBonus=Math.min(o.stylePoints,Math.max(0,funCaps.styleCap-fun.stylePaid));fun.stylePaid+=styleBonus}
 let total=(o.points||0)+chainBonus+styleBonus;fun.score+=total
 if(o.kind==='kill')fun.kills++;else if(o.kind==='ring')fun.rings++;else if(o.kind==='supply')fun.supply++;else if(o.kind==='rescue')fun.rescues++
 // Popup data for the juice lane: world-anchored, coalesced when the
 // same label lands again within .4 s nearby (splash multi-kills).
 let popups=f.popups||(f.popups=[]),entry=popups.find(p=>p.kind===o.kind&&p.label===o.label&&f.elapsed-p.at<.4&&(o.x==null||p.x==null||Math.hypot(o.x-p.x,o.z-p.z)<30))
 let tag=[o.style||'',o.tag||''].filter((v,j,a)=>v&&a.indexOf(v)===j).join(' • ')
 if(entry){entry.value+=total;entry.base+=o.base||0;entry.chain+=chainBonus;entry.style+=styleBonus;entry.count++;entry.at=f.elapsed;entry.until=f.elapsed+2.15;entry.chainCount=fun.chain;if(tag&&!entry.tag.includes(tag))entry.tag=[entry.tag,tag].filter(Boolean).join(' • ')}
 else{let noticeAt=Math.max(f.elapsed,...popups.map(p=>p.noticeUntil||0));entry={kind:o.kind||'bonus',label:o.label||'BONUS',value:total,base:o.base||0,chain:chainBonus,style:styleBonus,tag,chainCount:fun.chain,count:1,x:o.x,y:o.y,z:o.z,at:f.elapsed,until:f.elapsed+2.15,noticeAt,noticeUntil:noticeAt+1.15};popups.push(entry)
  while(popups.length>12){let j=popups.findIndex(p=>p.kind==='supply-mark'||p.kind==='bonus');popups.splice(j<0?0:j,1)}}
 fun.last=entry
 let parts=[o.kind==='kill'?'':o.label,fun.chain>=2&&chainBonus?'CHAIN x'+fun.chain:'',tag].filter((v,j,a)=>v&&a.indexOf(v)===j)
 if(o.message||total>0){f.message=o.message||parts.join(' • ')+' +'+total+' STYLE';f.note=f.elapsed+1.65}
 return entry}
// Civilian hits break the chain: the -400 base penalty is unchanged,
// this only ends the optional streak and leaves popup data behind.
export function breakChain(f){let fun=ensureFun(f)
 if(fun.chain>=2){let popups=f.popups||(f.popups=[]),noticeAt=Math.max(f.elapsed,...popups.map(p=>p.noticeUntil||0));popups.push({kind:'chain-break',label:'CHAIN BROKEN',value:0,base:0,chain:0,style:0,tag:'',chainCount:fun.chain,count:1,at:f.elapsed,until:f.elapsed+2.15,noticeAt,noticeUntil:noticeAt+1.15});while(popups.length>12)popups.shift()}
 fun.chain=0;fun.chainUntil=0}
