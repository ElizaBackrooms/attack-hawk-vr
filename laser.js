import {localVector,forward} from './touch.js'
export const schema='bool',local=true,pointerEvents='none',vertexCount=6
export const pipeline={depthCompare:'always',depthWriteEnabled:false,blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}
// Thin ribbon, world-anchored in both eyes; tip is composited on the menu itself.
export const shader=`struct VertexOutput{at:vec3f,uv:vec2f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 let uv=quad(v.vertexIndex);let a=toWorld(vec3f(0.,0.,.5),k);let b=toWorld(vec3f(0.,0.,-.5),k);
 let side=normalize(cross(b-a,a-camera.at)+vec3f(.000001));
 return VertexOutput(mix(a,b,uv.y)+side*(uv.x-.5)*.0047,uv);}
fn fragment(c:VertexOutput)->vec4f{return vec4f(.22,1.,.81,(1.-abs(c.uv.x*2.-1.))*(.37+.63*c.uv.y));}`
let beam,which=null,lpos=null,rpos=null,smooth=null,switchAt=0
function projectRay(ray,cabin){
 if(!ray)return null
 let {q,pos}=ray,r=cabin.rotation,a=cabin.at,[x,y,z]=localVector(pos[0]-a.x,pos[1]-a.y,pos[2]-a.z,r),[u,v,w]=localVector(...forward(q),r)
 let dist=w<-.001?(-.78-z)/w:-1
 if(!(dist>0&&dist<3))return null
 let X=168+(x+u*dist)*336/.52,Y=230-(y+v*dist)*460/.712
 let hit=X>=0&&X<336&&Y>=0&&Y<460?{x:X,y:Y}:null
 return {hit,x,y,z,u,v,w,dist}
}
function travel(a,b){return a?b?Math.hypot(a.x-b.x,a.y-b.y):25:0}
export function point(i,cabin){
 let left=projectRay(i?.menuLeft,cabin),right=projectRay(i?.menuRight,cabin)
 if(i){
  if(which==null)which=i.ray?.right??true
  const l=travel(left?.hit,lpos),r=travel(right?.hit,rpos)
  const now=time.now,cool=now-switchAt<.25
  if(i.trigger){which=!!i.rightTrigger;switchAt=now}
  else if(!i.drag){
   if(l>Math.max(cool?18:10,r*3)||!right?.hit&&left?.hit){if(which!==false){which=false;switchAt=now;smooth=null}}
   else if(r>Math.max(cool?18:10,l*3)||!left?.hit&&right?.hit){if(which!==true){which=true;switchAt=now;smooth=null}}
  }
  if(!left)which=true
  if(!right)which=false
 }else which=null
 lpos=left?.hit;rpos=right?.hit
 let projected=which?right:left
 if(projected){let {hit,x,y,z,u,v,w,dist}=projected
 let l=hit?dist:Math.min(.45,dist)
 if(!beam)beam=spawn({laser:true,passable:true,at:[cabin,0,0,0],rotation:[0,0,0],size:[.004,.004,1]})
 beam.at=[cabin,x+u*l*.5,y+v*l*.5,z+w*l*.5];beam.size.z=l;beam.rotation=[Math.asin(Math.max(-1,Math.min(1,v))),Math.atan2(-u,-w),0]
 if(hit){if(!smooth||Math.hypot(hit.x-smooth.x,hit.y-smooth.y)>90)smooth={...hit}
   else{const d=Math.hypot(hit.x-smooth.x,hit.y-smooth.y),k=d<2?.18:d<10?.45:.85;smooth.x+=(hit.x-smooth.x)*k;smooth.y+=(hit.y-smooth.y)*k}
   return smooth}
  smooth=null;return hit}
 if(beam){destroy(beam);beam=null}
 return null
}
