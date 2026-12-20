// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {airspace,airmail,formation,pairedArc} from '../work/voyager/bloomnight/tide/air-traffic.mjs'
import {sighting} from '../work/voyager/bloomnight/tide/sky-compass.mjs'
import {validPose} from '../work/voyager/bloomnight/tide/protocol.mjs'

const vec=(...a)=>new T.Vector3(...a),up=vec(0,1,0)
const look={preset:'kohaku',color:'#b63552'}
function site(id){
 const rot=id===-1?0:(id*.149)%6,s=id===-1?1:.43+id%9/10
 const origin=id===-1?vec():vec(Math.cos(id)*1112,id%5*18,Math.sin(id)*1112)
 return {id,rot,s,local:p=>p.clone().sub(origin).applyAxisAngle(up,-rot).divideScalar(s),
  place:p=>p.clone().multiplyScalar(s).applyAxisAngle(up,rot).add(origin),origin}
}
const onFoot=()=>({world:site(22),runner:{p:{x:-53.25,z:36.54,pitch:0,yaw:2.3,floor:.03,jump:0,speed:0}}})
const sky=(w,pos,yaw)=>({over:()=>w,nearest:()=>w,options:{position:pos,yaw,pitch:0}})
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
test('all 501 airspaces round trip a rotating pilot without writing the saved footstep',()=>{
 const a=onFoot(),before={...a.runner.p}
 for(let t=0;t<=500;t++){
  const w=site(t-1),yaw=t*.201
  a.air=sky(w,w.place(vec(21.8,137.323,-17.111)),yaw)
  const {world,pose:p}=airspace()(a,23,look,3,1)
  assert(validPose(p));assert.equal(world.id,t-1)
  assert.equal(p[0],t);assert.equal(p[5],3)
  assert.equal(p[6],4);assert.equal(p[7],0xb63552);assert.equal(p[8],3)
  const q=world.place(vec(p[1]/100,p[2]/100,p[3]/100))
  assert(q.distanceTo(a.air.options.position)<.012)
  assert(Math.abs(wrap(p[4]/100-w.rot-yaw))<=.00501)
 }
 assert.deepEqual(a.runner.p,before)
})
test('a noisy border does not shuttle the group or swap in a stale ground point',()=>{
 const a=onFoot(),w=site(499),run=airspace()
 const at=n=>run(a,23,look,0,n).pose
 assert.deepEqual(at(0).slice(0,6),[23,-5325,3,3654,230,0])
 a.air=sky(a.world,a.world.place(vec(21,41,15)),.39)
 assert.equal(at(500)[2],4100)
 a.air.over=()=>w
 assert.equal(at(650)[0],23)
 a.air.over=()=>a.world
 assert.equal(at(880)[0],23)
 a.air=sky(w,w.place(vec(4,68,3)),1.8)
 assert.equal(at(900)[0],23)
 assert.equal(at(1200)[0],23)
 assert.deepEqual(at(1300).slice(0,4),[500,400,6800,300])
 a.air.options.position=w.place(vec(-4,2021,13))
 assert.equal(at(1440)[5],4)
 a.air=null
 assert.deepEqual(at(1460),at(0))
 a.journey={};assert.equal(at(1500)[5],4)
})
test('the paper wings never alter the asset, freeze with reduced motion and dispose',()=>{
 const body=new T.Group()
 body.position.set(.15,2,-3);body.rotation.set(.1,.4,.7)
 const parent=new T.Group(),before=body.toJSON(),wing=airmail()
 parent.add(wing.group)
 wing.mount(body,1,false)
 assert(wing.group.position.equals(body.position))
 assert(wing.group.children[0].rotation.z!==0)
 wing.mount(body,3,true,true)
 assert.equal(wing.group.children[0].rotation.z,0)
 assert.equal(wing.group.scale.x,.77)
 assert.deepEqual(before,body.toJSON())
 let disposed=0
 const child=wing.group.children[0]
 child.geometry.addEventListener('dispose',()=>disposed++)
 child.material.addEventListener('dispose',()=>disposed++)
 wing.dispose()
 assert.equal(parent.children.length,0);assert.equal(disposed,2)
})
test('coincident flyers have separate wing slots clear of the lens in landscape and portrait',()=>{
 for(const aspect of [390/844,1,16/9]){
  const cam=new T.PerspectiveCamera(67,aspect,.02,1000)
  const a={...onFoot(),camera:cam,reduced:true,level:{ground:()=>0}}
  const group=new T.Group(),w=a.world
  group.position.copy(w.origin);group.scale.setScalar(w.s);group.rotation.y=w.rot
  const pos=vec(-53,47,28)
  cam.position.copy(w.place(pos));cam.rotation.set(-.14,-.3,0,'YXZ');cam.updateMatrixWorld(true)
  a.air=sky(w,cam.position,.3)
  const system=formation(),points=[]
  system.begin(a,group,23)
  for(let i=0;i<6;i++){
   const o={actor:{group:new T.Group(),update(){}},turn:0,signal:0,friend:true,beacon:new T.Mesh(),shadow:new T.Group(),spawn:true}
   system.frame(a,group,o,pos,0,3,0,.033)
   assert(o.actor.group.visible&&o.wings.group.visible)
   const pt=w.place(o.actor.group.position)
   assert(pt.distanceTo(cam.position)>3)
   assert(points.every(p=>p.distanceTo(pt)>.89))
   points.push(pt)
   const ndc=pt.clone().project(cam)
   assert(Math.abs(ndc.x)<.92&&Math.abs(ndc.y)<.9)
   system.frame(a,group,o,pos,0,4,1,.016)
   assert(!o.actor.group.visible&&!o.beacon.visible&&!o.wings.group.visible)
   o.wings.dispose();o.beacon.geometry.dispose();o.beacon.material.dispose()
  }
 }
})
test('a flight joins the formation only along the matching part of a fresh shared route',()=>{
 const task={t:.55,duration:16,style:'route',sample:t=>vec(1600*t,100*Math.sin(t*3),-3*t)}
 const cache={},point=task.sample(.36)
 assert(pairedArc(task,point,1000,1250,cache))
 assert(!pairedArc(task,point,1000,7100,cache))
 assert(!pairedArc(task,point.clone().add(vec(0,0,7)),1100,1300,cache))
 assert(!pairedArc(task,task.sample(.73),1300,1301,cache))
 assert(!pairedArc({...task,cab:true},point,1300,1302,cache))
 assert(!pairedArc({...task,style:'land'},point,1300,1302,cache))
 assert(pairedArc(task,point,1400,1500,cache))
 task.t=.88
 assert(!pairedArc(task,point,1400,1600,cache))
})
test('flight compass responds only to ticket holders and uses real metres across islands',()=>{
 const w=site(68),group=new T.Group()
 group.position.copy(w.origin);group.rotation.y=w.rot;group.scale.setScalar(w.s)
 const pilot=sky(w,w.origin.clone(),0)
 const guest={mode:3,friend:true,point:w.local(w.origin.clone().add(vec(6,0,0))),signal:3,since:37}
 const stranger={...guest,friend:false,since:64}
 assert.equal(sighting(pilot,group,[stranger]).best,null)
 const {best,since}=sighting(pilot,group,[stranger,guest])
 assert.equal(since,37)
 assert(best.close&&best.arrow==='→'&&Math.abs(best.d-6)<.001)
 guest.point=w.local(w.origin.clone().add(vec(0,0,-81)))
 const far=sighting(pilot,group,[guest])
 assert.equal(far.since,-Infinity);assert.equal(far.best.arrow,'↑')
 assert(!far.best.close)
})
