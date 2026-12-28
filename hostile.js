import {fitEnemy} from './hangar.js'
import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const local=true,schema={livery:'u8',type:'u8',fitted:'u32'}
export const shader=material({}, {},0,{vertex:`
 // Lane D searchlights: HQ/hangar beam cones (local y>34 is beam only —
 // roofs top out at 31/17) sweep around the mast, base ring pinned.
 // Steady factor slows the sweep for comfort presets.
 let bk=hostile_type(k);
 if((bk==10.||bk==11.)&&v.at.y>34.){
  let a=camera.time*.21*(1.-.6*hawkWatch.w)+select(0.,2.4,bk==11.);
  let ca=cos(a),sa=sin(a);
  c.at=toWorld(vec3f(ca*v.at.x+sa*v.at.z,v.at.y,ca*v.at.z-sa*v.at.x),k);
 }
 c.at=retro(c.at);`,fragment:`s.roughness=.52;s.metalness=.28;let d=floor(c.local*2.);s.color*=.79+.26*hash(u32(i32(d.x+d.y*32.)),u32(i32(d.z))).r;let kind=hostile_type(c.thing);
 // Searchlight beam: dithered cone, dusk/night only, fading with height.
 // Pure dressing — it never feeds detection, aim or score.
 if((kind==10.||kind==11.)&&c.local.y>34.){
  let vis=(1.-hawkWatch.x)*(.3+.7*hawkWatch.y);
  let fade=clamp(1.-(c.local.y-34.)/95.,0.,1.);
  let cell=hash(u32(i32(floor(c.local.y*1.5))),u32(i32(floor((c.local.x+c.local.z)*1.5)))).r;
  if(cell>vis*fade*.8){discard;}
  s.color=vec3f(.9,.95,1.05);s.emissive+=vec3f(.5,.56,.68)*vis*fade;
 }
 // Viper Ace weakpoint paint (engine deck + tail band, kind 14): glows
 // amber as his gun charges, so the tell is "shoot while he fires".
 // Visual only — damage numbers stay exactly as ordnance set them.
 if(kind==14.&&foepaint_live(c.thing)>.5){
  let deck=abs(c.local.x)<.95&&c.local.y>.85&&c.local.y<1.65&&c.local.z>1.05&&c.local.z<2.75;
  let tail=abs(c.local.x)<.75&&c.local.y>.45&&c.local.y<1.65&&c.local.z>6.65;
  if(deck||tail){s.emissive+=vec3f(1.5,.72,.08)*(.22+.85*foepaint_hot(c.thing));}
 }
 let paint=kind!=15. && kind!=7. && kind!=12. && kind!=13. && s.color.r>2.4*s.color.g;
 let edge=pow(1.-abs(dot(c.normal,normalize(camera.at-c.at))),2.);
 // Keep vermilion ID paint warm against haze; a cool edge separates night silhouettes.
 s.emissive+=s.color*hourColor(vec3f(.147,.108,.124),vec3f(.112,.13,.149),vec3f(.162,.229,.312))
  +select(vec3f(0.),vec3f(.338,.032,.004)*(.72+.45*edge),paint);
 // Night glow matching valley.js lit windows: HQ glass and the bridge
 // top rail burn through the Dawn Hammer dark, fading as dawn lifts.
 let night=(1.-hawkWatch.x)*(.24+.56*hawkWatch.y);
 if(kind==10.&&s.color.b>s.color.r*2.2&&s.color.g>s.color.r*1.6){
  let cell=hash(u32(i32(floor(c.local.x*.25)+floor(c.local.y)*32.)),7u).r;
  s.emissive+=step(.56,cell)*night*vec3f(1.,.51,.155);}
 if(kind==12.&&c.local.y>12.3&&s.color.r>2.4*s.color.g){s.emissive+=night*vec3f(1.,.51,.155)*.8;}
 if(foepaint_live(c.thing)>.5){
  let tell=foepaint_hot(c.thing);let rim=foepaint_hit(c.thing);
  let armor=select(.18,.95,paint||kind==8.);
  s.emissive+=vec3f(.027,.074,.113)*hawkWatch.y*edge;
  s.emissive+=armor*vec3f(1.64,.24,.023)*tell+vec3f(1.9,1.24,.61)*rim*(.56+.44*edge);
  let entry=foepaint_arrive(c.thing);
  if(entry<1.){if(hash(u32(i32(floor(c.local.x*2.+c.local.z*5.))),u32(i32(floor(c.local.y*4.)))).x>entry){discard;}}
 }

 let span=distance(camera.at,c.at);
 if(span<90.0*camera.detail){
   let coat=coatMap(c.local,9.0,0.,1.-smoothstep(90.0*.28,90.0,span/camera.detail));
   s.normal=mapped(s.normal,rotate(coatSlope(coat.xy)*0.067,c.thing));
   s.roughness=clamp(s.roughness+coat.z*.135,.16,1.);
 }
 if(s.color.b>2.2*s.color.r && s.color.g>1.6*s.color.r){s.roughness=.185;s.metalness=.08;}
 `})
export function mesh(m,lod,t){build(m,g=>{
g.flat()
const k=t.hostile.type,D='#22232c',M='#53535b',G='#354d60',W='#d8c9a3',R=['#a83a2a','#f66521','#a42549','#bd451b'][t.hostile.livery||0],A='#f29932',T='#998556',O='#646549'
function b(c,x,y,z,w,h,d,r=0){g.color(c).box([x-w/2,y-h/2,z-d/2],[x+w/2,y+h/2,z+d/2],r)}
function l(c,a,d,r,q=r,n=6){g.color(c).cylinder(a,d,r,q,n)}
function p(c,x,z,h,y,r,q=r){l(c,[x,h,z],[x,y,z],r,q,12)}
function lamp(x,y,z){g.emissive('#ff310a',3);b(R,x,y,z,.54,.44,.54);g.emissive('#000',0)}
const sides=[-1,1]
// Lane D searchlight cones on HQ/hangar, added before the fitted-model
// branch so both fitted and fallback bodies carry one. Base at the roof
// lamp, tip 55 m out; the vertex shader sweeps the tip ring only.
if(k===10||k===11){g.emissive('#dfe9ff',1.2);l('#dfe9ff',[0,k===10?31:17,0],[55,k===10?125:110,0],1.5,7,9);g.emissive('#000',0)}
// The campaign still owns these bodies, bearings, shadows, flash and death.
// Lamps belong to the span too; none left hovering after it breaks.
if(k===12){
 const truss=fitEnemy(m,t)
 for(let j=-3;j<=3;j++){
  let x=j%2?-9:9,z=j*18
  b(D,x,8,z,.45,16,.45);lamp(x,16,z)
 }
 // Red girders and the original lane stay at the original road level.
 for(let s of sides){b(R,s*9,-.4,0,1.05,1.2,134);b(R,s*9,1,0,.68,.68,134)
  for(let j=-4;j<=4;j++)b(R,s*9,.5,j*16,.71,1.1,.71)
  for(let z of [-65,0,65])b(M,s*7,-3.5,z,4,6.4,4)}
 if(truss){b(D,0,-.42,0,18.3,.96,134);for(let j=-4;j<=4;j++)b(W,0,.12,j*16,.32,.05,7);return}
}
if(k!==12&&fitEnemy(m,t)){
 if(k===6||k===9||k===5){
  const stripe=['#db9a45','#76a9ab','#d2caaa','#858447'][t.hostile.livery||0]
  if(k===5){for(let s of sides)b(stripe,s*2.22,1.84,2,.26,.52,1.6)}
  else {
   const boat=k===9,y=boat?2.06:3.29,w=boat?4.99:3.86
   b(stripe,0,y,0,boat?8:5,.85,w)
   b(R,-.5,y,0,.65,.88,w+.04)
   b(W,.06,y,0,.31,.88,w+.04)
  }
 }
 if(k===25){
  // Fit a bearing under the split collar, plus recognition bands on the gun.
  p(D,0,0,-.51,.02,1.65);p(R,0,0,-.29,-.15,1.69)
  for(let j=0;j<2;j++)l(j?W:R,[0,.18,-6.31-j*.32],[0,.18,-6.63-j*.32],.226)
  for(let s of sides)b(R,s*1.78,.27,.56,.38,.27,.98,.04)
 }else if(k===5){
  b(D,0,2.095,0,3.61,.16,5.66,.05)
  for(let s of sides){b(R,s*2.245,1.86,.02,.16,.39,3.02);b(W,s*2.253,1.86,.18,.18,.41,.48);b(R,s*1.72,1.68,4.02,.63,.32,.17)}
 }else if(k===14){
  l(D,[0,1.42,0],[0,2.72,0],.24);l(R,[0,2.35,0],[0,2.62,0],.62)
  for(let s of sides){l(R,[s*3.59,-1.42,-1.37],[s*3.59,-1.42,-.81],.82,.82,12);l(W,[s*3.59,-1.42,-.82],[s*3.59,-1.42,-.54],.82,.82,12)}
  l(R,[0,.98,6.43],[0,1.14,7.22],.71,.65,9);l(W,[0,1.14,7.22],[0,1.17,7.47],.65,.63,9)
  // Viper Ace identity: amber engine-deck plate + tail band (the
  // weakpoint paint the fragment shader lights while he charges).
  b(A,0,1.28,1.9,1.7,.34,1.5,.05);l(A,[0,1.02,6.9],[0,1.1,7.5],.52,.5,9)
 }else if(k===1||k===2||k===10||k===11)lamp(0,k===1?27:k===2?18:k===10?31:17,0)
 return
}
if(k===1){for(let s of sides)for(let v of sides){l(W,[s*5,0,v*5],[s*2,27,v*2],.58);for(let j=0;j<4;j++)l(j%2?W:R,[s*(5-j*.75),j*6.5,v*(5-j*.75)],[-s*(4.25-j*.75),j*6.5+6.5,v*(4.25-j*.75)],.35)}
for(let j=0;j<=4;j++)b(j%2?W:R,0,j*6.5,0,11-j,1,11-j)
p(M,0,0,26,30,2);l(W,[0,30,-2],[0,36,4],2,10,12);l(M,[0,36,4],[0,37,5],10,7,12);l(R,[0,37,5],[0,42,10],.51);lamp(0,42,10);b(D,0,3,0,13,6,9);return}
if(k===2){p(M,0,0,0,1,10);p('#e2d3ac',0,0,1,16,9);p(R,0,0,9,12,9.09);p(M,0,0,16,17.5,9.3,4);p(D,0,0,17,18,2);lamp(0,18,0);for(let s of sides){p(R,s*1,9.3,0,18,.2);l(R,[s,18,9.3],[s,18,5],.2)}for(let y=1;y<18;y+=1.3)b(M,0,y,9.3,2,.18,.2);return}
if(k===7){b('#352e34',0,.3,0,7,.65,8);for(let i=0;i<5;i++)b(D,Math.sin(i)*2,1,Math.cos(i)*3,2,1+i*.4,2);return}
// Evacuees remain the same non-hostile simulation, but carry no rifle or red sights.
// Only the hostile Hawk carries the vermilion invasion stripes and swept end plates.
if(k===14){for(let s of sides){
 b(R,s*3.4,.02,-.01,1.13,.18,1.49);b(W,s*2.78,.02,0,.24,.21,1.42)
 l(R,[s*.84,.74,-2],[s*.86,.75,-.6],.58,.57,7)
 g.color(R).quad([s*3.8,-.38,.54],[s*3.8,.06,-.79],[s*3.8,1.02,.66],[s*3.8,1.05,1.14])}
 l(R,[0,.73,4.85],[0,.9,6.5],.61,.46);l(W,[0,.8,5.5],[0,.83,5.88],.58,.54);b(R,0,2,7.98,.66,1.7,.78,.08)
 b(A,0,1.05,2,1.6,.3,1.4,.05);l(A,[0,.85,6.9],[0,.92,7.5],.5,.48,9);return}
if(k===15){for(let s of sides){b(D,s*.24,.49,s*.19,.42,.93,.52);l(W,[s*.4,1.52,0],[s*.7,1.13,-s*.42],.15)}g.emissive('#74ffde',.55);b('#9dfff2',0,1.23,0,1.03,.98,.68,.09);b(W,0,2,0,.69,.38,.67,.08);g.emissive('#000',0);b(D,0,1.89,0,.57,.55,.59,.09);return}
if(k===8){b(R,0,1.59,.06,1.52,.42,.86,.08);b(D,0,1.29,.43,.82,1.13,.45,.07);b(O,0,2.14,0,.9,.36,.92,.09);for(let s of sides){b(D,s*.26,.5,0,.43,1,.55);b(O,s*.53,1.45,-.26,.4,.4,1)}b(T,0,1.26,0,1,1,.65,.1);b(M,0,1.9,0,.59,.56,.6,.1);b(R,0,1.89,-.3,.56,.17,.1);b(D,0,1.5,-1,.31,.36,1.5);return}
if(k===9){for(let s of sides){l(W,[0,6.7,5],[s*3.45,6.7,5],.22);b(R,s*3.1,6.65,5,.75,1.2,.42);l(W,[s*1,2.08,-6],[s*3.65,2.08,0],.39);b(R,s*2.7,2.13,8,1.54,.18,3)}
 g.color(R).tri([0,10,5],[0,7,5],[0,8.6,11]);for(let s of sides){l(W,[s*2.57,2,1],[s*2.79,2,7],.18);b(D,s*2.3,1.29,10,1.3,2.1,1.8,.17)}
for(let s of sides){b(R,s*3.96,2,7,.26,.95,5);b(W,s*3.96,2,5,.32,1,1)}for(let s of sides){g.color(M).quad([0,-.6,-10],[s*3,-.6,10],[s*4,2,10],[0,2,-14]);g.color(D).tri([0,2,-14],[s*4,2,10],[0,2,10]);l(R,[0,1.9,-14],[s*4,1.9,10],.23)}b(M,0,1,9,7,2,2);b(W,0,3,4,4,2.2,6,.4);b(G,0,4.6,4,3.9,1.3,4.7);b(R,0,5.4,4,4.3,.42,5);p(D,0,5,5,10,.21);lamp(0,10,5);return}
if(k===10){b(T,0,8,0,31,16,23,.55);for(let y of [5,11,16]){b(D,0,y,0,32,.8,24);if(y<16)for(let s of sides)for(let x=-12;x<=12;x+=4)b(G,x,y-1.6,s*11.6,2.8,2,.4)}b(R,0,18,0,14,4,10);p(W,0,0,20,31,.4);lamp(0,31,0);return}
if(k===11){b(M,0,6,0,43,12,34);b(D,0,5.5,17,35,11,.5);for(let x=-16;x<=16;x+=4)b(O,x,7,17.4,3.8,8,.4);for(let s of sides){g.save().translate(s*11,14,0).rotate(0,0,-s*.24);b(T,0,0,0,23,1,36);g.restore();b(R,s*20,6,17,3,12,1);lamp(s*20,13,17)}g.color(O).tri([-21,12,17],[0,17,17],[21,12,17]).tri([-21,12,-17],[0,17,-17],[21,12,-17]);return}
if(k===12){b(M,0,-.44,0,19,1,134);for(let s of sides){let x=s*9;b(R,x,13,0,1,1.3,134);for(let j=-4;j<=4;j++){let z=j*16;b(R,x,7,z,1,14,1);if(j<4)l(R,[x,j%2?1:13,z],[x,j%2?13:1,z+16],.77);if(s===1){b(R,0,13,z,18,1,1);b(W,0,.09,z,.32,.05,7)}}}return}
if(k===13){p(D,0,0,0,7,.34);for(let i=0;i<4;i++)l(i%2?W:R,[0,6,.2*i],[0,6,.2*i+.2],5-i*1.25,5-i*1.25,12);return}
// Technical: a pedestal-mounted gun with a split shield. Patrol launch: a single deck gun.
// Fitted Meshy hulls already carry a baked gun (truck: none wanted on a
// cargo bed) — drawing this too made double guns. Fallback only.
if((k===26||k===29)&&t.hostile.fitted)return
if(k===26||k===29){let boat=k===29;p(D,0,0,0,1.85,.47);p(M,0,0,1.32,1.68,boat?1.88:1.4);b(D,0,2.1,0,1,1.03,2,.08)
 for(let s of sides){b(R,s*(boat?1.17:.88),2.05,-.84,boat?1.6:1.12,1.91,.52,.09);b(W,s*(boat?1.17:.88),2.62,-.84,boat?1.66:1.19,.34,.59)}
 l(D,[0,2,0],[0,boat?2.54:3.48,boat?-5:-4],boat?.43:.24);lamp(0,2.88,0);return}
if((k===23||k===24)&&t.hostile.fitted)return
if(k>=20){p(D,0,0,0,1,1.6);b(T,0,1.3,0,3.6,1.8,3.6,.42);lamp(0,2.3,.7)
for(let s of sides){b(R,s*1.8,1.35,0,.17,.84,2.8);b(W,s*1.89,1.35,0,.1,.84,.5)}
if(k===23){for(let s of sides){b(R,s*2.21,2,-.53,1.04,1.66,3.33,.16);b(W,s*2.21,2.81,-.53,.98,.21,2.85);l(M,[s*2.1,2.1,-1],[s*2.1,6,-5],.28);l(W,[s*2.1,5.7,-4.68],[s*2.1,6,-5],.39)}b(D,0,3.24,1,1.7,.76,1.21);p(M,0,1,3.2,4.3,.22);b(R,0,4.4,1,3.6,.53,.34)}
if(k===25){b(O,0,1.4,0,5,1.65,4.6,.34);for(let s of sides){b(W,s*2.46,1.41,0,.23,.67,3.92);b(R,s*2.15,2.21,0,.73,.16,3.9)}b(R,0,1.48,2.24,4.12,.94,.25);l(W,[0,1.79,-3.3],[0,1.86,-4.22],.39);b(M,0,2.05,1,2.7,.7,1.7,.18);for(let j of [-1,1])b(W,j*.8,2.47,1,.34,.07,1.55)}
if(k===24)for(let j=-1;j<=1;j++){
 l(D,[j*1.64,.12,3.9],[j*1.64,4.43,-2.23],.82);l(R,[j*1.64,2.66,.32],[j*1.64,3.4,-.75],.86);l(W,[j*1.64,.8,3],[j*1.64,5,-3],.68);l(R,[j*1.64,5,-3],[j*1.64,6,-4.5],.66,0)}
else if(k===25){l(D,[0,1.55,0],[0,2,-6],.28);l(M,[0,2,-6],[0,2.1,-7],.4)}return}
if(k===6){for(let s of sides){b(W,s*.95,4.94,-2,.58,.13,3.7);b(D,s*1.88,2.64,2,.32,1.46,3.97);b(R,s*1.99,2.73,2,.26,.86,3.97);b(W,s*1.79,2.05,4,.51,1.59,.24)}b(R,0,2.48,3.96,3.65,1.65,.22);b(W,0,2.47,4.09,2.16,.44,.1);for(let s of sides){b(W,s*2,2.55,-2,.15,.48,3.9);b(R,s*2,2,2,.15,.8,3.88)}b(D,0,1.2,0,4,1,8);b(R,0,2.5,-2,4,2,4,.25);b(G,0,3.9,-2,3.8,1.4,3.5);b(T,0,4.7,-2,4,.4,4);b(O,0,2,2,4,1,4);for(let s of sides)for(let z of [-2.6,2.6])l(D,[s*1.5,1,z],[s*2.25,1,z],1,1,8);return}
// AA: twin red rails; SAM: wide outriggers and striped launch rails; armour: deep skirting.
for(let s of sides){let c=k===4?'#ed9132':k===3?'#df4431':W
 b(c,s*2.4,2.14,0,.37,.74,7.61);b(c,s*1.5,2.8,0,k===5?.61:.91,.18,7.59)
 if(k===4)for(let j of sides){l(M,[s*1.6,1.86,j*2.82],[s*4.15,.28,j*3.64],.38);b(D,s*4.15,.27,j*3.64,1.26,.48,1.4)}
 if(k===5)b(O,s*2.58,1.3,0,.41,.89,6.44,.1)
 if(k===3)for(let j of [-1,1])b(W,s*2.44,2.14,j*1,.4,.77,.54)
}
for(let s of sides){b(D,s*1.8,1,0,1.24,1.85,8,.42);for(let j=-3;j<=3;j+=2)l(M,[s*2.38,.9,j],[s*2.52,.9,j],.71)}b(O,0,1.94,0,4.6,1.7,8,.4);b(R,0,2,3.96,4,.5,.4)
})}
