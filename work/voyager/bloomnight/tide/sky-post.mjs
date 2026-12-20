// Ship and orbiting light carriers use the town's own station coordinates.
// No camera-relative sprite or extra renderer is needed for the procession.
import * as T from 'three'
import {starWhale} from './starwhale.mjs'
import {illumination} from './voyage.mjs'

const {sin,cos,min,max,PI}=Math
const gold=[0xffd477,0xffecaf,0x68f5e6,0xff9571,0xffe5c2,0xbfdbff,0xfff6d6]
export function skyPost(){
 const mount=new T.Group(),wake=new T.Group()
 mount.name='Star Whale · post road in the sky'
 const actor=starWhale(),whale=actor.group
 const silk=new T.MeshBasicMaterial({toneMapped:false,fog:false})
 const lanterns=new T.InstancedMesh(new T.OctahedronGeometry(1),silk,144)
 const strings=new T.InstancedMesh(new T.IcosahedronGeometry(1),silk,76)
 const comet=new T.InstancedMesh(new T.OctahedronGeometry(1),silk,58)
 const chore=new T.Object3D(),color=new T.Color()
 for(const gems of [lanterns,strings,comet]){
  gems.frustumCulled=false
  gems.instanceMatrix.setUsage(T.DynamicDrawUsage)
  for(let i=0;i<gems.count;i++)gems.setColorAt(i,color.setHex(gold[(i*11+2)%gold.length]))
 }
 const put=(gems,i,x,y,z,size,long=1,spin=0)=>{
  chore.position.set(x,y,z);chore.scale.set(size,size*long,size)
  chore.rotation.set(.17,spin,.09*sin(i+spin));chore.updateMatrix()
  gems.setMatrixAt(i,chore.matrix)
 }
 mount.add(wake,comet);wake.add(whale,lanterns,strings)
 const origin=new T.Vector3(),destination=new T.Vector3()
 let sendAt=-1e6,stop=null
 function send(p,q,n){
  const uv=q.uv(p.x,p.z)
  origin.set(uv.u,p.floor-q.y+1.7,uv.v);sendAt=n
 }
 function render(q,ship,count,now,reduced,lite){
  const elapsed=(now-ship.since)*.001,remaining=(ship.until-now)*.001
  if(stop!==ship.no){
   stop=ship.no
   mount.position.set(q.x,q.y,q.z);mount.rotation.y=q.a
  }
  const t=reduced?10:elapsed,light=illumination(count),a=light.level
  // The ferry banks in from the previous stop and clears the skyline at departure.
  const side=reduced?0:max(0,1-remaining/9)**3-max(0,1-elapsed/9)**3
  const port=side*110
  const bob=.36*sin(t*.79)+.16*sin(t*1.43)
  wake.position.set(port+1.25*sin(t*.22),12.2+Math.abs(port)*.41+bob,6.65+.85*cos(t*.186))
  whale.rotation.set(.035*cos(t*.75),-.29+.13*sin(t*.38),.046*sin(t*.71)+side*.38)
  whale.scale.setScalar(1.51)
  actor.tick(t,a,reduced)
  // Each contribution lights the next point on a spiral. The extras form a broad tail.
  lanterns.count=min(lite?72:144,count>0?10+light.tier*8+Math.floor(Math.sqrt(count)*3):6)
  for(let i=0;i<lanterns.count;i++){
   const ring=i%3,u=i*2.39996+t*(.13+ring*.018),r=7.65+1.24*ring
   const size=(.04+.05*a)*(1+.36*cos(i*7+t*1.3))
   put(lanterns,i,r*cos(u),.96*ring-1+2.14*sin(u+.6)+.42*sin(i+t*.64),sin(u)*(3+ring),size,1.72,u)
  }
  lanterns.instanceMatrix.needsUpdate=true
  strings.count=lite?22:34+light.tier*4
  for(let i=0;i<strings.count;i++){
   const f=i/strings.count,x=-5.3-f*16,v=f*6.8+t*1.28
   put(strings,i,x,1.21*cos(v)+.08*x+sin(i*4)*.43,sin(v)*1.73+sin(i*2),(.079+.061*a)*(1-f)*(.7+.23*sin(i+t)),1.09,i)
  }
  strings.instanceMatrix.needsUpdate=true
  const age=(performance.now()-sendAt)*.001
  comet.visible=!reduced&&age>=0&&age<4.4
  if(!comet.visible)return
  destination.copy(wake.position);destination.y-=1.35
  for(let i=0;i<comet.count;i++){
   const f=i/comet.count,u=max(0,min(1,(age-f*.79)/2.44)),k=sin(PI*u)
   const roll=max(0,min(1,(age-2.43)/1.93)),ring=roll*(3.2+3.3*(i%9)/9)
   const theta=i*2.4,x=origin.x+(destination.x-origin.x)*u,y=origin.y+(destination.y-origin.y)*u,z=origin.z+(destination.z-origin.z)*u
   const size=roll>0?.139*(1-roll):(.032+.16*((1-f)**3))*(i===0?1.66:1)*min(1,u*12)
   put(comet,i,x+k*(2.19+.38*sin(i))+ring*sin(theta),y+2.6*k+ring*cos(theta)-roll*roll*2,z+cos(i)*k*.26+ring*sin(theta*.61)*.52,size,1.26,theta+t)
  }
  comet.instanceMatrix.needsUpdate=true
 }
 return {group:mount,send,render}
}
