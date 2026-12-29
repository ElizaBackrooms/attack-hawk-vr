import {sleeve,poseArms} from './sleeve.js'
import {ink} from './glassInk.js'
export const schema='bool',local=true,vertexCount=6
const C=new OffscreenCanvas(1440,336),g=ink(C,1.5)
export const textures={hawkDash:{source:C}}
export const pipeline={blend:{color:{srcFactor:'one',dstFactor:'zero'},alpha:{srcFactor:'one',dstFactor:'zero'}},depthWriteEnabled:false}
const hiddenPanel=new Float32Array(4),sensor=new Float32Array(4)
export const buffers={menuCover:hiddenPanel,hawkSensor:sensor}
export const shader=`var<uniform> menuCover:vec4f;
var<uniform> hawkSensor:vec4f;
fn fragment(c:VertexOutput)->vec4f{
 if(menuCover.x>.5){discard;}
 let px=floor(c.uv*vec2f(960.,224.));
 let base=textureSampleLevel(hawkDash,linearSampler,c.uv,0.);
 let q=px-vec2f(662.,105.);
 if(hawkSensor.w>=0. && abs(q.x)<81. && abs(q.y)<54. && base.g<.28){
 let boresight=project(camera.at+rotate(vec3f(0.,0.,-250.),c.thing),camera).xy;
 var aim=boresight;
 if(hawkSensor.w>0.){let focus=project(hawkSensor.xyz,camera);if(focus.z>0.){aim=focus.xy;}}
 let uv=aim+floor(q/2.)*vec2f(camera.resolution.y/camera.resolution.x,1.)*select(.003,.00155,hawkSensor.w>0.);
 if(any(uv<vec2f(.02))||any(uv>vec2f(.98))){return vec4f(vec3f(.005,.069,.013)*select(1.,.6,fract(px.y*.25)<.02),1.);}
 let feed=scene(uv);
 let intensity=max(0.,dot(feed.rgb,vec3f(.37,.54,.09))-.021);
 return vec4f(base.rgb+vec3f(.19,1.,.31)*min(.96,intensity*1.68+.044)*select(.72,1.,fract(px.y*.25)>.01),1.);
 }
 return base;
}`
const b='#060a0b',m='#333b32',w='#e6eacd',a='#ffb029',v='#57ff84',r='#ff4829',q='#53ebff'
function box(x,y,W,H,c){g.fillStyle=c;g.fillRect(x,y,W,H)}
function text(s,x,y,c=w,n=13){g.fillStyle=c;g.font=`bold ${n}px monospace`;g.textAlign='center';g.fillText(s,x,y,x===662?156:180)}
function arc(R,c,t=0,u=6.29,l=2){g.beginPath();g.strokeStyle=c;g.lineWidth=l;g.arc(0,0,R,t,u);g.stroke()}
let parts,stamp=-2
on('gpu',()=>{gpu.writeBuffer(hiddenPanel)})
export function desk(f,p,units,T){
let isMenu=f.scene==='fly'?0:1
if(hiddenPanel[0]!==isMenu){hiddenPanel[0]=isMenu;gpu.writeBuffer(hiddenPanel)}
if(!isMenu){
 let target=f.target&&!f.target.dead?f.target:null
 if(target||sensor[3]||f.mfd){sensor[0]=target?.x||0;sensor[1]=target?.y||0;sensor[2]=target?.z||0;sensor[3]=f.mfd?-1:target?1:0;gpu.writeBuffer(sensor)}
}
if(f.cabin){if(parts&&!parts.gl){for(let it of [parts.L,parts.R,parts.A,parts.B,parts.left,parts.right,parts.panel])if(it)destroy(it);parts=null}if(!parts||parts.owner!==f.cabin){let make=(k,x,y,z)=>spawn({grips:k,at:[f.cabin,x,y,z],rotation:[0,0,0],passable:true});parts={owner:f.cabin,left:sleeve(f.cabin),right:sleeve(f.cabin),gl:make(4,-.38,-.33,-.46),gr:make(5,.35,-.33,-.46),L:make(1,-.421,-.34,-.535),R:make(2,.365,-.328,-.47),A:make(3,-.14,-.706,-.73),B:make(3,.14,-.706,-.73),panel:spawn({panel:true,at:[f.cabin,0,-.443,-.907],size:[1.146,.2674,.001],passable:true})}}
let {L,R,A,B}=parts;if(isMenu){if(parts.panel.size.x!==.001)parts.panel.size=[.001,.001,.001]}else{if(parts.panel.size.x<.01)parts.panel.size=[1.146,.2674,.001];if(!parts.panel.panel)parts.panel.panel=true}if(!f.vr)poseArms(parts,f);A.at.z=-.73-.052*f.turn;B.at.z=-.73+.052*f.turn}
if(isMenu){stamp=-2;return}
if(T>=stamp&&T-stamp<(f.vr?.06:.075))return;stamp=T
box(0,0,960,224,m)
for(let x of [6,198,760,951])for(let y of [5,213]){box(x-3,y-3,7,7,b);box(x-2,y-2,5,5,'#8d917c');box(x-2,y,5,1,b)}
let load=f.hp>0?65+20*(f.lift||0)+.3*f.speed:0,heading=(-f.yaw*57.296%360+360)%360
;[f.speed,p.y,f.alt,f.vy,f.pitch,heading,load,f.hp>0?100-f.vy*.24:64].forEach((n,i)=>{
g.save();g.translate((i<4?51:807)+102*(i%2),61+104*((i>>1)%2));arc(46,b,0,6.29,9);arc(45,'#868471');arc(22,b,0,6.29,44);arc(43,'#b6b79a',3.6,5.6,1.6)
if(i===4){g.save();g.beginPath();g.arc(0,0,40,0,6.29);g.clip();g.rotate(-f.bank);box(-61,-61,122,122,'#408090');box(-61,n*58,122,122,'#865635');box(-61,n*58,122,2,w);for(let j of [-2,-1,1,2])box(-11,j*11+n*58,22,2,w);g.restore();box(-28,-2,20,4,a);box(8,-2,20,4,a);box(-3,-3,6,6,a)}else if(i===5){
// A card instead of a needle that has to jump at north.
g.save();g.rotate(-heading*Math.PI/180)
for(let j=0;j<36;j++){
 box(-1,-41,2,j%3?4:7,j%9?w:q)
 if(j%9===0)text('NESW'[j/9],0,-20,j===0?q:w,13)
 g.rotate(Math.PI/18)
}
g.restore();box(-2,-43,4,12,a);box(-19,-9,38,18,b);text(String(Math.round(heading)%360).padStart(3,'0'),0,6,w,17)
}else{
const zero=-2.42-1.571
 if(i!==5){arc(39,'#468761',zero+.22,zero+4.04,5);arc(39,i===3?a:r,zero+4.05,zero+4.84,5)}
 for(let j=0;j<=20;j++){g.save();g.rotate(-2.42+4.84*j/20);box(-1,-42,3,j%5?5:10,w);g.restore()}
text(['M/S','ALT','RAD','VSI','','HDG','TRQ','RPM'][i],0,-13);g.save();g.rotate(-2.42+4.84*(i===3?.5+n/30:n/[60,400,200,1,1,360,120,120][i]));box(-2,-37,4,47,a);g.restore();arc(4,w);box(-17,13,34,17,b);text(i===5?Math.round(n)%360:Math.round(n),0,28,w,17)}g.restore()})
for(let j=0;j<3;j++){let X=210+j*182;box(X,21,176,185,b);box(X+3,24,170,178,'#27352e');box(X+5,26,166,174,b);box(X+6,28,164,171,j===2?'#123b19':'#06211b');text(['STORES','N   /   NAV','TGT   /   IR'][j],X+88,46,v,17);for(let k=0;k<6;k++){let x=X+13+k*26;box(x,203,17,11,b);box(x+1,204,15,8,'#48503d');box(x+2,204,13,2,(j===0&&k===(f.weapon==='RKT'?1:2)||j===1&&k===0||j===2&&k===+!!f.target)?a:'#727962')}}
const stock=[f.gun,f.rockets,f.missiles,f.flares]
;['GUN','RKT','MSL','FLR'].forEach((s,i)=>{
 const y=76+i*34,qty=stock[i],ink=!qty?r:s===f.weapon?a:v
 if(s===f.weapon){box(219,y-22,158,29,'#443d1c');box(219,y-22,4,29,a)}
 text(s+' '+String(qty||0).padStart(4,'0'),298,y,ink,24)
 for(let h=0;h<12;h++)box(232+h*11,y+4,9,3,h<qty/[1200,38,8,12][i]*12?ink:'#26473a')
})
// Entire valley north-up. Centre the aircraft symbol on actual world coordinates.
g.save();g.beginPath();g.rect(401,51,158,145);g.clip()
for(let i=0;i<9;i++){box(404+i*20,51,1,144,'#185042');box(401,52+i*18,158,1,'#185042')}
let X=x=>435+x*.065,Y=z=>165+z*.06
box(401,51,18,145,'#175b71');box(418,107,141,5,'#175b71')
function road(x1,z1,x2,z2,c){g.beginPath();g.strokeStyle=c;g.lineWidth=2;g.moveTo(X(x1),Y(z1));g.lineTo(X(x2),Y(z2));g.stroke()}
road(0,0,0,-257,'#52674a');road(0,-257,170,-257,'#52674a');road(170,-257,170,-850,'#52674a')
road(-250,-650,650,-650,'#766542');road(650,-650,650,-1450,'#907843');road(275,-1280,650,-1280,'#766542')
for(let u of f.pads)box(X(u.x)-2,Y(u.z)-2,5,5,q)
for(let u of units)if(!u.dead&&!u.bail&&u.kind!=='bridge')box(X(u.x)-2,Y(u.z)-2,5,5,r)
let o=f.objective
if(o){road(p.x,p.z,o.x,o.z,'#58d8ec8c');g.save();g.translate(X(o.x),Y(o.z));g.rotate(.7854);g.strokeStyle=q;g.lineWidth=2;g.strokeRect(-5,-5,10,10);g.restore()}
g.translate(X(p.x),Y(p.z));g.rotate(-f.yaw);g.beginPath();g.moveTo(0,-8);g.lineTo(-6,6);g.lineTo(0,4);g.lineTo(6,6);g.closePath();g.fillStyle=w;g.fill();g.lineWidth=1.4;g.strokeStyle=b;g.stroke();g.restore()
if(f.mfd===1){
 box(580,28,164,170,'#06211b');text('FLIGHT',662,46,q,18)
 for(let [j,name,val] of [[0,'AGL',Math.round(f.alt)+'m'],[1,'V/S',f.vy.toFixed(1)],[2,'GS',Math.round(f.speed)],[3,'HULL',Math.max(0,Math.ceil(f.hp/5))+'%']]){
  box(585,57+29*j,154,1,'#286c5d');text(name,613,79+29*j,v,16);text(val,692,79+29*j,w,22)
 }
 text(f.hover?'HOVER HOLD':'CYCLIC',662,190,f.hover?q:a,17)
}else if(f.mfd===2){
 box(580,28,164,170,'#061d1f');text('SYSTEMS',662,47,q,18)
 const ext=f.extension??1
 box(632,78,60,27,'#21665a');box(658,60,8,21,w);box(596,59,132,3,w);box(606,83,112,8,'#39958a')
 for(const side of [-1,1]){
  let x=662+side*(16+ext*21),y=95+ext*25
  g.beginPath();g.strokeStyle=w;g.lineWidth=4;g.moveTo(662+side*13,95);g.lineTo(x,y);g.stroke();box(x-6,y-2,12,14,ext===1?v:a)
 }
 text('GEAR '+(ext===1?'DOWN':ext===0?'UP':'MOVING'),662,153,ext===1?v:a,18)
 text(f.radioOff?'COM GUARD':'COM LIVE',662,174,f.radioOff?a:v,16)
 text(f.flood?'LIGHTS ON':'LIGHTS OFF',662,192,w,16)
}else{
let t=f.target&&!f.target.dead?f.target:null
if(t){text(t.name||'TRACK',662,176,v,15);text(Math.round(Math.hypot(t.x-p.x,t.y-p.y,t.z-p.z))+' M',662,193,v,15)}else{text('BORE',662,176,v,15);text('SEARCH',662,193,v,14)}
const lit=f.lock>=1?a:w
for(let s of [-1,1]){let x=662+s*(59-26*f.lock);box(x,87,2,44,lit);box(x-8,109,16,2,lit);box(661+s*11,105,5,2,lit)}
box(661,103,3,4,lit)
for(let j=48;j<157;j+=4)box(581,j,162,1,'#001c0ca0')
if(f.lock>0)box(583,158,158*f.lock,3,a)
 }
;['ENG','FIRE','HOT','SAM','LOW','ARM'].forEach((s,i)=>{let x=214+i*90;box(x,0,80,17,[f.hp>0,f.hp<125,f.hot,f.samLock>0||f.incoming.length>0,f.alt<6,stock[0]+stock[1]+stock[2]>0][i]?(i===0?v:i===5?a:r):'#65624d');text(s,x+40,13,b)})
g.commit()}

export function wrists(f){if(f.vr&&parts)poseArms(parts,f)}
