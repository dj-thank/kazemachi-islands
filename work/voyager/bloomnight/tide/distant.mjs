// SPDX-License-Identifier: MIT
// At street scale a tiny courier keeps the coat dye, hood, scarf, feet and
// flight silhouette. All distant walkers share one mesh, pilots another.
import * as T from 'three'
import {limit} from './protocol.mjs'
const {sin,cos,PI}=Math
function batch(air){
 const pos=[],colors=[],dye=[]
 function triangle(a,b,c,rgb,tint=0,shade=1){
  pos.push(...a,...b,...c)
  const color=new T.Color(rgb).multiplyScalar(shade)
  dye.push(tint,tint,tint)
  for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
 }
 function band(y,r,h,s,c,x=0,z=0,depth=.83,tint=0){
  const at=(k,r,h)=>[x+r*sin(k*PI/4),h,z+depth*r*cos(k*PI/4)]
  for(let j=0;j<8;j++){
   const a=at(j,r,y),b=at(j+1,r,y),d=at(j,s,h),e=at(j+1,s,h)
   const shade=.8+.195*cos((j+1)*PI/4)
   if(r)triangle(a,b,d,c,tint,shade)
   if(s)triangle(b,e,d,c,tint,shade)
  }
 }
 function dot(x,y,z,w,h,c){
  const at=i=>[x+cos(i*PI/3)*w,y+h*sin(i*PI/3),z]
  for(let j=1;j<5;j++)triangle(at(0),at(j),at(j+1),c)
 }
 for(const side of [-1,1]){
  const x=.115*side
  band(.014,.106,.149,.085,0x673e37,x,.033,1.19)
  band(.149,.08,.468,.092,0x243657,x)
  band(.56,.081,.666,.087,0xffd6a5,side*.32)
  band(.666,.091,.955,.108,0xffffff,side*.29,0,.89,1)
  band(.955,.108,1.026,0,0xffffff,side*.29,0,.89,1)
  if(air){
   const tip=[side*1.32,1.26,-.49],root=[0,.71,-.48],nose=[0,1.04,.43]
   triangle(root,tip,nose,0xffc271)
   triangle(tip,[side*.53,1.03,-.76],root,0x95f8eb)
  }
 }
 band(.397,.166,.506,.246,0x253655)
 band(.506,.246,.888,.266,0xffffff,0,0,.83,1)
 band(.888,.266,1.05,.197,0xffffff,0,0,.83,1)
 band(.554,.256,.602,.261,0x804339)
 band(1.016,.235,1.112,.245,0xffae45)
 triangle([-.16,1.064,.21],[.05,1.06,.21],[-.065,.83,.256],0xffc55c)
 band(1.09,.149,1.25,.276,0xffd49f)
 band(1.25,.276,1.443,.269,0xffdfb9)
 band(1.44,.308,1.502,.313,0x593d3b)
 band(1.496,.325,1.556,.334,0xfbeac4)
 band(1.556,.334,1.676,.213,0xffffff,0,0,.86,1)
 band(1.676,.213,1.72,0,0xffffff,0,0,.86,1)
 dot(0,1.616,.284,.072,.067,0xffc055)
 for(const sign of [-1,1]){
  dot(sign*.104,1.329,.226,.036,.05,0x212339)
  dot(sign*.104-.008,1.346,.228,.011,.014,0xfefdf8)
  dot(sign*.169,1.261,.194,.046,.022,0xf8927b)
 }
 triangle([-.049,1.246,.235],[.049,1.246,.235],[0,1.212,.235],0x924a35)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('dye',new T.Float32BufferAttribute(dye,1))
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  // Instance dye belongs on the jacket and cap, never on faces or shoes.
  shader.vertexShader='attribute float dye;\n'+shader.vertexShader.replace('#include <color_vertex>',
    '#include <color_vertex>\nif(dye<0.5) vColor.xyz=color.xyz;')
 }
 const mesh=new T.InstancedMesh(geo,mat,limit)
 mesh.name=air?'Distant gliders':'Distant walkers'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false;mesh.visible=false;mesh.count=0
 return mesh
}
export function distantTravellers(){
 const pair=[batch(false),batch(true)],marker=new T.Object3D(),coat=new T.Color(),light=new T.Color(0xfff4da)
 const group=new T.Group()
 group.name='Travellers at a distance';group.add(...pair)
 return {group,begin(){for(const m of pair)m.count=0},
  draw(body,colour,mode,t,phase,signal,reduced){
   const mesh=pair[mode===3?1:0]
   if(mesh.count>=limit||!body.visible)return
   const beat=reduced?0:sin(t*8+phase)
   marker.position.copy(body.position);marker.quaternion.copy(body.quaternion);marker.scale.copy(body.scale)
   if(mode===1)marker.scale.y*=1+.028*beat
   if(mode===3)marker.rotateZ(.083*beat)
   if(signal)marker.rotateZ(.145*beat)
   marker.updateMatrix()
   coat.setHex(colour).lerp(light,signal?.42:.035)
   const i=mesh.count++
   mesh.setMatrixAt(i,marker.matrix);mesh.setColorAt(i,coat)
  },
  end(){
   for(const m of pair){
    m.visible=m.count>0
    if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
   }
  },get count(){return pair[0].count+pair[1].count}}
}
