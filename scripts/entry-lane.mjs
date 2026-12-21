// SPDX-License-Identifier: MIT
// Build the offline search page without the production database or an API.
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {strict as assert} from 'node:assert'
import {districts} from '../work/footfall/studio/atlas.mjs'
import {enTown} from '../work/voyager/bloomnight/postmarks.mjs'
import {street,neighbor} from '../work/voyager/bloomnight/street-life.mjs'
import {compose,wave} from '../work/voyager/bloomnight/duet-sound.mjs'
import {volume} from '../work/voyager/bloomnight/footlights.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const stringify=v=>JSON.stringify(v).replaceAll('<','\\u003c')
const tasks=[['風車の調律','Turn the sails'],['線路をつなぐ','Switch the tracks'],['花束を仕立てる','Bind a bouquet'],['星座をなぞる','Trace the stars'],['水晶に光を通す','Light the crystals'],['旋律を弾き返す','Play it back'],['果実を受け止める','Catch the fruit'],['帆船を操る','Pilot a skyship'],['絵本を直す','Mend a book'],['船に光で返事をする','Signal a ship']]
export function buildEntrance(output){
 const towns=[null],postage=[null],regions=[null]
 for(const d of districts){
  const n=d.id+1,s=street(n),q=s.mail,volumeData=volume(n)
  assert(n===towns.length&&n===s.t&&s.stores.length===5)
  if((n-1)%10===0)regions.push([volumeData.ja[0],volumeData.en[0]])
  towns.push(['ja','en'].map((lang,i)=>{
   const z=s.stores[0][lang],person=i?q.romaji[0]:neighbor(s.guide).name
   return [i?enTown(n):d.name,z[3],z[1],z[0],tasks[(n-1)%10][i],person,q[lang][8],volumeData[lang][0],
    ...s.stores.flatMap(a=>a[lang].slice(0,3))]
  }))
  postage.push([q.stamp,'#'+s.stores[0].paint[0].toString(16).padStart(6,'0')])
 }
 assert(towns.length===501&&regions.length===51)
 // A recording and a postcard from one actual mobile playthrough.
 const played=[20261221,6276,15,68,61,76,69,74,67,74,67]
 const audio=Buffer.from(wave(compose(53,played)))
 const code='const towns='+stringify(towns)+',postage='+stringify(postage)+',regions='+stringify(regions)+';'
 const template=read(join(root,'scripts/lane-entry.html'),'utf8')
 assert(template.includes('/*DATA*/'))
 mkdirSync(join(output,'views'),{recursive:true})
 for(let t=51;t<=60;t++)for(const prefix of ['sky','lane']){
  const name=prefix+String(t).padStart(3,'0')+'.jpg'
  const picture=read(join(root,'docs','walk-'+name))
  assert(picture.length>=27000&&picture[0]===255&&picture[1]===216)
  write(join(output,'views',name),picture)
 }
 write(join(output,'views','sound-walk.wav'),audio)
 write(join(output,'views','sound-walk.png'),read(join(root,'docs/walk-sound.png')))
 write(join(output,'guide.html'),read(join(root,'scripts/lane-guide.html')))
 write(join(output,'index.html'),template.replace('/*DATA*/',()=>code))
}
