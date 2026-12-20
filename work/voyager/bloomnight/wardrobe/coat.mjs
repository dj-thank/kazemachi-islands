// SPDX-License-Identifier: MIT
// A dye bath for the distributed Kohaku sample only. No player-supplied
// model is handed to the file writer, and a source buffer is never mutated.
import {Color} from 'three'

export const baseCoat='#128286'
const signature=[[2,57,61],[4,87,80],[2,20,36]]
const parts=new WeakMap()
function dye(hue){
 if(!/^#[a-f0-9]{6}$/i.test(hue))throw Error('Invalid coat')
 if(hue.toLowerCase()===baseCoat)return signature
 const colour=new Color(hue)
 return [colour,colour.clone().lerp(new Color('#d5ffef'),.125),colour.clone().multiplyScalar(.4).lerp(new Color('#182c46'),.25)]
  .map(c=>c.toArray().map(n=>Math.round(n*255)))
}
const section=(r,g,b)=>signature.findIndex(p=>p[0]===r&&p[1]===g&&p[2]===b)
export function paintPilot(group,hue){
 const tint=dye(hue)
 group.traverse(o=>{
  if(!o.isSkinnedMesh||o.name!=='Chartkeeper')return
  const color=o.geometry.getAttribute('color')
  if(!color)return
  let ids=parts.get(color)
  if(!ids){
   ids=signature.map(()=>[])
   for(let i=0;i<color.count;i++){
    const k=section(Math.round(color.getX(i)*255),Math.round(color.getY(i)*255),Math.round(color.getZ(i)*255))
    if(k>=0)ids[k].push(i)
   }
   parts.set(color,ids)
  }
  for(let k=0;k<tint.length;k++){
   const [r,g,b]=tint[k]
   for(const i of ids[k])color.setXYZ(i,r/255,g/255,b/255)
  }
  color.needsUpdate=true
 })
}
export function dyeCopy(template,hue){
 const bytes=template.slice(0),view=new DataView(bytes)
 const length=view.getUint32(12,true)
 const tree=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)))
 const mesh=tree.meshes[0],a=tree.accessors[mesh.primitives[0].attributes.COLOR_0]
 const b=tree.bufferViews[a.bufferView],base=length+28+(b.byteOffset||0)+(a.byteOffset||0)
 if(tree.extensions.VRMC_vrm?.meta?.name!=='Kohaku • 風待ち群島の測候士'||a.componentType!==5121||!a.normalized||a.type!=='VEC3'||b.byteStride!==4||a.max||a.min)throw Error('Unexpected sample format')
 const tint=dye(hue),data=new Uint8Array(bytes)
 for(let i=0;i<a.count;i++){
  const x=base+i*b.byteStride
  const k=section(data[x],data[x+1],data[x+2])
  if(k>=0)data.set(tint[k],x)
 }
 return bytes
}
