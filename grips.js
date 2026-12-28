import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema='u8',local=true,shader=material({}, {},0,{fragment:`s.roughness=.56;s.metalness=.21;s.emissive+=s.color*.53;
 let span=distance(camera.at,c.at);
 if(span<3.0*camera.detail){
   let coat=coatMap(c.local,0.54,0.,1.-smoothstep(3.0*.28,3.0,span/camera.detail));
   s.normal=mapped(s.normal,rotate(coatSlope(coat.xy)*0.058,c.thing));
   s.roughness=clamp(s.roughness+coat.z*.135,.16,1.);
 }
 `})
export function mesh(m,l,t){build(m,g=>{
const k=t.grips,b='#111819',s='#41493a',h='#8a825c',d='#2c3023'
function box(c,x,y,z,w,a,r,v=.006){g.color(c).box([x-w,y-a,z-r],[x+w,y+a,z+r],v)}
g.flat()
if(k===3){box(b,0,0,0,.075,.029,.15);box(d,0,.04,.011,.061,.056,.13,.02);box(s,0,.085,.04,.06,.065,.065,.014);for(let i=0;i<4;i++)box(b,0,.106,.01-i*.025,.051,.008,.006,0);return}
let l=k===1?-1:1
g.color(s).cylinder([0,0,0],[0,-.36,k===1?.32:.04],.024,.038,8)
box(b,0,.007,0,.029,.092,.031,.015);box(s,0,.079,0,.041,.036,.04,.012);box('#ec5120',0,.081,.04,.022,.016,.006,.004)
g.color(d).cylinder([l*.047,-.022,.015],[l*.144,-.148,.34],.06,.096,8)
// Ribbed seal at the wrist, sewn glove pads.
g.color(b).cylinder([l*.061,-.048,.08],[l*.075,-.064,.109],.069,.071,8)
g.color(h).cylinder([l*.066,-.056,.093],[l*.069,-.06,.099],.071,.071,8)
box(b,l*.057,-.038,.066,.061,.054,.035,.015);box(d,l*.032,0,0,.052,.055,.05,.019)
for(let i=0;i<4;i++){box(s,-l*.009,.034-i*.024,-.032,.057,.012,.022);box(h,-l*.052,.034-i*.024,-.018,.014,.011,.026)}
box(s,0,.034,.04,.052,.021,.017);
for(let j=0;j<3;j++)box(d,l*(.016+j*.026),.01,.055,.009,.019,.007,.004)
box(b,0,.109,.036,.021,.006,.008,.002);box(h,l*.062,.012,-.009,.022,.04,.035,.012)
})}
