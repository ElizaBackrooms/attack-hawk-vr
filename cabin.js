import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema='bool'
export const local=true
// One baked sheet of enamel, milled rebates, fasteners and contact shadows.
// Coordinates run in strips. No layered decals, extra draws or per-frame work.
function enamel(){
 const sheet=new OffscreenCanvas(1024,768),p=sheet.getContext('2d')
 const ink='#0d1414',ash='#8b947f',ivory='#e5dfb9',gold='#dda655'
 function fill(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
 function disk(x,y,r,c){p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,6.29);p.fill()}
 function screw(x,y){disk(x,y,10,ink);disk(x,y-1,7,ash);fill(x-5,y-2,10,2,ink)}
 function type(x,y,str,n,c){p.font=`bold ${n}px monospace`;p.textAlign='center';p.fillStyle=c;p.fillText(str,x,y)}
 function bevel(x,y,w,h){fill(x,y,w,h,ink);fill(x+3,y+4,w-6,h-6,'#737c69');fill(x+3,y+5,w-6,h-10,'#303b34');fill(x+4,y+5,w-8,4,'#1f2925')}
 fill(0,0,1024,768,ink)
 bevel(4,5,1016,59)
 for(let s of [-1,1]){
  screw(512+464*s,35)
  fill(512+s*325-108,31,216,6,ash)
  for(let j=0;j<3;j++){
   let x=512+(102+j*36)*s;p.beginPath();p.moveTo(x,52);p.lineTo(x+15,17);p.lineTo(x+33,17);p.lineTo(x+18,52);p.fillStyle=gold;p.fill()
  }
 }
 type(512,48,'AH-07',39,ivory)
 // Escutcheon, five countersunk breaker seats and a painted gang mark.
 bevel(4,78,1016,265)
 for(let j=0;j<5;j++){
  let x=112+200*j
  fill(x-87,135,174,3,ash);fill(x-87,133,3,25,ash);fill(x+84,133,3,25,ash)
  type(x,123,['GEN 1','BUS A','TIE','BUS B','GEN 2'][j],29,j===2?gold:ivory)
  disk(x,232,83,'#242d28');disk(x,227,77,'#141a18');disk(x,222,67,ash);disk(x,222,62,ink)
  fill(x-12,288,24,9,j===2?gold:ivory)
 }
 for(let x of [30,994])for(let y of [104,317])screw(x,y)
 // Side rail. Each physical cap sits in its own shadow well.
 bevel(4,357,1016,128)
 for(let j=0;j<11;j++){
  const x=52+92*j
  fill(x-37,392,74,84,'#19201b');fill(x-33,389,66,83,'#0c110e')
  fill(x-19,370,38,8,j===3?gold:ash)
 }
 // Socket registration ticks. A dark feather under the retaining flange.
 let r=p.createRadialGradient(138,627,75,138,627,130)
 r.addColorStop(0,'#0c1110');r.addColorStop(.28,'#141b19');r.addColorStop(.8,'#485047');r.addColorStop(1,'#394237')
 fill(5,494,266,266,r)
 for(let i=0;i<32;i++){
  p.save();p.translate(138,627);p.rotate(i*Math.PI/16)
  if(i%8===0)fill(-5,119,10,13,gold);else fill(-2,122,4,8,ash)
  p.restore()
 }
 for(let x of [32,244])for(let y of [521,733])screw(x,y)
 // Grooved footboards and stamped inspection panel.
 bevel(288,500,444,254)
 for(let i=0;i<15;i++){
  let x=324+26*i;fill(x,520,14,212,'#191e1a');fill(x+14,520,3,212,'#535a4b')
 }
 for(let x of [308,712])for(let y of [522,732])screw(x,y)
 bevel(750,502,262,250)
 type(881,572,'KESTREL',37,ivory);type(881,609,'TYPE   AH-07',24,ash)
 fill(783,627,196,3,ash);type(881,668,'28 V DC',30,gold)
 for(let j=0;j<6;j++)fill(791+32*j,685,17,18,gold)
 for(let x of [775,987])for(let y of [527,727])screw(x,y)
 return sheet
}
export const textures={cabEnamel:{source:enamel()}}
export const shader=material({}, textures,0,{vertex:`if(c.local.z< -1.45 && c.local.y<0.){c.at+=camera.up*flash_kick(k);}`,
fragment:`s.roughness=.46;s.metalness=.38;let noseGlow=smoothstep(1.22,1.89,-c.local.z)*(1.-smoothstep(-.18,.02,c.local.y));let cell=floor(c.local*99.);
 let tooth=hash(u32(i32(cell.x+cell.y*179.)),u32(i32(cell.z))).x;
 s.color*=.972+.056*tooth;
 // Warm canopy bounce, cool moonlit metal and localized dial spill.
 let tub=hourColor(vec3f(.32,.196,.158),vec3f(.232,.267,.291),vec3f(.095,.178,.277));
 let lip=abs(c.local.x)-.48;
 let ds=vec3f(lip,c.local.y+.49,c.local.z+.913);
 let spill=max(0.,1.-dot(ds,ds)*4.4);
 let edge=clamp(c.local.y+.45,0.,1.)*clamp(abs(c.local.x)*1.64,0.,1.);
 s.emissive+=s.color*(tub+edge*hourColor(vec3f(.46,.155,.029),vec3f(.186,.241,.28),vec3f(.138,.304,.598)))
 +spill*spill*vec3f(.003,.034,.026)*(.36+.64*hawkWatch.y)+vec3f(1.25,.39,.04)*(1.-smoothstep(.27,.72,abs(c.local.x)))*noseGlow*flash_light(c.thing)+vec3f(.18,.017,.002)*flash_hurt(c.thing);
 // Two amber instrument lamps under the glare shield.
 let lamp=vec3f(abs(c.local.x)-.37,c.local.y+.43,c.local.z+.81);
 let flood=flash_flood(c.thing);
 let pool=max(0.,1.-dot(lamp,lamp)*1.9)*flood;
 // Hooded amber lenses, a warm wash of light below and a dim return
 // off the treadplates. Keep the glass above the brow dark.
 let under=1.-smoothstep(-.30,-.20,c.local.y);
 s.emissive+=pool*pool*under*(s.color+.024)*vec3f(2.75,1.18,.31);
 s.emissive+=s.color*under*flood*vec3f(.36,.162,.044);
 if(abs(lamp.x)<.072 && abs(c.local.y+.296)<.006 && c.local.z>-.907 && c.local.z<-.884){
   s.emissive+=flood*vec3f(1.7,.69,.096);
 }
 let span=distance(camera.at,c.at);
 if(span<4.0*camera.detail){
   let coat=coatMap(c.local,0.89,0.,1.-smoothstep(4.0*.28,4.0,span/camera.detail));
   s.normal=mapped(s.normal,rotate(coatSlope(coat.xy)*0.049,c.thing));
   s.roughness=clamp(s.roughness+coat.z*.135,.16,1.);
 }
 `})
export function mesh(m){build(m,g=>{
const steel='#464e37',trim='#83836a',black='#1b221b',edge='#0b0f10',tan='#eca146'
function box(c,x,y,z,w,h,d,b=0){g.color(c).box([x-w/2,y-h/2,z-d/2],[x+w/2,y+h/2,z+d/2],b)}
function bolt(x,y,z){g.color(trim).cylinder([x,y,z],[x,y,z+.004],.005,.005,6);box(edge,x,y,z+.0045,.006,.001,.001)}
function bar(a,b,r,c=black){g.color(c).cylinder(a,b,r,r,7)}
// Face a strip of the sheet toward +Z. Rotate about X for a deck.
function plate(x,y,z,w,h,u,v,U,V,tilt=0){
 g.save().translate(x,y,z).rotate(tilt,0,0).color('#fff').texture('cabEnamel')
 g.quad([-w/2,-h/2,0,u/1024,V/768],[w/2,-h/2,0,U/1024,V/768],[w/2,h/2,0,U/1024,v/768],[-w/2,h/2,0,u/1024,v/768])
 g.restore()
}
// Shallow chamfered rocker. No undersides or hidden faces in the rebate.
function rocker(x,y,z,w,h,d,c,top=false){
 g.save().translate(x,y,z).rotate(top?-Math.PI/2:0,0,0)
 let ring=(b,t)=>[[-w+b,-h+b,t],[w-b,-h+b,t],[w-b,h-b,t],[-w+b,h-b,t]]
 let a=ring(0,0),b=ring(.004,d),l=ring(.006,d+.004)
 for(let j=0;j<4;j++){
  let k=(j+1)%4;g.color('#30342d').quad(a[j],a[k],b[k],b[j]);g.color(c).quad(b[j],b[k],l[k],l[j])
 }
 g.color(c).quad(...l);g.color('#333830').quad([-.011,.004,d+.005],[.011,.004,d+.005],[.011,.009,d+.005],[-.011,.009,d+.005])
 g.restore()
}
g.flat()
for(let s of [-1,1]){
let path=[[s*.99,-.56,-1.17],[s*.74,.39,-1.24],[s*.57,.56,-1.06],[s*.53,.68,-.54],[s*.57,.6,.52],[s*.75,-.79,.57]]
for(let i=1;i<path.length;i++){bar(path[i-1],path[i],.043);bar(path[i-1].map((v,n)=>n==0?v-s*.046:v),path[i].map((v,n)=>n==0?v-s*.046:v),.015,trim)}
// Glazing channel with a doubled seal and captive rivets, not floating dots.
bar([s*.99,-.56,-1.134],[s*.74,.39,-1.204],.019,steel)
for(let j=2;j<7;j++){let u=j/7;bar([s*(.99-.25*u),-.56+.95*u,-1.121-.07*u],[s*(.99-.25*u),-.56+.95*u,-1.111-.07*u],.009,trim)}
for(let u of [.32,.89])bar([s*(.99-.25*u),-.56+.95*u,-1.17-.07*u],[s*(.9825-.25*u),-.5315+.95*u,-1.172-.07*u],.048,steel)
bar([s*.97,-.25,-1.12],[s*.69,-.31,.65],.047);bar([s*.68,.62,-.35],[s*.82,-.26,-.34],.04)
box(steel,s*.77,-.64,-.22,.26,.66,1.87,.04);box(black,s*.79,-.332,-.22,.32,.1,1.92,.027)
box(edge,s*.704,-.281,-.362,.13,.018,1.21,.007)
for(let j=0;j<8;j++)rocker(s*.69,-.273,-.9+.153*j,.028,.037,.03,j%3===0?tan:trim,true)
// Shoulders sit outboard/back of the gauge panel (x +-0.573, z -0.907)
// so they stop cropping the outer dials when the head moves in VR.
box(steel,s*.82,-.56,-1.22,.55,.52,.34,.04);box(black,s*.79,-.29,-1.18,.57,.11,.4,.025)
box(edge,s*.703,-.409,-.973,.452,.131,.033,.009)
plate(s*.703,-.409,-.955,.442,.115,4,78,1020,343)
for(let j=-2;j<=2;j++)rocker(s*.703+j*.087,-.415,-.956,.024,.025,.028,j===0?tan:trim)
bar([s*.32,.48,-1.24],[s*.74,.39,-1.24],.05);bar([s*.34,.54,-1.22],[s*.76,.45,-1.2],.032,steel)
box(black,s*.45,-.25,-1.25,.066,.24,.078,.014);box(trim,s*.45,-.176,-1.2,.042,.036,.018)
}
box(black,0,.521,-1.16,.79,.149,.25,.03);box(steel,0,.473,-1.024,.46,.088,.048,.016);box(edge,0,.47,-.991,.412,.059,.02)
for(let i=-4;i<=4;i++)box(i==-3||i==3?tan:steel,i*.043,.47,-.976,.029,.025,.012)
box(black,0,.726,0,1.6,.18,1.43,.04);box(steel,0,.618,-.31,.51,.13,.81,.02)
box(steel,0,-.653,-1.24,1.22,.667,.44,.05);box(edge,0,-.334,-1.229,1.3,.115,.535,.03);box(black,0,-.317,-.965,1.206,.072,.041,.014)
box(black,0,-.644,-.976,1.158,.578,.094,.037);box(steel,0,-.674,-.966,1.11,.522,.045,.028)
box(edge,0,-.822,-.02,1.55,.22,2.61);box(black,0,-.12,.65,1.65,1.5,.22,.09)
// dashboard raised eyebrow and switch guards
box(black,0,-.435,-.948,1.207,.299,.074,.02)
box(edge,0,-.28,-.945,1.19,.028,.109,.01) // lip bottom -0.294, clear of panel top -0.309
plate(0,-.28,-.889,.37,.024,4,5,1020,64)
// Inside the pedal tracks (inboard edges at ±65 mm), a central strut
// carries the switch box. Its head meets the -117 mm backing plane.
box(black,0,-.637,-.610,.105,.180,.094,.014)
box(steel,0,-.667,-.597,.116,.087,.183,.011)
box(edge,0,-.71,-.575,.124,.014,.24,.005)
g.save().translate(0,-.461,-.508).rotate(-.64,0,0)
box(edge,0,0,-.135,.112,.17,.036,.012)
plate(0,0,-.116,.087,.082,750,502,1012,752)
g.restore()
// Deep pressed tread plate clear of both pedal sweeps.
box(black,0,-.71,-.26,.493,.02,.34,.008)
plate(0,-.699,-.26,.46,.277,288,500,732,754,-Math.PI/2)
for(let s of [-1,1]){
// Two recessed lamps. Lens relief is below the eyebrow, above the glass.
box(steel,s*.37,-.29,-.908,.17,.023,.034,.005)
box('#945a26',s*.37,-.296,-.89,.139,.009,.008,.003)
box('#626d58',s*.587,-.435,-.909,.018,.268,.009,.003)
// Recessed side key banks, dust seals and catches. All fixed to the tub.
box(edge,s*.64,-.323,-.691,.106,.024,.38,.007)
for(let j=0;j<6;j++){
 let z=-.82+j*.055
 box(black,s*.64,-.307,z,.086,.019,.042,.004)
 box(j===4?tan:trim,s*.66,-.294,z,.019,.012,.028,.003)
 g.emissive(j<2?'#6affb4':'#ffa456',j===0||j===3?.65:0);box(j<2?'#418564':'#a55f2e',s*.614,-.297,z,.013,.004,.023);g.emissive('#000',0)
}
for(let j=0;j<4;j++){let y=-.345-.071*j;bolt(s*.587,y,-.904)}
box(edge,s*.47,-.643,-.906,.176,.083,.021,.006)
for(let j=0;j<4;j++)box(steel,s*.47,-.671+.018*j,-.894,.154,.006,.009)
for(let j=0;j<2;j++)bolt(s*(.172+j*.031),.442,-.981)
bar([s*.44,-.291,-1.33],[s*.425,-.19,-1.218],.025)
bar([s*.44,-.303,-1.4],[s*.31,-.22,-1.86],.022,steel)
for(let i=0;i<6;i++){
 let x=s*(.105+i*.067)
 box(edge,x,-.619,-.889,.057,.073,.044,.004)
 box(i===2?tan:trim,x,-.613,-.884,.041,.043,.05,.005)
 box(i===2?black:steel,x,-.604,-.858,.026,.005,.004)
}
// Open the inboard wall: the old solid plinth swallowed the shafts.
// Keep the contact shelf outboard of the glove and elbow arcs.
box(black,s*.654,-.604,-.25,.098,.274,1.07,.017)
box(steel,s*.634,-.472,-.325,.111,.04,.985,.012)
g.save().translate(s*.634,-.451,-.33).rotate(0,-Math.PI/2,0)
plate(0,0,0,.88,.092,4,357,1020,485,-Math.PI/2);g.restore()
for(let j=0;j<11;j++)rocker(s*.634,-.452,-.73+.08*j,.029,.025,.021,j===3?tan:steel,true)
// Sleeve.js fixes the pivots at (-379,-664,-244) and (355,-683,-463) mm.
// Retaining flanges stand on the swept shaft axes, not the glove centres.
let left=s<0,px=left?-.379:.355,py=left?-.664:-.683,pz=left?-.244:-.463
if(left){
 box('#30382f',s*.44,-.692,-.607,.377,.082,.31,.014)
 box(edge,px,-.718,pz,.255,.023,.31,.008)
}else{
 box('#30382f',s*.44,-.693,-.317,.377,.085,.89,.019)
 box(edge,px,-.678,pz,.241,.054,.266,.013)
}
g.save().translate(px,py,pz).rotate(left?-.75:0,0,0)
if(left)box(black,0,-.065,0,.205,.145,.197,.014)
box(steel,0,.018,0,.218,.042,.218,.009)
plate(0,.040,0,.198,.198,5,494,271,760,-Math.PI/2)
// Hollow steel flange, rubber dust seal, bronze keeper. Leave at least
// 76 mm at the top for pole radius plus full combined pitch + roll.
g.color(edge).lathe([[.091,.038],[.091,.043],[.089,.046],[.071,.046]],16)
g.color('#99947c').lathe([[.089,.045],[.089,.05],[.086,.054],[.079,.054]],16)
g.color(black).lathe([[.079,.044],[.083,.055],[.079,.06],[.082,.065],[.079,.07],[.076,.07],[.071,.043]],16)
g.color('#b68547').lathe([[.080,.059],[.082,.062],[.082,.064]],16)
g.restore()
g.color(steel).hull([[0,-.47,-2.7],[0,-.36,-2.7],[s*.47,-.51,-1.38],[0,-.23,-1.52],[0,-.67,-1.42]])
box(steel,s*.336,-.272,-1.18,.104,.056,.211,.012);for(let j=0;j<5;j++)box(j%2?black:tan,s*(.294+.021*j),-.268,-1.067,.022,.041,.014)}
})}
