// World-space aerobatic streamers race ahead of the aircraft, not the head.
export const schema={age:'f32',finale:'bool',quiet:'bool'},local=true,pointerEvents='none',bounds=420
export const pipeline={blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}},depthWriteEnabled:false}
export const vertexCount=6,instances=d=>64+2*Math.round(28*d*d)
export const shader=`struct VertexOutput{at:vec3f, tone:vec4f}
fn vertex(v:VertexInput,k:Thing,j:u32)->VertexOutput{
 let uv=quad(v.vertexIndex);let final=skyloop_finale(k)>0.;let calm=skyloop_quiet(k)>0.;
 let t=skyloop_age(k);let life=t/select(1.1,1.8,final);
 let side=select(-1.,1.,j%2u==0u);let n=f32(j/2u);
 let star=n>=32.;let outer=n>=16.&& !star;
 let ray=hash(j,17u);let trail=(n%16.+uv.x)/16.;
 let s=max(0.,life-select(trail*.32,ray.x*.26,star));
 let a=s*select(3.8,7.,final)+select(0.,2.,outer);
 var x=24.+sin(a)*7.;var y=4.+cos(a)*12.;
 var tone=select(vec3f(.015,2.,2.6),vec3f(2.7,.21,.035),outer);
 if(final){tone=select(vec3f(3.,1.35,.04),vec3f(2.5,.09,.46),outer);}
 var alpha=(1.-trail)*.94;
 if(star){
  x=14.+ray.y*28.+s*14.;y=(ray.z-.4)*39.+s*(38.-32.*s);
  let q=uv*2.-1.;x+=q.x*.76;y+=q.y*1.6+q.x*.83;
  tone=select(tone,vec3f(3.,2.7,1.8),ray.w>.35);alpha=1.;
 }else{
  y+=(uv.y-.5)*(1.-trail)*2.2;
  if(trail<.063){tone=vec3f(3.,2.9,2.);}
 }
 let p=vec3f(side*x,y,-(26.+s*select(94.,154.,final)));
 let at=toWorld(p,k);let d=at-camera.at;
 alpha*=smoothstep(0.,.12,s)*(1.-smoothstep(.53,1.,life))*smoothstep(9.,18.,length(d));
 alpha*=smoothstep(.085,.19,length(cross(normalize(d),rotate(vec3f(0.,0.,-1.),k))));
 if(calm){alpha*=select(0.,.6,star);}
 return VertexOutput(at,vec4f(tone,alpha));
}
fn fragment(c:VertexOutput)->vec4f{return c.tone;}`
