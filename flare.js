export const local=true,schema={type:'u8',fade:'f32'},starts={fade:1},vertexCount=6,pointerEvents='none'
export const pipeline={blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}},depthWriteEnabled:false}
// 1/2 tracer, 3 soot, 4 flame, 5 exhaust, 6 steam, 7 dirt, 8 spray,
// 9 shock, 10 burn, 11 sparks, 12 magnesium, 13 shell, 14 missile, 15 muzzle, 16 hostile SAM.
// 17 rocket ports, 18 hot spall, 19 soil fan, 20 blast front, 21 blast lobes, 22 rocket trail, 23 cold chaff, 24 linked fuel front.
export const shader=`struct VertexOutput {at:vec3f, uv:vec2f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 let q=quad(v.vertexIndex)*2.-1.;let p=toWorld(vec3f(0),k);let mode=flare_type(k);
 var axis=camera.up; var side=camera.right;var h=size_y(k);var w=size_x(k);
 let view=p-camera.at;let d=max(.01,length(view));
 if(mode==1.||mode==14.||mode==18.){
  // Keep the tip on the simulated round; project the wake backwards.
  // At zero parallax ease to a round bead rather than a spinning slash.
  let cannon=mode==1.;let chip=mode==18.;
  let dir=rotate(vec3f(0.,0.,-1.),k);let proj=dir-view*dot(dir,view)/(d*d);
  let sweep=length(proj);
  if(sweep>.003){axis=proj/sweep;side=normalize(cross(axis,view));}
  let floorW=select(select(.016,.011,cannon),.006,chip);
  let ceilW=select(select(.049,.025,cannon),.018,chip);
  w=clamp(w*select(.59,.33,cannon),d*floorW,d*ceilW);
  let extension=smoothstep(.003,.048,sweep)*min(d*select(.087,.055,chip),size_z(k)*sweep);
  h=w+extension;
  return VertexOutput(p+.5*(side*q.x*w+axis*(q.y*h-extension)),q);
 }
 if(mode==15.||mode==17.){w=min(w,d*select(.235,.33,mode==17.));h=w*.84;}
 if(mode==2.||mode==13.||mode==16.){
  // Axial fire used to spin as the projected barrel approached zero.
  let dir=rotate(vec3f(0.,0.,-1.),k);let sweep=length(cross(dir,view/d));
  let angle=smoothstep(.04,.34,sweep);let shell=mode!=2.;
  w=min(d*.037,max(size_x(k),d*select(.0105,.015,shell)));
  h=mix(w,max(w*1.28,min(d*.14,size_z(k)*sweep*1.4)),angle);
  if(sweep<.04){axis=camera.up;side=camera.right;}
 }
 if(mode==9.||mode==10.){return VertexOutput(toWorld(vec3f(q.x,0.,q.y)*.5,k),q);}
 return VertexOutput(p+.5*(side*q.x*w+axis*q.y*h),q);
}
fn fragment(c:VertexOutput)->vec4f{
 let k=flare_type(c.thing);let f=flare_fade(c.thing);let q=floor(c.uv*14.+.5)/14.;let r=length(q);
 if(k==2.||k==13.||k==16.){
  let look=normalize(camera.at-toWorld(vec3f(0.),c.thing));
  let ray=rotate(vec3f(0.,0.,-1.),c.thing);let side=smoothstep(.04,.34,length(cross(look,ray)));
  let uv=c.uv;let tip=length(vec2f(uv.x,(uv.y-.49*side)*(1.+side)));
  let wake=max(0.,1.-abs(uv.x)*1.36)*smoothstep(-1.,.12,uv.y)*(1.-smoothstep(.41,.86,uv.y));
  let glow=max(1.-smoothstep(.2,1.,tip),wake*side);
  let core=1.-smoothstep(.19,.43,tip);let shell=k==13.;
  let color=mix(vec3f(3.5,.047,.008),select(vec3f(3.4,.85,.06),vec3f(3.4,1.7,.42),shell),core);
  let ring=select(0.,smoothstep(.49,.59,tip)*(1.-smoothstep(.67,.79,tip)),shell||k==16.);
  return vec4f(color+ring*vec3f(1.,.23,.03),max(.89*glow,.79*ring));
 }
 if(k==1.||k==14.||k==18.){
  let jet=k==14.;let chip=k==18.;let u=c.uv;
  let ray=rotate(vec3f(0.,0.,-1.),c.thing);
  let p=toWorld(vec3f(0.),c.thing)-camera.at;
  let sweep=length(cross(normalize(p),ray));let side=smoothstep(.003,.048,sweep);
  let head=length(vec2f(u.x,(u.y-side*.54)*(1.+side)));
  let tail=(1.-smoothstep(.05,.8,abs(u.x)))*smoothstep(-1.,.36,u.y)*(1.-smoothstep(.42,.97,u.y))*side;
  let core=max(1.-smoothstep(.18,.46,head),tail*tail);
  let glow=max(1.-smoothstep(.15,1.,head),tail);
  let ember=select(vec3f(3.4,.74,.035),vec3f(4.,.36,.023),jet);
  let hot=select(vec3f(3.2,2.5,.8),vec3f(3.4,3.,2.2),jet);
  let rim=select(0.,max(0.,1.-abs(u.x*(u.y-side*.49))*19.)*(1.-smoothstep(.26,.97,head)),jet);
  if(!jet&&!chip){
   let stripe=1.-smoothstep(.055,.23,abs(u.x));
   let dart=max(core,tail*stripe);
   return vec4f(mix(vec3f(3.65,.39,.028),vec3f(3.2,2.3,.65),dart),f*min(1.,glow*.59+dart*.78));
  }
  return vec4f(mix(ember,hot,core),min(1.,glow+.28*rim)*f*select(1.,smoothstep(2.,9.,length(p)),chip));
 }
 if(k==15.||k==17.){
  let port=k==17.;let u=floor(c.uv*26.)/26.;
  let rim=length(u);let diag=abs(abs(u.x)-abs(u.y));
  let axes=max(0.,1.-abs(u.x*u.y)*14.);
  let crown=max(axes,.73*(1.-smoothstep(.0,.15,diag)));
  let plume=1.-smoothstep(.25,.98,rim+(1.-crown)*.44);
  let core=1.-smoothstep(.07,.38,rim+.16*(1.-crown));
  let col=mix(select(vec3f(2.35,.64,.028),vec3f(2.8,.33,.024),port),vec3f(3.,2.4,1.25),core);
  return vec4f(col,(.57*plume+.21*(1.-smoothstep(.0,.99,rim)))*f);
 }
 let d=r+.115*sin(17.*q.x+f*3.)*cos(13.*q.y)+.07*sin(q.y*24.);
 if(k==9.){let rad=length(c.uv);let rim=1.-smoothstep(.012,.058,abs(rad-.86));let wake=1.-smoothstep(.03,.21,abs(rad-.72));
 return vec4f(mix(vec3f(.32,.21,.16),vec3f(2.7,1.25,.47),rim),f*(rim+.29*wake));}
 if(k==10.){return vec4f(.019,.011,.017,f*(1.-smoothstep(.41,.91,d)));}
 if(k==22.){
  let depthFade=smoothstep(7.,29.,length(camera.at-c.at));
  let haze=1.-smoothstep(.24,.94,d);
  let backlit=mix(vec3f(.49,.51,.55)*valleyLight(),vec3f(1.15,.77,.44),smoothstep(.94,1.,f));
  return vec4f(backlit*(.98+.3*q.y),.23*haze*f*f*depthFade);
 }
 if(k==3.||k==5.||k==6.||k==7.||k==8.||k==19.){
  var col=select(vec3f(.057,.046,.059),vec3f(.51,.48,.43),k==5.);
  if(k==19.){
   let rim=1.-smoothstep(.43,.97,d);let lip=1.-smoothstep(.04,.13,abs(d-.63));
   return vec4f((vec3f(.84,.51,.23)+.26*lip)*valleyLight(),f*rim*(.52+.24*lip));
  }
  if(k==7.){col=vec3f(.56,.34,.175);}if(k==6.||k==8.){col=vec3f(.75,.89,1.);}
  let light=.89+.31*q.y+.21*step(d,.55)+.19*step(.6,d);
  let soot=select(vec3f(0.),vec3f(.26,.049,.008)*smoothstep(.89,1.,f),k==3.);
  let opacity=select(select(.62,.42,k==6.||k==7.),.22,k==5.);
  let range=length(camera.at-c.at);
  let nearFade=select(smoothstep(2.,25.,range),1.,k==6.);
  return vec4f(col*light*valleyLight()+soot,f*opacity*nearFade*select(1.,.58+.17*f,k==3.||k==8.)*(1.-smoothstep(.35,.91,d)));
 }
 if(k==23.){
  let fall=1.-smoothstep(.14,.95,d);
  let mote=1.-smoothstep(.04,.20,r);
  return vec4f(mix(vec3f(.18,.66,.89),vec3f(.64,2.,3.),mote),(.22*fall+.61*mote)*f*f*smoothstep(2.,7.,length(camera.at-c.at)));
 }
 if(k==12.){
  // Two white-hot magnesium cores. Cool fringe, distinct from orange tracers.
  let u=c.uv;let len=length(u);let halo=1.-smoothstep(.14,1.,len);
  let ray=pow(max(0.,1.-abs(u.x*u.y)*16.),3.);
  let core=1.-smoothstep(.035,.32,len);
  return vec4f(mix(vec3f(.28,1.58,2.35),vec3f(3.3,3.,2.),core),f*halo*(.24+.72*ray+.42*core+.39*(1.-smoothstep(.01,.075,abs(len-.55)))));
 }
 if(k==11.){let ray=max(0.,1.-abs(q.x*q.y)*29.);return vec4f(vec3f(3.2,.9,.08)+vec3f(2.4,2.4,1.3)*step(r,.3),f*max(ray*.72,1.-r*r*1.7)*max(0.,1.-r));}
 let crust=hash(u32(i32(q.x*9.+36.)),u32(i32(q.y*9.+36.))).r;
 let heat=f*.94-d*.73+.15*crust+.05*q.y;
 var flame=mix(vec3f(.19,.065,.038),vec3f(2.1,.095,.004),step(.06,heat));
 flame=mix(flame,vec3f(4.3,.76,.012),step(.31,heat));
 flame=mix(flame,vec3f(3.3,1.7,.14),step(.52,heat));
 flame=mix(flame,vec3f(3.4,3.,1.9),step(.76,heat));
 if(k==20.||k==21.||k==24.){
  // Roll outwards: the centre clears before the next rocket arrives.
  let dist=length(camera.at-c.at);
  let hot=select(.38,.91,k!=21.);
  let edge=1.-smoothstep(.66,.94,d);
  let hole=smoothstep(.0,.34,1.-f)*(.8-.12*crust);
  let window=smoothstep(hole-.085,hole+.12,mix(d,r,.68));
  let light=mix(flame,vec3f(3.2,1.7,.32),.38*step(.66,f)*step(.58,d));
  let crown=(1.-smoothstep(.021,.084,abs(r-.84)))*step(.5,abs(q.x)+.25*abs(q.y));
  let secondary=select(0.,crown,k==24.);
  return vec4f(mix(light,vec3f(3.2,2.,.5),secondary),max(secondary,max(edge*hot*window, .62*(1.-smoothstep(.014,.048,abs(r-.78)))*step(.5,f)*select(1.,0.,k==21.)))*smoothstep(.0,.36,f)*mix(.032,.89,smoothstep(7.,55.,dist)));
 
 }
 return vec4f(flame,min(.87,f*1.8)*(1.-smoothstep(.6,.92,d))*smoothstep(1.,26.,length(camera.at-c.at)));}`
