import {T} from './primitives.mjs'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Folded pages remain independent. Within each page, static masonry shares a
// material draw; all animated mechanisms keep their original parents and tick.
export function batchFolio(root){
 const dynamic=new Set(['Turning paddle wheel','Turning compass weather vane','Silk festival pennant','Canal gondola'])
 const towns=[];root.traverse(o=>{if(o.name==='City rising from paper')towns.push(o)})
 root.updateWorldMatrix(true,true)
 let before=0,after=0
 for(const town of towns){
  const inverse=town.matrixWorld.clone().invert(),batches=new Map()
  function visit(o){
   if(dynamic.has(o.name))return
   if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)){
    const list=batches.get(o.material)||[];list.push(o);batches.set(o.material,list)
   }
   for(const child of o.children)visit(child)
  }
  visit(town)
  for(const [material,list]of batches){
   const chunks=list.map(o=>o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)))
   // A page can mix tiny float ornaments with packed masonry on phones.
   // Normalize its private clones to a common storage type before merging.
   for(const key of ['color','normal']){
    if(!chunks.some(g=>g.attributes[key]?.normalized))continue
    for(const g of chunks){
     const a=g.attributes[key]
     if(!a||a.normalized)continue
     const sign=key==='normal'
     const data=sign?new Int8Array(a.array.length):new Uint8Array(a.array.length)
     const scale=sign?127:255
     for(let i=0;i<data.length;i++)data[i]=Math.round(Math.max(sign?-1:0,Math.min(1,a.array[i]))*scale)
     g.setAttribute(key,new T.BufferAttribute(data,a.itemSize,true))
    }
   }
   const geometry=mergeGeometries(chunks,false)
   if(!geometry){for(const q of chunks)q.dispose();continue}
   const mesh=new T.Mesh(geometry,material);mesh.name='Batched folded masonry';mesh.castShadow=mesh.receiveShadow=true
   town.add(mesh);for(const o of list)o.removeFromParent();for(const q of chunks)q.dispose()
   before+=list.length;after++
  }
 }
 root.userData.pageBatch={before,after}
 return root.userData.pageBatch
}
