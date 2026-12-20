// Exact candidate selection for the original vertical floor probes. Coordinates
// are measured on the actual packed model, prior to the island's world transform.
// An out-of-scope transform takes the existing unfiltered route.
import {Matrix4,Vector3} from 'three'
const indices=new WeakMap()
let inverse,where
function project(g){
 const pos=g.attributes.position,index=g.index?.array,n=index?index.length:pos.count
 const x0=g.boundingBox.min.x,z0=g.boundingBox.min.z
 const res=Math.min(32,Math.max(8,Math.ceil(Math.sqrt(n/17))))
 const dx=res/Math.max(1e-8,g.boundingBox.max.x-x0)
 const dz=res/Math.max(1e-8,g.boundingBox.max.z-z0)
 const col=x=>Math.min(res-1,Math.max(0,Math.floor((x-x0)*dx)))
 const row=z=>Math.min(res-1,Math.max(0,Math.floor((z-z0)*dz)))
 const bins=Array.from({length:res*res},()=>[])
 for(let t=0;t<n;t+=3){
  const a=index?index[t]:t,b=index?index[t+1]:t+1,c=index?index[t+2]:t+2
  const ax=pos.getX(a),bx=pos.getX(b),cx=pos.getX(c)
  const az=pos.getZ(a),bz=pos.getZ(b),cz=pos.getZ(c)
  // Include both sides of a cell seam. Preserve triangle order and winding.
  const left=col(Math.min(ax,bx,cx)-1e-6),right=col(Math.max(ax,bx,cx)+1e-6)
  const first=row(Math.min(az,bz,cz)-1e-6),end=row(Math.max(az,bz,cz)+1e-6)
  for(let j=first;j<=end;j++)for(let i=left;i<=right;i++)bins[i+j*res].push(a,b,c)
 }
 const tiles=bins.map(ix=>{
   if(!ix.length)return null
   const tile=Object.create(g)
   tile.setIndex(ix)
   return tile
 })
 return (x,z)=>tiles[col(x)+row(z)*res]
}
export function deckRay(m,ray,hits){
 const g=m.geometry,k=m.matrixWorld.elements
 if(m.isSkinnedMesh||m.isInstancedMesh||m.morphTargetInfluences?.length||Array.isArray(m.material)||g.drawRange.start||g.drawRange.count!==Infinity||Math.abs(k[4])+Math.abs(k[6])>1e-14||!g.boundingBox||!g.attributes.position||(g.index?.count??g.attributes.position.count)<270){
  m.raycast(ray,hits);return
 }
 let search=indices.get(g)
 if(!search){
  if(!g.boundingSphere)g.computeBoundingSphere()
  indices.set(g,search=project(g))
 }
 inverse??=new Matrix4();where??=new Vector3()
 where.copy(ray.ray.origin).applyMatrix4(inverse.copy(m.matrixWorld).invert())
 const subset=search(where.x,where.z)
 if(!subset)return
 // Leave the actual mesh, its material, and the render index unchanged.
 const proxy=Object.create(m)
 proxy.geometry=subset
 const from=hits.length
 proxy.raycast(ray,hits)
 for(let j=from;j<hits.length;j++)hits[j].object=m
}

