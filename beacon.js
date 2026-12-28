// A readable job silhouetted over the existing optional gate. Sits on
// the gate itself, so removes with it. No marker over the flight glass.
export const local=true,pointerEvents='none',schema='u8',bounds=100,vertexCount=6
const tags=new OffscreenCanvas(512,384),b=tags.getContext('2d')
for(let [j,[word,col]] of [['HOLD  2.5s','#75ffb3'],['SUPPLY','#ffce56'],['STUNT','#4cf7ff']].entries()){
 b.save();b.translate(0,j*128);b.beginPath();b.moveTo(0,64);b.lineTo(51,6);b.lineTo(461,6);b.lineTo(512,64);b.lineTo(461,122);b.lineTo(51,122);b.closePath();b.fillStyle='#071f2c';b.fill();b.strokeStyle=col;b.lineWidth=9;b.stroke()
 b.fillStyle=col
 if(!j){b.fillRect(51,50,77,28);b.fillRect(76,25,28,77)}
 else if(j===1){b.fillRect(64,42,68,57);b.fillStyle='#183130';b.fillRect(72,66,52,9);b.fillRect(94,47,8,46)}
 else{for(let i=0;i<2;i++){b.beginPath();b.moveTo(69+i*39,31);b.lineTo(97+i*39,64);b.lineTo(69+i*39,97);b.stroke()}}
 b.fillStyle='#fff9e4';b.textAlign='center';b.font='900 76px monospace';b.fillText(word,295,90,290);b.restore()
}
export const textures={detours:{source:tags}}
export const shader=`struct VertexOutput{at:vec3f,uv:vec2f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 let q=quad(v.vertexIndex);let o=toWorld(vec3f(0.,40.,0.),k);let dist=length(camera.at-o);
 let h=clamp(dist*.034,10.,15.);let dir=normalize(vec3f(camera.at.x-o.x,0.,camera.at.z-o.z)+vec3f(.001,0.,0.));
 let p=o+(q.x-.5)*4.*h*vec3f(dir.z,0.,-dir.x)+vec3f(0.,(.5-q.y)*h,0.);
 return VertexOutput(p,vec2f(q.x,(q.y+beacon(k)-1.)/3.));
}
fn fragment(c:VertexOutput)->vec4f{let ink=detours(c.uv);if(ink.a<.5||distance(camera.at,c.at)<24.){discard;}return vec4f(hazeInk(ink.rgb*1.32,c.at-camera.at,length(c.at-camera.at)),1.);}`
