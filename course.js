import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema='bool',local=true
export const shader=material({}, {},0)
export function mesh(m){build(m,g=>{
 g.flat().color('#de622f').emissive('#ff7021',.8).torus([0,0,0],[0,0,1],21,.93,24)
 for(let j=0;j<12;j++){g.rotate(0,0,Math.PI/6).color('#fff7bf').emissive('#fffbb9',1.2).box([-1.4,19.77,-1.18],[1.4,22.23,1.18],.15)}
 g.color('#45fff1').emissive('#25ffef',1.6).extrude([[-6,28],[0,24],[6,28],[6,31],[0,27],[-6,31]],.9)
 // Inner cyan hoop marks the centre-line bonus zone (radial < 7 m) on
 // stunt rings, and precision on free-flight gates. Same mesh/body.
 g.color('#45fff1').emissive('#25ffef',1.4).torus([0,0,0],[0,0,1],7,.3,24)
})}

// After orders, once per active tick. Fresh ring objects on each launch.
const seen=new WeakSet()
export function celebration(f,dt){
 for(let t of having("skyloop"))t.skyloop.age+=dt
 if(f.mission!==4){for(const e of f.funEvents||[])if(!e.done&&e.body&&e.body.beacon===undefined)e.body.beacon=e.kind==='rescue'?1:e.kind==='supply'?2:3;return}
 for(let r of f.rings)if(!r.done&&r.body.kitegate===undefined&&!me.reduceMotion&&!f.settings.comfort)r.body.kitegate=true
 if(!f.passed)return
 for(let r of f.rings)if(r.done&&!seen.has(r)){
  seen.add(r)
  let finale=f.passed===f.rings.length,quiet=!!(f.settings.comfort||me.reduceMotion)
  spawn({at:[1,f.a.x,f.a.y,f.a.z],rotation:[0,f.yaw,0],passable:true,ends:time.now+(finale?1.85:1.12),skyloop:{age:0,finale,quiet}})
 }
}
