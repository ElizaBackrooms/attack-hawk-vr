// Read-only view of the combat clock, not another alert or lock simulation.
// Lane D adds telegraphs only: the duel heli is named the Viper Ace and
// his hp phases are announced; damage, range and AI stay ordnance's.
export function prepare(f,u){
 if(!u.range&&!u.bail)return
 u.entered=f.elapsed
 if(!u.k){u.body.hostile={type:14};u.ace=true;u.acePhase=0;u.name='VIPER ACE'
  if(f.elapsed>0){f.message='VIPER ACE INBOUND • WATCH HIS GUN';f.note=f.elapsed+3}}
 for(let body of [u.body,u.turret])if(body)body.foepaint={live:true,arrive:f.elapsed>0?.15:1}
}
export function finish(u){if(u.tell){destroy(u.tell);u.tell=null}}
const clamp=x=>Math.max(0,Math.min(1,x))
export function signals(f,visible){
 const t=f.elapsed,a=f.a,quiet=me.reduceFlashing,portrait=!f.vr&&canvas.width<canvas.height
 const list=[],places=[]
 const sy=Math.sin(f.yaw),cy=Math.cos(f.yaw),sp=Math.sin(f.pitch),cp=Math.cos(f.pitch),sr=Math.sin(f.roll),cr=Math.cos(f.roll)
 const edge=portrait?Math.max(.23,.78*canvas.width/canvas.height):f.vr?.736:Math.max(.46,Math.min(.93,.57*canvas.width/canvas.height))
 for(let u of f.units){
  if(u.dead){finish(u);continue} // also covers Muse's timed crew departure
  if(u.entered==null)continue
  const d=u.d,age=t-u.entered,sam=u.k===4,off=sam&&f.samDisabled
  const recent=t-(u.sentAt??-20),firing=recent<(sam||u.k===5?1.13:.64)
  const aiming=u.can&&d<=u.range&&f.active&&!off,wait=u.next-t
  const delta=u.angle-Math.atan2(u.x-a.x,u.z-a.z),aligned=Math.cos(delta)>.89
  const charging=aiming&&((wait<1.08&&aligned)||u.burst>0||sam&&u.charge>0)
  const hit=clamp(((u.flash||0)-t)/.19),pulse=clamp(1-recent/.28)
  const heat=firing?1:charging?sam?.3+.69*u.charge:.36+.6*clamp(1-wait):aiming?.16:0
  const arrive=u.entered>0&&!firing?.15+.85*clamp(age/.46):1
  for(let body of [u.body,u.turret])if(body?.foepaint){let p=body.foepaint
   if(u.lastHeat!==heat)p.hot=heat*(quiet?.45:1)
   if(u.lastHit!==hit)p.hit=hit*(quiet?.17:.82)
   if(u.lastEnter!==arrive)p.arrive=arrive
  }
  u.lastHeat=heat;u.lastHit=hit;u.lastEnter=arrive
  // Ace phases at 67%/33% hp: announced once, with a short evade break
  // through the existing evade channel. No new damage or speed numbers.
  if(u.ace&&!u.dead){let phase=u.hp<u.maxHp*.34?2:u.hp<u.maxHp*.67?1:0
   if(phase>(u.acePhase||0)){u.acePhase=phase;u.evade=t+2.2;u.aceTellUntil=t+2.2
    f.message=phase===1?'ACE WOUNDED • HE BREAKS HARD':'ACE CRITICAL • LAST PASS';f.note=t+2.4}}
  let kind=0
  // Convoy movement takes precedence over cover in move(), too.
  if(u.bail){if(u.bailUntil>t)kind=5}
  else if(u.ace&&t<(u.aceTellUntil||0))kind=11
  else if(u.ambush&&age<3)kind=8
  else if(!u.k&&u.hp<.4*u.maxHp&&d<300)kind=6
  else if(u.convoy&&f.convoyGo&&u.scatterUntil>t)kind=7
  else if(!(u.convoy&&f.convoyGo)&&u.coverX!=null&&(u.coverUntil>t||u.k===6&&u.seen>t))kind=4
  else if(u.k===8&&u.coverUntil>t)kind=6
  else if(!u.k&&u.evade>t)kind=11
  else if(off&&f.target===u)kind=12
  else if(u.entered>0&&age<1.6)kind=8
  else if(aiming&&u.state==='suspicious'&&wait>1.08)kind=10
  // Identity persists between volleys. The class, manoeuvre and muzzle
  // channels are independent: taking cover never hides a live gun.
  let maneuver=kind===4||kind===6||kind===7||kind===11
  if(!maneuver){
   if(firing)kind=2
   else if(charging)kind=sam&&u.charge>0?3:1
   else if(hit&&!kind)kind=9
  }
  if(off)kind=12
  let urgent=charging||firing,alpha=urgent?1:clamp((d-3)/9)*clamp((800-d)/135)
  if(!(alpha>0)||(!kind&&u.bail)){finish(u);continue}
  // Nose-plane coordinates, not a per-eye layout. Preserve binocular depth.
  const dx=u.x-a.x,dy=u.y-a.y,dz=u.z-a.z,forward=-dx*sy-dz*cy
  const depth=forward*cp+dy*sp,right=dx*cy-dz*sy,above=dy*cp-forward*sp
  const rx=right*cr+above*sr,ry=above*cr-right*sr
  let x=rx/Math.max(1,depth),y=ry/Math.max(1,depth)
  const side=depth<0||Math.abs(x)>edge,low=y<-.225,high=y>.36
  const remote=side||low||high
  if(remote&&!urgent){finish(u);continue}
  if(!urgent){
   if(t>=(u.tellCheck||0)){u.tellCheck=t+.12;u.tellLOS=visible(u,a)}
   if(!u.tellLOS){finish(u);continue}
   if(!kind)alpha*=u===f.target?.94:.81
  }
  // The shooter can be behind the canopy strut or under the nose. Keep
  // the true source in VR for a head turn, never move its fire or aim.
  const back=depth<0
  const bearing=remote&&urgent?(back?(rx<0?5:6):side?(rx<0?1:2):low?3:4):0
  if(!u.flank||Math.abs(x)>.064)u.flank=x<0?-1:1
  const score=(firing?13:charging?10:kind===5?4:kind?6:1)+(u===f.target?2:0)-d/2000
  list.push({u,kind,x,y,alpha,score,heat,pulse,hit,bearing,remote,depth,urgent,firing})
 }
 list.sort((a,b)=>b.score-a.score)
 // Reserve in nose-plane tangent units: 960 combiner px = 1.08.
 // The title, alerts, radio, rack and preselected target own their lanes.
 const factor=1.08/960,ratio=canvas.width/canvas.height
 const rail=f.vr?343:portrait?Math.max(180,Math.min(290,ratio*600)):Math.min(420,ratio*385)
 const reserve=rail*factor,inside=(rail-(portrait?124:f.vr?158:143))*factor
 const banner=(portrait?.202:f.vr?.137:.174)
 function reserved(tx,ty,w,h){
  let x=Math.abs(tx),xx=x-w*.5,hi=ty+h*.5,lo=ty-h*.5
  if(xx<reserve+.009&&hi>banner)return true
  if(xx<reserve+.009&&x+w*.5>inside-.009&&lo<.09&&hi>-.241)return true
  if(xx<inside+.01&&lo<-.071)return true
  return xx<.071&&lo<.078&&hi>-.078
 }
 const clampTo=(x,n)=>Math.max(-n,Math.min(n,x))
 let taken=[]
 function crosses(x,y,X,Y,m,n,w,h){
  let dx=(X-x)/w,dy=(Y-y)/h,u=(m-x)/w,v=(n-y)/h
  let t=clamp((dx*u+dy*v)/(dx*dx+dy*dy+.0001))
  return Math.abs(u-t*dx)<.46&&Math.abs(v-t*dy)<.49
 }
 function block(p,extent){if(!p)return
  let h=p.x-a.x,z=p.z-a.z,v=p.y-a.y,l=-h*sy-z*cy,q=h*cy-z*sy,r=v*cp-l*sp,w=Math.max(.01,l*cp+v*sp)
  let x=clampTo((q*cr+r*sr)/w,extent),y=clampTo((r*cr-q*sr)/w,.232)
  taken.push([x,y,.069,.07]);return {x,y}}
 let track=block(f.target,inside-.05)

 if(f.objective&&f.objective!==f.target)block(f.objective,inside-.03)
 for(const v of list){
  let {u,kind,x,y,alpha,heat,pulse,hit,bearing,remote,depth,urgent,firing}=v
  if(kind===5&&places.some(p=>p.kind===5&&Math.abs(x-p.base)<.17&&Math.abs(y-p.low)<.098)){finish(u);continue}
  let wide=portrait?Math.min(.115,edge*.375):f.vr?.163:.155,height=kind?wide*.48:wide*.323
  let X=0,Y=0,slot=-1,best=Infinity
  const flank=u.flank,focus=!remote,info=focus||!!bearing
  let ax=clampTo(x,edge),ay=clampTo(y,.25)
  if(bearing>4){ax=flank*edge;ay=.1}
  if(info){
   for(let j=0;j<(portrait?8:26);j++){
    const l=j%2?-flank:flank,k=j>>1
    let tx,ty
    if(portrait){
     // Two rows between the compass/alarm and the sight, even when
     // every gun at Viper opens up. Keep the outside rail clear.
     tx=l*(wide+.014)*(k>=2?1.5:.5);ty=k%2?.114:.174
    }
    else{
     tx=l*(k<4?(f.vr?.225:.258):k<8?(f.vr?.374:.445):k<11?(f.vr?.628:Math.min(edge-.07,.755)):.111)
     ty=[.092,.003,.18,-.085,.145,.241,.052,-.044,.09,.182,-.002,.158,.247][k]
    }
    if(!portrait&&k<8&&Math.abs(tx)>edge-.057)continue
    // Alternate heights beyond the glass instead of hiding a firing cue
    // behind the kit. Use both canopy wings, then the inner free slots.
    if(!portrait&&k>=8){tx=l*Math.min(edge-wide*.49,reserve+wide*.61);ty=[.116,.218,.014,-.088,-.19][k-8]}
    if(reserved(tx,ty,wide,height))continue
    let cost=Math.hypot(tx-ax,ty-ay)*6+j*.024
    if(!bearing){
     // A line should not run through an existing label, nor should a
     // closer contact hide the far end of a leader.
     for(const p of places){
      if(!p.bearing&&crosses(p.base,p.low,p.x,p.y,tx,ty,wide,height))cost+=2.9
      if(crosses(ax,ay,tx,ty,p.x,p.y,wide,p.h))cost+=2.9
     }
    }
    if(u.slot===j)cost-=.54
    if(tx*ax<-.003)cost+=.91
    if(Math.abs(tx)<.18&&Math.abs(ty)<.14)cost+=portrait?2:8
    if(!portrait){
     if(ty<-.052)cost+=3
     if(Math.abs(tx)>.32&&Math.abs(tx)<.58&&Math.abs(ty)<.114)cost+=10
     if(ty>.19&&Math.abs(tx)<.32)cost+=7
     if(f.optics&&Math.hypot(tx,ty)<.272)cost+=9
     if((f.lock||f.hot||f.samLock||f.warning)&&Math.abs(tx)<.267&&ty>.075)cost+=6
     if((f.tankUntil>t||f.shell)&&ty>.142&&Math.abs(tx)<.25)cost+=6
    }else{
     if(ty<.15&&Math.abs(tx)>.17)cost+=1.1
     if(ty<.15&&Math.abs(tx)<.17&&f.lock)cost+=6
     if(ty>.15&&tx>.17)cost+=2
    }
    if(places.some(p=>Math.abs(tx-p.x)<wide+.009&&Math.abs(ty-p.y)<(height+p.h)*.5+.005))cost+=100
    if(taken.some(p=>Math.abs(tx-p[0])<wide*.5+p[2]&&Math.abs(ty-p[1])<height*.5+p[3]))cost+=12
    if(list.some(p=>!p.remote&&Math.abs(tx-p.x)<wide*.5+.022&&Math.abs(ty-p.y)<height*.5+.018))cost+=7
    if(cost<best){X=tx;Y=ty;slot=j;best=cost}
   }
  }
  if(!urgent&&(best>=98||portrait&&places.length>=4&&!kind)){finish(u);continue}
  if(slot!==-1&&best<98){u.slot=slot;places.push({x:X,y:Y,h:height,base:x,low:y,kind,bearing})}
  // A compact pin on the nearest clear canopy edge points down, up,
  // left, right or aft. No phantom muzzle at that position.
  const q=Math.min(1,10/u.d),origin=[1,a.x+(u.x-a.x)*q,a.y+(u.y-a.y)*q,a.z+(u.z-a.z)*q]
  if(!u.tell)u.tell=spawn({at:origin,passable:true,telltale:{glass:f.glass}})
  const vfx=u.tell.telltale;u.tell.at=origin;vfx.source=[u.x,u.y,u.z]
  const z=Math.max(10,remote?u.d:depth),h=(X*cr-Y*sr)*z,vv=(Y*cr+X*sr)*z,r=z*cp-vv*sp
  vfx.badge=[a.x+h*cy-r*sy,a.y+z*sp+vv*cp,a.z-h*sy-r*cy]
  vfx.width=best>=98?0:wide*z;vfx.bearing=bearing;vfx.burst=firing
  // Keep paint identity separate from intent: heat never recolours the ID tabs.
  vfx.paint=u.body?.hostile?.livery||0;vfx.ace=!!u.ace
  vfx.type=u.k;vfx.mark=kind;vfx.strength=alpha;vfx.charge=heat>=.3?heat:0
  vfx.fire=pulse*(quiet?.3:1);vfx.hit=hit*(quiet?.52:1)
 }
}
