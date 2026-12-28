// Illustrated ground school: choices never write to either score ledger.
export const drills=[
 ['Orange gates','FREE FLIGHT','Match the gate height. Fly through.','Seven gates, any order. +250 each.','Land home to log your time.','After gate seven, where next?','HOME PAD','ANOTHER LAP',0,'Home logs it. Gates 1 & 7 earn patches.'],
 ['Range day','FREE FLIGHT','Fire on range targets. No return fire.','Two extra pads refill your stores.','Land home to save your best score.','Low on rockets mid-run?','SHOOT A BALLOON','LAND ON A SERVICE PAD',1,'Service pads refill. Balloons are scenery.'],
 ['Stunt rings','CAMPAIGN','Two optional hoops off each route.','Thread one for +150 style.','Centre +100. Speed 34 m/s up: +50.','Fast and centred earns…','150 STYLE','300 STYLE',1,'Both bonuses stack. Rank stays separate.'],
 ['Rescue hover','CAMPAIGN','Get within 20 m of RESCUE.','Slow below 9 m/s. Hold for 2.5 s.','Watch the rescue meter fill.','How do you finish a pickup?','HOLD CLOSE AND SLOW','DASH THROUGH',0,'Hold for rescue. Fly through supply.'],
 ['Supply drop','CAMPAIGN','Running low? Watch for SUPPLY.','Line up and cross the marked hoop.','It adds ammo and flares up to cap.','Which marker tops up ammo?','RESCUE','SUPPLY',1,'Supply is optional, like rescue.'],
 ['Chain reaction','COMBAT','Drop two enemies within 6 seconds.','Each kill resets the six-second clock.','Civilian hits end the streak.','Second kill after 5 s?','CHAIN ×2   /   +50 STYLE','CHAIN EXPIRED',0,'Next: +75, then +100. Style only.'],
 ['Patch run','FIELD PATCHES','Chain two kills for Hot Pair.','Get three in a row for Triple.','Debrief saves patches even on loss.','Do patches raise mission rank?','YES, ONE GRADE','NO, COLLECT ONLY',1,'Check Flight Log → Event Patches.'],
 ['Wild cards','FIELD PATCHES','Rescue earns Lifeline. Supply: Runner.','Face a gust for Storm Rider.','Counterstrike: beat the ambush.','What earns Ace Breaker?','DOWN VIPER ACE','FLY A STUNT RING',0,'Stunt rings pay style, not Ace Breaker.']]
export function card(g,j,choice){let [title,zone,a,b,c,q,,,right,why]=drills[j],mint='#85ffe3',gold='#ffd362',white='#fff3cf',dark='#0c1f37',ok=choice===right
 function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function txt(s,x,y,n,col){g.fillStyle=col;g.textAlign='left';g.font='bold '+n+'px monospace';g.fillText(s,x,y,296)}
 box(6,10,324,440,dark);txt(zone+'   /   '+(j+1)+' OF '+drills.length,20,32,14,mint);txt(title,19,62,25,white)
 let sky=g.createLinearGradient(0,71,0,157);sky.addColorStop(0,'#542783');sky.addColorStop(.63,'#fc5473');sky.addColorStop(1,gold);box(16,71,304,86,sky)
 function disk(x,y,r,col){g.beginPath();g.arc(x,y,r,0,6.29);g.fillStyle=col;g.fill()}
 disk(270,117,24,gold);for(let k=0;k<76;k++){let h=Math.floor(14+8*Math.sin(k*.24)+4*Math.sin(k*.58));box(16+k*4,157-h,4,h,'#372555');box(16+k*4,155-h/3,4,h/3+2,'#142442')}
 for(let k=0;k<3;k++){let x=115+k*72,y=115;box(x-55,y,45,2,white)
 if(j>=6){g.save();g.translate(x,y);g.rotate(.7854);box(-17,-17,34,34,dark);box(-14,-14,28,28,k===1?mint:gold);box(-11,-11,22,22,dark);g.restore();for(let i=0;i<=k;i++)box(x-k*5+i*10-2,y-7,4,14,white)}else if(j===5||j===1){disk(x,y,19,dark);for(let n=3;n;n--)disk(x,y,n*5,n%2?gold:dark);if(j===5)txt('×'+(k+1),x-8,97,12,white)}else if(j===3||j===4){disk(x,y,21,dark);if(j===3){box(x-12,y-4,24,8,mint);box(x-4,y-12,8,24,mint)}else{box(x-12,y-9,24,18,gold);box(x-3,y-9,6,18,dark)}}else{for(let n=0;n<16;n++){g.beginPath();g.arc(x,y,26-k*5,n*.393,n*.393+.35);g.strokeStyle=n%2?(j?mint:'#ff8a15'):white;g.lineWidth=5;g.stroke()}}}
 box(37,110,26,11,dark);box(23,108,22,4,dark);box(23,103,4,8,dark);box(48,105,3,7,dark);box(31,104,37,2,dark);box(55,112,6,4,mint)
 ;[a,b,c].forEach((s,i)=>txt(s,19,181+i*22,15,white));box(16,239,304,44,'#193650');txt(choice<0?q:ok?'CORRECT':'TRY AGAIN   /   '+q,21,choice<0?266:256,choice<0?16:13,ok?mint:gold);if(choice>=0)txt(ok?why:drills[j][2],21,275,13,white)
}
export function board(g,p){
 const mint='#93ffcf',gold='#ffd263',ink='#091b24',pins=p.fieldPins||0
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function line(s,x,y,n,col,w=295){g.textAlign='left';g.fillStyle=col;g.font='bold '+n+'px monospace';g.fillText(s,x,y,w)}
 box(6,10,324,440,ink);line('FIELD SCHOOL',17,37,22,mint);line('PATCHES '+(pins.toString(2).split('1').length-1)+'/7',211,36,15,gold)
 line('Chain best ×'+(p.chainRecord||0)+'   /   Style only',18,59,15,'#fff4df')
 ;['Hot Pair','Triple','Storm Rider','Counterstrike','Ace Breaker','Lifeline','Runner'].forEach((name,i)=>{
 let y=68+i*23,got=pins&(1<<i),c=got?gold:'#a5bec8';box(16,y,304,21,got?'#363027':'#13323c');line(got?'★':'◇',21,y+16,15,c);line(name,41,y+16,14,c);line(['Chain 2 kills','Chain 3 kills','Ride out a gust','Beat the ambush','Down Viper Ace','Rescue a pilot','Collect supplies'][i],166,y+16,14,'#fff4df',149)})
}
export function swatch(g,mode,y,c){
 g.save();g.fillStyle=c;g.textAlign='left';g.font='bold 14px monospace';g.fillText('GRAPHICS',21,y+20);g.fillText(['PS1','PS1 SOFT','DREAMCAST','PS2'][mode],100,y+20);g.font='bold 13px monospace';g.fillText(['Pixel wobble','Mild wobble','Filtered','Full color'][mode],190,y+20,100);g.fillText('›',303,y+20);g.restore()
}
