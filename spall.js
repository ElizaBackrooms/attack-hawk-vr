// One short-lived mesh per contact, no rigid bodies or collision layers.
// Each piece is a folded strip or a broken prism. Tumble on sortie time,
// not camera time: holds, stereo and manual pause share the very same arcs.
export const local=true,pointerEvents='none',bounds=92
export const schema={kind:'u8',count:'u8',seed:'u16',power:'f32',age:'f32',normal:'f32',ground:'f32'}
export const attributes={cut:'float32x2'}
export function mesh(m){
 const corners=[[-.61,-.22],[-.28,.34],[.52,.21],[.38,-.31]]
 for(let i=0;i<9;i++)for(let j=0;j<4;j++){
  const a=corners[j],b=corners[(j+1)%4]
  function v(p,z){m.vertex(p[0],p[1],z,i,j)}
  v(a,0);v(b,0);v([.1,.06],.26)
  v(b,0);v(a,0);v([-.14,-.06],-.26)
 }
}
export const shader=`struct VertexOutput{at:vec3f,grain:vec3f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 let i=v.cut.x;let base=toWorld(vec3f(0.),k);let id=spall_kind(k);
 if(i>=spall_count(k)){return VertexOutput(base,vec3f(0.));}
 let h=hash(u32(spall_seed(k)),u32(i)+7u);
 let stone=id==3.;let heavy=id==1.;let hull=id==4.;let s=spall_power(k);
 let t=spall_age(k);let f=t/(.47+.29*h.y+.12*s);
 let a=spall_normal(k)+(h.z-.5)*.62+select(-1.,1.,u32(i)%2u==0u)*(.4+.35*floor(i*.5));
 let speed=(6.+h.x*10.)*(.65+.45*s);let lift=select(8.,5.,stone)+h.w*10.;
 let y=t*(lift-18.*t);let centre=base+vec3f(sin(a)*speed*t,y,cos(a)*speed*t);
 if(y<spall_ground(k)||f>=1.){return VertexOutput(centre,vec3f(0.));}
 let turn=h.y*6.28+t*(7.+h.z*12.);let roll=h.x*6.28+t*(6.+h.w*10.);
 let u=vec3f(cos(turn),sin(turn),0.);let b=vec3f(-u.y,u.x,0.)*cos(roll)+vec3f(0.,0.,sin(roll));
 let axis=mat3x3f(u,b,cross(u,b));let dist=length(centre-camera.at);
 let size=(.68+h.y*.57)*clamp(max(.64*s,.0067*dist),.25,2.65)*(1.-smoothstep(.57,1.,f))*smoothstep(3.,14.,dist);
 let scale=select(vec3f(select(1.48,1.,heavy),.71,.24),vec3f(.87,1.03,1.12),stone);
 let p=centre+axis*(v.at*scale)*size;
 var body=select(vec3f(.31,.37,.39),vec3f(.095,.127,.09),heavy);
 if(stone){body=vec3f(.64,.5,.325);}else if(hull){body=vec3f(.17,.31,.39);}
 let lip=v.cut.y==0.;if(lip){body=select(vec3f(.95,.89,.73),vec3f(1.,.79,.56),stone);}
 let hot=select(0.,(1.-smoothstep(.08,.67,f))*select(.38,1.,lip),!stone);
 return VertexOutput(p,body*(.64+.48*h.y)*valleyLight()+hot*vec3f(2.3,.54,.046));
}
fn fragment(c:VertexOutput)->vec4f{
 let light=.61+.71*max(0.,dot(c.normal,vec3f(.48,.8,.36)));
 return vec4f(c.grain*light,1.);
}`
