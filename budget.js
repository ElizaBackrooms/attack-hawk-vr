// Keep headroom before a busy area fills the windscreen. Drop quickly, restore
// one step only after a quiet stretch. Scene and depth use the identical scale.
export const load={vr:false,scale:1,fx:1}
const tiers=[1,.94,.86,.76]
// The PS2 picture may use full eye resolution once there is real
// headroom. Never add a tier in combat or on a slow/unknown GPU.
let step=0,recover=0,lastVR=false,clock=0,relief=0
// Distance-cull pack.yml dressing (P0#12): each prop is its own thing
// with an asset* property, ~5k tris apiece, drawn across the whole map
// today. Same space-flip trick as timber groves: space 2 leaves
// the render set, space 1 returns. Radius scales with prop height so
// the watertower/crane stay landmarks while barrels/sandbags drop
// early; +90 m hysteresis on the way out stops boundary flicker.
// Throttled scan: 26 things, 4x/s, no per-frame allocation.
const packProps=['assetWatertower','assetBarracks','assetControltower','assetContainerBlue','assetCrane','assetApc','assetTechnical','assetFueltruck','assetCargoship','assetHeli2','assetSoldier','assetPine','assetOak','assetPalm','assetRock1','assetRock2','assetBarrels','assetSandbags','assetBarrier','assetStreetlight','assetPowerpole','assetWindmill','assetAntenna','assetWreckcar','assetBus','assetTank2']
import {substitutes,distant} from './ranges.js'
let cullAt=-1,awake=0
export function settling(){return load.vr&&time.now<awake}
const streets=[],twins=new Map(),ready=new Set(),pending=new Set()
function stream(path){
 if(ready.has(path))return true
 if(pending.size<2&&!pending.has(path)&&time.now>awake){pending.add(path);gpu.mesh(path,undefined,1).then(n=>{pending.delete(path);if(n>0)ready.add(path)},()=>pending.delete(path))}
 return false
}
function move(t,visible){let space=visible?1:2;if(t.at.space!==space)t.at.space=space}
function cullPack(f,t,head){
 if(t>=cullAt&&t-cullAt<.16)return
 cullAt=t
 const base=1,y=f.yaw||0,dx=head?head[0]:-Math.sin(y),dz=head?head[2]:-Math.cos(y)
 // Padded cone outside both eye frusta. Head pose is world space;
 // keep everything when pose is unavailable or looking straight down.
 function outside(x,z,r,d){return (!load.vr||head)&&dx*x+dz*z< -r-d*(load.vr?.48:.25)}
 for(const owner of having('valley')){
  let v=owner.valley,complete=v.catalog===2047
  if(complete)for(const path of distant)if(!stream(path))complete=false
  for(let i=0;i<4;i++){
   let x=(i%2?238:102)-f.a.x,z=(i<2?-742:-575)-f.a.z,d=Math.hypot(x,z)
   let lot=streets[i]??(streets[i]={})
   let visible=d<2050&&!outside(x,z,115,d),far=complete&&d>(lot.low?540:650);lot.low=far
   for(const low of [false,true]){
    const key=low?'lod':'full',active=visible&&far===low
    let u=lot[key]
    if(!u&&active)u=lot[key]=spawn({district:{block:i,far:low,catalog:v.catalog,fitted:v.fitted},at:[1,0,0,0],passable:true})
    if(!u?.district)continue
    move(u,active)
    if(active&&u.district.catalog!==v.catalog)u.district.catalog=v.catalog
    if(active&&u.district.fitted!==v.fitted)u.district.fitted=v.fitted
   }
  }
 }
 for(const name of packProps)for(const p of having(name)){
  const a=p.at,h=p.size?.y||4,x=a.x-f.a.x,z=a.z-f.a.z,d=Math.hypot(x,z)
  let twin=twins.get(p),was=twin?.at?.space===1
  const keep=Math.min(1650,Math.max(420,300+h*36))*base+(a.space===1||was?90:0)
  const show=d<keep&&!outside(x,z,Math.max(32,h*3),d)
  const far=show&&d>Math.max(220,h*23)*(was?.85:1)&&substitutes[name]&&stream(substitutes[name])
  if(far&&!twin){let r=p.rotation,s=p.size;twin=spawn({['far'+name]:true,at:[1,a.x,a.y,a.z],size:[s.x,s.y,s.z],rotation:[r.x,r.y,r.z],passable:true});twins.set(p,twin)}
  if(twin?.at)move(twin,far)
  move(p,show&&!far)
 }
}
export function sceneSize(){return load.scale}
export function budget(f,head){
 let vr=!!f.vr, x=f.a.x,z=f.a.z, t=time.now
 let reset=t<clock,delta=Math.min(.1,Math.max(0,t-clock));clock=t
 let busy=(z< -230&&z> -1070&&x<570)||(z< -1060&&x>760)||(x>540&&x<980&&z< -820&&z> -1420)||(x>180&&x<380&&z< -1180&&z> -1380)
 let fighting=f.shot>f.elapsed-.6&&f.shot>0||f.incoming?.length>0||f.hurt>f.elapsed
 let slow=gpu.benchmark>2.4
 let target=detail<.58?3:detail<.8?2:detail<.96?1:0
 if(vr){
  // Quest headsets read soft below native: hold full res unless the
  // engine detail signal or a slow GPU proves overload. Combat alone
  // no longer cuts resolution.
  // Detail already scales the display. Avoid double reduction and
  // stereo target reallocations when firing. Shed cosmetic density first.
  target=0}
 else if(slow&&f.scene==='fly'&&(busy||fighting))target=Math.max(target,1)
 // Avoid reallocating both render targets for an isolated dip. Keep
 // immediate cuts for stereo entry, known combat load or a severe drop.
 // The session is already replacing the surface. Don't resize the
 // scene and depth pair again on the transient entry detail sample.
 // Keep overload relief available in flight and on persistently slow devices.
 if(vr&&(!lastVR||reset))awake=t+1.5
 if(vr&&t<awake&&!reset&&f.scene!=='fly'&&(!slow||step>=2)){recover=relief=0}
 else if(vr!==lastVR||reset){step=target;recover=relief=0}
 else if(target>step){
  recover=0;relief+=delta
  if(fighting||busy||target-step>1||relief>=.12){step=target;relief=0}
 }else{
  relief=0
  // A small dead band on the upward edge avoids a recovery followed
  // immediately by another allocation on the next frame.
  if(step===target||detail<[0,.985,.83,.61][step])recover=0
  else if((recover+=delta)>3){recover=0;step--}
 }
 load.vr=vr;load.scale=vr?1:tiers[step]
 if(!settling()||f.scene==='fly')cullPack(f,t,head)
 let fx=Math.max(.35,Math.min(1,detail*detail)*(vr?(slow||detail<.9?.56:.8):1)*load.scale)
 // Cap immediately on overload. Let optional smoke density ease back in.
 load.fx=vr!==lastVR||reset?fx:Math.min(fx,load.fx+delta*.36)
 lastVR=vr
}
