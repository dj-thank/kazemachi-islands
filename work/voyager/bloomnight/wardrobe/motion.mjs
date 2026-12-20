// SPDX-License-Identifier: MIT
// Retarget compact, unanimated humanoids from their actual rest directions.
// No network, VRM physics, scripts or expression metadata are involved.
import {Vector3,Quaternion} from 'three'
const {sin,cos,min,max,PI}=Math
const sideNames=['left','right']
const limbs=['UpperArm','LowerArm','Hand','UpperLeg','LowerLeg','Foot']
function canonical(s){
 const v=String(s||'').toLowerCase().replace(/mixamorig|armature|bip\d*|[^a-z]/g,'')
 const bone=v.replace(/left|right/g,'')
 for(const side of sideNames){
  const one=side[0]
  if(!v.includes(side)&&!v.endsWith(one)&&!v.startsWith(one)&&!v.startsWith('j'+one))continue
  const tag=v.includes(side)?bone:v.startsWith('j'+one)?v.slice(2):v.endsWith(one)?v.slice(0,-1):v.slice(1)
  const part=({upperarm:'UpperArm',arm:'UpperArm',forearm:'LowerArm',lowerarm:'LowerArm',hand:'Hand',thigh:'UpperLeg',upperleg:'UpperLeg',upleg:'UpperLeg',calf:'LowerLeg',shin:'LowerLeg',lowerleg:'LowerLeg',leg:'LowerLeg',foot:'Foot'})[tag]
  if(part)return side+part
 }
 return ''
}
export function humanoidRig(gltf){
 const {scene,parser}=gltf
 const ext=parser?.json?.extensions||{}
 const legacy=!!ext.VRM&&!ext.VRMC_vrm
 const table=ext.VRMC_vrm?.humanoid?.humanBones
 const older=ext.VRM?.humanoid?.humanBones
 const next=new Map(),byIndex=new Map(),parts=[]
 const q=new Quaternion(),vector=new Vector3(),axis=new Vector3()
 const front=legacy?-1:1
 scene.updateMatrixWorld(true)
 scene.traverse(node=>{
  const idx=parser?.associations?.get(node)?.nodes
  if(Number.isInteger(idx))byIndex.set(idx,node)
  if(!node.isBone)return
  const name=canonical(node.name)
  if(name&&!next.has(name))next.set(name,node)
 })
 for(const side of sideNames)for(const part of limbs){
  const key=side+part
  const j=table?.[key]?.node??(Array.isArray(older)?older.find(b=>b?.bone===key)?.node:null)
  if(Number.isInteger(j)&&byIndex.has(j))next.set(key,byIndex.get(j))
 }
 const used=new Set()
 for(const side of sideNames)for(const part of ['UpperArm','LowerArm','UpperLeg','LowerLeg']){
  const node=next.get(side+part),child=next.get(side+limbs[limbs.indexOf(part)+1])
  if(!node||!child||used.has(node)||!node.parent)continue
  // Keep the bind-space parent rotations. A rig may not use X/Y/Z bone axes.
  const inverse=node.parent.getWorldQuaternion(new Quaternion()).invert()
  const start=node.getWorldPosition(new Vector3())
  const dir=child.getWorldPosition(new Vector3()).sub(start)
  if(dir.lengthSq()<1e-10)continue
  const arm=part.endsWith('Arm'),upper=part.startsWith('Upper')
  const sign=arm&&upper&&Math.abs(dir.x)>1e-5?Math.sign(dir.x):Math.abs(start.x)>1e-5?Math.sign(start.x):(side==='left'?1:-1)*front
  parts.push({node,base:node.quaternion.clone(),dir:dir.normalize().applyQuaternion(inverse),inverse,arm,upper,sign})
  used.add(node)
 }
 // Leave the shoe level throughout a walking step, including rigs whose
 // knees have a rotated local frame. Work in the thigh parent's coordinates.
 const feet=[],chainRotation=new Quaternion()
 for(const side of sideNames){
  const shoe=next.get(side+'Foot'),thigh=next.get(side+'UpperLeg')
  if(!shoe||!thigh||!parts.some(p=>p.node===thigh))continue
  const chain=[]
  for(let p=shoe.parent;p&&p!==thigh.parent;p=p.parent)chain.unshift(p)
  if(chain[0]!==thigh)continue
  const flat=new Quaternion()
  for(const p of chain)flat.multiply(p.quaternion)
  feet.push({shoe,chain,base:shoe.quaternion.clone(),flat:flat.multiply(shoe.quaternion)})
 }
 function apply(time,dt,{mode='idle',emote,speed=0}={}){
  const step=mode==='walk'?max(0,min(1,speed)):0,fly=mode==='fly'
  const dance=emote==='dance',blend=1-Math.exp(-max(.00001,dt)*15)
  for(const j of parts){
   const s=j.sign,waving=emote==='wave'&&s<0
   const swing=s*sin(time*8.3)*step
   if(j.upper){
    if(j.arm){
     vector.set(s*(.21+.018*sin(time*2.5)), -1, front*(.045-swing*.49))
     if(fly)vector.set(s,.08+.04*sin(time*4),-front*.23)
     if(dance)vector.set(s*.76,.33+.73*sin(time*6+s*.92),front*.17)
     if(waving)vector.set(s,.52+.082*cos(time*7),front*.51)
    }else{
     vector.set(s*(dance?.13:.038),-1,front*(swing*.49+(dance?.18*sin(time*5.8+s):fly?-.36:0)))
    }
    vector.normalize().applyQuaternion(j.inverse)
    q.setFromUnitVectors(j.dir,vector).multiply(j.base)
   }else{
    if(j.arm&&waving){
     axis.set(0,0,1).applyQuaternion(j.inverse)
     q.setFromAxisAngle(axis,s*(.72+.21*sin(time*9)))
    }else{
     axis.set(1,0,0).applyQuaternion(j.inverse)
     const bend=j.arm?(fly?.025:dance?.51:.19+.32*step):(fly?.28:max(0,-swing)*.42)
     q.setFromAxisAngle(axis,(j.arm?-1:1)*bend*front)
    }
    q.multiply(j.base)
   }
   if(dt===0)j.node.quaternion.copy(q)
   else j.node.quaternion.slerp(q,blend)
  }
  for(const {shoe,chain,base,flat} of feet){
   if(fly){if(dt===0)shoe.quaternion.copy(base);else shoe.quaternion.slerp(base,blend)}
   else{
    chainRotation.identity()
    for(const n of chain)chainRotation.multiply(n.quaternion)
    shoe.quaternion.copy(chainRotation.invert().multiply(flat))
   }
  }
 }
 function reset(){
  for(const j of parts)j.node.quaternion.copy(j.base)
  for(const f of feet)f.shoe.quaternion.copy(f.base)
 }
 return {apply,reset,feet:feet.map(f=>f.shoe),baseTurn:legacy?PI:0,count:parts.length}
}

const tags={walk:/walk|run|歩|走/i,fly:/fly|glide|float|飛/i,wave:/wave|greet|hello|挨拶|手振/i,dance:/dance|swing|踊/i,idle:/idle|stand|wait|待機/i}
export function motionClips(gltf){
 const rootNames=new Set(['',gltf.scene.name,...gltf.scene.children.map(v=>v.name)])
 const choices={}
 for(const [name,match] of Object.entries(tags)){
  const clip=(gltf.animations||[]).find(c=>match.test(c.name))
  if(!clip)continue
  let version=clip
  if(name==='walk'||name==='fly'){
   // Walk-in-place clips should not drift out of the playable collision capsule.
   for(const track of clip.tracks){
    if(!track.name.endsWith('.position')||track.getValueSize()!==3)continue
    const target=track.name.slice(0,-9)
    if(!rootNames.has(target)&&!/(hips|root|pelvis)$/i.test(target))continue
    if(version===clip)version=clip.clone()
    const a=version.tracks[clip.tracks.indexOf(track)].values
    for(let i=3;i<a.length;i+=3){a[i]=a[0];a[i+2]=a[2]}
   }
  }
  choices[name]=version
 }
 return choices
}
