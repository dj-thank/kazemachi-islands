// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
globalThis.location={href:'https://islands.invalid/?lang=ja'}
const {orchestraBus}=await import('../work/voyager/bloomnight/score.mjs')
import {frequency} from '../work/voyager/bloomnight/duet-sound.mjs'
import {street,restoreTrip,journal} from '../work/voyager/bloomnight/street-life.mjs'
const notes=[],param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}})
const audio={
 currentTime:0,sampleRate:24000,
 createBuffer:()=>({getChannelData:()=>new Float32Array(2)}),
 createGain:()=>({gain:param(),connect(){}}),
 createDynamicsCompressor:()=>({threshold:param(),ratio:param(),attack:param(),release:param(),connect(){}}),
 createOscillator:()=>({frequency:{setValueAtTime(f){notes.push(f)},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){}})
}
globalThis.document={hidden:false}
const sound={pref:{enabled:true,effect:.5},festivalMixer:()=>({ctx:audio})}
const bus=orchestraBus(sound)
let played=0
for(let n=1;n<=500;n++){
 const pitches=street(n).melody
 notes.length=0
 bus.chromatic(pitches.map(v=>v-60))
 assert.equal(notes.length,pitches.length*5)
 pitches.forEach((m,i)=>assert(Math.abs(notes[5*i]-frequency(m))<.00001))
 played+=pitches.length
}
notes.length=0;bus.phrase([0,7])
assert(Math.abs(notes[0]-293.6648)<.0001&&Math.abs(notes[5]-587.3295)<.0001)
sound.pref.enabled=false;notes.length=0;bus.chromatic([0,1,2,18]);assert.equal(notes.length,0)
const r=[20261222,50000,6,60,61,62,63,64,65,66,67]
restoreTrip(JSON.stringify({edition:'kazemachi-lane-v1',journal:{visits:{},duets:{1:r,2:[20270230,...r.slice(1)],3:[r[0],50001,...r.slice(2)],4:[...r.slice(0,10),0],5:[r[0],r[1],32,...r.slice(3)],501:r}}}))
assert.deepEqual(journal.duets,{1:r})
restoreTrip(JSON.stringify({edition:'kazemachi-lane-v1',journal:{visits:{},duets:{1:[r[0],2,...r.slice(2)],500:r}}}))
assert.deepEqual(journal.duets,{1:r,500:r})
console.log({played,legacy:'D4/D5',mute:true,transfer:true})
