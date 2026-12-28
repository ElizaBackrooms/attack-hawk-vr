// A segmented enamel hoop. All trim sits outside the 20 m scoring radius.
export const schema='bool',local=true,pointerEvents='none',bounds=78
export const attributes={enamel:'float32x2'}
export function mesh(m){
 function face(a,b,c,d,ink,spin=0){for(let p of [a,b,c,c,d,a])m.vertex(...p,ink,spin)}
 for(let i=0;i<48;i++){
  function p(j,r,z){let a=(i+j)*Math.PI/24;return [Math.cos(a)*r,Math.sin(a)*r,z]}
  function band(r,z,R,Z,id,motion=0){face(p(0,r,z),p(1,r,z),p(1,R,Z),p(0,R,Z),id,motion)}
  // Two orbiting comet tails taper up to diamond kites.
  let n=i%24
  if(n<8)band(24-n*.04,0,24.33+n*.13,0,n<5?4:3,1)
  if(n===8){face(p(-.3,24.6,0),p(.6,27,0),p(1.6,24.6,0),p(.6,22.8,0),3,1)}
 }
 for(let s of [-1,1]){
  for(let j of [0,1,2]){let x=s*(24+j*3.7);face([x,0,0],[x+s*4,5,0],[x+s*6,5,0],[x+s*2,0,0],j?1:3);face([x,0,0],[x+s*4,-5,0],[x+s*6,-5,0],[x+s*2,0,0],j?1:3)}
 }
}
export const shader=`struct VertexOutput{at:vec3f, ink:vec3f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 let i=v.enamel.x;var p=v.at;
 if(v.enamel.y>0.){let a=camera.time*.82;p=vec3f(p.xy*cos(a)+vec2f(-p.y,p.x)*sin(a),1.6);}
 var ink=vec3f(.025,.035,.085);
 if(i==1.){ink=vec3f(2.2,.20,.009);}else if(i==2.){ink=vec3f(.65,.045,.009);}else if(i==3.){ink=vec3f(3.,2.4,1.3);}else if(i==4.){ink=vec3f(.02,2.,2.4);}
 return VertexOutput(toWorld(p,k),ink);
}
fn fragment(c:VertexOutput)->vec4f{return vec4f(mix(c.ink,fogged(c.ink,c.at),smoothstep(175.,680.,distance(camera.at,c.at))),1.);}`

