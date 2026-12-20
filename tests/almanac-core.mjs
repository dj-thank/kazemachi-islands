import test from 'node:test'
import assert from 'node:assert/strict'
import {DAY_MS,PHASES,clockAt,townIdentity,townCulture,eventAt,eventsForTown,weatherAt,puzzleFor,judgePuzzle,validateCompletion,GAME_IDS} from '../work/voyager/bloomnight/almanac/core.mjs'
const epoch=Date.parse('2026-12-20T09:00:00Z')
const base=Math.floor(epoch/DAY_MS)*DAY_MS
const solution=e=>{const p=puzzleFor(e);return e.game==='garden'?p.targets:e.game==='weave'?p.turns:e.game==='lantern'?p.colours:p.sequence}
test('one absolute 24 minute clock, independent of visitor and device',()=>{
 assert.equal(DAY_MS,1440000)
 assert.equal(clockAt(base).hour,0)
 assert.equal(clockAt(base+DAY_MS).hour,0)
 assert.equal(clockAt(base+60000).hour,1)
 assert.equal(clockAt(base+DAY_MS-1).phase,'night')
 assert.equal(clockAt(-1).phase,'night')
 for(const [i,p] of PHASES.entries()){
  assert.equal(clockAt(base+p.start*60000).phase,p.id)
  if(i)assert.equal(clockAt(base+p.start*60000-1).phase,PHASES[i-1].id)
 }
 for(const bad of [NaN,Infinity,undefined,'123'])assert.throws(()=>clockAt(bad),RangeError)
})
test('JST real-day rollover, including a phase spanning midnight',()=>{
 const midnight=Date.parse('2026-12-20T15:00:00Z')
 assert.equal(clockAt(midnight-1).dayKey,'2026-12-20')
 assert.equal(clockAt(midnight).dayKey,'2026-12-21')
 const old=eventAt(500,midnight-1),next=eventsForTown(500,midnight-1).next
 assert.equal(old.endsAt,midnight)
 assert.equal(next.startsAt,midnight)
 assert.equal(next.dayKey,'2026-12-21')
 assert.notEqual(old.collectionKey,next.collectionKey)
 assert.equal(next.id,eventAt(500,midnight).id)
})
test('all 500 towns and departure harbor have exact bounded IDs and ten-town regions',()=>{
 const seen=new Set()
 for(let t=0;t<=500;t++){
  const a=townIdentity(t),c=townCulture(t)
  assert.equal(a.townId,t);assert.equal(a.region,t===0?0:Math.ceil(t/10))
  assert.equal(a.kind,t===0?10:(t-1)%10)
  seen.add(a.code)
  for(const k of ['regionName','kindName','custom','host'])assert.ok(c[k].ja&&c[k].en)
 }
 assert.equal(seen.size,501)
 assert.equal(townCulture(500).regionName.ja,'彼方')
 for(const bad of [-1,501,1.5,'1',null])assert.throws(()=>townIdentity(bad),RangeError)
})
test('every town has an active playable event and contiguous accurate forecast at every boundary',()=>{
 const ids=new Set(),games=new Set()
 for(let t=0;t<=500;t++)for(const phase of PHASES){
  const ms=base+phase.start*60000,e=eventAt(t,ms),f=eventsForTown(t,ms)
  assert.equal(e.active,true);assert.ok(e.startsAt<=ms&&ms<e.endsAt)
  assert.equal(e.phase,phase.id);assert.equal(e.id,`${e.dayKey}/${t}/${phase.id}`)
  assert.equal(f.next.startsAt,e.endsAt);assert.equal(f.next.id,eventAt(t,e.endsAt).id)
  assert.equal(judgePuzzle(e,solution(e)),true)
  assert.equal(judgePuzzle(e,[]),false)
  assert.equal(judgePuzzle(e,solution(e).map(x=>x+1)),false)
  assert.ok(GAME_IDS.includes(e.game));games.add(e.game);ids.add(e.id)
 }
 assert.equal(ids.size,501*6);assert.equal(games.size,5)
})
test('a daily program varies between real days and within the game day',()=>{
 let changed=0
 for(let t=1;t<=500;t++){
  const a=eventAt(t,epoch),b=eventAt(t,epoch+86400000)
  assert.notEqual(a.collectionKey,b.collectionKey)
  if(a.game!==b.game)changed++
  const next=eventsForTown(t,epoch).next
  assert.notEqual(a.game,next.game)
 }
 assert.ok(changed>300)
})
test('neighbours share regional weather; changes have a precise expiry',()=>{
 for(let t=1;t<=500;t+=10){
  const a=weatherAt(t,epoch)
  assert.deepEqual(a,weatherAt(t+9,epoch))
  assert.ok(a.until>epoch);assert.ok(a.windAngle>=0&&a.windAngle<360)
  assert.ok(a.intensity>0&&a.intensity<1)
 }
 assert.deepEqual(weatherAt(0,epoch),weatherAt(0,epoch))
})
test('completion validation binds town, calendar occurrence and actual puzzle',()=>{
 const e=eventAt(467,epoch),r={townId:467,eventId:e.id,startedAt:epoch,completedAt:epoch+5000,solution:solution(e)}
 const good=validateCompletion(r,epoch+5100)
 assert.equal(good.ok,true);assert.equal(good.collectionKey,`${e.dayKey}/467`)
 for(const patch of [{townId:1},{eventId:'invented'},{startedAt:Infinity},{completedAt:epoch},{completedAt:epoch+700000},{solution:[]},{solution:r.solution.map(x=>x+1)}])assert.equal(validateCompletion({...r,...patch},epoch+5100).ok,false)
 assert.equal(validateCompletion(r,epoch+200000).ok,false)
 assert.equal(validateCompletion(null,epoch).ok,false)
 assert.equal(validateCompletion(r,NaN).ok,false)
})
test('a play may finish shortly after its gathering, without reopening expired events',()=>{
 const start=base+4*60000-2000,e=eventAt(0,start),r={townId:0,eventId:e.id,startedAt:start,completedAt:start+6000,solution:solution(e)}
 assert.equal(validateCompletion(r,r.completedAt).ok,true)
 assert.equal(validateCompletion({...r,completedAt:e.endsAt+120001},e.endsAt+120001).ok,false)
})
