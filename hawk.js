import {build,material} from 'lib/mesh'
export {attributes} from 'lib/mesh'
export const local=true
export const schema='bool'
export const shader=material({}, {},0,{vertex:`if(c.local.y>2.06 && abs(c.local.y-2.155)<.06 || (c.local.y>2.06 && abs(c.local.z)<1.)){let a=camera.time*23.; c.at=toWorld(vec3f(cos(a)*v.at.x+sin(a)*v.at.z,v.at.y,cos(a)*v.at.z-sin(a)*v.at.x),k);}`,fragment:`s.roughness=.56;s.metalness=.21;if(foepaint_live(c.thing)>.5){
 let rim=pow(1.-abs(dot(normalize(camera.at-c.at),c.normal)),2.);
 s.emissive+=vec3f(1.75,.14,.022)*(.05+.43*rim)*(.35+foepaint_hot(c.thing))+vec3f(1.9,1.24,.61)*foepaint_hit(c.thing);
 if(foepaint_arrive(c.thing)<1. && hash(u32(i32(floor(c.local.x*2.+c.local.z*5.))),u32(i32(floor(c.local.y*4.)))).x>foepaint_arrive(c.thing)){discard;}
}
 let span=distance(camera.at,c.at);
 if(span<51.0*camera.detail){
   let coat=coatMap(c.local,5.0,0.,1.-smoothstep(51.0*.28,51.0,span/camera.detail));
   s.normal=mapped(s.normal,rotate(coatSlope(coat.xy)*0.05,c.thing));
   s.roughness=clamp(s.roughness+coat.z*.135,.16,1.);
 }
 if(s.color.b>2.2*s.color.r && s.color.g>1.6*s.color.r){s.roughness=.185;s.metalness=.08;}
 `})
export function mesh(m){build(m,g=>{
const iron='#222634', drab='#51574a', lime='#feac39'
g.flat().color(drab).sphere([0,0,0],[1.16,1.21,3.73],10).cylinder([0,.35,1],[0,1,8],.82,.2,7)
g.color('#233947').sphere([0,.57,-1.44],[1.02,1.14,2.1],9)
for(let s of [-1,1]){
g.color(iron).cylinder([s*.85,.71,-1.86],[s*.85,.04,-3.37],.085,.085,5).cylinder([s*.8,.1,-1.1],[s*1.36,-1.58,-1.1],.11,.1,6).cylinder([s*1.16,-1.55,-1.1],[s*1.56,-1.55,-1.1],.44,.44,10)
g.color(drab).cylinder([s*.93,.68,-.38],[s*.93,.86,2.11],.5,.42,8).box([s*1.97-1.96,-.2,-.72],[s*1.97+1.96,-.01,.69],.07)
g.color(iron).cylinder([s*2.6,-.55,-1.12],[s*2.6,-.55,.81],.41,.4,8).cylinder([s*.93,.68,-.42],[s*.93,.68,-.37],.41,.41,8)
g.color(lime).cylinder([s*2.6,-.55,-.91],[s*2.6,-.55,-.75],.43,.43,8)
for(let i=0;i<6;i++)g.color('#0e101a').cylinder([s*2.6+.24*Math.sin(i*1.047),-.55+.24*Math.cos(i*1.047),-1.15],[s*2.6+.24*Math.sin(i*1.047),-.55+.24*Math.cos(i*1.047),-1.11],.089,.089,6)
g.color(s>0?'#65ffaa':'#ff5140').emissive(s>0?'#65ffaa':'#ff5140',3).sphere([s*3.88,-.1,0],.13,6).emissive('#000',0)
}
g.color(drab).cylinder([0,1,7.55],[0,3.1,8.34],.48,.24,5).box([-1.64,.9,6.82],[1.64,1.05,7.5]).cylinder([0,.54,5.9],[0,-1.72,6.4],.085,.085,6)
g.color(iron).sphere([0,-.94,-2.21],.47,7).cylinder([0,-.98,-2.23],[0,-1.14,-4.21],.13,.13,7).cylinder([0,1,0],[0,2.25,0],.14,.14,7).sphere([0,2.2,0],[.6,.19,.6],7).sphere([0,-1.72,6.4],.29,7)
for(let i=0;i<4;i++){g.rotate(0,Math.PI/2,0).color(iron).box([-.22,2.12,.27],[.24,2.19,7.4]).color(lime).box([-.22,2.12,7.4],[.24,2.19,7.86])}
})}
