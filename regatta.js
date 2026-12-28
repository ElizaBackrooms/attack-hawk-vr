// Kestrel Balloon Meet. Large scored fabric gores, scalloped pennants and painted checkers,
// each envelope one reusable mesh. Only at the range. No bodies, rays, or simulation noise.
import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const local=true,schema={pattern:'u8'},pointerEvents='none'
export const shader=material({}, {},0,{fragment:`let d=distance(c.at,camera.at);s.emissive+=s.color*vec3f(.46,.32,.24); if(d<42.){discard;}`})
const cloth=[['#ff2d25','#fffac7','#ffac05','#302051'],['#02daca','#142e71','#fff1b0','#ff454d'],['#ffb805','#ef1953','#761477','#fff097'],['#3346dc','#f8fff4','#23d3f7','#eb345a']]
export function mesh(m,lod,t){build(m,g=>{
 const k=t.regatta.pattern,colors=cloth[k],n=24
 const hoops=[[3,-15],[4.3,-12],[7,-9],[10,-5],[11.9,-1],[12.4,2.9],[11.9,7],[10,10.5],[7,13],[3.4,14.5],[0,15]]
 function p(i,j){let [r,y]=hoops[j],a=2*Math.PI*i/n;r*=i%2?1.025:.994;return [Math.cos(a)*r,y,Math.sin(a)*r]}
 g.flat()
 for(let i=0;i<n;i++)for(let j=0;j<10;j++){
  const l=Math.floor(i/2),col=k===0?(j===5||j===4?(l+j)%2:j===3||j===6?2:l%3?0:3):k===1?((j+(l%2)*2)%8<3?2:l%3?0:1):k===2?(j<3?3:((l+Math.floor(j*.67))%6<3?0:1)):j===5||j===4?(l+j)%2*2:l%2?1:0
  g.color(colors[j===0||j===9?3:col]).quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
 }
 g.color('#2f1822').torus([0,-15,0],[0,1,0],3,.25,12)
 for(let i=0;i<4;i++){let a=i%2?1:-1,b=i>1?1:-1;g.cylinder([2.15*a,-14.9,2.15*b],[1.26*a,-20.7,1.26*b],.11,.11,5)}
 g.color('#8c3b24').box([-1.55,-23,-1.55],[1.55,-20.5,1.55],.2).color('#ffc446').box([-1.68,-20.94,-1.68],[1.68,-20.4,1.68],.14)
 g.color('#fff390').emissive('#ff8800',3).sphere([0,-16,0],[.83,1.81,.83],8)
})}
const places=[[-104,110,-332,1.48],[131,91,-407,1.12],[91,154,-484,.88],[-145,77,-480,.89],[380,146,-640,1.5],[591,100,-312,1.25],[734,191,-655,1.38],[817,119,-1001,1.2],[467,158,-1090,1.7],[1190,130,-920,1.13],[941,208,-1299,1.25],[1296,190,-1220,1.24]]
let fleet=[]
export function fiesta(f){
 if(f.mission!==4||!f.rings?.length){if(fleet.length){for(let t of fleet)destroy(t);fleet=[]}return}
 const count=6+Math.min(6,Math.round(6*detail*detail))
 if(count>fleet.length){let [x,y,z,s]=places[fleet.length];fleet.push(spawn({at:[1,x,y,z],size:[s,s,s],rotation:[0,0,0],passable:true,regatta:{pattern:fleet.length%4}}))}
 for(let j=0;j<fleet.length;j++){
  const b=fleet[j],[x,y,z]=places[j],u=(me.reduceMotion?0:f.elapsed)*.09+j*17
  let X=x+13*Math.cos(u),Y=y+6*Math.sin(1.5*u),Z=z+23*Math.sin(u)
  // Fade out near the nose rather than pass the eye through the basket.
  let w=Math.min(1,Math.max(.001,(Math.hypot(f.a.x-X,f.a.y-Y,f.a.z-Z)-54)/48)),r=w*places[j][3]
  if(b.size.y!==r)b.size=[r,r,r];b.at=[1,X,Y,Z];b.rotation.y=u*.49;b.rotation.z=.046*Math.cos(u)
 }
}
