// Squadron embroidery. Existing best marks earn these retroactively.
const accent=['#ffce4e','#24f1df','#ff752f','#cbb0ff','#ff5189']
function earned(p,j){return j===0?p.rings>=1:j===1?p.grades[0]>=2:j===2?p.grades[1]>=2:j===3?p.grades[2]>=2:p.rings>=7}
function stitch(g,j,x,y,r,done){
 const c=done?accent[j]:'#68848c',dark='#0b1a2b'
 g.save();g.translate(x,y);g.scale(r/16,r/16)
 function shape(ink,...a){g.fillStyle=ink;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
 function disk(r,c){g.beginPath();g.arc(0,0,r,0,6.29);g.fillStyle=c;g.fill()}
 disk(16,dark);disk(15,c);disk(13,done?'#163453':dark)
 if(!done){g.fillStyle=c;g.fillRect(-6,-1,12,8);disk(5,c);disk(3,dark);g.fillRect(-6,-1,12,3)}else{
 let w='#fffaea'
 if(!j){disk(10,c);disk(7,dark);shape(w,-6,2,9,-8,1,7,0,1)}
 if(j===1){shape(w,-6,7,-3,-6,3,-6,6,7);shape(c,-5,-7,0,-12,5,-7);shape(c,-11,-3,-4,-5,-4,-1);shape(c,11,-3,4,-5,4,-1);g.fillStyle=c;g.fillRect(-5,0,10,3)}
 if(j===2){for(let i of [-8,-3,2])shape(i===2?w:c,-10,i,0,i+5,10,i,10,i+3,0,i+8,-10,i+3)}
 if(j===3){disk(9,c);g.translate(4,-3);disk(8,'#163453');shape(w,2,0,5,-7,8,0,1,-4,9,-4)}
 if(j===4)for(let i=0;i<5;i++){g.rotate(1.25664);shape(i===0?w:c,0,-12,4,0,-4,0)}
 }
 g.restore()
}
export function patchBar(g,p){let hint=['FLY ONE GATE','CLEAR FIRST FLIGHT','CLEAR RIVER AMBUSH','CLEAR DAWN HAMMER','FLY ALL 7 GATES']
 let n=0;for(let j=0;j<5;j++){let on=earned(p,j);stitch(g,j,24+21*j,198,9,on);if(on)n++}
 g.font='bold 12px monospace';g.fillStyle='#ffdfa4';g.textAlign='left';g.fillText(n<5?'PATCH  /  '+hint.find((s,j)=>!earned(p,j)):'ALL 5 PATCHES EARNED',124,203,193)
}
export function patchRow(g,j,y,active,p){let ink=active?'#082b2b':'#9ff4d5';g.save();g.translate(34,y+21);g.fillStyle=ink;g.strokeStyle=ink;g.lineWidth=2.4
 if(j<2){let h=j?0:1;if(earned(p,j?4:3))h=j?4:3;else if(!j&&earned(p,2))h=2
 if(earned(p,h)){stitch(g,h,0,0,15,true);g.restore();return}}
 if(!j){for(let k=0;k<3;k++)for(let s of [-1,1])g.fillRect(s*2,-8+k*6,s*(12-k*3),4)}
 else if(j===1){g.beginPath();g.arc(0,0,10,0,6.29);g.stroke();g.fillRect(-3,-2,6,4)}
 else if(j===2){for(let k=-1;k<=1;k++){g.fillRect(-11,7*k,22,2);g.fillRect((k===0?4:-7),7*k-2,5,6)}}
 else if(j===3){g.strokeRect(-10,-9,20,18);g.fillRect(-1,-8,2,17)}
 else {for(let k=0;k<5;k++){g.rotate(1.25664);g.beginPath();g.moveTo(0,-12);g.lineTo(4,2);g.lineTo(-4,2);g.fill()}}
 g.restore()
}
export function styleLine(f){let h=f.fun||{};return 'STYLE '+(h.score||0)+'  •  '+(h.bestChain>1?'BEST CHAIN ×'+h.bestChain:'NO CHAIN')+'  /  UNRANKED'}
