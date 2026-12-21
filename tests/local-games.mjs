import assert from 'node:assert/strict'
import {houseBook,portalBook} from '../work/voyager/bloomnight/quarter-book.mjs'
import {contraption} from '../work/voyager/bloomnight/street-puzzle.mjs'
assert.equal(new Set(houseBook.slice(1).map(a=>a.ja[0])).size,500)
assert.equal(portalBook.filter(Boolean).length,50)
for(let n=1;n<=500;n++){
 for(let d=1;d<=31;d++){
  const q=contraption(houseBook[n].rule,n,20261200+d)
  for(let i=0;i<90&&!q.won;i++)q.play(q.hint())
  assert(q.won,n+' '+d)
 }
}
console.log('Solved 15500 daily boards')
