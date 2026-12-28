import {place} from './hangar.js'
import {floor,obstacles,solids} from './coast.js'
import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema={fitted:'u32',catalog:'u16'},local=['fitted','catalog']
export const shader=material({}, {},0,{vertex:`// Reuse the untextured mesh's spare layer and UV interpolants.
 let w=dot(c.at-camera.at,camera.forward);
 c.uv=faceChart(c.local,c.normal)*(w/16.);c.material.w=w;
 c.at=mix(c.at,retro(c.at),smoothstep(.5,3.,c.at.y));`,fragment:`s.roughness=.86;let span=distance(camera.at,c.at);
 s.color=stencilled(s.color,c.local,c.normal,c.uv,c.material.w,span);
 s.color=max(vec3f(0.),mix(vec3f(dot(s.color,vec3f(.299,.587,.114))),s.color,1.10+.16*ps2Amt()));
 s.emissive+=s.color*(.09-.06*hawkWatch.y);
// Break the strips of dark town glass into lit apartments at twilight.
let town=c.at.x>0.&&c.at.x<315.&&c.at.z<-432.&&c.at.z>-862.;let camp=c.at.x>1100.&&c.at.x<1460.&&c.at.z<-1340.&&c.at.z>-1660.;let dam=c.at.x>1420.&&c.at.x<1500.&&c.at.z<-840.&&c.at.z>-1020.;let bridge=c.at.x>600.&&c.at.x<700.&&c.at.z<-880.&&c.at.z>-980.;
if(span<1050.*camera.detail && c.at.y>1. && (town||camp||dam||bridge) && s.color.b>s.color.r*2.2 && s.color.g>s.color.r*1.6){
 let cell=dot(c.at.xz,abs(c.normal.zx))*.32;
 if(ps2Amt()>.5){
  let border=abs(fract(cell)-.5);
  let shade=1.-smoothstep(.386,.474,border);
  s.color*=.47+.6*shade;
  s.roughness=.22;
  s.metalness=.23;
  s.emissive+=vec3f(.046,.069,.084)*shade*(1.-hawkWatch.y);
 }
 let row=floor(c.at.y/3.1);let lamp=hash(u32(i32(floor(cell))+i32(row)*131),u32(i32(row)+floor(c.at.x-c.at.z)*32.)).r;
 let pane=step(.18,fract(cell))*step(.16,fract(c.at.y/3.1))*step(fract(c.at.y/3.1),.82);
 let warm=mix(vec3f(.55,.72,1.),vec3f(1.,.52,.16),step(.35,lamp));
 s.emissive+=pane*step(.42,lamp)*(1.-hawkWatch.x)*(.38+1.05*hawkWatch.y)*warm;
}

 if(span<158.0*camera.detail){
   let coat=coatMap(c.local,24.0,2.,1.-smoothstep(158.0*.28,158.0,span/camera.detail));
   s.normal=mapped(s.normal,rotate(coatSlope(coat.xy)*0.056,c.thing));
   s.roughness=clamp(s.roughness+coat.z*.074,.72,.99);
 }
 if(s.color.b>2.2*s.color.r && s.color.g>1.6*s.color.r){s.roughness=.185;s.metalness=.08;}
 s.color*=groundShade(c.at);
 `})
export function mesh(m,lod,t){render(m,t.valley,-1,false)}
export function render(m,data,block,far){const fitted=data.fitted;build(m,g=>{
let seed=36;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
const ink='#1e2433',red='#d7261e',ivory='#fff3d6',tin='#8a93a3',road='#3f4652',yellow='#ffc400',glass='#0e4d7a',shade='#2e5d3a',green='#2e7d46'
g.flat()
function B(c,x,y,z,w,h,d){g.color(c).box([x-w/2,y-h/2,z-d/2],[x+w/2,y+h/2,z+d/2])}
function P(c,x,z,w,d,y=.09){g.color(c).quad([x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2])}
function C(c,x,y,z,h,r,t=r,n=10){g.color(c).cylinder([x,y,z],[x,y+h,z],r,t,n)}
function lamp(x,y,z){g.emissive('#ff4021',3);B('#ff5533',x,y,z,1,1,1);g.emissive('#000',0)}
// Static ambient contact is sampled on the receiving surface (earthAO).
// Pack shadows now follow their owners into and out of culling range.
// Scale calibration (P1, valley sites only; hangar.js slots are the
// parallel lane): town houses capped below, church stays 21 m slot.
// Lighthouse 48 m = coast.solids proxy height, kept so the visual
// matches collision/LOS (MODELS.md: proxies authoritative) even though
// a real light is 30-40 m. Containers place at 5 m vs 2.6 m real and
// crates 4 m: both read as stacked pairs at flight range; shrinking
// either without its slot/footprint pass would open gaps in the row.
// Warehouse 15 m and camp tower 23 m match their solids proxies.
if(block>=0){
// West to east, each column runs north to south. No repeat on a street,
// even diagonally across a corner. -1 is the chapel or a vacant site.
const blocks=[[3,2,9,6,10,7,4],[-1,-1,5,0,8,2,9],[10,8,1,7,4,6,3],[6,4,2,3,5,0,10],[1,0,10,9,-1,8,2],[5,7,8,4,1,3,6]]
for(const {x,z,w,d,h} of obstacles){
 const i=[64,102,140,200,238,276].indexOf(x),j=[-776,-742,-708,-626,-592,-558,-524].indexOf(z)
 if((x>170?1:0)+(z> -650?2:0)!==block)continue
 const facade=blocks[i]?.[j]??-1
 const wall=[ivory,'#f2a65a','#f7e3b0','#e8836b'][Math.floor(rand()*4)],gable=rand()<.73,roof=gable?(rand()<.6?red:'#0e7c86'):null
 // Consume the same palette rolls even when a building is replaced.
 const lot=x===102&&z===-776?'church':'town'
 // Cap clone-stamp towers: lots run h 9-21 m, a house that tall is a
 // 7-storey slab. 13 m houses / 10 m shop; proxy (collision/LOS) is
 // unchanged, so the cap only removes visual bulk above the roofline.
 const hh=lot==='church'?h:Math.min(h,13)
 // Low continuous foundations meet the verge. Taper the contact shade
 // to the actual facade, not a black square the size of the proxy.
 const footing=(fw,fd)=>{
  const side=x<170?1:-1
  B('#786d5b',x,.042,z,fw+1.8,.15,fd+1.8)
  B('#b49d80',x,.135,z,fw+1.42,.06,fd+1.42)
  B('#4e4236',x,.183,z,fw+.25,.036,fd+.25)
  const lane=19-(fw*.5+.78)
  P('#a69275',x+side*(19-lane*.5),z,lane,2.4,.101)
  P('#71644f',x-side*fw*.21,z+fd*.5+.62,fw*.32,.4,.168)
 }
 const lotNo=i*7+j, turn=(x<170?-1:1)*Math.PI/2+.24*Math.sin(lotNo*5.74)+(lotNo%5===1?Math.PI/2:0)
 if(lot==='town'){
  let a=x-9+lotNo%8,b=z+(j===3||j===1?1:-1)*13
  if(j===4)b=z+13
  if(lotNo%4===0){
   P('#594631',a,b,6,3.4,.142)
   for(let s of [-1,1])for(let q of [-1,1])B('#73422c',a+s*2.35,1.36,b+q, .14,2.72,.14)
   for(let q=-3;q<=3;q++)B(q%2?ivory:i%3?red:'#159796',a+q*.8,2.77,b,.8,.32,2.9)
   B('#ad6436',a,.53,b,4.4,1,1.6)
  }else if(lotNo%3){
   for(let q=0;q<4+lotNo%5;q++){
    let ht=.9+.35*Math.cos(q*2+lotNo)
    B(q%3?'#476635':'#6a8639',a+q*1.58,ht/2,b,1.63,ht,1.5)
   }
  }else for(let q=0;q<3;q++)C(q===1?tin:'#b95326',a+q*1.4,0,b+q%2,1.48,.55,.55,7)
 }
 if(place(m,fitted,lot,x,.201,z,hh,lot==='church'?0:turn,w-.6,d-.6,facade,data.catalog,footing,far))continue
 B(wall,x,hh/2-1.5,z,w,hh-3,d)
 B(ink,x,hh-3,z,w+1,.6,d+1)
 if(gable){let a=x-w/2-.6,b=x+w/2+.6,l=z-d/2-.6,r=z+d/2+.6;g.color(roof).hull([[a,hh-3,l],[b,hh-3,l],[a,hh-3,r],[b,hh-3,r],[x,hh,l],[x,hh,r]])}
 else {B(tin,x,hh-2.5,z,w,.6,d);B(road,x+4,hh-1,z,5,2,5)}
 B(tin,x-w*.32,hh-2,z-d*.2,2,5,2)
 for(let j=2.4;j<hh-4;j+=4){B(glass,x,j,z,w-3,1.95,d+.24);B(glass,x,j,z,w+.24,1.95,d-4)}
 for(let j=-1;j<=1;j++)B('#ba966f',x+j*w*.23,hh/2-1,z,.89,hh-4,d+.4)
}
// ---- Variation pass: break the uniform read (seeded, dressing only) ----
// Per-lot town life: fences, garden rows, awnings, laundry, parked cars.
const carCols=['#c23b2e','#2e6fc2','#e8e3d5','#3a3f47','#e0a51f','#4d8f5a','#7a4d9e','#d97b2f']
for(const {x,z,w,d} of obstacles){
 if((x>170?1:0)+(z> -650?2:0)!==block)continue
 const n=Math.abs(Math.round(x*3+z))%97, side=x<170?1:-1, fx=x+side*(w/2+3.2)
 if(n%3!==0){for(let q=-3;q<=3;q++)B(n%2?'#8a6b48':'#e8e0cc',fx,.55,z+q*2.1,.14,1.1,.14);B(n%2?'#8a6b48':'#e8e0cc',fx,.95,z,.1,.12,13)}
 if(n%4===1){P('#4a3826',x-side*(w/2+4),z,5.5,11,.12);for(let q=0;q<5;q++)P(q%2?'#5d8f3e':'#86b04c',x-side*(w/2+4),z-4+q*2,4.6,.9,.16)}
 if(n%5===2){for(let q=-2;q<=2;q++)B(carCols[(n+q+8)%8],fx+side*1.6,2.6,z+q*2.2,3.4,.18,2.1)}
 if(n%4===3){for(let s of[-1,1])B('#6b5a44',x+s*5,2.2,z-d/2-3,.14,4.4,.14);for(let q=0;q<6;q++)B(carCols[(n+q)%8],x-4.2+q*1.7,3.7,z-d/2-3,1.3,1.5,.08)}
 if(n%3===2){const cx=x+side*(w/2+6.5),cz=z+(n%2?7:-7);B(carCols[n%8],cx,.75,cz,2.1,1.1,4.6);B('#22303e',cx,1.45,cz-.2,1.8,.55,2.4);for(let s of[-1,1])for(let q of[-1,1])C(ink,cx+s*.95,.02,cz+q*1.6,.62,.34,.34,7)}
 if(n%6===4)C(n%2?green:'#5a6270',fx+side*1.2,0,z+5.5,1.15,.42,.42,8)
}

return}
function street(x,z,w,d){let v=d>w;P('#e8d9b0',x,z,w+5,d+5,.056);P(road,x,z,w,d,v?.135:.17);for(let s of[-1,1])P(ivory,x+(v?s*(w/2-.7):0),z+(v?0:s*(d/2-.7)),v?.5:w-2,v?d-2:.5,.21);for(let j=-Math.max(w,d)/2+7;j<Math.max(w,d)/2;j+=17)P(yellow,x+(v?0:j),z+(v?j:0),v?.46:7,v?7:.46,.23)}
// Resurfaced seams, worn wheel tracks, patched potholes.
function repair(x,z,v,n){for(let j=0;j<n;j++){
 let a=j*33+8*Math.sin(j*77),b=(j%2?1:-1)*(2+j%4)
 P(j%3?'#313841':'#545055',x+(v?b:a),z+(v?a:b),v?2+j%3:6+j%8,v?6+j%8:2+j%3,.188)
 for(let s of [-1,1])P('#343943',x+(v?b+s:a),z+(v?a:b+s),v?.46:16+j%6,v?16+j%6:.46,.193)
}}
repair(170,-817,true,17);repair(-215,-650,false,26);repair(0,-241,true,6);repair(650,-1410,true,12)
street(0,-146,15,238);street(85,-257,182,16);street(170,-542,16,583);street(204,-650,908,17);street(650,-770,16,240);street(650,-1210,16,480);street(462,-1278,376,13);street(-211,-578,13,145)
for(let z of [-752,-593,-491])P('#807565',170,z,276,9)
for(let x of [83,257])P('#807565',x,-650,10,355,.1)
for(let x of [83,170,257])for(let j=-3;j<=3;j++)P(ivory,x+j*2.1,-650,1.15,13,.24)
// West headland, breakwater, container terminal and shiploader
C('#756755',-182,-.08,-360,.27,7,7)
if(!place(m,fitted,'lighthouse',-182,.19,-360,48,0,11,11)){C(ivory,-182,0,-360,37,7,4);C(red,-182,12,-360,10,6.3,5.5);C(red,-182,26,-360,7,5.1,4.6);C(ink,-182,36,-360,2,7);g.emissive('#ffc400',3);C(ivory,-182,38,-360,6,4);g.emissive('#000',0);C(red,-182,44,-360,6,6,0)}
B(tin,-236,-4,-543,59,9,195);B(tin,-304,-4,-454,160,9,13)
for(let j=0;j<12;j++){B(ink,-260,1,-467-j*15,4,2,3);B(j%2?yellow:ivory,-260,2,-467-j*15,4,.6,3)}
for(let j=0;j<10;j++){B('#4a4137',-237,.511,-472-j*10,9.6,.038,4.4);if(!place(m,fitted,'container',-237,.53,-472-j*10,5,0,17,7))B([red,'#1677d2',green,yellow,'#f26430'][j%5],-237,3,-472-j*10,17,5,7)}
for(let j=0;j<7;j++){let bx=-322+(j%2)*26,bz=-428-j*36;C(j%2?yellow:red,bx,-5.1,bz,2.6,1.5,.7,8);g.emissive('#ffc400',1.6);B(ivory,bx,-2.2,bz,.55,.55,.55);g.emissive('#000',0)}
B('#756755',-195,.08,-520,30,.22,34)
if(!place(m,fitted,'warehouse',-195,.19,-520,15,0,30,72)){B('#94755a',-195,6,-520,30,12,72);B(tin,-195,13,-520,33,3,74)
for(let j=0;j<7;j++)B(ink,-210,4,-550+j*10,1,8,8)}
for(let x of [-236,-224])for(let z of [-606,-594])B(yellow,x,12.25,z,2,23.5,2)
B(yellow,-252,24,-600,80,4,6);B(red,-222,29,-600,14,7,10);lamp(-222,33,-600)
for(let x of [-286,-285,-241])B(ink,x,17,-600,.4,13,.4)
B(red,-285,11,-600,3,3,3)
// dam, crest road & spillways
B('#948b80',1460,13,-930,22,45,144);B(road,1460,36,-930,24,2,148)
for(let j=-3;j<=3;j++){let z=-930+j*18;B(tin,1444,14,z,14,41,5);B(glass,1448,13,z+9,4,29,13);B(yellow,1448,30,z+9,6,2,13);B(ivory,1447,36,z,3,6,4);B(j%2?red:yellow,1460,37.6,z,4,1.2,4)}
// Lamp housings on the existing seven piers. Amber against blue spillways.
for(let j=-3;j<=3;j++){
 let z=-930+j*18
 B(ink,1447,39.24,z,3.5,.48,4.35)
 g.emissive('#ffc05b',2.6);B('#ffdb83',1447,40.12,z,2.8,1.3,3.4);g.emissive('#000',0)
 B(ink,1447,40.99,z,3.25,.44,4)
 for(let i=0;i<3;i++)B(i===1?ivory:'#ee4618',1436.89,27+i*2.35,z,.24,2.36,5.05)
}
for(let i=0;i<5;i++)B('#222239',-280+i*10,24,-600,4,4.12,6.12)
// Raised stone footing over the sloping windmill site. All four legs
// sit on one level, the buried retaining course follows the hill below.
C('#715b49',431.5,22,-300,4.35,5.6,4.5,12)
C('#a49071',431.5,26.35,-300,.30,4.64,4.64,12)
// camp
P('#887660',1280,-1500,211,211);P('#7d6c55',1280,-1612,225,14,.07);P('#7d6c55',1280,-1388,225,14,.07);P('#827157',1162,-1500,14,211,.07);P('#827157',1398,-1500,14,211,.07)
P(tin,1310,-1495,91,130,.14);P(road,1280,-1500,200,21,.20)
for(let j=0;j<8;j++)P('#6e7683',1310,-1555+j*16,91,1.1,.17)
for(let j=0;j<5;j++)P('#6e7683',1274+j*18,-1495,1.1,130,.17)
for(let j=0;j<26;j++){let gx=1190+(j*67)%180,gz=-1590+(j*89)%180;P(j%3?'#77684f':'#94805f',gx,gz,7+(j%4)*3,5+(j%3)*3,.16+(j%3)*.015)}
for(let j=0;j<9;j++)P('#5d5342',1205+j*19,-1500+(j%2?7:-7),11,2.2,.22)
for(const {x,z,w,d,h} of solids){if(x<1100||x>1400)continue
 if(h!==7)B('#756755',x,.08,z,8.4,.22,8.4)
 if(h===7){B('#7a7569',x,3,z,w,7,d);B(ink,x,7,z,w+.6,.85,d+.6);for(let j=-Math.max(w,d)/2;j<Math.max(w,d)/2;j+=16)B(green,x+(w>d?j:0),4,z+(w>d?0:j),6,9,6)}
 else if(!place(m,fitted,'tower',x,.19,z,h,0,w,d)){B(green,x,8,z,7,17,7);B(ink,x,16,z,14,2,14);B(glass,x,19,z,11,5,11);B(red,x,22,z,13,1,13);lamp(x,24,z)}}
for(let j=0;j<6;j++){P('#514839',1265,-1430-j*6,4,3.2,.105);if(!place(m,fitted,'crate',1265,.105,-1430-j*6,4,0,16,5))B([green,yellow,red,'#1677d2'][j%4],1265,2,-1430-j*6,16,4,5)}
P(road,275,-1280,94,94)
for(let s of [-1,1]){B(tin,275,1,-1280+s*46,94,2,2);B(tin,275+s*46,1,-1280,2,2,94);B(red,275+s*39,1.8,-1280,2,3,84)}
// Harbour: second-tier containers at varied heights/offsets, pallet stacks.
for(let j=0;j<10;j++){if(j%3===2)continue;const cz=-472-j*10+(j%2?1.4:-1.1)
 B([yellow,green,red,'#1677d2','#f26430'][(j+2)%5],-237+(j%2?.8:-.6),7.6,cz,15.5,5,6.4)
 if(j%4===0)B(ivory,-237,10.35,cz,6,.5,3)}
for(let j=0;j<8;j++){const px=-262+(j%3)*7,pz=-470-j*21;for(let q=0;q<2+j%3;q++)B(q%2?'#a07a4e':'#8a6b48',px,.5+q*.85,pz,4.6,.8,3.4)}
for(let j=0;j<9;j++)C(j%2?yellow:ink,-272+(j%2)*3,0,-452-j*23,1.5,.55,.7,8)
// Camp clutter: tents, camo nets, barrel/tire stacks, crate piles.
for(let j=0;j<7;j++){const tx=1215+(j%3)*38,tz=-1438-Math.floor(j/3)*44+(j%2)*9
 g.color(j%2?'#5d6b45':'#77683f').hull([[tx-5,0,tz-4],[tx+5,0,tz-4],[tx-5,0,tz+4],[tx+5,0,tz+4],[tx,4.2,tz-4],[tx,4.2,tz+4]])
 B(ink,tx,1.4,tz+4.05,2,2.8,.15)}
for(let j=0;j<4;j++){const nx=1240+j*42,nz=-1568+(j%2)*26
 for(let s of[-1,1])for(let q of[-1,1])B('#4c5540',nx+s*7,2.6,nz+q*5,.22,5.2,.22)
 P(j%2?'#55663f':'#6b7a4a',nx,nz,15,11,5.3)}
for(let j=0;j<10;j++){const bx=1198+(j*37)%150,bz=-1415-(j*53)%150
 if(j%2)C(j%4===1?'#7a3b26':green,bx,0,bz,1.7,.62,.62,8);else C(ink,bx,0,bz,1.1,1.05,1.05,10)}
for(let j=0;j<6;j++){const cx=1228+(j*29)%110,cz=-1470-(j*41)%90
 B('#8a6b48',cx,1,cz,4,2,4);B('#a07a4e',cx+.7,2.8,cz-.5,3,1.6,3)}
// Hedgerows, hay bales and rock scatter across the farmland.
for(let j=0;j<14;j++){const hx=360+(j*173)%820,hz=-420-(j*211)%760,hl=44+(j*37)%70
 if(Math.abs(hx-650)<60||Math.abs(hz+650)<46)continue
 for(let q=0;q<hl;q+=7)B(q%14?'#33582e':'#476b35',hx+(j%2?q:0),1.1,hz+(j%2?0:q),j%2?7.4:2.6,2.2+(q%3)*.35,j%2?2.6:7.4)}
for(let j=0;j<16;j++){const bx=380+(j*149)%760,bz=-380-(j*197)%820
 if(Math.abs(bx-650)<55||Math.abs(bz+650)<42)continue
 g.color(j%3?'#d9b45c':'#c8a24a').cylinder([bx-1.6,1.7,bz],[bx+1.6,1.7,bz],1.7,1.7,9)}
for(let j=0;j<22;j++){const rx=-150+(j*131)%1500,rz=-260-(j*167)%1250
 if(rx>0&&rx<340&&rz<-420&&rz>-880)continue
 C(j%3?'#7d7668':'#8f8674',rx,-.4,rz,1.6+(j%4)*.9,1.8+(j%5)*.7,1.1+(j%3)*.5,6)}
for(let [x,z] of [[490,-460],[1060,-1060]]){P(tin,x,z,46,46);C(red,x,.11,z,.15,18,18,20);C(yellow,x,.28,z,.11,14,14,20);C(ink,x,.4,z,.11,13,13,20);P(ivory,x,z,11,2,.55);for(let s of [-1,1])P(ivory,x+s*5,z,2,14,.56)}

})}
