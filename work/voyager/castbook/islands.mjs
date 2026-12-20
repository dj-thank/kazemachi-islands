/* Objects shared between the contact printer, the offline reader & shooting scripts.
   The batch renderer and individual rig use the very same fitted meshes and dye masks. */
import * as T from 'three'
import {Yard} from '../../footfall/studio/dockyard.mjs'
import {residents} from '../../footfall/studio/residents.mjs'
import {dyes,clothes,look,labelOf} from './look.mjs'
export {look,describe,labelOf,numberOf,pins,clothes,dyes,familyNames} from './look.mjs'
const {PI:pi,sin:S,cos:C,abs,min,max}=Math,tau=2*pi
const originals=new Map(),trinkets=new Map()
const pale=0xfff1c4,brass=0xf0a331,navy=0x1d374b,coral=0xff5551
const simple=new T.MeshStandardMaterial({vertexColors:true,roughness:.637,metalness:.021,side:T.DoubleSide})
const dye=code=>new T.Color(parseInt(code,16))
const primary=dyes.map(dye),secondary=clothes.map(dye)
const adapt={SphereGeometry:new T.SphereGeometry(1,10,7),CylinderGeometry:new T.CylinderGeometry(1,1,1,11),ConeGeometry:new T.ConeGeometry(1,1,13)}
const vec=new T.Vector3()
const towards=new T.Vector3(0,0,-1)
function hit(m,x,y){
 let r=new T.Raycaster(new T.Vector3(x,y,2.1),towards)
 return r.intersectObject(m,false)[0]?.point
}
function original(i,lite){
 const k=i*2+Number(lite)
 if(originals.has(k))return originals.get(k)
 const group=residents[i].make();group.updateMatrixWorld(true)
 const [a,b]=group.userData.eyes.map(e=>new T.Vector3(...e.slice(0,3)).applyMatrix4(group.matrixWorld))
 const d=group.userData.eyes[0][3]*group.scale.x
 const y=(a.y+b.y)/2,w=abs(a.x-b.x),x=(a.x+b.x)/2,z=(a.z+b.z)/2
 const batch=new Yard(),weights=[],featureRanges=[]
 group.traverse(m=>{
  if(!m.isMesh||!m.visible)return
  const geom=lite&&!m.userData.detail?(adapt[m.geometry.type]??m.geometry):m.geometry
  const col=m.material.color.getHex(),h=m.getWorldPosition(vec).y,span=m.scale.x*group.scale.x
  let tone=0
  const inFace=h>y-.224&&h<y+.246
  if(!m.userData.detail&&((col!==0x18213a&&col!==0x14264c)||span>.13)){
   let vivid=![0xfffdf3,0xfff0ce,0xffb5bd].includes(col)
   if((inFace&&span>.143)||(h>y-.163&&span>.087&&vivid))tone=1
   else if(vivid&&h>.08)tone=2
   else if(span>.187&&h<y&&h>.22)tone=3
   if([0xf4ba39,0xffe668].includes(col)&&span<.083)tone=0
   if(span<.065&&inFace&&h<=y+.088)tone=0
  }
  const start=batch.xyz.length/3
  batch.push(geom,col,m.matrixWorld)
  // Record the real geometry ranges rather than inferring a face from its colour.
  if(m.userData.detail&&m.geometry.type==='TorusGeometry')featureRanges.push([start,batch.xyz.length/3,2,h])
  else if(m.userData.detail&&m.geometry.type==='SphereGeometry'&&col!==0xffb5bd&&abs(h-y)<d*1.1)featureRanges.push([start,batch.xyz.length/3,1,y])
  else if(m.geometry.type==='ConeGeometry'&&col===0xf4ba39&&abs(vec.x-x)<.045&&abs(h-y)<.18)featureRanges.push([start,batch.xyz.length/3,3,h])
  // A curved smiling eye, a shell's lower mouth and an animal bill are not
  // the spherical eyes or Torus lips used by the generic residents.
  else if(m.userData.detail&&m.geometry.type==='CylinderGeometry'&&abs(h-y)<d*1.33)featureRanges.push([start,batch.xyz.length/3,4,y])
  else if(i===1&&m.geometry.type==='SphereGeometry'&&col===0xf4ba39&&m.position.z>.319)featureRanges.push([start,batch.xyz.length/3,3,h])
  else if((i===3||i===29)&&m.geometry.type==='TorusGeometry'&&m.geometry.parameters.radius<.08&&m.position.z>.265)featureRanges.push([start,batch.xyz.length/3,2,h])
  else if(i===26&&m.geometry.type==='ConeGeometry'&&col===0xff912f&&m.position.z>.24)featureRanges.push([start,batch.xyz.length/3,3,h])
  else if(i===8&&m.geometry.type==='SphereGeometry'&&col===0xfff0ce&&m.position.y>.92&&m.position.z>.16)featureRanges.push([start,batch.xyz.length/3,3,h])
  weights.push([batch.xyz.length/3,tone])
 })
 const m=batch.mesh(simple),geom=m.geometry,minY=geom.boundingBox.min.y
 geom.translate(0,-minY,0);geom.computeBoundingBox();m.updateMatrixWorld(true)
 const channels=new Float32Array(geom.attributes.position.count)
 let start=0;for(const [n,mode]of weights){channels.fill(mode,start,n);start=n}
 geom.setAttribute('channelID',new T.BufferAttribute(channels,1))
 const foot=geom.boundingBox
 const anchors={}
 for(let side of [-1,1]){
  let p=null
  const bias=({3:.165,4:.214,6:.183,9:.157,12:.168,20:-.263,26:.198,27:.173,28:.232})[i]??.225
  for(let dy of [bias,bias*.83,bias*.67,.153,-.224,-.285,.103,0]){
   for(let r of [.685,.57,.39,.24,0]){
    p=hit(m,x+side*w*r,y+dy-minY)
    if(p)break
   }
   if(p)break
  }
  if(!p)throw Error('cannot place badge on '+i)
  anchors[side]=p
 }
 const contacts={}
 for(const side of [-1,1]){
  let pt=null
  for(const dSide of [1, .85, .7, .4,.2,0]){
   const xx=x+side*(w*.5+dSide*min(w*.478,max(.063,d*2.304)))
   pt=hit(m,xx,y-minY)
   if(pt&&pt.z<z+.042)break
  }
  contacts[side]=pt||hit(m,x+side*w*.5,y-minY)
  if(!contacts[side])throw Error('missing temple '+i)
 }
 const r={featureRanges:featureRanges.map(([start,end,k,h])=>[start,end,k,h-minY]),contacts,m,geom,a,b,d,y:y-minY,x,z,w,foot,anchors,height:foot.max.y,width:foot.max.x-foot.min.x}
 originals.set(k,r)
 return r
}
function brooch(b,id,tier=2){
 switch(id){
  case 0:
   for(let j=0;j<5;j++)b.in(0,0,0,0,()=>b.ball(j%2?0xff6255:0xef4c52,0,.051,.005,.037,.049,.023,11),j*tau/5)
   b.ball(0xffcd44,0,0,.034,.037,.037,.024,13)
   break
  case 1:
   b.path(0xffc744,Array.from({length:14},(_,i)=>[-.078*C(i*.324-2.08),.078*S(i*.324-2.08),0]),.017,19,7)
   b.rod(brass,[-.061,0,0],[.038,0,0],.006)
   b.ball(pale,.029,0,.005,.032,.032,.029,12)
   break
  case 2:
   for(let s of [-1,1])b.in(0,-.041,0,0,()=>b.ball(s>0?0x71ac3d:0x0b9c77,0,.068,0,.038,.071,.023,13),s*.652)
   b.ball(0xff7d3a,0,-.03,.009,.035,.035,.028,13)
   break
  case 3:
   for(let j=0;j<4;j++)b.in(0,0,0,0,()=>b.box(j%2?pale:0xf66e32,.019,.046,.008,.053,.081,.019,0,.44),j*pi/2+.33)
   b.ball(0x25336d,0,0,.031,.023,.023,.029,10)
   break
  case 4:
   b.tor(brass,0,.065,0,.032,.011,true,16)
   b.ball(0xffba47,0,0,.008,.071,.064,.047,16)
   b.tor(0xcc7432,0,-.036,.006,.061,.009,false,18)
   b.ball(0x703315,0,-.061,.025,.025,.027,.023,11)
   break
  case 5:
   for(let s of [-1,1])b.in(.047*s,0,0,0,()=>b.ball(0xbe3065,0,0,0,.067,.046,.031,13),s*.529)
   b.ball(0xffb062,0,0,.019,.033,.039,.023,13)
   break
  case 6:
   for(let j=0;j<5;j++)b.in(0,0,.003,0,()=>b.in(0,.045,0,0,()=>b.cyl(0xffbd29,0,0,0,.002,.037,.092,6)),j*tau/5)
   b.ball(0xffde52,0,0,.019,.038,.038,.022,14)
   break
  case 7:
   b.box(0xda6435,0,0,0,.163,.116,.036)
   b.box(pale,0,0,.009,.146,.099,.037)
   for(let s of [-1,1])b.rod(0xe33f48,[s*.072,.047,.03],[0,-.014,.031],.009,6)
   break
 }
}
function trim(d,base,lite,rev){
 const id=[d.shape,d.side,d.eyewear,d.pin,rev,Number(lite)].join('/')
 if(trinkets.has(id))return trinkets.get(id)
 const {x,y,z,w,a,b,d:r,anchors}=base
 const yard=new Yard(),p=anchors[d.side]
 const ratio=min(1.07,max(.659,w*2.274))
 const offset=rev===1?.056:.016
 yard.in(p.x,p.y,p.z+offset,0,()=>{
  yard.rod(brass,[0,0,-offset-.026],[0,0,.014],.012,7)
  brooch(yard,d.pin)
 },-.193*d.side,-.19,ratio)
 if(d.eyewear){
  const rad=min(w*.478,max(.063,r*2.304)),out=(rev===1?.108:1.489*r+.017),gap=w*.5-rad
  const colored=rev===1?navy:d.pin%3===1?brass:d.pin%3===2?0x773333:0x243248
  for(let s of [-1,1]){
   let mid=x+s*w*.5
   yard.tor(colored,mid,y,z+out,rad,.0078,true,27,6)
   const end=base.contacts[s]
   const reach=rev===1?[mid+s*(rad+.025),y+.01,z-.066]:[end.x,y,end.z-.019]
   yard.path(colored,[[mid+s*rad,y,z+out],[mid+s*(rad+.012),y+.004,z+out*.68],reach],.0078,11,6)
   yard.ball(0xffde99,mid+s*rad,y,z+out,.012,.013,.014,8)
  }
  yard.path(colored,[[x-gap-.003,y,z+out],[x,y+.014,z+out+.014],[x+gap+.003,y,z+out]],.0085,10,6)
 }
 const geo=yard.mesh(simple).geometry
 trinkets.set(id,geo)
 return geo
}
const channel=(d,k)=>k===1?primary[d.skin]:secondary[d.outfit]
const amount=(k,rev)=>k===0?0:(rev===1?.93:[0,.836,.785,.387][k])
export function person(parent,id,options={}){
 const {lite=false,rev=2,expressive=false}=options
 const data=look(id),base=original(data.shape,lite)
 let geom=base.geom.clone(),rgb=geom.attributes.color,code=geom.attributes.channelID
 let tmp=new T.Color()
 for(let i=0;i<code.count;i++){
  const k=code.getX(i)
  if(k===0)continue
  tmp.fromBufferAttribute(rgb,i).lerp(channel(data,k),amount(k,rev));rgb.setXYZ(i,tmp.r,tmp.g,tmp.b)
 }
 geom.deleteAttribute('channelID')
 const g=new T.Group(),body=new T.Mesh(geom,simple),acc=new T.Mesh(trim(data,base,lite,rev),simple)
 g.name=data.id;g.add(body,acc);if(parent)parent.add(g)
 g.scale.set(data.width,data.stature,data.width)
 g.userData={resident:data.id,shape:data.shape}
 body.name='body';acc.name='keepsake'
 const originalPosition=base.geom.attributes.position.array,v=geom.attributes.position
 function poseFace(t,say,blink,feel){
  if(!expressive)return
  const bt=t*data.stepHz*.343+data.phase
  const hit=blink??Math.max(0,C(bt*6.283))**132
  const sx=min(1,max(0,say))
  // Mouth depth stays tight to the curved face as the lower edge opens.
  for(const [start,end,ch,h]of base.featureRanges){
   const ky=ch===4?1-.49*hit:ch===1?1-.877*hit:ch===2?1+.235*sx:1+.096*sx
   const kx=ch===2?1-.063*sx+.032*feel:1
   for(let k=start;k<end;k++){
    const d=k*3,dy=originalPosition[d+1]-h
    v.array[d]=originalPosition[d]*kx
    v.array[d+1]=h+ky*dy-(ch===2?.003*sx:ch===3?.009*sx:0)
    v.array[d+2]=originalPosition[d+2]+(ch===2?.002*sx:ch===3?.004*sx:0)
   }
  }
  v.needsUpdate=true
 }
 function act(t,{x=0,y=0,z=0,yaw=0,reply=0,breathe=1,say=0,blink,feel=0}={}){
  poseFace(t,say,blink,feel)
  let a=t*data.stepHz+data.phase
  g.position.set(x,y,z);g.rotation.y=yaw+.034*breathe*S(3.43*a)+reply*.271+.064*feel*S(2.38*t)
  g.scale.y=data.stature*(1+.0063*breathe*S(4.81*a)+.014*reply)
 }
 return {g,body,acc,data,act,dispose(){geom.dispose()}}
}
export function pieces(id,{lite=false,rev=2}={}){
 const d=look(id),base=original(d.shape,lite)
 return {d,base,acc:trim(d,base,lite,rev),tint:primary[d.skin],cloth:secondary[d.outfit]}
}
export function shadeMaterial(rev=2){
 let mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.637,metalness:.021})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float channelID; attribute vec3 hueA; attribute vec3 hueB;\n'+shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   if(channelID>0.5){
    vec3 target=(channelID<1.5?hueA:hueB);
    float k=channelID<1.5?${amount(1,rev)}:channelID<2.5?${amount(2,rev)}:${amount(3,rev)};
    vColor.rgb=mix(vColor.rgb,target,k);
   }
  `)
 }
 mat.customProgramCacheKey=()=>'wardrobe-'+rev
 return mat
}

