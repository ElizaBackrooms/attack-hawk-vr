import {touch as readXR,release} from './touch.js'
let buttons={},wasVR=false,extra=false
function make(k,label,col,row,hot=false){let b=spawn({press:{},text:label,style:`position:absolute;${col<0?'left:calc(env(safe-area-inset-left) + '+(-col-1)*54+'px + 8px);':'right:calc(env(safe-area-inset-right) + '+(9+54*col)+'px);'}${row<0?'top:calc(env(safe-area-inset-top) + 10px);':'bottom:calc(env(safe-area-inset-bottom) + '+(9+row*54)+'px);'}width:50px;height:50px;border:1.5px solid ${hot?'#ffbf69':'#9ec7a0'};border-radius:${hot?'50%':'8px'};display:grid;place-items:center;background:${hot?'#381d0be0':'#081b17d9'};color:${hot?'#ffcb76':'#e1f8d3'};font:bold 12px monospace;box-shadow:inset 0 -4px #0209067a;&:active{background:#af511d;transform:scale(.94)}`});buttons[k]=b}
export function controls(c,f,look){
 let pads=f.simPads||navigator.getGamepads(),vr=!!(me.left||me.right||pads.some(p=>p?.hand==='head'&&p.pose?.orientation))
 // A tracking gap is not a request to leave the cockpit. Keep the seat
 // during an empty packet stream, then fall back safely on a real exit.
 if(vr)f.xrLast=time.now
 else if(wasVR&&f.scene==='fly'&&time.now-f.xrLast<2)vr=true
 const touch=pointer.touch&&!vr&&f.scene==='fly' 
 if(touch&&!buttons.fire){make('fire','GUN',0,0,true);make('ord',f.weapon,0,1,true);make('cycle','SWAP',0,2);make('down','LAND',1,0);make('up','LIFT',1,1);make('brake','BRAKE',1,2);make('flare','FLR',2,0);make('lock','LOCK',2,1);make('hover','HOV',2,2);make('pause','OPS',-1,-1);make('optics','ZOOM',-2,-1);make('center','ZERO',1,-1);make('recover','SAFE',0,-1);make('extra','CAB',-3,-1);make('left','↶',-1,0);make('right','↷',-2,0)}
 if(!touch&&buttons.fire){for(let b of Object.values(buttons))destroy(b);buttons={};extra=false}
 if(touch&&buttons.extra.press.pressed){
  extra=!extra;buttons.extra.text=extra?'CLOSE':'CAB'
  if(extra){
   for(const [j,k,label] of [[0,'gear','GEAR'],[1,'flood','LIGHT'],[2,'radio','COM'],[3,'pageMfd','MFD']]){
    make(k,label,-1-j,-1);buttons[k].style+=';top:calc(env(safe-area-inset-top) + 65px);'
   }
  }else for(const k of ['gear','flood','radio','pageMfd']){destroy(buttons[k]);delete buttons[k]}
 }
 if(touch&&buttons.ord.text!==f.weapon)buttons.ord.text=f.weapon
 let i={vr,yaw:+!!(c.left.held||buttons.left?.press.held)-!!(c.right.held||buttons.right?.press.held),pitch:c.stick.forward,strafe:c.stick.right,pan:0,tilt:0}
 for(let k of ['up','down','fire','ord','lock','brake'])i[k]=!!(c[k]?.held||buttons[k]?.press.held)
 for(let k of ['gear','flood','radio','pageMfd','cycle','flare','pause','hover','center','optics','recover','confirm','back','prev','next','minus','plus'])i[k]=!!(c[k]?.pressed||buttons[k]?.press.pressed)
 i.lift=+i.up-i.down
 look.locked=f.scene==='fly'&&!pointer.touch&&!vr
 if(!vr&&f.scene==='fly'){i.pan=look.turn*(pointer.touch?.62:1);i.tilt=look.tilt}
 look.turn=0;look.tilt=0
 if(!vr&&wasVR){
  if(f.scene==='fly'&&!f.result){f.scene='pause';page.breather(60);i.pause=i.confirm=i.back=false}
  release();f.xrHold=false;f.yPressAt=null;f.linkUntil=0;f.insideXR=false;f.pressAt=null;f.xrHint='';f.hands=0;f.waitHands=null;f.pressFill=0;f.justSeated=0}wasVR=vr
 if(!vr){if(f.weapon==='MSL'&&i.ord)i.lock=true;return i}
 const out=readXR(pads,f.scene)
 const hands=out.hands,previous=f.hands;f.hands=hands
 // Accept each Touch immediately, including a pair that appears over two frames.
 // Never require a disconnect. Show recovery only after time to wake both.
 // The lamp mask distinguishes left (1) and right (2); the disconnect
 // guard needs a count, not that mask. Both hands present is 3 -> 2.
 out.hands=(hands&1)+((hands>>1)&1)
 // Stepping in is distinct from losing a pose. Never treat returning
 // hands as a new seat, even if the head turned while they were away.
 const inRig=!!(me.left||me.right||f.simPads)
 const seated=inRig||!!(f.insideXR&&hands!==3)
 if(f.scene==='fly'&&hands===3&&previous!=null&&previous!==3&&f.hadHands&&f.waitHands!=null&&time.now-f.waitHands>.65)f.linkUntil=time.now+.85
 if(hands===3)f.waitHands=null
 else if(previous!==hands||f.waitHands==null)f.waitHands=time.now
 f.xrHint=hands===3?(seated?'seat':'window'):time.now-f.waitHands<.55?'sync':time.now-f.waitHands<1.6?'wake':'connect'
 if(seated&&!f.insideXR&&!f.xrReturning){f.reseat=true;f.reseatAt=time.now+1.5}
 if(f.insideXR&&hands!==3)f.xrReturning=true
 if(inRig&&hands===3)f.xrReturning=false
 f.insideXR=seated
 // KeyP/Escape pause instantly in VR. Y tap belongs to Spawn (Step In /
 // menu); only a deliberate Y hold pauses, mirroring the L-click hold.
 f.pressFill=0
 let yEdge=out.pause;out.pause=!!c.pause.pressed
 if(f.scene==='fly'&&out.leftKeys){
  if(yEdge&&f.yPressAt==null)f.yPressAt=time.now
  if(f.yPressAt!=null){
   if(!out.pauseDown)f.yPressAt=null
   else if(time.now-f.yPressAt>=.8){out.pause=true;f.yPressAt=null}
   else f.pressFill=Math.max(f.pressFill||0,(time.now-f.yPressAt)/.8)
  }
 }else f.yPressAt=null
 // Click and hold share a switch. Do not pull the pilot's view back
 // to centre when they only intended to pause while looking sideways.
 if(f.scene==='fly'&&out.leftKeys){
  if(out.center)f.pressAt=time.now
  out.center=false
  if(f.pressAt!=null){
   let elapsed=time.now-f.pressAt
   if(elapsed>=.8){out.pause=true;f.pressAt=null}
   else if(!out.centerDown){out.center=true;f.pressAt=null}
   else f.pressFill=elapsed/.8
  }
 }else f.pressAt=null
 if(out.center&&seated)f.checkSeat=true
 return out
}
