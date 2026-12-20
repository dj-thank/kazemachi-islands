import {localTrain} from './transit.mjs'
import {commuterPosition} from './places.mjs'
import * as T from 'three'
// glTF 2.0. One indexed mesh per asset, shared by its scene nodes. Colors in linear space.
export function glb(root,loop=false){
 const doc={asset:{version:'2.0',generator:'Kazemachi 1.0'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],accessors:[],bufferViews:[],materials:[{name:'Porcelain',pbrMetallicRoughness:{roughnessFactor:.84,metallicFactor:0}}],buffers:[{}]}
 const chunks=[],geos=new Map();let total=0
 function accessor(a,type,count,target,range={}){
 let buf=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),bv={buffer:0,byteOffset:total,byteLength:buf.length}
 if(target)bv.target=target
 let pad=(4-buf.length%4)%4
 chunks.push(buf,new Uint8Array(pad));total+=buf.length+pad
 return doc.accessors.push({bufferView:doc.bufferViews.push(bv)-1,componentType:a instanceof Float32Array?5126:a instanceof Uint16Array?5123:5125,count,type,...range})-1
 }
 let clip={name:'Harbor loop',samplers:[],channels:[]}
 function track(i,path,times,values){
 const num=times.length
 let input=accessor(Float32Array.from(times),'SCALAR',num,null,{min:[0],max:[times.at(-1)]})
 let output=accessor(Float32Array.from(values.flat()),path=='rotation'?'VEC4':'VEC3',num)
 clip.channels.push({sampler:clip.samplers.push({input,output,interpolation:'LINEAR'})-1,target:{node:i,path}})
 }
 root.updateMatrixWorld(true)
 root.traverse(m=>{
 if(!m.isMesh)return
 let g=m.geometry,id=geos.get(g)
 if(id===undefined){
 const {position:P,normal:N,color:C}=g.attributes,b=g.boundingBox,I=g.index
 let rgba=new Uint16Array(C.count*4)
 for(let i=0;i<C.count;i++){for(let j=0;j<3;j++)rgba[4*i+j]=C.array[i*3+j];rgba[4*i+3]=65535}
 let attrs={POSITION:accessor(P.array,'VEC3',P.count,34962,{min:b.min.toArray(),max:b.max.toArray()}),NORMAL:accessor(N.array,'VEC3',N.count,34962),COLOR_0:accessor(rgba,'VEC4',C.count,34962,{normalized:true})}
 id=doc.meshes.push({name:m.name,primitives:[{attributes:attrs,indices:accessor(I.array,'SCALAR',I.count,34963),material:0}]})-1;geos.set(g,id)
 }
 let i=doc.nodes.length
 let pos=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3();m.matrixWorld.decompose(pos,q,scale)
 doc.nodes.push({name:m.name+'_'+i,mesh:id,translation:pos.toArray(),rotation:q.toArray(),scale:scale.toArray(),extras:m.userData});doc.scenes[0].nodes.push(i)
 if(!loop||!m.userData.motion)return
 let a=m.userData.motion
 if(a==='localTrain'){
 const times=[],pos=[],q=[]
 for(let k=0;k<=576;k++){
 const [x,y,z,r,b]=localTrain(m,k/12)
 times.push(k/12);pos.push([x,y,z]);q.push(new T.Quaternion().setFromEuler(new T.Euler(0,r,b,'YXZ')).toArray())
 }
 track(i,'translation',times,pos);track(i,'rotation',times,q)
 }else if(a==='commuter'){
 const times=[],values=[],rot=[],up=new T.Vector3(0,1,0)
 for(let k=0;k<=288;k++){const t=k/6,[x,y,z,r]=commuterPosition(m,t)
 times.push(t);values.push([x,y,z]);rot.push(new T.Quaternion().setFromAxisAngle(up,r).toArray())}
 track(i,'translation',times,values);track(i,'rotation',times,rot)
 }else if(['ring','drift','spin','counter'].includes(a)){
 let times=[],values=[]
 for(let k=0;k<=12;k++){
 let angle=k*Math.PI/6,e=m.rotation.clone();if(a==='spin')e.z=-angle;else if(a==='counter')e.z=angle*2;else e.y=angle*(a==='ring'?1:-1)
 times.push(48*k/12);values.push(new T.Quaternion().setFromEuler(e).toArray())}
 track(i,'rotation',times,values)
 }else{
 let times=[],values=[],rot=[]
 let cycles={bob:4,float:3,hello:12,train:1}[a]
 for(let k=0;k<=cycles*16;k++){
 let t=k*Math.PI/8,v=pos.clone();times.push(48*k/(cycles*16))
 if(a==='train'){let angle=.33+.65*Math.sin(t);v.x=23*Math.sin(angle);v.z=-12+23*Math.cos(angle);rot.push(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle).toArray())}
 else v.y+=({float:.59,hello:.034,bob:.31}[a])*(Math.sin(t+i)+Number(a==='hello'))
 values.push(v.toArray())}
 track(i,'translation',times,values);if(rot.length)track(i,'rotation',times,rot)
 }
 })
 if(clip.channels.length)doc.animations=[clip]
 doc.buffers[0].byteLength=total
 let json=new TextEncoder().encode(JSON.stringify(doc)),len=Math.ceil(json.length/4)*4,res=new Uint8Array(len+total+28),d=new DataView(res.buffer)
 const u=(i,x)=>d.setUint32(i,x,true)
 u(0,0x46546c67);u(4,2);u(8,res.length);u(12,len);u(16,0x4e4f534a);res.fill(32,20,len+20);res.set(json,20);u(20+len,total);u(24+len,0x004e4942)
 let ptr=28+len;for(let part of chunks){res.set(part,ptr);ptr+=part.length}return res
}
