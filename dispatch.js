import {cue} from './sound/mix.js'
// Combat log runs on flight time. No wall-clock timers can escape a paused or retired sortie.
export function points(f,label,value){
 let log=f.log||(f.log=[])
 log.unshift({label,value,at:f.elapsed});log.length=Math.min(4,log.length)
}
export function clearLeg(f,name){
 f.ribbon=name;f.ribbonAt=f.elapsed;cue('objective',f)
}
export function assess(f){
 let m=f.mission,units=f.units
 for(let u of units){if(!u.main||!u.dead||u.reported)continue
  u.reported=true
  let kind=u.kind,key=u.convoy?'convoy':m===3&&['hq','hangar'].includes(kind)?'base':kind
  if(units.some(v=>!v.dead&&v.main&&(key==='convoy'?v.convoy:key==='base'?['hq','hangar'].includes(v.kind):v.kind===key)))continue
  let tag=({boat:'HARBOUR CLEAR',truck:'TOWN SECURE',convoy:'CONVOY STOPPED',fuel:'DEPOT DESTROYED',sam:'SAM SITES CLEAR',radar:'RADAR OFFLINE',base:'VIPER LEVELLED',heli:'DUEL WON'})[key]
  if(tag&&f.lastLeg!==tag){clearLeg(f,tag);f.lastLeg=tag}
 }
}
