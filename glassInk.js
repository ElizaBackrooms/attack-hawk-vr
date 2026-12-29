// Compare the actual paint commands, including animation, labels, transforms
// and compositing. No readback, no hash collisions, no time-based guesses.
export function ink(sheet,scale=1){
 const ctx=sheet.getContext('2d'),history=[]
 if(scale!==1)ctx.setTransform(scale,0,0,scale,0,0)
 let cursor=0,dirty=true
 function note(value){if(history[cursor]!==value){history[cursor]=value;dirty=true}cursor++}
 const g={commit(){
  if(dirty||cursor!==history.length){gpu.writeTexture(sheet,[0,0,0],[sheet.width,sheet.height,1]);history.length=cursor;dirty=false}
  cursor=0
 }}
 for(const key of 'arc beginPath clearRect clip closePath fill fillRect fillText lineTo moveTo rect restore rotate save stroke strokeRect strokeText translate'.split(' ')){
  g[key]=function(){note(key);note(arguments.length);for(let i=0;i<arguments.length;i++)note(arguments[i]);ctx[key].apply(ctx,arguments)}
 }
 for(const key of 'fillStyle strokeStyle lineWidth font textAlign globalAlpha lineJoin textBaseline lineCap'.split(' '))Object.defineProperty(g,key,{get(){return ctx[key]},set(v){note(key);note(v);ctx[key]=v}})
 return g
}
