// Kestrel afterburn • two painted cels at the strip's native resolution.
const w=162,h=61,sky=new OffscreenCanvas(w,h),hawk=new OffscreenCanvas(82,49)
let g=sky.getContext('2d'),prev=-1
function poly(c,...a){g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
function bar(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function fade(a,b,...stops){let r=g.createLinearGradient(0,a,0,b);stops.forEach((s,i)=>r.addColorStop(i/(stops.length-1),s));return r}
const black='#070e20',iron='#18243e',edge='#ffb947',hot='#fff7a4',steel='#457797',aqua='#72ffff'
bar(fade(0,43,'#313799','#ea3272','#ff661e','#ffcb40','#fff2aa'),0,0,w,h)
let glow=g.createRadialGradient(113,29,16,113,29,38);glow.addColorStop(0,'#ffec4d');glow.addColorStop(1,'#ff632000');bar(glow,70,0,92,h)
g.beginPath();g.arc(113,29,20,0,7);g.fillStyle=fade(8,41,'#ffffeb','#ffff8e');g.fill()
for(let i=1;i<=20;i++){
 let x=i*47%169,y=i*13%27,len=11+i*23%22
 poly(y<12?'#521c6dc0':'#ff553a97',x,y,x+len*.4,y-2,x+len,y-3,x+len*.8,y-2,x+len*1.3,y-2)
 bar('#ffaa55',x+3,y+1,len*.6,1)
}
for(let l=0;l<3;l++)for(let x=0;x<w;x++){
 let y=40+l*7-6*Math.abs(Math.sin(x*.097+l*4))-4*Math.sin(x*.37)*Math.sin(x*.12)
 bar(['#ff7641','#cc3348','#5e2150'][l],x,Math.floor(y),1,h)
}
for(let j=0;j<26;j++){let x=70+j*4,y=46+(j*43%10);bar(iron,x,y,3+j%3,16);bar(edge,x+1,y+2,1,1);bar('#ff5030',x+1,y+4,2,1)}
for(let x of [97,152]){poly(black,x-3,61,x,37,x+3,61);bar(black,x-4,42,9,1);bar('#ff3648',x,37,1,1)}
bar(black,0,58,w,3)
// Night side, behind the wordmark. Keep the VR badge clear to x=89.
let veil=g.createLinearGradient(49,0,93,0);veil.addColorStop(0,'#071326');veil.addColorStop(.65,'#111132e8');veil.addColorStop(1,'#32115100');bar(veil,0,0,94,h)
for(let i=0;i<13;i++)poly('#8c55ff20',0,61-i*5,0,57-i*5,86,49-i*5)
// Nose low, near wing high, tail into the sun. Hub at (35,9).
g=hawk.getContext('2d')
poly(black,40,21,67,13,72,5,76,4,74,15,71,17,43,29)
poly('#6b6583',46,20,68,13,72,6,74,6,70,15,51,21)
bar(edge,72,5,4,1);bar(black,65,15,16,2);bar(black,60,20,2,6);bar(black,59,24,4,4)
poly(black,28,29,5,30,1,33,19,36,29,35);bar(black,5,32,6,7);bar('#ec5026',5,32,5,2)
bar(black,33,8,4,10);bar(black,30,8,10,3);bar(steel,31,8,7,1)
poly(black,9,32,15,25,25,15,34,13,46,14,54,19,52,26,39,35,26,40,13,40,9,37)
poly(steel,10,32,25,15,34,13,46,14,51,18,31,17,20,31)
poly(iron,16,29,28,15,37,16,34,28,23,35,13,35)
poly(fade(16,30,'#105384','#1ddbff','#e9ffff'),13,30,22,20,26,21,21,29)
poly('#ecffff',13,30,22,20,24,20,17,29)
poly('#0d426a',23,29,28,21,32,21,31,26);poly(aqua,23,29,28,21,29,21,26,28)
poly(aqua,24,19,27,16,33,16,32,19)
poly(steel,9,33,14,30,21,30,18,34);bar(black,11,34,6,5);bar('#ff402e',12,34,3,2)
poly('#363854',34,22,38,16,52,16,56,20,49,23,40,25);poly(edge,36,19,39,15,52,16,54,18,40,17)
bar(black,35,19,6,5);bar(steel,36,19,1,4);bar(steel,38,19,1,4)
poly(black,31,26,65,21,68,24,35,32);poly(steel,31,26,65,21,68,22,36,28)
for(let x of [39,53]){let y=x===39?30:27;poly(black,x-4,y-2,x+9,y-5,x+12,y,x+10,y+2,x-3,y+5);bar('#e05628',x+4,y-4,2,6);bar(steel,x-4,y-3,8,8);bar(black,x-3,y-2,6,6);for(let n=0;n<4;n++)bar('#ff8443',x-2+3*(n%2),y-1+3*(n>>1),1,1)}
bar(black,19,39,6,5);bar(black,7,43,16,2);bar(black,27,36,2,9);bar(black,26,42,5,6);bar(steel,26,43,1,3)
export function titleArt(out){
 let tick=me.reduceMotion?7:Math.floor(time.now*12);if(tick===prev)return false
 prev=tick;g=out.getContext('2d');g.drawImage(sky,0,0)
 let t=tick/12,x=83+Math.round(3*Math.sin(.82*t)),y=5+Math.round(2*Math.cos(1.68*t))
 // Festival balloons behind the rotor, stepped silk gores and brass baskets.
 for(let [bx,by,r,c] of [[91,12,7,'#fb3058'],[146,30,5,'#13ebda'],[134,9,3,'#ff932f']]){
  let u=bx+Math.round(2*Math.sin(.8*t+bx)),v=by+Math.round(2*Math.cos(.94*t+bx))
  for(let k=-r;k<=r+2;k++){let d=Math.max(1,Math.round(Math.sqrt(Math.max(0,r*r-k*k*.77))));bar(black,u-d-1,v+k,2*d+3,1);bar(c,u-d,v+k,2*d+1,1);let z=Math.round(.34*d);bar(hot,u-z,v+k,2*z+1,1)}
  bar(black,u-1,v+r+4,3,2)
 }
 // Flares fan out behind the wing.
 for(let i=0;i<3;i++){
  let a=(t+1.4-i*.31)%4;if(a>2)continue
  let u=Math.round(x+45+19*a),v=Math.round(y+19-(15-i*7)*a+5*a*a)
  poly('#fff2bbab',x+45,y+19,u,v-1,u,v+1);bar('#ff5933ab',u-2,v-2,5,5);bar('#fff',u-1,v-1,3,3)
 }
 g.drawImage(hawk,x,y);g.save();g.translate(x+35,y+8)
 let n=Math.sin(t*11)*42,m=Math.cos(t*11)*3
 poly('#19153388',-46,6,24,-6,45,-6,-20,5)
 for(let s of [-1,1])poly(black,0,0,s*n,s*m-s*n*.13,s*n+4,s*m-s*n*.13+1,0,2)
 g.translate(38,5);g.rotate(tick*1.19);bar(black,-6,0,12,1);bar(black,0,-6,1,12);g.restore()
 if(tick%14<4){bar('#ff3226',x+71,y+4,5,2);bar(hot,x+73,y+4,2,1)}
 bar(aqua,x+65,y+22,2,1)
 gpu.writeTexture(out,[0,0,0],[w,h,1]);return true
}
