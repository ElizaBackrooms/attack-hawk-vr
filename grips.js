import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema='u8',local=true,shader=material({}, {},0,{vertex:`
 if(grips(k)>3.5){
   let d=clasp(k);let p=c.local;let side=select(1.,-1.,grips(k)<4.5);
   // Each sewn finger ring carries its exact extended position in UV.
   // An intermediate arc clears the shaft; fingertips curl in sequence.
   if(v.uv.x>1.5){
    let finger=clamp((.04-p.y)*12.,0.,1.);
    let t=d+d*(1.-d)*(.57-.98*finger);
    let out=vec2f(v.uv.x-2.,v.uv.y);
    let bow=clamp((.038-p.x*side)*17.,0.,1.)*t*(1.-t);
    let shift=(out-p.xz)*t+vec2f(-side*.054,-.080)*bow;
    c.at+=rotate(vec3f(shift.x,0.,shift.y),k);
   }else if(p.z>.01 && p.y>.008){
    let thumb=(1.-smoothstep(-.026,.02,p.x*side))*smoothstep(.008,.025,p.y);
    c.at+=rotate(vec3f(.02*side,.02,.012)*d*thumb,k);
   }
 }
 `,fragment:`s.roughness=.56;s.metalness=.21;s.emissive+=s.color*.53;
 if(grips(c.thing)>3.5){
  s.roughness=.82;s.metalness=.01;
  let local=c.local;let grain=hash(u32(i32(local.z*830.)),u32(i32((local.y+.16*local.x)*924.))).x;
  s.color*=.9+.19*grain;
  s.emissive+=s.color*vec3f(.11,.085,.071);
 }
 let span=distance(camera.at,c.at);
 if(span<3.0*camera.detail){
   let coat=coatMap(c.local,0.54,0.,1.-smoothstep(3.0*.28,3.0,span/camera.detail));
   s.normal=mapped(s.normal,rotate(coatSlope(coat.xy)*0.058,c.thing));
   s.roughness=clamp(s.roughness+coat.z*.135,.16,1.);
 }
 // Inset witness on the top and back of the switch box, visible in
 // either eye. Amber standby, green caught. Analog keeps factory trim.
 let code=grips(c.thing);let lock=clasp(c.thing);let loc=c.local;
 if(code<2.5 && lock>.5 && abs(loc.x)<.021 && ((loc.y>.091 && abs(loc.z+.006)<.012) || (loc.z>.031 && abs(loc.y-.072)<.008))){
   let held=lock<1.5;
   let col=select(vec3f(1.,.36,.025),vec3f(.06,1.,.46),held);
   let onLamp=held || abs(loc.x)>.008;
   s.color=select(vec3f(.022),col,onLamp);s.emissive=select(vec3f(0.),col*1.55,onLamp);
 }
 `})
export function mesh(m,l,t){build(m,g=>{
const k=t.grips,b='#111819',s='#41493a',h='#8a825c',d='#2c3023'
function box(c,x,y,z,w,a,r,v=.006){g.color(c).box([x-w,y-a,z-r],[x+w,y+a,z+r],v)}
g.flat()
if(k===3){box(b,0,0,0,.075,.029,.15);box(d,0,.04,.011,.061,.056,.13,.02);box(s,0,.085,.04,.06,.065,.065,.014);for(let i=0;i<4;i++)box(b,0,.106,.01-i*.025,.051,.008,.006,0);return}
// Pilot gauntlets. A mirrored palm, four jointed fingers wrapping the
// rubber barrel and a separate thumb hooked over the inner switch guard.
const side=k===1||k===4?-1:1
const leather='#493829',seam='#bc9668',hide='#90704a',edge='#2d2922',knuckle='#af9061',gun='#212725'
const P=(x,y,z)=>[x*side,y,z]
function pad(c,x,y,z,X,Y,Z){box(c,x*side,y,z,X,Y,Z,Math.min(.009,X*.56,Y*.56,Z*.56))}
function tube(c,pts,r){g.color(c).tube(pts.map(p=>P(...p)),r,8)}
function ring(y,r,clr){g.color(clr).cylinder([0,y-.003,0],[0,y+.003,0],r,r,12)}
if(k<=2){
const pole=k===1?[0,-.33,.235]:[0,-.351,0]
g.color('#101714').cylinder(pole,[0,-.078,0],.027,.017,10)
for(let j=0;j<4;j++){
 let a=.82+j*.04;g.color(j===1?'#b28d48':gun).cylinder([0,pole[1]*a,pole[2]*a],[0,pole[1]*(a+.035),pole[2]*(a+.035)],.034+j*.004,.033+j*.004,10)
}
g.color(b).cylinder([0,-.094,0],[0,.064,0],.024,.025,12)
ring(-.093,.03,s);ring(-.078,.026,trimColor());ring(.053,.033,b)
function trimColor(){return '#777349'}
// Angular hardware, with a mechanical safety guard rather than gamepad buttons.
pad(gun,0,.068,-.005,.032,.021,.029);pad(s,0,.084,-.006,.029,.009,.025)
pad('#101514',0,.070,.024,.019,.012,.005)
pad(k===1?'#e4a642':'#d74c28',0,.072,.028,.013,.008,.004)
pad(b,.001,.059,-.035,.011,.017,.005)
return}
// Back of the hand and the taper into the cuff.
tube(leather,[[.051,-.039,.098],[.041,-.026,.059],[.032,-.007,.024],[.026,-.004,-.01]],[.041,.046,.043,.039])
pad(hide,.044,-.006,.027,.021,.048,.031)
// Closed and open phalanges share rings. No skinning other parts of the
// palm accidentally, even where the little finger meets the cuff.
for(let j=0;j<4;j++){
 const y=.034-j*.024,scale=[1,1.01,.966,.865][j],index=j===0
 let closed=[[.045,.02],[.041,.003],[.037,-.017],[.029,-.029],[.019,-.035],[.011,-.038],[0,-.039],[-.011,-.036],[-.021,-.032],[-.029,-.022],[-.034,-.013],[-.035,-.004],[-.033,.003],[-.031,.008],[-.03,.01]]
 const free=index?[[.045,.02],[.043,.003],[.041,-.015],[.039,-.028],[.037,-.04],[.035,-.05],[.033,-.061],[.031,-.072],[.029,-.082],[.028,-.092],[.027,-.1],[.026,-.108],[.025,-.115],[.024,-.12],[.024,-.123]]:[[.045,.02],[.043,.003],[.041,-.015],[.037,-.028],[.032,-.037],[.026,-.044],[.019,-.051],[.011,-.055],[.002,-.057],[-.007,-.056],[-.015,-.053],[-.022,-.048],[-.027,-.041],[-.029,-.037],[-.029,-.034]]
 function pt(list,k,t){
  const [x,z]=list[k],a=list[Math.max(0,k-1)],b=list[Math.min(k+1,14)],r=[.014,.014,.013,.013,.012,.011,.012,.012,.011,.01,.011,.011,.009,.006,.0004][k]*scale
  const heading=Math.atan2(b[1]-a[1],b[0]-a[0]);let h=Math.cos(t)*r
  return [side*(x-Math.sin(heading)*h),y+r*.91*Math.sin(t),z+Math.cos(heading)*h]
 }
 function v(k,t){const p=pt(closed,k,t),q=pt(free,k,t);return [...p,2+q[0],q[2]]}
 g.smooth(.86)
 for(let k=0;k<14;k++)for(let n=0;n<8;n++){
  let a=n*Math.PI/4,b=(n+1)*Math.PI/4
  const seam=k===5||k===9,pad=n===0||n===7
  g.color(seam?'#463122':n>1&&n<6?'#342f24':pad?(k<5?'#ac8757':'#916742'):'#795537').quad(v(k,a),v(k,b),v(k+1,b),v(k+1,a))
 }
 g.flat();pad(knuckle,.052,y,-.001,.007,.009,.014)
}
// Thumb's last segment crosses the grip in front of the curled index.
tube(leather,[[.043,-.01,.049],[.013,.009,.052],[-.02,.018,.045],[-.029,.036,.026]],[.024,.021,.018,.015])
tube(knuckle,[[.037,.003,.057],[.012,.018,.058],[-.014,.026,.049],[-.028,.04,.025]],[.016,.016,.015,.013])
pad(rollColor(),.018,-.028,.071,.019,.016,.004)
function rollColor(){return '#5f5039'}
g.color(edge).cylinder(P(.041,-.031,.064),P(.049,-.04,.103),.048,.052,12)
g.color('#847853').cylinder(P(.042,-.033,.073),P(.044,-.035,.079),.049,.051,12)
pad(gun,.027,-.001,.089,.018,.009,.012);pad('#a29b73',.027,.008,.089,.012,.002,.008)
})}
