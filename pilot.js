// gateTime/rangeBest/padTime are additive free-flight toy bests (lane 6):
// old saves simply lack them and read as 0 = "no best yet", so no version
// bump or migration step is needed and Savi-era saves load unchanged.
export const schema={version:'u8',grab:'bool',fieldPins:'u8',chainRecord:'u16',downed:'bool',trained:'bool',unlocked:'u8',best:'u32[3]',grades:'u8[3]',medals:'u8[3]',rings:'u8',gateTime:'u16',rangeBest:'u32',padTime:'u16',difficulty:'u8',comfort:'u8',master:'u8',music:'u8',effects:'u8',voice:'u8',preset:'u8',graphics:'u8',invert:'bool',hideRadio:'bool',briefed:'bool',ps2:'bool'}
export const starts={version:1,unlocked:1,difficulty:1,master:85,music:48,effects:72,voice:94,graphics:3}
// Save sanitize: clamp every field to the range the game actually uses,
// so a corrupt/legacy/future save can never index past a table, unlock
// past the campaign, or carry an impossible score/grade. Idempotent;
// called from sortie.init before any launch. Earned unlocks are repaired
// upward from recorded grades, never lowered.
export function sanitize(p){if(!p)return p
 const num=(v,lo,hi,d)=>isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):d
 p.unlocked=num(p.unlocked,1,3,1);p.rings=num(p.rings,0,7,0)
 // Toy bests: seconds (0 = unset) and points. Missing on legacy saves.
 p.gateTime=num(p.gateTime,0,3600,0);p.rangeBest=num(p.rangeBest,0,99999,0);p.padTime=num(p.padTime,0,3600,0)
 p.difficulty=num(p.difficulty,0,2,1);p.comfort=num(p.comfort,0,2,0)
 p.preset=num(p.preset,0,2,0);p.graphics=num(p.graphics,0,3,3)
 for(let k of ['master','music','effects','voice'])p[k]=num(p[k],0,100,{master:85,music:48,effects:72,voice:94}[k])
 for(let k of ['grab','downed','trained','invert','hideRadio','briefed','ps2'])p[k]=!!p[k]
 for(let j=0;j<3;j++){p.best[j]=num(p.best[j],0,99999,0);p.grades[j]=num(p.grades[j],0,5,0);p.medals[j]=num(p.medals[j],0,7,0)
  if(p.grades[j]>=2)p.unlocked=Math.max(p.unlocked,Math.min(3,j+2))}
 p.version=1 // clamped to the schema this build understands
 return p}
