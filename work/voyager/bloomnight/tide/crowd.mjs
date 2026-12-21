// SPDX-License-Identifier: MIT
// Counts are local to the visible street. The user's saved graphics choice
// stays untouched, including during the recovery period after leaving a crowd.
export function crowdPace(compact=false){
 let level=0,avg=1/60,elapsed=0,candidate=0
 function tune(here,seconds){
  if(!Number.isFinite(seconds)||seconds<=0||seconds>.42)return level
  const dt=Math.min(seconds,.14)
  avg+=(dt-avg)*(1-Math.exp(-dt/1.55))
  const busy=compact?12:24,packed=compact?42:96
  const high=here>=(level===2?packed*.74:packed)
  const mid=here>=(level>=1?busy*.7:busy)
  const slow=avg>(level>=1?.032:.044),verySlow=avg>(level===2?.046:.065)
  const goal=high||here>=6&&verySlow?2:mid||here>=4&&slow?1:0
  if(goal!==candidate){elapsed=0;candidate=goal}
  if(goal===level){elapsed=0;return level}
  elapsed+=dt
  if(elapsed>=(goal>level?1.05:6.5)){
   level=goal;elapsed=0
  }
  return level
 }
 return {tune,get level(){return level}}
}
export const renderBudget=(tier,lite)=>tier===2?(lite?4:6):tier===1?(lite?6:9):lite?8:12
export function useRig(distance,wasFull,lite,tier,fly=false){
 const threshold=(fly?31:lite?15:21)*(tier===2?.79:tier===1?.9:1)
 return distance<=threshold+(wasFull?(fly?5:2):0)
}
