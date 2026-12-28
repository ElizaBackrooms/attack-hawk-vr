import {place} from './hangar.js'
import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema={fitted:'u32'},local=['fitted']
export const shader=material({}, {},0,{vertex:`// Reuse the untextured mesh's spare layer and UV interpolants.
 let w=dot(c.at-camera.at,camera.forward);
 c.uv=faceChart(c.local,c.normal)*(w/16.);c.material.w=w;
 c.at=mix(c.at,retro(c.at),smoothstep(.5,3.,c.at.y));`,fragment:`s.roughness=.8;let span=distance(camera.at,c.at);
 s.color=stencilled(s.color,c.local,c.normal,c.uv,c.material.w,span);
 s.emissive+=s.color*.17;

 if(span<116.0*camera.detail){
   let coat=coatMap(c.local,16.0,1.,1.-smoothstep(116.0*.28,116.0,span/camera.detail));
   s.normal=mapped(s.normal,rotate(coatSlope(coat.xy)*0.073,c.thing));
   s.roughness=clamp(s.roughness+coat.z*.074,.72,.99);
 }
 if(s.color.b>2.2*s.color.r && s.color.g>1.6*s.color.r){s.roughness=.185;s.metalness=.08;}
 s.color*=groundShade(c.at);
 `})
export function mesh(m,lod,t){const fitted=t.airfield.fitted;build(m,g=>{
const cream='#eadcac',gold='#ffa436',red='#b53c28',black='#222637',con='#646271'
g.flat()
function B(c,x,y,z,w,h,d){g.color(c).box([x-w/2,y-h/2,z-d/2],[x+w/2,y+h/2,z+d/2])}
function lamp(c,x,y,z,r){g.color(c).emissive(c,3).sphere([x,y,z],r,6).emissive('#000',0)}
B(con,0,.00,0,55,.055,55);g.color(black).cylinder([0,-.08,0],[0,.065,0],13,13,32)
g.color(cream).torus([0,.05,0],[0,1,0],10,.27,40);B(cream,0,.09,0,7,.02,1.55)
for(let s of [-1,1]){B(cream,s*3,.09,0,1.4,.02,10);for(let j=-3;j<=3;j++){B(gold,17*s,.01,j*7,2,.08,.37);lamp('#ffb45c',17*s,.28,j*7,.25)}
for(let j=0;j<6;j++){let z=-22-j*10;B(black,s*11,1,z,.24,2,.24);lamp('#ffb45c',s*11,2,z,.38);B(cream,s*11,1.45,z,.29,.16,.29)}}
for(let j=0;j<12;j++){B(j%2?gold:black,-14+j*2,.064,-19,2,.04,.7)}B(cream,0,.07,-22,.48,.04,5)
for(let h of [0,1]){let x=h?-32:39,z=h?-29:-18
if(place(m,fitted,'shed',x,0,z,10,Math.PI,22,18))continue
B('#535955',x,4,z,22,9,18);B(black,x,4,z+9.1,17,8,.45);B('#404150',x,5,z+9.36,16,5,.2);B('#313542',x,9,z,24,1,19)
for(let j=-4;j<=4;j++){B(con,x+j*2.5,4.5,z,1,9,18.4);B(gold,x+j*2.5,8.25,z+9.34,1.6,.34,.39)}
for(let s of [-1,1])lamp('#ff4432',x+10*s,9.66,z+9,.35)}
B(con,19,7,-41,5,14,6);B(black,19,14,-41,10,1.5,10);B('#31697a',19,16,-41,9,3,9);B(black,19,18,-41,10,1,10)
for(let j=0;j<5;j++){B(black,19,2+j*2,-37.95,4,1,.15);B(gold,19,12.3,-37.91,5,.47,.17)}
for(let s of [-1,1]){B(black,22*s,3,-34,6,6,4);for(let j=0;j<4;j++)B(j%2?cream:red,22*s,1+j,-31.93,6,.92,.17)}
for(let j=-2;j<=2;j++)B(cream,19+j*2.2,16,-36.4,.23,3,.3)
for(let j=0;j<9;j++)B(j%2?cream:red,19,18+j,-41,.48,1,.48);lamp('#ff4025',19,27,-41,.58)
for(let j=0;j<8;j++){B(black,-17,1+j,-28,.19,1,.19);B(j%2?cream:red,-17-.41*j,8-.126*j,-28,.44,1-j*.075,.8-j*.05)}
})}
