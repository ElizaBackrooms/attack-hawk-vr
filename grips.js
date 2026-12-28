import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema='u8',local=true,shader=material({}, {},0,{vertex:`
 if(grips(k)>3.5){
   let d=clasp(k);let p=c.local;let side=select(1.,-1.,grips(k)<4.5);
   let curl=(1.-smoothstep(-.036,.036,side*p.x))*(1.-smoothstep(.006,.038,p.z));
   let thumb=(1.-smoothstep(-.032,.028,p.x*side))*smoothstep(.006,.025,p.z)*smoothstep(.0,.025,p.y);
   // The open hand rests alongside the lever. Extend fingertips forward
   // and raise the thumb as the palm clears the rubber handle.
   let shift=vec3f(side*(.052*curl+.043*thumb),.014*thumb,-.086*curl+.018*thumb);
   // Fingers close in sequence, thumb seats last against the guard.
   let digit=smoothstep(-.041,.04,p.y);
   let arc=d*(1.-d);
   let reach=d+arc*(.58-.98*digit+.54*thumb);
   c.at+=rotate(shift*reach+vec3f(-side*.024*arc*curl,.008*arc,-.024*arc*curl),k);
 }
 `,fragment:`s.roughness=.56;s.metalness=.21;s.emissive+=s.color*.53;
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
for(let j=0;j<4;j++){
 let y=.034-j*.024,a=j===3?.004:0
 tube(edge,[[.043,y,.01],[.035,y,-.026],[.006,y,-.039],[-.024,y,-.029],[-.034,y,-.007]],[.015,.014,.014,.013,.012-a*.5])
 tube(hide,[[.045,y+.001,.007],[.036,y,-.028],[.008,y,-.04],[-.021,y,-.031],[-.036,y,-.009],[-.031,y,.008-a]],[.013,.013,.012,.011,.011,.009])
 pad(knuckle,.042,y,-.017,.011,.009,.013);pad(knuckle,-.032,y,-.022,.008,.009,.01)
 pad(seam,-.042,y,-.009,.001,.006,.002)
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
