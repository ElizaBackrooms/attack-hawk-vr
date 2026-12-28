// A menu-only dry run. No live sortie, weapons, timer or pilot records here.
let stage=0,since=0,wait=0,heldAt=null,swapped=false,done=0,practice=0,preflight=false,device=-1,progress=0
const titles=['Climb','Fly forward','Cannon','Rockets','Pause']
const inputs=[['LEFT STICK ↑','RIGHT STICK ↑','RIGHT TRIGGER','A  →  LEFT TRIGGER','HOLD LEFT STICK CLICK'],['HOLD LIFT','PUSH STICK ↑','HOLD GUN','SWAP  →  RKT','TAP OPS'],['HOLD SPACE','HOLD W','LEFT CLICK','C  →  RIGHT CLICK','P OR ESC']]
const tips=['Release to hold altitude.','Release to slow down.','Short bursts keep the gun cool.','Swap from MSL, then fire.','Resume returns you to flight.']
export function startLesson(first){preflight=first;stage=done=practice=wait=progress=0;since=time.now;heldAt=null;swapped=false;device=-1}
export function lesson(f,i,t,row,leave,back,click){
 const mode=f.vr?0:pointer.touch?1:2,now=time.now
 if(mode!==device){since=now;device=mode;heldAt=null}
 if(wait&&now>=wait){stage++;since=now;wait=0;heldAt=null;progress=0;click();if(stage===5&&done===5)t.pilot.briefed=true}
 if(stage===5){row(preflight?'CONTINUE':'BACK TO GUIDE',leave);row('PRACTISE AGAIN',()=>startLesson(preflight));if(preflight)row('BACK TO TITLE',back);return 'end'+practice+mode}
 let age=now-since
 const mark=()=>{if(wait||age<.23)return;practice|=1<<stage;done++;wait=now+.55;click()}
 const swap=()=>{if(!wait&&!swapped){swapped=true;click()}}
 if(!wait&&age>.23){
  if(stage===3&&i.cycle)swap()
  let held=[i.lift>.25,i.pitch>.25,(i.fire||i.rightTrigger),swapped&&(i.ord||i.leftTrigger),mode===0?i.centerDown||i.pauseDown:i.pause][stage]
  if(held){if(heldAt==null)heldAt=now}else heldAt=null
  progress=held?Math.min(1,(now-heldAt)/(stage===4?.8:.22)):0
  if(held&&(stage===4&&mode!==0||stage===2||stage===3||progress>=1))mark()
  if(!wait&&age>=4){wait=now+.4}
 }
 if(mode===1){let label=['▲   LIFT','↑   STICK FORWARD','●   GUN',swapped?'◆   RKT':'⇄   SWAP','Ⅱ   OPS'][stage];row(label,stage===3&&!swapped?swap:mark)}
 row(preflight?'SKIP LESSON  /  FLY NOW':'BACK TO GUIDE',leave);if(preflight&&mode!==0)row('BACK TO TITLE',back)
 return [stage,mode,swapped,!!wait,Math.floor(progress*10),Math.floor(age*(me.reduceMotion?1:12))].join(':')
}
export function lessonArt(g){
 let cream='#fff2d0',gold='#ffc465',mint='#92f7c6',dim='#9cb6ae',black='#081e20',complete=stage===5
 function b(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function type(s,x,y,n,c=cream,a='center',w=295){g.fillStyle=c;g.font='bold '+n+'px monospace';g.textAlign=a;g.fillText(s,x,y,w)}
 b(8,12,320,59,'#071917');type(complete?(done===5?'FLIGHT CHECK  /  COMPLETE':'FLIGHT CHECK  /  REVIEW'):'DRY RUN  /  '+(stage+1)+' OF 5',18,31,14,mint,'left');type(['QUEST','TOUCH','DESKTOP'][device],316,31,13,gold,'right')
 for(let j=0;j<5;j++)b(18+j*61,41,56,4,j<stage?mint:stage===j?gold:'#405d54')
 if(complete){type(done+' practised  /  '+(5-done)+' shown',168,76,19);for(let j=0;j<5;j++){let y=91+j*34;b(16,y,304,31,'#123530');b(16,y,4,31,practice&1<<j?mint:gold);type(titles[j],26,y+21,13,cream,'left');type(inputs[device][j],312,y+21,14,practice&1<<j?mint:gold,'right',166)}return}
 const age=time.now-since,phase=me.reduceMotion?.68:(age%2)/2,p=phase*Math.PI*2,rocket=stage===3,fire=stage===2||rocket,passed=!!(practice&1<<stage)
 type(titles[stage],17,72,23,cream,'left');type(wait?passed?'GOOD':'DEMO':'AUTO '+Math.max(1,Math.ceil(4-age))+'s',316,71,14,passed?mint:gold,'right')
 // Five small flight diagrams, inked on a moving range grid.
 g.save();g.beginPath();g.rect(16,82,304,104);g.clip();b(16,82,304,104,'#193e40');b(16,149,304,39,'#22463d')
 for(let k=0;k<14;k++){let x=16+k*25-(stage===1?phase*25:0);b(x,82,1,104,'#32544d');b(x,166,12,3,'#809e78')}
 for(let k=0;k<5;k++)b(16,89+k*22,304,1,'#365851')
 let x=stage===1?71+phase*135:stage===0?157:91,y=stage===0?150-42*(.5-.5*Math.cos(p)):124
 b(x-27,y-3,48,13,mint);b(x+11,y,17,10,cream);b(x+12,y+1,9,6,black);b(x-60,y-5,46,5,mint);b(x-61,y-15,6,13,gold);b(x-65,y-12,15,3,cream);b(x-8,y-11,5,10,cream);let span=16+30*Math.abs(Math.cos(p*3));b(x-6-span,y-13,2*span,3,cream);b(x-14,y+10,3,5,cream);b(x+12,y+10,3,5,cream);b(x-21,y+15,46,3,gold)
 if(stage<2){if(stage===0){b(227,109,5,30,gold);for(let k=0;k<10;k++)b(227-k,108+k,5+2*k,2,gold)}else{b(240,122,42,5,gold);for(let k=0;k<11;k++)b(274+k,113+k,3,23-k*2,gold)}}
 if(fire){for(let d of [-1,1]){b(273+d*12,116,3,27,gold);b(268,129+d*12,14,3,gold)}if(rocket){let u=122+Math.min(1,phase*1.36)*149;b(u-32,130,31,3,dim);b(u-15,128,10,6,gold);b(u-6,127,14,8,cream)}else for(let j=0;j<3;j++)b(125+((phase*3+j/3)%1)*132,128+j*2,14,2,gold);if(phase>.76)for(let j=0;j<8;j++)b(272+Math.cos(j*.785)*21,130+Math.sin(j*.785)*21,5,4,cream)}
 if(stage===4){for(let j of [204,227])b(j,106,12,40,gold);b(176,157,96,5,black);b(176,157,96*(progress||Math.min(1,phase*1.8)),5,mint)}
 g.restore();let instruction=rocket&&swapped?['LEFT TRIGGER','TAP RKT','RIGHT CLICK'][device]:inputs[device][stage]
 type(passed?'✓  '+instruction:instruction,168,213,21,passed?mint:gold);type(rocket&&swapped?'RKT selected. Fire now.':tips[stage],168,237,15)
 b(19,254,298,4,'#32534b');b(19,254,Math.min(298,298*(progress||age/4)),4,progress?mint:gold)
 if(device!==1){type(device===0?rocket?'Practise with A  /  B back':'Try it now  /  A skips  •  B back':'Try it now  /  Enter skips',168,284,14,dim)}
}
