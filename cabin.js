import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const schema='bool'
export const local=true
export const shader=material({}, {},0,{vertex:`if(c.local.z< -1.45 && c.local.y<0.){c.at+=camera.up*flash_kick(k);}`,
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
g.flat()
for(let s of [-1,1]){
let path=[[s*.99,-.56,-1.17],[s*.74,.39,-1.24],[s*.57,.56,-1.06],[s*.53,.68,-.54],[s*.57,.6,.52],[s*.75,-.79,.57]]
for(let i=1;i<path.length;i++){bar(path[i-1],path[i],.043);bar(path[i-1].map((v,n)=>n==0?v-s*.046:v),path[i].map((v,n)=>n==0?v-s*.046:v),.015,trim)}
for(let j=0;j<7;j++){let u=j/7;bar([s*(.99-.25*u),-.56+.95*u,-1.12-.07*u],[s*(.99-.25*u),-.56+.95*u,-1.105-.07*u],.014,trim)}
bar([s*.97,-.25,-1.12],[s*.69,-.31,.65],.047);bar([s*.68,.62,-.35],[s*.82,-.26,-.34],.04)
box(steel,s*.77,-.64,-.22,.26,.66,1.87,.04);box(black,s*.79,-.332,-.22,.32,.1,1.92,.027)
for(let j=0;j<8;j++)box(j%3===0?tan:trim,s*.69,-.26,-.9+.153*j,.056,.06,.075,.009)
// Shoulders sit outboard/back of the gauge panel (x +-0.573, z -0.907)
// so they stop cropping the outer dials when the head moves in VR.
box(steel,s*.82,-.56,-1.22,.55,.52,.34,.04);box(black,s*.79,-.29,-1.18,.57,.11,.4,.025)
for(let j=0;j<5;j++){box(edge,s*(.51+.087*j),-.398,-.967,.077,.125,.04);box(j==2?tan:trim,s*(.51+.087*j),-.39,-.935,.045,.046,.03,.005)}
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
for(let s of [-1,1]){
// Recessed side key banks, dust seals and catches. All fixed to the tub.
box(edge,s*.64,-.323,-.691,.106,.024,.38,.007)
for(let j=0;j<6;j++){
 let z=-.82+j*.055
 box(black,s*.64,-.307,z,.086,.019,.042,.004)
 box(j===4?tan:trim,s*.66,-.294,z,.019,.012,.028,.003)
 g.emissive(j<2?'#6affb4':'#ffa456',j===0||j===3?.65:0);box(j<2?'#418564':'#a55f2e',s*.614,-.297,z,.013,.004,.023);g.emissive('#000',0)
}
for(let j=0;j<4;j++){let y=-.345-.071*j;bolt(s*.587,y,-.909)}
box(edge,s*.47,-.643,-.906,.176,.083,.021,.006)
for(let j=0;j<4;j++)box(steel,s*.47,-.671+.018*j,-.894,.154,.006,.009)
for(let j=0;j<2;j++){bolt(s*(.172+j*.031),.442,-.971);bolt(s*.436,-.27,-1.058)}
bar([s*.44,-.291,-1.33],[s*.425,-.19,-1.218],.025)
bar([s*.44,-.303,-1.4],[s*.31,-.22,-1.86],.022,steel)
for(let i=0;i<6;i++){
 let x=s*(.105+i*.067)
 box(edge,x,-.619,-.889,.057,.073,.044,.004)
 box(i===2?tan:trim,x,-.613,-.884,.041,.043,.05,.005)
 box(i===2?black:steel,x,-.604,-.858,.026,.005,.004)
}
box(black,s*.42,-.578,-.25,.27,.31,1.07,.035)
for(let j=0;j<11;j++)box(j==3?tan:steel,s*.49,-.41,-.73+.08*j,.087,.061,.049,.006)
g.color(steel).hull([[0,-.47,-2.7],[0,-.36,-2.7],[s*.47,-.51,-1.38],[0,-.23,-1.52],[0,-.67,-1.42]])
box(steel,s*.336,-.272,-1.18,.104,.056,.211,.012);for(let j=0;j<5;j++)box(j%2?black:tan,s*(.294+.021*j),-.268,-1.067,.022,.041,.014)}
})}
