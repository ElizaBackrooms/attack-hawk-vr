import {model as span} from './assetBridgeTruss.js'
import {model as assetTank} from './assetTank.js'
import {model as assetTankGun} from './assetTankGun.js'
import {model as assetHeli} from './assetHeli.js'
import {model as assetRotor} from './assetRotor.js'
// Render mounts ONLY. Height in metres, yaw in degrees, offset in the
// host's own axes. The collision/LOS proxy is always the original one.
import {model as chapel} from './meshchurch.js'
// Only paths actually exported by model files can be instanced. Add the
// import here AND to registered before enabling another slot (see MODELS.md).
import {model as assetAagun} from './assetAagun.js'
import {model as assetCargotruck} from './assetCargotruck.js'
import {model as assetContainerRed} from './assetContainerRed.js'
import {model as assetCrates} from './assetCrates.js'
import {model as assetFueltank} from './assetFueltank.js'
import {model as assetHangar} from './assetHangar.js'
import {model as assetHouse1} from './assetHouse1.js'
import {model as assetHouse2} from './assetHouse2.js'
import {model as assetHouse3} from './assetHouse3.js'
import {model as assetShop} from './assetShop.js'
import {model as assetHouse4} from './assetHouse4.js'
import {model as assetHouse5} from './assetHouse5.js'
import {model as assetHouse6} from './assetHouse6.js'
import {model as assetHouse7} from './assetHouse7.js'
import {model as assetHouse8} from './assetHouse8.js'
import {model as assetHouse9} from './assetHouse9.js'
import {model as assetHouse10} from './assetHouse10.js'
import {model as assetHq} from './assetHq.js'
import {model as assetLighthouse} from './assetLighthouse.js'
import {model as assetPatrolboat} from './assetPatrolboat.js'
import {model as assetPine} from './assetPine.js'
import {model as assetRadar} from './assetRadar.js'
import {model as assetSam} from './assetSam.js'
import {model as assetWarehouse} from './assetWarehouse.js'
import {model as assetWatchtower} from './assetWatchtower.js'
const registered=[span,assetTank,assetTankGun,assetHeli,assetRotor,chapel,assetAagun,assetCargotruck,assetContainerRed,assetCrates,assetFueltank,assetHangar,assetHouse1,assetHouse2,assetHouse3,assetShop,assetHouse4,assetHouse5,assetHouse6,assetHouse7,assetHouse8,assetHouse9,assetHouse10,assetHq,assetLighthouse,assetPatrolboat,assetPine,assetRadar,assetSam,assetWarehouse,assetWatchtower]
function slot(file='',height=0,yaw=0,offset=[0,0,0],aspect=null){return {file,height,yaw,offset,aspect}}
export const mounts={
 church:slot(chapel,21,0,[0,0,0],[.538,.673]),
 tank:slot(assetTank,2.3552),
 tankGun:slot(assetTankGun,2.14275,0,[0,-.3283,-2.2665]),
 heli:slot(assetHeli,7.80357,0,[0,-3.7225,1.3476]),
 rotor:slot(assetRotor,.86334,0,[0,2.417,0]),
 // Split guns follow their existing aiming joint (+2.5m). Leave empty
 // for the procedural gun on a bare chassis. No new rigid bodies.
 truck:slot(assetCargotruck,4.95),truckGun:slot('',3.5),boat:slot(assetPatrolboat,10.6,0,[0,-.6,0]),boatGun:slot('',3.1),
 aa:slot(assetAagun,5.7,-90),aaGun:slot('',6),sam:slot(assetSam,6.3,90),samGun:slot('',6), // GLB noses on -X/+X; yaw aligns baked guns to aim -Z
 radar:slot(assetRadar,27),fuel:slot(assetFueltank,18),hq:slot(assetHq,31,180),hangar:slot(assetHangar,17,180),
 // Height 0 = per-site. Supply [width/height, depth/height] for variable lots.
 town:slot(assetHouse1,0,0,[0,0,0],[1,1]),shed:slot(assetWarehouse,10),lighthouse:slot(assetLighthouse,48),
 warehouse:slot(assetWarehouse,15),tower:slot(assetWatchtower,23),container:slot(assetContainerRed,5),crate:slot(assetCrates,4),tree:slot(),truss:slot(span,25.89,90,[0,-5.97,0])
}
const ids={1:'radar',2:'fuel',3:'aa',4:'sam',5:'tank',6:'truck',9:'boat',10:'hq',11:'hangar',12:'truss',14:'heli',23:'aaGun',24:'samGun',25:'tankGun',26:'truckGun',29:'boatGun'}
const lots=['church','town','lighthouse','container','warehouse','tower','crate']
const loadQ=[],sitesByKey={},mountReady={},townReady=new Uint8Array(16)
// Town mask is a separate mesh input. Async load state is NOT visible to mesh workers.
export const townFiles=[assetHouse1,assetHouse2,assetHouse3,assetShop,assetHouse4,assetHouse5,assetHouse6,assetHouse7,assetHouse8,assetHouse9,assetHouse10]
export const sites={tree:0,valley:0,airfield:0}
for(const [i,name] of Object.keys(mounts).entries()){
 const s=mounts[name];s.bit=1<<i
 if(!registered.includes(s.file)||!/^cdn\/[a-zA-Z0-9._-]+\.glb$/.test(s.file))continue
 if(!(s.height>=0&&Number.isFinite(s.height+s.yaw))||!s.offset.every(Number.isFinite))continue
 loadQ.push(name)
}
for(const f of townFiles)if(f!==mounts.town.file&&registered.includes(f))loadQ.push('file:'+f)
// Per device; the unmodified low-poly art remains active while streaming.
// Require both halves of an articulated replacement before either can switch.
let nextFit=0,loadN=0,dressDirty=true,unitScanAt=0
// One bit per available facade. Commit a batch, not 11 full valley rebuilds.
let streetMask=0,streetAt=-1
function request(){
 const key=loadQ.shift(),file=key.startsWith('file:')?key.slice(5):mounts[key].file;loadN++
 function result(n){loadN--;if(n>0){if(key.startsWith('file:'))townReady[townFiles.indexOf(file)]=1;else mountReady[key]=true;dressDirty=true}}
 try{gpu.mesh(file,undefined,1).then(result,()=>result(0))}catch{result(0)}
}
const bitOf=name=>1<<Object.keys(mounts).indexOf(name) // save restore strips .bit
function enabled(name){return mountReady[name]?bitOf(name):0}
// Height-normalised x/z bounds, rounded out from the actual GLBs.
const townCaps=[9,10,8.5,8,9,10,12,10,8,9.5,8] // per-variant storey caps: A-frame/shop/villa low, rowhouse tall
const facades=[[.972,.684],[.959,1.379],[1.023,.707],[1.268,1.639],[.915,.694],[.963,1.245],[.453,.384],[.875,.768],[.996,1.282],[.872,.744],[1.354,1.533]]
import {distant} from './ranges.js'
export function place(m,mask,name,x,y,z,height=0,yaw=0,w=0,d=0,seed=0,catalog=0,footing=null,far=false){
 const a=mounts[name];if(!a||!(bitOf(name)&mask)||!a.file)return false
 let angle=yaw+a.yaw*Math.PI/180,h=a.height||height
 let file=a.file,aspect=a.aspect
 if(name==='truss'){
  // Both halves break away with the same actor. The GLB's continuous
  // deck is 22.9% up, not its base. Long axis runs down the road.
  for(let end of [-1,1])m.instance(file,0,a.offset[1],end*33.5,angle,h)
  return true
 }
 if(name==='town'){
  // An absent slot leaves this lot in its procedural colours; no rerolls on load.
  if(!(catalog&(1<<seed))||!townFiles[seed])return false
  file=far?distant[seed]:townFiles[seed];aspect=facades[seed];h=Math.min(townCaps[seed]||10,h)*(.907+.092*Math.sin(x*3.7+z*1.13))
 }
 if(height)h=Math.min(height,h)
 if(w&&d&&aspect){let [u,v]=aspect,c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));h=Math.min(h,w/(u*c+v*s),d/(u*s+v*c))}
 if(!(h>0&&Number.isFinite(h)))return false
 if(footing&&aspect){let [u,v]=aspect,c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));footing(h*(u*c+v*s),h*(u*s+v*c))}
 const [dx,dy,dz]=a.offset
 m.instance(file,x+dx,y+dy,z+dz,angle,h)
 return true
}
export function fitEnemy(m,t){return place(m,t.hostile.fitted,ids[t.hostile.type],0,0,0)}
const rotors=new Map()
// A warmed spare and a fresh spawn must start with the same hull/gun pair.
export function fitMask(type){return sitesByKey[ids[type]]||0}
function dressUnit(t){
 const p=t.hostile,mask=fitMask(p.type)
 if(p.fitted!==mask)p.fitted=mask
 if(p.type!==14)return
 if(!mask){if(t.hawk===false)t.hawk=true;return}
 if(t.hawk)t.hawk=false
 if(!rotors.has(t))rotors.set(t,spawn({hub:true,passable:true,at:[t,0,0,0],size:[1.6,1.6,1.6],rotation:[0,0,0]}))
}
export function dress(holdRequests=false){
 // Self-heal a save whose loadQ was consumed by an older build:
 // nothing loaded and nothing queued means requeue every mount once.
 if(!holdRequests&&time.now-(mountReady.heal||0)>10&&!Object.keys(mountReady).some(k=>k!=='heal')){
  mountReady.heal=time.now;loadN=0
  if(!loadQ.length){
   for(const name of Object.keys(mounts))if(registered.includes(mounts[name].file))loadQ.push(name)
   for(const f of townFiles)if(f!==mounts.town.file&&registered.includes(f))loadQ.push('file:'+f)
  }
 }
 if(!holdRequests&&loadQ.length&&loadN<3)request()
 if(streetAt<0)streetAt=time.now+3
 if((dressDirty&&!loadQ.length&&loadN<=0)||time.now>=streetAt){
  let next=mountReady.town?1:0
  for(let j=1;j<townFiles.length;j++)if(townReady[j])next|=1<<j
  if(next!==streetMask){streetMask=next;dressDirty=true}
  streetAt=time.now+2
 }
 if(dressDirty&&!holdRequests&&((!loadQ.length&&loadN<=0)||time.now>=nextFit)){
  nextFit=time.now+1.25
  dressDirty=false
  for(const name of Object.values(ids))sitesByKey[name]=enabled(name)
  // Baked-weapon hulls: gun thing's fitted flag = hull live, so its
  // mesh suppresses the procedural gun (no double guns). Meshes read
  // thing fields, not play state.
  sitesByKey.aaGun=enabled('aa');sitesByKey.samGun=enabled('sam');sitesByKey.boatGun=enabled('boat');sitesByKey.truckGun=enabled('truck')
  if(!mountReady.tank||!mountReady.tankGun)sitesByKey.tank=sitesByKey.tankGun=0
  if(!mountReady.heli||!mountReady.rotor)sitesByKey.heli=0
  sites.valley=lots.reduce((n,k)=>n|(enabled(k)||0),0);sites.airfield=enabled('shed')||0;sites.tree=enabled('tree')||0
  if(streetMask)sites.valley|=bitOf('town')
  else sites.valley&=~bitOf('town')
  for(const t of having('valley')){
   if(t.valley&&t.valley.fitted!==sites.valley)t.valley.fitted=sites.valley
   if(t.valley&&t.valley.catalog!==streetMask)t.valley.catalog=streetMask
   if(t.airfield&&t.airfield.fitted!==sites.airfield)t.airfield.fitted=sites.airfield
  }
  for(const t of having('timber'))if(t.timber.fitted!==sites.tree)t.timber.fitted=sites.tree
 }
 if(time.now>=unitScanAt){unitScanAt=time.now+.25;for(const t of having('hostile'))dressUnit(t)} // 4Hz: new spawns fit within a beat
 for(const [t,r] of rotors){if(!t.hostile?.fitted){if(r.hub)destroy(r);rotors.delete(t)}else r.rotation.y=(time.now*23)%(Math.PI*2)}
}
