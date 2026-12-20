// SPDX-License-Identifier: MIT
import {connectionLost,retryConnection} from '../work/voyager/bloomnight/tide/resilience.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {humanoidRig,motionClips} from '../work/voyager/bloomnight/wardrobe/motion.mjs'
import {clockAt,weatherAt} from '../work/voyager/bloomnight/almanac/core.mjs'
import {skyprint,rose} from '../work/voyager/bloomnight/tide/skyprint.mjs'
import {presets,packPose,viewProfile,validPose} from '../work/voyager/bloomnight/tide/protocol.mjs'
import {createPresetAvatar,PRESETS} from '../work/voyager/bloomnight/wardrobe/avatars.mjs'
test('bound retries of a lost pulse and record a recovery only on success',async()=>{
 let attempts=0,restores=0
 const e=Object.assign(Error(),{code:'ECONNRESET'})
 const run=async()=>{if(++attempts===1)throw e;return 23}
 assert.equal(await retryConnection(run,()=>true,cause=>{assert.equal(cause,e);restores++},()=>0),23)
 assert.equal(attempts,2);assert.equal(restores,1)
 attempts=0
 await assert.rejects(retryConnection(async()=>{attempts++;throw new TypeError('Failed to fetch')},()=>true,()=>restores++,()=>0))
 assert.equal(attempts,3);assert.equal(restores,1)
})
test('retiring a session during backoff cancels the second write',async()=>{
 let attempts=0,checks=0
 const e=Object.assign(Error('not sent'),{name:'AbortError'})
 await assert.rejects(retryConnection(async()=>{attempts++;throw e},()=>++checks===1,()=>assert.fail('no recovery'),()=>0),{name:'AbortError'})
 assert.equal(attempts,1);assert.equal(checks,2)
})
test('throttles, error responses and invalid input never trigger a network retry',async()=>{
 for(const err of [Object.assign(new TypeError('network'),{status:429}),Object.assign(Error(),{status:503}),new TypeError('invalid pose')]){
  let n=0
  await assert.rejects(retryConnection(async()=>{n++;throw err}),err)
  assert.equal(n,1)
 }
 assert(connectionLost(new TypeError('Load failed')))
 assert(connectionLost(new TypeError('NetworkError when attempting to fetch resource.')))
})
test('both humanoid tables lower T-pose arms, wave and return to the bind pose',()=>{
 for(const carrier of ['vrm0','vrm1','mixamo']){
  const scene=new T.Group(),associations=new Map()
  const names=['leftUpperArm','leftLowerArm','leftHand','rightUpperArm','rightLowerArm','rightHand']
  const map=Object.fromEntries(names.map((key,node)=>[key,{node}]))
  const bones=names.map((x,i)=>{
   const joint=new T.Bone()
   joint.name=carrier==='mixamo'?'mixamorig'+x:'unnamed_'+i
   joint.position.set((i<3?1:-1)*(i%3?.36:.2),i%3?0:1,0)
   associations.set(joint,{nodes:i})
   return joint
  })
  for(const i of [0,3]){scene.add(bones[i]);bones[i].add(bones[i+1]);bones[i+1].add(bones[i+2])}
  const extensions=carrier==='vrm1'?{VRMC_vrm:{humanoid:{humanBones:map}}}:carrier==='vrm0'?{VRM:{humanoid:{humanBones:names.map((bone,node)=>({bone,node}))}}}:{}
  const rig=humanoidRig({scene,parser:{associations,json:{extensions}}})
  assert.equal(rig.count,4)
  assert.equal(rig.baseTurn,carrier==='vrm0'?Math.PI:0)
  const pos=i=>bones[i].getWorldPosition(new T.Vector3())
  rig.apply(0,0)
  assert(pos(2).y<.5&&pos(5).y<.5)
  for(let i=0;i<35;i++)rig.apply(i/30,1/30,{emote:'wave'})
  assert(pos(5).y>1.36&&pos(2).y<.5)
  rig.reset();assert.equal(pos(5).y,1)
 }
})
test('root-motion tracks stay inside the walker, without rewriting the source',()=>{
 const track=new T.VectorKeyframeTrack('Pelvis.position',[0,1],[0,1,0,30,1.15,70])
 const clip=new T.AnimationClip('Walk',1,[track])
 const out=motionClips({scene:new T.Group(),animations:[clip]}).walk
 assert.equal(out.tracks[0].values[3],0);assert.equal(out.tracks[0].values[5],0)
 assert(out.tracks[0].values[4]>1.1)
 assert.equal(track.values[5],70)
})
test('travellers wave outside their face, with the raised glove above the shoulder',()=>{
 for(const {id} of PRESETS.filter(p=>p.id!=='fumi')){
  const a=createPresetAvatar({preset:id},{lightweight:true})
  const torso=a.group.children[0],arm=torso.children.find(n=>n.position.x>.26&&Math.abs(n.position.y-.96)<.02)
  assert(arm)
  let closest=Infinity,highest=0
  for(let step=0;step<180;step++){
   a.update(1/60,{emote:'wave'})
   const hand=new T.Vector3(.063,-.326,.018).applyQuaternion(arm.quaternion).add(arm.position)
   const clearance=hand.distanceTo(new T.Vector3(0,1.255,0))
   closest=Math.min(closest,clearance);highest=Math.max(highest,hand.y)
  }
  a.dispose()
  assert(closest>.352,id+' glove to centre '+closest.toFixed(3))
  assert(highest>1.18)
 }
})
test('the portable wardrobe and public silhouette protocol agree on every style',()=>{
 assert.deepEqual(PRESETS.map(p=>p.id),presets)
 for(const p of PRESETS){
  const actor=createPresetAvatar({preset:p.id,color:p.color},{lightweight:true})
  const pose=packPose(500,{x:1,z:4,floor:2,yaw:0},1,actor.profile,1)
  assert(validPose(pose));assert.deepEqual(viewProfile(pose),actor.profile)
  let calls=0
  actor.group.traverse(n=>{if(n.isMesh)calls++})
  assert(calls<=9)
  actor.dispose()
 }
})
test('all 501 passport skylines and all six periods render finite, well-formed transforms',()=>{
 for(let town=0;town<=500;town++)for(const hour of [1,5,8,14,18,22]){
  const time=Date.UTC(2026,10,19)+hour*60000,clock=clockAt(time)
  const art=skyprint(clock,town,weatherAt(town,time))+rose(clock)
  assert(!/(?:--\d|NaN|undefined|Infinity)/.test(art))
 }
})
