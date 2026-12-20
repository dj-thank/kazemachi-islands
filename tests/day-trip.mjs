// An opt-in, wall-clock 24-minute journey. Only used by the local crowd harness.
import assert from 'node:assert/strict'
import {eventAt,puzzleFor,clockAt,GAME_IDS,DAY_MS} from '../work/voyager/bloomnight/almanac/core.mjs'
import {voyageAt} from '../work/voyager/bloomnight/tide/voyage.mjs'
import {randomTicket} from '../work/voyager/bloomnight/tide/protocol.mjs'

export function dayTrip({cohort,post,ramp,pose,chart}){
 const phases=new Set(),games=new Set(),voyages=new Set(),marks=new Set()
 const actors=cohort.map(()=>randomTicket())
 const start=Date.now(),counts={solved:0,duplicates:0,lit:0,returns:0,checks:0}
 let turn=0
 async function run(){
  const observation=await chart(),total=observation.seats.reduce((n,s)=>n+s[1],0)
  assert.equal(total,cohort.length)
  const at=observation.now,c=clockAt(at),v=voyageAt(at)
  phases.add(c.phase);counts.checks++
  assert.equal(v.no,observation.cargo.no)
  // Twelve successful puzzles per wave, rotating among different players and towns.
  // A redundant submission must never award an extra stamp.
  const players=cohort.slice(80),offset=turn++*12
  await Promise.all(Array.from({length:12},async(_,k)=>{
   const a=players[(offset+k)%players.length]
   const startedAt=at-4600,e=eventAt(a.town,startedAt),p=puzzleFor(e)
   const solution={stars:p.sequence,garden:p.targets,weave:p.turns,bells:p.sequence,lantern:p.colours}[e.game]
   const receipt={townId:a.town,startedAt,completedAt:at,eventId:e.id,solution}
   const q={ticket:a.ticket,artist:actors[a.i],receipt}
   const r=(await post(a,'ring',q)).data
   const key=a.i+'/'+e.collectionKey
   assert.equal(r.added,!marks.has(key))
   marks.add(key);games.add(e.game);counts.solved++
   if(k===0){
    const other=(await post(a,'ring',q)).data
    assert.equal(other.added,false)
    counts.duplicates++
   }
  }))
  if(!voyages.has(v.no)&&v.until-Date.now()>12000){
   const crew=cohort.slice(0,50)
   const numbers=new Set()
   // Sail together and return to the street each traveller was originally in.
   await ramp(crew,async a=>{
    const saved=a.town
    a.town=v.town
    await post(a,'pulse',{ticket:a.ticket,pose:pose(a)})
    const q={ticket:a.ticket,artist:actors[a.i],town:v.town,voyage:v.no}
    const lamp=(await post(a,'send',q)).data
    assert(lamp.added);assert(!numbers.has(lamp.number))
    numbers.add(lamp.number)
    a.town=saved
    await post(a,'pulse',{ticket:a.ticket,pose:pose(a)})
    counts.returns++
   },5,36)
   const end=(await chart()).cargo
   assert.equal(end.no,v.no);assert.equal(end.n,crew.length)
   assert.equal(Math.max(...numbers),crew.length)
   counts.lit+=end.n;voyages.add(v.no)
   console.error('checked port',v.town,'lights',end.n,'phase',c.phase)
  }
 }
 function finish(){
  assert(phases.size===6&&voyages.size>=4)
  for(const g of GAME_IDS)assert(games.has(g))
  assert(Date.now()-start>=DAY_MS-3000)
  return {...counts,phases:[...phases],games:[...games],voyages:voyages.size,uniqueStamps:marks.size,ms:Date.now()-start}
 }
 return {run,finish}
}
