// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import {crowdWardrobe,createPresetAvatar,PRESETS} from '../work/voyager/bloomnight/wardrobe/avatars.mjs'

function parts(a){
 const out=[]
 a.group.updateMatrixWorld(true)
 a.group.traverse(n=>{if(n.isMesh)out.push(n)})
 return out
}
function compare(a,b,geometry=false){
 const aa=parts(a),bb=parts(b)
 assert.equal(aa.length,bb.length)
 for(const [i,mesh] of aa.entries()){
  const other=bb[i]
  let delta=0
  for(let j=0;j<16;j++)delta=Math.max(delta,Math.abs(mesh.matrixWorld.elements[j]-other.matrixWorld.elements[j]))
  assert(delta<2e-6,'joint '+i+' differs by '+delta+' for '+a.profile.preset)
  if(!geometry)continue
  for(const tag of ['position','normal','color']){
   const src=mesh.geometry.attributes[tag].array,dst=other.geometry.attributes[tag].array
   assert.equal(src.length,dst.length)
   let worst=0
   for(let k=0;k<src.length;k++)worst=Math.max(worst,Math.abs(src[k]-dst[k]))
   assert(worst<2e-6,a.profile.preset+' '+tag+' differs by '+worst)
  }
 }
}
test('all five shared looks retain precisely the same vertices, fabric, details and joints as hand-built visitors',()=>{
 const rack=crowdWardrobe()
 for(const {id}of PRESETS) {
  rack.prepare(id)
  for(const color of ['#ffcd80','#000000','#ffffff','#b63552','#1f6da4']){
   const profile={preset:id,color}
   const actual=rack.take(profile)
   const expected=createPresetAvatar(profile,{lightweight:true})
   for(const [j,mode]of ['idle','walk','jump','fly','idle','walk','idle'].entries()){
    const motion={mode,speed:.78,emote:j===4?'wave':j===6?'dance':''}
    for(let i=0;i<8;i++){
     for(const a of [actual,expected])a.update(1/40,motion)
     if(!i||i===7)compare(actual,expected,j===0&&!i)
    }
   }
   actual.group.rotation.set(.2,.1,1.3)
   actual.group.position.set(23,-1,19)
   actual.group.scale.setScalar(.5)
   actual.group.visible=false
   actual.update(.075,{mode:'fly'})
   actual.dispose()
   expected.dispose()
  }
 }
 assert.deepEqual(rack.size,{spare:5,forms:5,active:0})
 rack.close()
 assert.deepEqual(rack.size,{spare:0,forms:0,active:0})
})
test('simultaneous travellers have independent cloth and poses, including after the nearest sixteen change',()=>{
 const rack=crowdWardrobe(16)
 for(const {id}of PRESETS){
  const p={preset:id,color:'#25afd4'}
  const a=rack.take(p),b=rack.take(p,1.217)
  a.update(.03,{mode:'walk',speed:.87})
  b.update(.03,{mode:'walk',speed:.87})
  const first=parts(a),second=parts(b)
  assert(first.some((m,i)=>!m.matrixWorld.equals(second[i].matrixWorld)),id+' same step')
  assert(first.every((m,i)=>m.geometry!==second[i].geometry))
  const previous=second.map(m=>m.geometry.attributes.color.array.slice())
  a.dispose()
  const c=rack.take({...p,color:'#ff6600'})
  c.update(.06,{mode:'idle',emote:'wave'})
  a.dispose()
  assert.equal(rack.size.active,2)
  const check=parts(b)
  assert(check.every((m,i)=>m.geometry.attributes.color.array.every((v,k)=>v===previous[i][k])))
  b.dispose();c.dispose()
 }
 for(let k=0;k<40;k++){
  const group=Array.from({length:16},(_,i)=>rack.take({preset:PRESETS[(k+i)%5].id,
   color:'#'+((k*16+i)*5917%16777216).toString(16).padStart(6,'0')},i*.2))
  assert.equal(new Set(group.map(f=>f.group)).size,16)
  for(const a of group){a.update(.03,{mode:'walk'});a.dispose()}
  assert.deepEqual(rack.size,{spare:16,forms:5,active:0})
 }
 rack.close()
})
