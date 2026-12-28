export const schema={won:'bool',lost:'bool',river:'bool',viper:'bool',gates:'bool',ace:'bool'}
export function step(t){
 if(!t.walk||!t.pilot)return
 const p=t.pilot,r=t.record
 function earn(name){if(!r[name]){r[name]=true;spawn({award:{name},player:t.player})}}
 if(p.downed)earn('lost')
 if(t.verdict)t.verdict=0
 if(p.grades[0]>=2)earn('won')
 if(p.grades[1]>=2)earn('river')
 if(p.grades[2]>=2)earn('viper')
 if(p.rings>=7)earn('gates')
 if(Math.max(p.grades[0],p.grades[1],p.grades[2])>=5)earn('ace')
}
