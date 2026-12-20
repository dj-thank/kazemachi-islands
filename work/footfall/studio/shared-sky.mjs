// Project the playable camera through a district's real transform. The
// near street keeps its own units, interactions and depth precision.
// A second camera sees the very same harbour, at the very same instant.
import * as T from 'three'
import {selector} from './fairway.mjs'
const up=new T.Vector3(0,1,0)
export function sharedSky(port,lookout,renderer){
 const camera=new T.PerspectiveCamera(),spin=new T.Quaternion(),target=new T.Vector3()
 const pointer=new T.Vector2(),probe=new T.Raycaster(),station=[],hitPoint=new T.Vector3()
 // Only permanent architecture returns to the central platform. A tap on a
 // cloud, a courier or open sky must leave the player in the street.
 port.scene.traverse(m=>{
  if(m.isMesh&&!m.isInstancedMesh&&/^(大風車|七帆|七枚|風見帆|風見橋|出発回廊|街路灯と駅舎|花屋と乗場|風抜け|風門の|鏡の街と露台|潮の都・下層市街|雲上都市・環状ホーム|交流広場の水庭|市場・花壇)/.test(m.name))station.push(m)
 })
 let pick=null,picking=-1
 let held=null,begin=0,home=0,previous=-1
 function start(tick,clock,id){
  previous=lookout.id
  held=Number.isInteger(id)?lookout.show(id,false):lookout.current
  begin=tick;home=clock
 }
 function end(tick){
  const t=held?home+tick-begin:null
  held=null
  if(previous>=0)lookout.show(previous);else lookout.hide()
  previous=-1
  return t
 }
 function follow(d){
  if(held&&held.d.id!==d.id)held=lookout.show(d.id,false)
 }
 function visible(d){
  return held&&held===lookout.current&&held.d.id===d.id
 }
 function paint(scene,localCamera,tick){
  const site=held,d=site.d
  camera.copy(localCamera,false)
  camera.near=Math.max(.009,localCamera.near*site.s/d.scale)
  camera.far=7400;camera.updateProjectionMatrix()
  spin.setFromAxisAngle(up,site.rot-d.yaw)
  target.subVectors(localCamera.position,d.center).multiplyScalar(site.s/d.scale).applyQuaternion(spin)
  camera.position.addVectors(target,site.centre)
  camera.quaternion.copy(localCamera.quaternion).premultiply(spin)
  camera.updateMatrixWorld(true)
  const time=home+(tick-begin)
  const background=scene.background,auto=renderer.autoClear,wasVisible=lookout.slot.visible
  try{
   // Neither the small marker nor the preview mesh may be drawn a second
   // time. A view towards the station shows real trains, not a flat image.
   lookout.slot.visible=false
   port.update(time,camera);lookout.depth(camera,1)
   port.scene.userData.shore.z=Math.max(.43,port.scene.userData.shore.z)
   renderer.render(port.scene,camera)
   renderer.autoClear=false;scene.background=null
   renderer.clearDepth()
   renderer.render(scene,localCamera)
  }finally{
   scene.background=background;renderer.autoClear=auto;lookout.slot.visible=wasVisible
  }
 }
 return {visible,paint,start,end,follow,
  destination(x,y,touch){
   if(!held)return null
   // The current district is already hit-tested in the foreground. Its
   // hidden overview marker would otherwise intercept neighbouring islands.
   if(picking!==held.d.id){
    picking=held.d.id
    const other=d=>d.id!==picking
    pick=selector({scene:port.scene,world:port.world.filter(other),far:port.far.filter(other)},camera)
   }
   const item=pick(x,y,touch)
   pointer.set(2*x/innerWidth-1,1-2*y/innerHeight)
   probe.setFromCamera(pointer,camera)
   let distance=Infinity
   if(item){
    const d=item.d
    distance=Math.max(0,camera.position.distanceTo(hitPoint.set(d.x,d.y,d.z))-d.r*.38)
   }
   probe.far=distance
   if(probe.intersectObjects(station,false).length)return 'port'
   return item?item.d.id:null
  }}
}
