import {presets} from './operations.js'
import {desk} from './panel.js'
import {ink} from './glassInk.js'
export const schema='bool',local=true,vertexCount=6,pointerEvents='none'
const sheet=new OffscreenCanvas(960,768),g=ink(sheet)
export const textures={flightGlass:{source:sheet}}
export const pipeline={blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}},depthWriteEnabled:false,depthCompare:'always'}
const zoomFlag=new Float32Array(4)
export const buffers={hawkScope:zoomFlag}
export const shader=`var<uniform> hawkScope:vec4f;
struct VertexOutput{at:vec3f,uv:vec2f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 if(hawkScope.z>.5){return VertexOutput(camera.at+camera.forward,vec2f(0.));}
 let uv=quad(v.vertexIndex);
 let q=(uv-.5)*vec2f(1.08,-.86); // ~57x46deg: critical HUD inside lens sweet spot
 if(hawkScope.y>.5){return VertexOutput(camera.at+80.*rotate(vec3f(q,-1.),k),uv);}
 return VertexOutput(camera.at+80.*(camera.forward+camera.right*q.x+camera.up*q.y),uv);
}
fn overlay(c:VertexOutput)->vec4f{let hud=flightGlass(c.uv);
 // Resist bilinear washout on the combiner without darkening the valley.
 if(hawkScope.y>.5){hud.a=mix(hud.a,smoothstep(.065,.895,hud.a),.55);}
let scopeD=length((c.uv-.5)*vec2f(960.,768.));
if(hawkScope.x>.5 && scopeD<119.){
 let p=vec2f(c.pixel.xy)/camera.resolution;
 let centre=project(camera.at+rotate(vec3f(0.,0.,-80.),c.thing),camera).xy;
 let rgb=scene(mix(select(vec2f(.5),centre,hawkScope.y>.5),p,.3333)).rgb;
 let inset=mix(vec3f(.34,1.,.46)*dot(rgb,vec3f(.3,.65,.15)),hud.rgb,hud.a);let edge=smoothstep(118.,113.,scopeD);return vec4f(mix(hud.rgb,inset,edge),max(hud.a,edge));
}
return hud;}`
const green='#4DFF7A',cyan='#59efff',amber='#ffbb28',red='#ff4937',dark='#001710cb',white='#fff',round=Math.round,limit=(x,l)=>Math.max(-l,Math.min(l,x))
function rect(x,y,w,h,c=green){g.fillStyle=c;g.fillRect(x,y,w,h)}
function line(x,y,X,Y,c=green,w=2){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function ring(x,y,r,c=green,w=2,a=0,b=6.284){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
function text(s,x,y,n,c=green,width=840){if(!s)return;g.textAlign='center';g.font=`bold ${n}px monospace`;g.fillStyle=c;g.strokeStyle='#021a17';g.lineWidth=n>=24?4:3;g.lineJoin='round';g.strokeText(s,x,y,width);g.fillText(s,x,y,width)}
function vrSafeKick(f,k,T){return me.reduceMotion?0:k*(f.vr||f.settings.comfort?.0009:.0022)*Math.cos(T*84)}
let lastArm,lastBeat,lastRecoil,lastGate,lastFlare
let ready=false,last=-1,linkFrame=-1,scene,cycleRoster,cycleStamp=0,cycleSpan=.25
on('gpu',()=>{ready=true;last=-10;scene=''})
export function draw(f,a,units=[]){if(!ready)return
let T=f.elapsed??time.now
const link=f.vr?(f.hands||0)+(f.xrHold?4:0)+(f.xrHint==='connect'?8:0):0
const gateNow=f.lock>=1&&T>=f.readyAt,edge=lastArm!==f.weapon||lastFlare!==f.flareAt||f.seekerBeat!==lastBeat||lastRecoil!==f.recoil||lastGate!==gateNow
lastArm=f.weapon;lastFlare=f.flareAt;lastBeat=f.seekerBeat;lastRecoil=f.recoil;lastGate=gateNow
if(!edge&&link===linkFrame&&T>=last&&T-last<(f.vr?.033:.05)&&scene===f.scene&&zoomFlag[1]===Number(!!f.vr))return;linkFrame=link;scene=f.scene;last=T
desk(f,a,units,T)
// Kick the paired sight shoes, never the camera or weapon aim. The nose
// takes one damped impulse instead of a high-frequency oscillation in VR.
const incomingKick=Math.max(0,1-(T-(f.impactAt??-1))/.17)*(f.force||0)
const k=f.recoilK||0,ageShot=T-((f.recoil??-1)-.12),spanShot=[.099,.21,.29][k]
const phase=Math.min(1,Math.max(0,ageShot/spanShot)),recoil=(1-phase)**2
// One compression and a smooth stop. On a headset, the rail witness
// takes the kick, not the nose, sight axis, seat or camera.
const stroke=phase<.13?.65+.35*Math.sin(phase*12.08):.5+.5*Math.cos((phase-.13)*Math.PI/.87)
const quiet=f.vr||f.settings.comfort||me.reduceMotion
const travel=me.reduceMotion?0:Math.round(stroke*[6,13,15][k]*(quiet?.46:1))
const kick=Math.max(incomingKick,recoil*[.35,.7,1][k])
if(f.cabin){
 let light=k?recoil*.67:Math.max(0,Math.min(1,((f.muzzle||0)-T)/.068))
 let flex=me.reduceMotion||f.vr?0:stroke*[.0019,.0033,.004][k]*(quiet?.32:1)
 f.cabin.flash={flood:f.floodIntensity||0,light:light*(me.reduceFlashing?.12:f.vr?.49:.89),kick:vrSafeKick(f,incomingKick,T)-flex,hurt:incomingKick}
}
let zoom=(scene==='fly'&&f.optics)?1:0;let hidden=scene&&scene!=='fly'?1:0;if(zoomFlag[0]!==zoom||zoomFlag[1]!==Number(!!f.vr)||zoomFlag[2]!==hidden){zoomFlag[2]=hidden;zoomFlag[0]=zoom;zoomFlag[1]=Number(!!f.vr);gpu.writeBuffer(zoomFlag)}
// The whole HUD quad collapses in menus. No blank 3 MB uploads on page turns.
if(hidden)return
g.clearRect(0,0,960,768)
if(!scene||scene==='fly'){
const vr=f.vr||!!me.left,small=!vr&&canvas.width<canvas.height,ratio=canvas.width/canvas.height,L=small?Math.max(180,Math.min(290,ratio*600)):vr?343:Math.min(420,ratio*385),n=small?27:vr?29:23
if(zoomFlag[3]!==Math.fround(small?-L:L)){zoomFlag[3]=small?-L:L;gpu.writeBuffer(zoomFlag)}
let yaw=f.viewYaw??f.yaw,pitch=f.viewPitch??f.pitch,roll=f.roll||0,sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),heading=(-yaw*57.29578%360+360)%360
function point(u){let x=u.x-a.x,z=u.z-a.z,y=(u.y||0)-a.y,h=x*cy-z*sy,d=-x*sy-z*cy,r=d*cp+y*sp,v=d*sp-y*cp,cr=Math.cos(roll),sr=Math.sin(roll),X=h*cr-v*sr,Y=h*sr+v*cr
// Match the 1.08-wide combiner and the 3x inset, not a previous glass width.
let k=960/1.08;if(zoom&&r>0&&Math.hypot(X,Y)*3*k<r*116)k*=3
return {x:r<=0?(h>=0?800:-800):k*X/r,y:r<=0?0:k*Y/r,d:Math.hypot(x,y,z),bearing:Math.atan2(h,d)*57.296}}
g.save();g.translate(480,384)
// Each reservation is in combiner pixels. A new call may replace an
// advisory, never stack over it. The cue between the rails stays clear.
let top=small?-321:vr?-270:-301,span=L*2-10
let host=f.target&&!f.target.dead?f.target:null,lock=f.lock||0,C=lock>=1?red:lock?amber:green
function label(s,y,size,c,w=span){if(!s)return;let S=String(s),W=Math.min(w,S.length*size*.61+20);rect(-W/2,y-size,W,size+7,'#021915ef');text(S,0,y,size,c,W-9)}
let hp=f.hp??500,hc=hp<150?red:green
const W=small?124:vr?158:143,M=L-W/2,meterX=L-W,centreWidth=2*meterX-14
const flrLeft=(f.flareAt||0)-T,homing=!!f.incoming?.length
const flr=f.spoof>T?(homing?'PARTIAL':'DIVERTED'):flrLeft>1.44?f.flareReport:''
let warning=f.warning||(homing?'FLARE + TURN HARD':f.hot?'CEASE FIRE - GUN HOT':'')
let combat=f.shell||f.tankUntil>T?'SHELL - MOVE':hp<125?'ENGINE FIRE - LAND':hp<250?'SMOKING - LAND SOON':''
if(!hp||hp<100&&warning.startsWith('LAND'))combat=''
const hold=f.pressFill||0,missing=vr&&f.hands!==3
const linkText=!vr||f.xrHint==='sync'?'':missing?(f.hands===1?'R':f.hands===2?'L':'L + R')+'  /  '+(f.xrHint==='connect'?'RECONNECT IN VR':'WAKE TOUCH'):!f.insideXR?'Y  →  STEP IN':hold>.08?'OPENING MENU':f.checkSeat?'FACE AHEAD':f.justSeated>time.now?'CENTRED':f.linkUntil>time.now?'TOUCH LIVE':f.handMode?'':f.elapsed<9||f.justSeated+4>time.now?'HOLD L STICK • MENU':''
let hint=f.hint
if(f.training&&hint==='HOLD FIRE 3S TO SKIP'){
 if(f.skipHold>0)hint='SKIP  '+Math.floor(f.skipHold/2.5*100)+'%'
 else if(f.elapsed<8||Math.floor(T/4)%2===1)hint='RELEASE TO HOLD  •  16–28 M'
 else if(pointer.touch&&!vr)hint='HOLD GUN 3S TO SKIP'
}
const log=f.log||[],recent=log.filter(row=>T-row.at<2.15),loss=recent.find(v=>v.value<0)
const gain=recent.reduce((a,v)=>a+v.value,0)
const score=loss?loss.label+' '+loss.value:recent.length?(recent.length===1?recent[0].label:'TOTAL')+' +'+gain:''
const ribbon=T-f.ribbonAt<2.25?f.ribbon:''
const primary=warning||combat,extra=warning&&combat?combat:''
const grip=f.handMode&&!primary&&!f.result&&(f.elapsed<10||f.gripNotice>T)
const heldText=grip?(f.gripNotice>T?'L '+(f.grabL?'HELD':'OPEN')+'  •  R '+(f.grabR?'HELD':'OPEN'):!f.grabL&&!f.grabR?'SQUEEZE BOTH SIDE GRIPS':!f.grabL?'SQUEEZE L • LIFT + TURN':!f.grabR?'SQUEEZE R • MOVE':'L LIFT + TURN  •  R MOVE'):''
let notice=linkText||extra||loss&&score||ribbon||score||heldText||hint
if(ribbon&&notice===ribbon&&score&&!loss)notice+='  +'+gain
let tone=linkText?(missing?amber:cyan):extra?amber:loss?red:ribbon?green:score?amber:white
let leg=f.leg&&!f.result,total=f.mission===1?3:5,cap=leg?(small?61:75):0
const band=Math.min(span,Math.max(vr?338:272,cap+(f.title||'').length*n*.615+24,(notice||'').length*(n-2)*.59+24))
const left=-band/2
rect(left,top-n-4,band,n+9,'#001b1bf7');rect(left,top+6,band,n+7,'#021914e9')
if(leg){rect(left,top-n-4,cap,n+9,cyan);g.font=`bold ${n}px monospace`;g.fillStyle='#002029';g.textAlign='center';g.fillText(f.leg+'/'+total,left+cap/2,top,cap-7)}
text(f.title,cap/2,top,n+2,leg?white:cyan,band-cap-14)
// One score callout in the existing notice lane. No popups across threats or sights.
const p=(f.popups||[]).find(q=>T>=(q.noticeAt??q.at)&&T<(q.noticeUntil??q.until)),cash=!!p
const chain=p?.kind==='kill'&&p.chainCount>=2
const style=cash&&p.value>0?' +'+p.value+' STYLE':''
const prize=cash&&!linkText&&!extra&&!loss&&!f.result
if(prize){
 const tag=[chain?'CHAIN ×'+p.chainCount:'',p.tag||'',!chain&&!p.tag?p.label:''].filter((v,j,a)=>v&&a.indexOf(v)===j).join(' • ')
 const cap=p.kind==='chain-break'?red:chain?amber:p.kind==='rescue'||p.kind.startsWith('supply')?green:cyan
 let topLine=(ribbon&&!chain?ribbon:tag)+(p.base?'  +'+(gain||p.base):'')+style
 const u=Math.max(0,T-p.at),burst=quiet?0:Math.max(0,1-u*4)
 rect(left,top+6,band,n+7,chain||p.kind==='chain-break'?'#46182bfd':'#062c3afa')
 for(let s of [-1,1])rect(s*(band/2-6),top+6,s*6,n+7,cap)
 text(topLine,0,top+n+5,n-1+burst*4,cap,band-20)
}else text(notice,0,top+n+5,n-1,tone,band-14)
// World popups: project award entries at their kill/ring/rescue site,
// rising and fading. Behind-camera and far entries are skipped; the
// notice lane above remains the readable summary.
const placedScores=[]
for(const q of (f.popups||[]).slice(-5)){if(q.x==null||T>=q.until||q.kind==='supply-mark')continue
 const age=T-q.at,pt=point({x:q.x,y:(q.y||0)+4+age*7,z:q.z})
 if(pt.d>900||Math.abs(pt.x)>L-30||pt.y<-330||pt.y>330)continue
 const fade=Math.min(1,(q.until-T)/.5),label=(q.value>0?'+'+q.value+' ':'')+(q.tag||q.label)
 const w=Math.min(190,label.length*11+18)
 // Reserve the entire label (including rise), not just the anchor.
 if(Math.abs(pt.x)+w/2>meterX-8||pt.y< -117||pt.y>45||Math.abs(pt.x)<w/2+55&&pt.y> -62)continue
 if(placedScores.some(b=>Math.abs(pt.y-b.y)<25&&Math.abs(pt.x-b.x)<(w+b.w)/2+6))continue
 placedScores.push({x:pt.x,y:pt.y,w});g.globalAlpha=.25+.75*fade
 rect(pt.x-w/2,pt.y-15,w,22,q.kind==='kill'?'#46182bd8':'#062c3ad8')
 text(label,pt.x,pt.y+2,15,q.kind==='kill'?amber:q.kind==='rescue'?green:cyan,w-8)
 g.globalAlpha=1}
if(f.fun?.chain&&f.fun.chainUntil>T&&!f.training&&!hold&&!linkText&&!primary){let amt=(f.fun.chainUntil-T)/6;rect(left,top+n+14,band,4,dark);rect(left,top+n+14,band*amt,4,f.fun.chain>1?amber:cyan)}
if(leg)for(let j=0;j<total;j++)rect(left+j*(band+4)/total,top-n-10,(band+4)/total-4,4,j+1<f.leg?green:j+1===f.leg?cyan:'#153332')
if(hold>.18||f.training){rect(left,top+n+13,band,4,dark);rect(left,top+n+13,band*Math.min(1,hold>.18?hold:f.tutorial/30),4,cyan)}
let Y=top+n+43,R=small?106:138
rect(-R,Y-17,R*2,35,'#001310d8')
for(let j=-5;j<=5;j++){let x=(j*5-heading%5)*6;if(Math.abs(x)>R-3)continue;rect(x,Y-14,2,8);let k=(Math.floor(heading/5)+j+72)%72;if(!(k%2)&&Math.abs(x)>48&&Math.abs(x)<R-15)text(String(k*5).padStart(3,'0'),x,Y+12,vr?20:17)}
rect(-33,Y-16,66,33,dark);text(String(round(heading)%360).padStart(3,'0'),0,Y+10,26)
if(f.objective&&(f.objective.name!=='HOME'||Math.hypot(a.x,a.z)>17)){let x=limit(point(f.objective).bearing*6,R-6);rect(x-5,Y-17,10,5,cyan)}
let B=L-(small?43:49),track=host&&point(host)
for(let s of [-1,1]){let x=s*B,val=s<0?f.speed:f.alt,ink=s<0?green:cyan
 let w=small?85:97
 rect(x-w/2,-68,w,65,'#031916f3');rect(x-w/2,-68,w,3,ink)
 text(s<0?'M/S':'AGL',x,-42,vr?24:22,ink);text(String(round(val)),x,-9,vr?36:32,white,w-6)
}
let D=small?46:58,X=-L+D,Z=small?124:120
ring(X,Z,D/2,dark,D);ring(X,Z,D);ring(X,Z,D/2,'#47875b');line(X-D,Z,X+D,Z,'#47875b');line(X,Z-D,X,Z+D,'#47875b');text('▲',X,Z+6,17)
function blip(u,c){if(u.dead||u.bail)return;let dx=(u.x-a.x)*D/1500,dz=(u.z-a.z)*D/1500;if(Math.hypot(dx,dz)>D)return;let xx=X+dx*cy-dz*sy,yy=Z+dx*sy+dz*cy
 if(u.sentAt>0&&T-u.sentAt<.8){let p=(T-u.sentAt)*1.25;ring(xx,yy,8+9*p,'#ff8a39',2.6,0,6.28)}
 if(c===white){ring(xx,yy,8,white,3);rect(xx-2,yy-2,4,4,white)}
 else if(u===host){ring(xx,yy,7,dark,5);ring(xx,yy,7,amber,3);rect(xx-2,yy-2,4,4,red)}
 else if(u===f.objective){rect(xx-6,yy-6,12,12,cyan);rect(xx-4,yy-4,8,8,c)}
 else{rect(xx-5,yy-5,10,10,dark);rect(xx-4,yy-4,8,8,c)}}
for(let u of units)if(u.kind!=='bridge')blip(u,red);for(let p of f.pads)blip(p,cyan);for(let w of having('hawk','arrival'))blip(w.at,cyan);for(let u of f.incoming||[])blip(u,white);blip({x:0,z:0},cyan)
rect(X-D,Z-D-41,D*2,34,'#031916f3');text('HP '+round(hp),X,Z-D-15,n,hc,D*2-4);rect(X-D,Z-D-9,D*2*hp/500,5,hc)
const U=58,rowH=vr?34:31
const rail='#031817f5',kit=presets[f.preset??f.settings.preset].toUpperCase()
rect(meterX,U-52,W,27,'#123b36');text(kit,M,U-31,vr?24:22,cyan,W-6)
const stores=[f.gun,f.rockets,f.missiles,f.flares]
;['GUN','RKT','MSL','FLR'].forEach((s,j)=>{
 let selected=s===f.weapon,v=stores[j]??0,y=U+j*rowH
 rect(meterX,y-23,W,rowH-1,selected?'#49300bf9':rail)
 if(selected){rect(meterX,y-23,6,rowH-1,amber);rect(meterX+W-3,y-23,3,rowH-1,amber)}
 text(s,meterX+W*.266,y,vr?26:23,selected?amber:green,W*.39)
 text(String(v),meterX+W*.73,y,vr?30:26,v===0?'#ff7660':selected?amber:white,W*.46)
})
// All timing comes from the weapon clocks. Changing selection during
// recovery doesn't reset the shared release delay.
const cycleLeft=Math.max(0,(f.ordAt||0)-T)
if(cycleRoster!==f.units||cycleStamp!==f.ordAt){
 cycleStamp=f.ordAt;cycleRoster=f.units;cycleSpan=cycleLeft>.25+.001?.85:.25
}
const reload=1-Math.min(1,cycleLeft/cycleSpan)
const stock=f.weapon==='MSL'?f.missiles:f.rockets
const gate=lock>=1&&T>=(f.readyAt||0)&&!cycleLeft&&stock>0
const hotLeft=f.hot?Math.max(0,(f.heat-.18)/.36):0
// A meter belongs to its own physical rack. Never replace an ammunition
// count with time, a combat message or an effect, even on the last shot.
function strip(j,p,col){let y=U+j*rowH+3;rect(meterX+5,y,W-10,5,'#29403c');rect(meterX+5,y,(W-10)*Math.max(0,Math.min(1,p)),5,col)}
if(f.heat>.001)strip(0,f.heat,f.hot||f.heat>.88?red:f.heat>.62?amber:green)
if(cycleLeft>0)strip(f.weapon==='RKT'?1:2,reload,amber)
if(f.service>0&&f.service<13)rect(meterX+3,U-28,(W-6)*f.service/13,3,cyan)
if(flrLeft>0)strip(3,1-flrLeft/2.5,cyan)
const reason=flr||(!stock?(f.weapon+' EMPTY'):f.hot?'COOL '+hotLeft.toFixed(1):flrLeft>0?'FLR '+(Math.ceil(flrLeft*10)/10).toFixed(1):f.flareAt&&flrLeft>-.67&&f.flares?'FLR RDY':'')
if(reason){let y=U+4*rowH+1;rect(meterX,y-23,W,27,rail);text(reason,M,y,23,reason==='DIVERTED'||reason==='FLARES OUT'||reason==='FLR RDY'?cyan:amber,W-5)}
// Dark keylines hold the phosphor over cloud, sunset and a hot impact.
ring(0,0,f.weapon==='MSL'?24:15,'#02180bbb',6)
for(let s of [-1,1]){line(8*s,0,25*s,0,dark,7);line(0,s*8,0,s*16,dark,7)}
for(let s of [-1,1]){line(8*s,0,25*s,0,C,3);line(0,s*8,0,s*16,C,3);if(f.weapon==='RKT')line(s*15,14,s*8,21,C,3)}
rect(-2,-2,4,4);ring(0,0,f.weapon==='MSL'?24:15,C,vr?3:2)
if(f.weapon==='RKT'&&f.ccip){let p=point(f.ccip);if(Math.abs(p.x)<meterX-16&&p.y>-109&&p.y<(host?54:104)){ring(p.x,p.y,11,dark,6);ring(p.x,p.y,11,amber,3);rect(p.x-2,p.y-2,4,4,amber);if(!host&&Math.abs(p.x)<meterX-48&&p.y>-90&&p.y<30)text('RKT',p.x,p.y+24,17,amber)}}
if(f.alt<20){
 let drift=Math.hypot(f.vx||0,f.vz||0),chip=f.recover>0?'STAB':f.hover?'HOV':'DRIFT'
 let x=X,w=D*2
 rect(x-D,-1,w,small?32:21,rail);text(chip+' '+round(drift),x,small?24:16,small?22:20,cyan,w-4)
 if(!small){let u=L-W+25;rect(u-25,-68,48,65,rail);text('V/S',u,-42,21,cyan,44);text((f.vy>=0?'+':'')+(f.vy||0).toFixed(1),u,-10,24,f.vy< -4.5?red:cyan,46)}
 else {rect(L-W,-68,W-87,65,rail);text('V/S',L-W+18,-42,18,cyan,34);text((f.vy>=0?'+':'')+round(f.vy||0),L-W+18,-10,21,f.vy< -4.5?red:cyan,34)}
}
// Damped slide witness marks; a firing pulse is never an X.
if(phase<1&&!me.reduceFlashing){
 let alpha=1-phase*phase
 g.save();g.globalAlpha=alpha
 for(let side of [-1,1]){
  let port=k&&side===f.railSide
  let x=side*(30+travel*(k&&!port?.33:1)),h=k?10:8
  line(x,-h,x,h,dark,7);line(x,-h,x,h,k?amber:white,3)
  if(!k){
   // Twin sear marks retract, leaving the aim point stationary.
   for(let y of [-h,h]){line(x,y,x+side*6,y,dark,7);line(x,y,x+side*6,y,amber,3)}
  }
  if(k){line(x,0,x+side*7,0,dark,6);line(x,0,x+side*7,0,amber,3)}
  if(port){line(x+side*8,-7,x+side*8,7,dark,7);line(x+side*8,-7,x+side*8,7,white,3)}
 }
 g.restore()
}
if(f.heat>.08){let p=f.hot?1-hotLeft*.36/.82:f.heat
 ring(0,0,36,dark,7,.55,2.59);ring(0,0,36,f.hot?cyan:amber,4,.55,.55+2.04*p)}
if(cycleLeft>0){ring(0,0,36,dark,7,3.69,5.73);ring(0,0,36,amber,4,3.69,3.69+2.04*reload)}
function confirmHit(x,y,kill,scale=1){
 let left=(kill?f.killAt:f.hit)-T,ink=kill?'#ff7145':f.plateHit?amber:white
 let pop=quiet?0:Math.max(0,1-((kill?.45:.19)-left)*13)*6
 g.save();g.globalAlpha=Math.min(1,left*15)
 for(let s of [-1,1])for(let k of [-1,1]){
  let a=scale*(7+pop),b=a+scale*(kill?13:9)
  line(x+s*a,y+k*a,x+s*b,y+k*b,'#11201d',kill?9:7)
  line(x+s*a,y+k*a,x+s*b,y+k*b,ink,kill?5:3.5)
  if(f.plateHit&&!kill){line(x+s*b,y+k*b,x+s*(b+6),y+k*b,dark,7);line(x+s*b,y+k*b,x+s*(b+6),y+k*b,amber,3)}
  if(kill)line(x+s*(b-4),y+k*(b-4),x+s*b,y+k*b,white,3)
 }
 g.restore()
}
if(f.hurt>T){let b=yaw-f.bearing-1.571;g.globalAlpha=Math.min(1,f.hurt-T);ring(0,0,78+kick*6,dark,13,b-.49,b+.49);ring(0,0,78+kick*6,red,8,b-.45,b+.45);ring(0,0,78+kick*6,amber,9,b-.09,b+.09);g.globalAlpha=1}
let objective=f.objective
// The compass and radar already carry home. A second home symbol
// following the player across a tape obscured the speed at low level.
const reach=Math.max(55,meterX-26)
if(objective&&objective!==host&&!(f.training&&objective.name==='HOME')){
 let p=point(objective),x=limit(p.x,reach),y=limit(p.y,62),r=13
 let off=Math.abs(p.x)>reach,dir=off?(x<0?'◀':'▶'):'◆'
 if(Math.hypot(x,y)<45||track&&Math.hypot(track.x-x,track.y-y)<69)y=-65
 if(Math.abs(x)<56&&y>0)y=-65
 if(y>33)y=33
 for(let s of [-1,1])for(let k of [-1,1]){line(x+s*r,y,x,y+k*r,dark,7);line(x+s*r,y,x,y+k*r,cyan,3)}
 if(off)text(dir,x,y+6,18,cyan)
 if(!host)text(objective.name==='HOME'?'HOME':round(p.d)+'m',limit(x,reach-19),Math.min(y-19,Math.abs(x)<73?-49:14),n-3,cyan,88)
}
function brackets(u,live){let p=point(u),r=Math.min(meterX-23,live?29+(lock?round(27*(1-lock)):0):27),x=limit(p.x,meterX-r-23),y=Math.max(-112+r,Math.min(p.y,61-r))
 
 let flash=u.flash>T,ink=flash?(u.dead?'#ff7145':white):C
 for(let s of [-1,1])for(let k of [-1,1]){line(x+s*(r-14),y+k*r,x+s*r,y+k*r,dark,7);line(x+s*r,y+k*r,x+s*r,y+k*(r-14),dark,7)}
 if(flash&&Math.hypot(x,y)>54)confirmHit(x,y,u.dead,.83)
 if(live&&lock){
  // Paired clamps approach the target along with the seeker. A solid
  // pip on each side only appears once launch is actually permitted.
  let gap=round(r+6)
  let age=T-f.seekerBeat,second=f.seekerFull&&age>=.13
  let beat=f.seekerContact===u&&f.seekerFull===(lock>=1)&&!me.reduceFlashing&&age>=0&&age<(f.seekerFull?.24:.084)&&(!f.seekerFull||age<.10||second)
  for(let s of [-1,1]){
   let h=gate?9:5
   line(x+s*gap,y-h,x+s*gap,y+h,dark,9)
   line(x+s*gap,y-h,x+s*gap,y+h,gate?white:amber,5)
   if(beat){
    let pad=second?11:7,X=x+s*(gap+3)
    line(X,y,X+s*pad,y,dark,8);line(X,y,X+s*pad,y,f.seekerFull?white:amber,4)
   }
  }
 }
 for(let s of [-1,1])for(let k of [-1,1]){rect(x+s*r,y+k*r,-14*s,flash?5:3,ink);rect(x+s*r,y+k*r,flash?5:3,-14*k,ink)}
 if(!live)return
 rect(x-r,y+r+5,r*2,8,dark);rect(x-r+1,y+r+6,(r*2-2)*u.hp/u.maxHp,6,u.hp/u.maxHp<.35?red:ink)
}
if(host)brackets(host,true)
if(f.hit>T&&f.struckUnit&&host!==f.struckUnit)brackets(f.struckUnit,false)
if(f.hit>T||f.killAt>T){
 let contact=f.struckUnit&&point(f.struckUnit)
 if(!contact||Math.hypot(contact.x,contact.y)<=54)confirmHit(0,0,f.killAt>T)
}
const lowY=vr?104:97
if(host||lock){
 let ms=f.weapon==='MSL',ready=ms&&gate,tag=!lock?'':lock<1?'TRK '+Math.floor(lock*100)+'%':!ms?'TRACK':!stock?'EMPTY':ready?'LOCK RDY':'LOCK'
 let who=host?(host===objective?'◆ ':'')+host.name+' '+round(track.d)+'m':''
 let two=tag&&who&&centreWidth<310
 if(two)label(tag,lowY-3,n-3,ready?white:amber,centreWidth)
 label((!two&&tag?tag+'  ':'')+who,lowY+(two?29:0),vr?26:24,ready?white:C,centreWidth)
 if(lock){let length=Math.min(120,centreWidth*.47),y=lowY+(two?29:0)
  rect(-length,y+6,length*2,6,dark);for(let s of [-1,1])rect(s*length,y+7,-s*length*lock,4,ready?red:amber)
 }
}
let wy=Y+59
if(primary){
 let w=Math.min(span,(n+4)*primary.length*.61+28)
 rect(-w/2,wy-n-4,w,n+12,warning?'#591609f8':'#3f290bf7')
 for(let s of [-1,1])rect(s*(w/2-5),wy-n-4,s*5,n+12,warning?red:amber)
 text(primary,0,wy,n+4,white,w-22)
}else if(f.plateHit&&f.hit>T&&!(f.killAt>T))label('ARMOR',wy,vr?24:21,amber)
if(f.subtitle&&!f.settings.hideRadio){
 let s=f.subtitle,y=small?245:vr?180:191,w=small?span:centreWidth
 if(s.length>24||s.length*15>w){let mid=Math.floor(s.length/2),l=s.lastIndexOf(' ',mid),r=s.indexOf(' ',mid)
  let j=r<0||l>0&&mid-l<r-mid?l:r
  if(j>0){label(s.slice(0,j),y-33,small?27:25,white,w);s=s.slice(j+1)}
 }
 label(s,y,small?27:25,white,w)
}
if(f.optics){text('3×',-64,-57,n);for(let i=-5;i<=5;i++)rect(i*12,42,2,6)}
g.restore()}
g.commit()}
