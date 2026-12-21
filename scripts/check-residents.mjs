// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {world,read,towns,lookup,model} from './resident.mjs'
import {look,describe} from '../world/performers.mjs'
const registry=new Map(),crew=read('gatherings.json'),routes=read('routes.json')
const models=new Set(read('models.json').map(x=>x.file))
const jobs=read('occupations.json'),dilemmas=read('dilemmas.json')
const fmt=(i,n)=>String(i).padStart(n,'0')
const roles=read('cast.json').roles
assert.equal(models.size,210)
assert.equal(roles.length,19)
assert.equal(crew.length,8337)
assert.equal(routes.length,684)
assert.equal(towns.length,501)
for(const role of roles)assert(models.has('Models/'+role.key+'.glb'))
const rails=new Map(routes.map(r=>[r.id,r]))
assert.equal(rails.size,684)
let sheets=0,stock=0
for(const [i,t] of towns.entries()){
 assert.equal(t.id,i)
 assert.equal(t.path,'people/'+fmt(i,3)+'/')
 assert.equal(t.first,registry.size+1)
 assert.equal(t.cast_count,t.last-t.first+1)
 assert.equal(t.sheets,Math.ceil(t.cast_count/64))
 const md=readFileSync(join(world,t.path,'README.md'),'utf8')
 for(const edge of t.routes){
  const route=rails.get(edge)
  assert(route&&(route.a===i||route.b===i))
  const dest=towns[route.a===i?route.b:route.a]
  assert(dest.routes.includes(edge)&&md.includes('../'+fmt(dest.id,3)+'/README.md'))
 }
 for(let s=1;s<=t.sheets;s++){
  const key=fmt(s,2),base=t.path+key
  const picture=readFileSync(join(world,base+'.webp'))
  assert.equal(picture.toString('ascii',8,12),'WEBP')
  const text=readFileSync(join(world,base+'.json'),'utf8')
  const people=JSON.parse(text),lines=text.split('\n')
  assert.equal(people.length,Math.min(64,t.last-registry.size))
  assert(md.includes(']('+key+'.webp)'))
  sheets++
  let line=2
  for(const [k,p] of people.entries()){
   const n=registry.size+1,id='KZ-'+fmt(n,5)
   assert.equal(p.id,id)
   assert.equal(p.profile['住民番号'],id)
   assert.equal(Object.keys(p.profile).length,52)
   assert.equal(p.name,p.profile['名前'])
   assert.equal(p.town,i)
   assert.equal(p.profile['今の街'],t.name)
   assert.equal(p.profile['出身の街'],towns[p.origin].name)
   assert.equal(p.profile['近所の人の番号'],p.neighbour)
   assert.equal(p.profile['友人の番号'],p.friend)
   assert.equal(p.profile['寄合番号'],crew[p.crew-1]['寄合番号'])
   assert(crew[p.crew-1]['参加者と番号'].includes(p.id))
   assert(jobs[p.work]&&dilemmas[p.dilemma])
   const l=look(id)
   assert.deepEqual(describe(l),p.rig.desc,id)
   assert.deepEqual([l.shape,l.skin,l.outfit,l.pin,l.side,Boolean(l.eyewear)],[p.rig.shape,p.rig.skin,p.rig.cloth,p.rig.pin,p.rig.side,p.rig.glasses],id)
   assert.deepEqual(p.portrait,{file:key+'.webp',column:k%8+1,row:Math.floor(k/8)+1})
   for(const item of Object.values(p.models))if(item)assert(models.has(item),id+' '+item)
   if(p.models.character){
    stock++
    assert.equal(p.models.character,'Models/'+id+'.glb')
   }
   assert.equal(lines[line-1],'  {')
   const end=lines.findIndex((row,index)=>index>=line&&/^  },?$/.test(row))+1
   assert(end>line&&md.includes('['+id+']('+key+'.json#L'+line+'-L'+end+')'))
   line=end+1
   registry.set(id,[p.name,p.neighbour,p.friend,p.profile['近所の人'],p.profile['友人']])
  }
 }
 assert.equal(registry.size,t.last)
 assert.equal(registry.get('KZ-'+fmt(t.guide,5))[0],t.guide_name)
}
assert.equal(registry.size,50000)
assert.equal(stock,12)
for(const [id,[,near,friend,nearName,friendName]] of registry){
 assert.equal(registry.get(near)?.[1],id)
 assert.equal(registry.get(friend)?.[2],id)
 assert.equal(registry.get(near)[0],nearName)
 assert.equal(registry.get(friend)[0],friendName)
}
for(const bad of ['KZ-00000','KZ-50001','KZ-001','foo'])assert.throws(()=>lookup(bad))
const variants=new Set()
for(const i of [3266,1,50000,...Array.from({length:90},(_,j)=>j+1)]){
 const id='KZ-'+fmt(i,5),p=lookup(id)
 if(variants.has(p.rig.shape)&&i<50000)continue
 const b=await model(id)
 assert.equal(b.toString('ascii',0,4),'glTF')
 assert.equal(b.readUInt32LE(8),b.length)
 const gltf=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
 assert(gltf.nodes.some(n=>n.extras?.identity===id))
 assert(gltf.animations.some(a=>a.name==='Greeting'))
 variants.add(p.rig.shape)
}
assert.equal(variants.size,30)
console.log({residents:registry.size,relations:registry.size*2,towns:towns.length,sheets,stock,shapesExported:variants.size,models:models.size})
