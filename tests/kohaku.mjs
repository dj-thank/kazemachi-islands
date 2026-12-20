// SPDX-License-Identifier: MIT
import {paintPilot,baseCoat,dyeCopy} from '../work/voyager/bloomnight/wardrobe/coat.mjs'
import {makeKohaku} from '../atelier/kohaku.mjs'
import {wrapImported} from '../work/voyager/bloomnight/wardrobe/avatars.mjs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Group,Vector3,Matrix4} from 'three'
import assert from 'node:assert/strict'
import test from 'node:test'
test('the coat dye changes only the chosen areas, downloads as worn and can return to the original',async()=>{
 const {binary}=await makeKohaku()
 const original=binary.slice(0),gltf=new GLTFLoader()
 const worn=await gltf.parseAsync(binary,'')
 function colours(g){
  let value
  g.scene.traverse(n=>{if(n.isSkinnedMesh)value=n.geometry.getAttribute('color')})
  return value.data?.array||value.array
 }
 const base=colours(worn).slice()
 assert.deepEqual(dyeCopy(binary,baseCoat),binary)
 for(const hue of ['#b63552','#d48d24','#5164b4','#594075','#ffffff','#000000','#128286']){
  paintPilot(worn.scene,hue)
  const variant=dyeCopy(binary,hue)
  const downloaded=await gltf.parseAsync(variant,'')
  assert.deepEqual(colours(worn),colours(downloaded))
  const changed=colours(worn).reduce((count,n,i)=>count+(n!==base[i]),0)
  if(hue===baseCoat)assert.equal(changed,0)
  else assert(changed>1000&&changed<base.length/2)
  assert.deepEqual(binary,original)
 }
})
test('a wearable VRM keeps at least one sole on the street, including turns, greetings and landings',async()=>{
 const {binary,check}=await makeKohaku()
 assert(check.vrm&&check.triangles<48000)
 const g=await new GLTFLoader().parseAsync(binary,'')
 const avatar=wrapImported(g)
 const parent=new Group()
 parent.position.set(890,15,-574)
 parent.rotation.y=1.17
 parent.add(avatar.group)
 let mesh
 avatar.group.traverse(n=>{if(n.isSkinnedMesh)mesh=n})
 const skeleton=mesh.skeleton.bones
 const skin=mesh.geometry.attributes.skinIndex
 const sole=[],glove=[]
 for(let i=0;i<skin.count;i++){
  const name=skeleton[skin.getX(i)].name
  if(/Foot$/.test(name))sole.push(i)
  if(name==='rightHand')glove.push(i)
 }
 assert(sole.length>100&&glove.length>60)
 let low=Infinity,high=-Infinity,head=Infinity,aloft=0
 const v=new Vector3(),back=new Matrix4(),local=new Matrix4()
 const liftTo=(n,r)=>mesh.getVertexPosition(n,v).applyMatrix4(r)
 for(const [mode,emote,steps] of [['idle',null,30],['walk',null,130],['fly',null,80],['walk',null,80],['idle','wave',120],['idle','dance',115]]){
  for(let i=0;i<steps;i++){
   avatar.group.position.set(25+i/5,Math.sin(i*.001),-36)
   avatar.group.rotation.y=.025*i
   avatar.setTurn(Math.trunc(i/40)*Math.PI/2)
   avatar.update(1/30,{mode,speed:1,emote})
   parent.updateMatrixWorld(true)
   back.copy(avatar.group.matrixWorld).invert().multiply(mesh.matrixWorld)
   let lower=Infinity
   for(const n of sole)lower=Math.min(lower,liftTo(n,back).y)
   if(mode==='fly')aloft=Math.max(aloft,lower)
   else{low=Math.min(low,lower);high=Math.max(high,lower)}
   if(emote==='wave'){
    local.copy(g.scene.matrixWorld).invert().multiply(mesh.matrixWorld)
    for(const n of glove){
     liftTo(n,local)
     head=Math.min(head,Math.hypot(v.x/.327,(v.y-1.325)/.288,(v.z-.015)/.307))
    }
   }
  }
 }
 console.log('Kohaku street height [m]',low,high,'flight [m]',aloft,'head clearance ratio',head)
 avatar.dispose()
 assert(aloft>.07)
 assert(low>-.003&&high<.003)
 assert(head>1)
})
