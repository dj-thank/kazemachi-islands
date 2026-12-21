// Keep the same mesh stream while allocating each attribute once per model.
// Double precision on the working positions matters at the triangle seam check.
export function quickPack(patch){
 patch(' let pos=[],nor=[],col=[],idx=[],v=new T.Vector3(),n=new T.Matrix3()',`
 let nv=0,ni=0
 root.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry
   nv+=g.attributes.position.count
   ni+=g.index?.count??g.attributes.position.count
 })
 const positions=new Float64Array(nv*3),normals=new Float32Array(nv*3),colors=new Uint16Array(nv*3)
 const indices=nv>=65535?new Uint32Array(ni):new Uint16Array(ni)
 const pos=positions,nor=normals,col=colors,v=new T.Vector3(),n=new T.Matrix3()
 let vertex=0,offset=0`)
 patch('first=pos.length/3','first=vertex/3')
 patch('pos.push(v.x,v.y,v.z)','pos[vertex]=v.x;pos[vertex+1]=v.y;pos[vertex+2]=v.z')
 patch('nor.push(v.x,v.y,v.z);col.push(...color)','nor[vertex]=v.x;nor[vertex+1]=v.y;nor[vertex+2]=v.z;col[vertex]=color[0];col[vertex+1]=color[1];col[vertex+2]=color[2];vertex+=3')
 patch('idx.push(x,rev?z:y,rev?y:z)','indices[offset++]=x;indices[offset++]=rev?z:y;indices[offset++]=rev?y:z')
 // The catalogue is shared by the map and the local town. Keep seam tests
 // and vertex positions exact. Normalized signed bytes cover [-1, 1].
 patch('new T.Float32BufferAttribute(nor,3)',`(typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse), (max-width:760px)').matches
 ?new T.BufferAttribute(Int8Array.from(nor,value=>Math.round(127*Math.max(-1,Math.min(1,value)))),3,true)
 :new T.BufferAttribute(nor,3))`)
 patch('new T.Uint16BufferAttribute(col,3,true));geo.setIndex(idx)','new T.BufferAttribute(col,3,true));geo.setIndex(new T.BufferAttribute(indices.subarray(0,offset),1))')
}
