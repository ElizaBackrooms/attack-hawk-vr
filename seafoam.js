// A single surface under each launch. Bright broken bands fan aft, broken up
// on the same angular grid as the foam out in the channel. No particle emitters.
export const schema='f32', local=true, vertexCount=6, pointerEvents='none'
export const pipeline={depthWriteEnabled:false,blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}
export const shader=`struct VertexOutput {at:vec3f, uv:vec2f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 let uv=quad(v.vertexIndex);let s=seafoam(k);
 let p=vec3f((uv.x-.5)*26.,.19,-12.+uv.y*(28.+21.*s));
 return VertexOutput(toWorld(p,k),uv);
}
fn fragment(c:VertexOutput)->vec4f{
 let s=seafoam(c.thing);
 let x=abs(c.uv.x-.5)*2.;let v=c.uv.y;
 let p=floor(vec2f(c.uv.x*29.,v*45.-camera.time*(3.+s*6.)));
 let t=hash(u32(p.x),u32(i32(p.y))).r;
 let edge=abs(x-(.03+v*.89)+.064*(t-.5));
 let band=1.-smoothstep(.022,.125,edge);
 let churn=(1.-smoothstep(.04,.32,abs(x-.13)))*smoothstep(.39,.54,v);
 let a=(1.-smoothstep(.61,1.,v))*max(churn,band)*(.39+.61*step(.42,t));
 return vec4f(valleyColor(vec3f(.52,.66,.64),c.at),a*(.08+.62*s));}`
