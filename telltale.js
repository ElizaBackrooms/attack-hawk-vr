// Optical recognition cards: two live rows per class, using the same
// silhouettes on contact, under fire and during a manoeuvre.
export const local=true,vertexCount=18,pointerEvents='none'
export const schema={glass:"thing",paint:"u8",ace:"bool",source:'vec3f',badge:'vec3f',mark:'u8',width:'f32',bearing:'u8',burst:'bool',strength:'f32',charge:'f32',fire:'f32',hit:'f32',type:'u8'}
export const pipeline={depthCompare:'always',depthWriteEnabled:false,blend:{color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}
const tags=['','AIM','FIRE','LOCK','COVER','BAIL','RETREAT','SPLIT','NEW','HIT','ALERT','EVADE','OFF']
const names=['HELI','ACE','','AA','SAM','TANK','TECH','CREW','INF','BOAT']
const card=new OffscreenCanvas(256,96*(tags.length+20)),g=card.getContext('2d')
g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
for(let i=0;i<23;i++){
 g.font='900 78px sans-serif';g.fillText(i<13?tags[i]:names[i-13],128,i*96+51,242)
}
for(let i of [0,3,4,5,6,7,8,9]){
 g.save();g.translate(0,96*(23+i));g.fillStyle='#100f16';g.strokeStyle=g.fillStyle;g.lineWidth=7
 function box(x,y,w,h){g.fillRect(x,y,w,h)}
 function line(x,y,x1,y1){g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()}
 function disk(x,y,r){g.beginPath();g.arc(x,y,r,0,6.29);g.fill()}
 if(i===0){disk(51,50,14);box(33,38,18,26);line(28,49,14,32);line(18,38,44,49);box(19,22,50,6);box(40,27,7,14);box(11,25,6,15)}
 if(i===3){box(15,55,54,13);box(24,41,36,15);line(32,44,20,18);line(52,44,64,18)}
 if(i===4){for(let x of [17,35,53]){box(x,37,12,30);line(x+6,47,x+6,21);line(x,31,x+6,21);line(x+12,31,x+6,21)}}
 if(i===5){box(17,45,50,12);box(24,31,24,17);box(43,32,27,8);box(20,60,44,8)}
 if(i===6){box(14,43,56,14);box(42,26,20,19);box(26,29,6,15);box(15,24,20,7);disk(25,61,8);disk(58,61,8)}
 if(i===7){box(33,19,18,54);box(15,37,54,18)}
 if(i===8){disk(42,29,13);box(22,46,40,16);box(16,54,52,14)}
 if(i===9){line(18,50,28,64);line(28,64,56,64);line(56,64,66,50);box(16,47,52,10);box(24,33,23,16);box(31,18,6,16);box(35,19,14,7)}
 g.restore()
}
export const textures={contactTells:{source:card}}
export const shader=`struct VertexOutput{at:vec3f,uv:vec2f,layer:f32,glassRay:vec3f}
fn vertex(v:VertexInput,k:Thing)->VertexOutput{
 let uv=quad(v.vertexIndex%6u);let p=vec3f(telltale_source_x(k),telltale_source_y(k),telltale_source_z(k));
 let b=vec3f(telltale_badge_x(k),telltale_badge_y(k),telltale_badge_z(k));
 let d=max(.001,length(p-camera.at));let scale=d*min(1.,d*.095);
 let layer=2.-floor(f32(v.vertexIndex)/6.);let w=telltale_width(k);let side=telltale_bearing(k);
 let h=select(.48,.323,telltale_mark(k)==0.);
 var xy=(uv-.5)*vec2f(1.,-h)*w;var base=b;
 if(layer>1.5){
   let arm=select(0.,w,side<.5);let line=b-p;
   let dir=normalize(vec2f(dot(line,camera.right),dot(line,camera.up))+vec2f(.00001));
   let lateral=vec2f(dir.y,-dir.x);
   base=mix(p,b,uv.y);
   xy=(lateral*(uv.x-.5)*.036+dir*.106*(1.-uv.y))*arm;
   if(arm==0.){base=p;}
 }else if(layer>.5){base=p;xy=(uv-.5)*vec2f(.078,-.078)*scale;
  if(side>.5&&hawkScope.y<.5){xy=vec2f(0.);}
 }
 if(hawkScope.z>.5){return VertexOutput(camera.at+camera.forward,uv,layer,vec3f(0.));}
 let pos=base+camera.right*xy.x+camera.up*xy.y;
 let veye=pos-camera.at;
 var ray=vec3f(dot(veye,camera.right),dot(veye,camera.up),dot(veye,camera.forward));
 if(hawkScope.y>.5){
  let glass=telltale_glass(k);
  ray=vec3f(dot(veye,rotate(vec3f(1,0,0),glass)),dot(veye,rotate(vec3f(0,1,0),glass)),dot(veye,rotate(vec3f(0,0,-1),glass)));
 }
 return VertexOutput(pos,uv,layer,ray);
}
fn fragment(c:VertexOutput)->vec4f{
 // Cut the actual eye ray, not the central layout approximation.
 let px=c.glassRay.xy*vec2f(960./1.08,-768./.86)/max(.001,c.glassRay.z);
 let x=abs(px.x);let y=px.y;let rail=abs(hawkScope.w);
 let inner=rail-select(select(143.,124.,hawkScope.w<0.),158.,hawkScope.y>.5);
 if(x<rail+7.&&((x>inner-7.&&y> -76.&&y<212.)||y>214.||y< -155.||(x<inner&&y>66.))){return vec4f(0.);}
 let k=c.thing;let tag=telltale_mark(k);let power=telltale_strength(k);let q=c.uv*2.-1.;
 let fire=telltale_fire(k);let hit=telltale_hit(k);let aim=telltale_charge(k);
 let volley=telltale_burst(k)>.5;
 let dual=(tag==4.||tag==6.||tag==7.||tag==11.)&&aim>0.;
 let seeker=telltale_type(k)==4.&&aim>0.&&!volley;
 let red=volley||tag==3.||seeker;let dark=vec3f(.007,.009,.017);let ivory=vec3f(1.35,1.25,.974);
 var ink=select(vec3f(1.31,.94,.56),vec3f(1.48,.657,.079),tag>0.);
 if(red){ink=vec3f(1.48,.105,.032);}else if(tag==5.){ink=vec3f(.19,1.,.72);}else if(tag==12.){ink=vec3f(.48,.61,.7);}
 // Cool movement and bail separate from amber tracking and hot ordnance.
 if(!red&&aim==0.&&(tag==4.||tag==6.||tag==7.||tag==11.)){ink=vec3f(.28,.89,1.21);}
 if(c.layer>1.5){
   // Dark shoulders hold the line on sunlit cloud; a steady light wire
   // carries through blue shadows, even between bursts. No strobe.
   let edge=1.-smoothstep(.29,.61,abs(q.x));
   if(aim>0.){ink=mix(ink,ivory,(1.-smoothstep(.10,.31,abs(q.x)))*.84);}
   return vec4f(mix(dark,ink,edge),select(.99,.73,tag==0.)*power*step(.01,c.uv.y));
 }
 if(c.layer<.5){
   let idle=tag==0.;let type=select(telltale_type(k),7.,tag==5.);
   let uv=c.uv;let xx=uv.x;let yy=uv.y;
   let edge=max(abs(q.x),1.-(1.-abs(q.y))*select(.48,.323,idle));
   var col=dark;let split=select(.328,.304,idle);
   let sx=xx/split;let sy=(yy-.5)*select(1.47,1.04,idle)+.5;
   if(xx<split&&edge<.965){
    let ico=contactTells(vec2f((sx*68.+8.)/256.,(23.+type+clamp(sy,.014,.98))/33.)).a;
    // Silhouette and paint tabs do not change with alert state. Count the
    // notches even in monochrome: one through four in livery order.
    let code=telltale_paint(k);
    let enamel=select(select(vec3f(1.4,.6,.09),vec3f(.16,.94,1.),code==1.),select(ivory,vec3f(.66,.91,.14),code==3.),code>=2.);
    let face=select(vec3f(1.15,.91,.59),vec3f(.29,1.,.74),tag==5.);
    col=mix(face,dark,ico);
    if((type==5.||type==6.||type==9.)&&yy>.78){
     let pos=sx*4.;
     col=select(dark,enamel,yy>.834&&yy<.951&&floor(pos)<=code&&abs(fract(pos)-.5)<.396);
    }
    let side=telltale_bearing(k);
    if(dual&&side<.5){
     // Two independent verbs without a third line or a larger card.
     let cue=select(select(1.,3.,type==4.),2.,volley);
     let letter=contactTells(vec2f(sx,(cue+clamp((yy-.5)*1.78+.5,.01,.99))/33.)).a;
     col=mix(select(ink,vec3f(.59,.018,.004),red),select(dark,ivory,red),letter);
    }
    if(side>.5){
     // The vector replaces the pictogram only for out-of-window fire;
     // the type and action rows stay. A diagonal arrow means aft.
     var dir=vec2f(select(-1.,1.,side==2.||side==6.),0.);
     if(side==3.||side==4.){dir=vec2f(0.,select(1.,-1.,side==4.));}
     if(side>4.){dir=normalize(vec2f(dir.x,1.));}
     let src=vec2f(sx-.52,(yy-.5)*1.45);let along=dot(src,dir);let across=abs(dot(src,vec2f(-dir.y,dir.x)));
     let head=abs(along+across-.233)-.107;
     let tail=max(across-.092,abs(along+.074)-.274);
     col=mix(dark,select(ink,ivory,red),smoothstep(-.022,.023,min(tail,max(head,across-.315))));
    }
   }else if(xx>split){
    let name=idle||yy<.496;
    let action=select(tag,select(select(1.,3.,type==4.),2.,volley),dual&&telltale_bearing(k)>.5);
    let row=select(action,select(13.+type,14.,telltale_ace(k)>.5),name);
    let sy2=select(fract(yy*2.),yy,idle);
    let uv2=vec2f(((xx-split)/(1.-split)-.5)*1.075+.5,(sy2-.5)*select(.97,1.04,idle)+.5);
    let glyph=contactTells(vec2f(clamp(uv2.x,.002,.998),(row+clamp(uv2.y,.01,.99))/33.)).a;
    if(name){col=mix(dark,ivory,glyph);}
    else{col=mix(select(dark,vec3f(.45,.009,.002),red),select(ink,ivory,red),glyph);}
   }
   if(yy>.916&&xx>split&&aim>0.){
    let progress=(xx-split)/(1.-split);
    col=select(dark,select(ink,ivory,red),progress<aim&&(volley||fract(progress*5.)<.82));
   }
   // Inset edge under a black outer keyline; avoid the charge ladder.
   if(!idle&&edge>.922&&yy<.88){col=mix(dark,select(ink,ivory,red),select(.46,.88,aim>0.));}
   if(edge>.97){col=dark;}
   return vec4f(col,power*select(1.,0.,xx>.92&&yy>.68&&(xx-.92)+.24*(yy-.68)>.106));
 }
 let a=abs(q);let r=length(q);let warm=vec3f(2.1,.125,.015);let gold=vec3f(1.82,.76,.11);
 let v=select(abs(a.x-(.76-.26*aim)-a.y*.58),abs(a.x+a.y-(1.-.23*aim))*.73,seeker);
 let arrow=(1.-smoothstep(.068,.142,v))*(1.-smoothstep(.28,.49,select(a.y,min(a.x,a.y),seeker)));
 let rim=(1.-smoothstep(.15,.265,v))*step(select(a.y,min(a.x,a.y),seeker),.53);
 let ping=hit*step(abs(a.x-a.y),.116)*smoothstep(.26,.37,r)*(1.-smoothstep(.62,.78,r));
 let source=fire*max(0.,1.-r*1.69)*(.47+.53*step(min(a.x,a.y),.07));
 let gun=select(0.,1.,aim>0.||fire>0.);
 let core=select(gold,vec3f(2.1,.22,.065),red);
 let col=mix(dark,core,arrow);
 if(v<.052&&select(a.y,min(a.x,a.y),seeker)<.36){col=select(mix(core,ivory,.62),ivory,red);}
 return vec4f(mix(mix(col,vec3f(4.,.84,.07),step(.01,source)),vec3f(2.4,2.15,1.9),step(.1,ping)),power*max(max(ping,source),gun*rim*.94));
}`
