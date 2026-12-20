// SPDX-License-Identifier: MIT
// Kohaku reads the weather for a flying post office. Original model geometry is CC0.
// Rest pose in metres, +Z forward. The rigid weights suit the turned-wood joints.
import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {validateGLB} from '../work/voyager/bloomnight/wardrobe/validate.mjs'

export function kohakuModel(){
 const {PI,sin,cos}=Math
 const bones=[],byName={},pieces=[]
 const root=new T.Scene()
 root.name='Kohaku'
 const v=(...a)=>new T.Vector3(...a)
 function bone(name,parent,x,y,z=0){
  const b=new T.Bone()
  b.name=name;b.position.set(x,y,z)
  parent.add(b);byName[name]=b;bones.push(b)
  return b
 }
 const hip=bone('hips',root,0,.578),waist=bone('spine',hip,0,.118)
 const upper=bone('chest',waist,0,.148),neck=bone('neck',upper,0,.166)
 const head=bone('head',neck,0,.142)
 const ink='#203346',hide='#743927',hair='#592e30',shadow='#362435',copper='#a34a2c',peach='#f9bc89',
       nose='#e68b65',rose='#ef9176',fog='#fef2cc',gold='#f2ae39',sun='#ffde6b',leaf='#229e98',
       coat='#128286',navy='#125069',velvet='#763335',plum='#c73936',red='#f45b36',
       black='#201923',sea='#1ac0c7',sky='#95ebe6',shine='#fffdf0',brass='#bb6a24'
 const colour=new T.Color()
 function put(joint,tint,geometry,position,rot){
  if(rot?.isQuaternion)geometry.applyQuaternion(rot)
  else if(rot)geometry.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)))
  geometry.translate(...position)
  geometry.deleteAttribute('uv')
  if(!geometry.index)geometry.setIndex(Array.from({length:geometry.attributes.position.count},(_,i)=>i))
  const n=geometry.attributes.position.count,shade=new Uint8Array(n*3)
  const index=new Uint16Array(n*4),weight=new Float32Array(n*4),k=bones.indexOf(joint)
  colour.set(tint)
  for(let i=0;i<n;i++){
   shade[i*3]=Math.round(colour.r*255);shade[i*3+1]=Math.round(colour.g*255);shade[i*3+2]=Math.round(colour.b*255)
   index[i*4]=k;weight[i*4]=1
  }
  geometry.setAttribute('color',new T.Uint8BufferAttribute(shade,3,true))
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(index,4))
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4))
  pieces.push(geometry)
 }
 const globe=(joint,c,x,y,z,rx,ry=rx,rz=rx,rot,quality=Math.max(rx,ry,rz)<.042?9:14)=>put(joint,c,new T.SphereGeometry(1,quality,Math.max(5,Math.round(quality*.65))).scale(rx,ry,rz),[x,y,z],rot)
 function line(j,c,a,b,r=.009,r2=r,n=r<.018?8:12){
  const dir=v(...b).sub(v(...a)),length=dir.length()
  const q=new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize())
  put(j,c,new T.CylinderGeometry(r2,r,length,n),a.map((x,i)=>(x+b[i])/2),q)
 }
 const rim=(j,c,x,y,z,r,t=.008,rot=null)=>put(j,c,new T.TorusGeometry(r,t,7,34),[x,y,z],rot)
 const box=(j,c,x,y,z,w,h,d,r=.008,rot)=>put(j,c,new RoundedBoxGeometry(w,h,d,1,r),[x,y,z],rot)
 const path=(j,c,points,r=.007)=>put(j,c,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>v(...a))),points.length>8?points.length*2:points.length*4,r,6,false),[0,0,0])
 function compass(j,x,y,z,R,back=1){
  const f=(depth)=>z+back*R*depth
  line(j,ink,[x,y,z],[x,y,f(.16)],R,R,36)
  rim(j,brass,x,y,f(.08),R*.94,R*.12)
  rim(j,sun,x,y,f(.16),R*.91,R*.04)
  for(let i=0;i<12;i++){
   const a=i*PI/6,h=i%3===0?.64:.75
   line(j,i%3===0?sun:sky,[x+R*h*cos(a),y+R*h*sin(a),f(.17)],[x+R*.82*cos(a),y+R*.82*sin(a),f(.17)],R*.029)
  }
  for(const s of [1,-1]){
   const a=PI*.34
   line(j,s>0?red:fog,[x,y,f(.24)],[x+s*cos(a)*R*.75,y+s*sin(a)*R*.75,f(.24)],R*.148,0,4)
  }
  globe(j,sun,x,y,f(.31),R*.103,R*.103,R*.047)
 }
 // Corduroy trousers, low-cut sea boots and sailor mittens.
 for(const side of [1,-1]){
  const s=side,p=s===1?'left':'right',x=.097*s
  const thigh=bone(p+'UpperLeg',hip,x,-.042),knee=bone(p+'LowerLeg',thigh,0,-.226),ankle=bone(p+'Foot',knee,0,-.212)
  bone(p+'Toes',ankle,0,-.049,.116)
  line(thigh,ink,[x,.31,0],[x,.56,0],.075,.088)
  globe(thigh,navy,x,.45,0,.091,.149,.093)
  globe(knee,ink,x,.309,0,.073)
  line(knee,fog,[x,.161,0],[x,.303,0],.059,.062)
  for(const y of [.244,.265])line(knee,red,[x,y,0],[x,y+.012,0],.064)
  line(knee,hide,[x,.081,0],[x,.218,0],.079,.077)
  line(knee,copper,[x,.183,0],[x,.216,0],.084)
  box(knee,gold,x+s*.066,.19,.033,.039,.035,.042)
  box(ankle,shadow,x,.023,.041,.183,.046,.27,.021)
  box(ankle,brass,x,.041,.041,.181,.016,.267,.008)
  globe(ankle,hide,x,.087,.043,.092,.077,.139)
  globe(ankle,copper,x,.078,.104,.09,.052,.082)
  for(const y of [.11,.13])line(ankle,fog,[x-.04,y,.1-(y-.11)],[x+.04,y,.1-(y-.11)],.009)
  const shoulder=bone(p+'Shoulder',upper,.093*s,.095)
  const arm=bone(p+'UpperArm',shoulder,.084*s,.003),elbow=bone(p+'LowerArm',arm,.233*s,0)
  const hand=bone(p+'Hand',elbow,.218*s,0)
  const sleeve=(j,c,a,b,r,t=r)=>line(j,c,[a*s,.942,0],[b*s,.942,0],r,t,18)
  globe(arm,coat,s*.21,.942,0,.113,.102,.109)
  sleeve(arm,coat,.213,.403,.101,.076)
  sleeve(arm,navy,.36,.384,.092,.089)
  sleeve(arm,sun,.369,.375,.093)
  globe(elbow,navy,s*.408,.942,0,.079)
  sleeve(elbow,leaf,.404,.562,.076,.089)
  sleeve(elbow,navy,.54,.604,.088,.08)
  sleeve(elbow,gold,.552,.566,.092,.091)
  sleeve(elbow,fog,.594,.606,.086)
  globe(hand,hide,s*.66,.942,0,.088,.06,.059)
  globe(hand,copper,s*.694,.948,0,.067,.052,.059)
  globe(hand,hide,s*.648,.932,.051,.042,.032,.036)
  globe(elbow,gold,.578*s,.942,.083,.013)
 }
 // An A-line raincoat. Braided trim follows the edge of the hem.
 globe(hip,ink,0,.563,0,.181,.10,.128)
 line(waist,coat,[0,.563,0],[0,.91,0],.228,.161,28)
 globe(upper,coat,0,.9,0,.182,.134,.162)
 line(waist,navy,[0,.543,0],[0,.6,0],.231,.222,30)
 rim(waist,gold,0,.594,0,.223,.008,[PI/2,0,0])
 line(waist,navy,[0,.59,.223],[0,.971,.154],.013)
 for(let n=0;n<4;n++){
  const y=.634+.076*n
  for(const s of [-1,1])globe(waist,sun,s*.045,y,.212-.0146*n,.014,.014,.01)
 }
 for(const s of [-1,1]){
  line(waist,navy,[s*.1,.64,.192],[s*.174,.693,.107],.014)
  path(upper,hide,[[s*.078,.739,.171],[s*.121,.831,.128],[s*.141,.961,.099],[s*.124,1.005,.003],[s*.128,.95,-.121],[s*.102,.81,-.18]],.026)
  box(upper,gold,s*.131,.88,.126,.054,.046,.015,.005,[0,.48*s,.1*s])
 }
 // A brass barometer and a folding chart on the back make the travel view readable.
 box(upper,hide,0,.785,-.19,.318,.316,.162,.045)
 box(upper,copper,0,.82,-.249,.33,.216,.068,.027)
 box(upper,shadow,0,.656,-.229,.292,.049,.096,.018)
 for(const s of [-1,1]){
  box(upper,hide,s*.113,.771,-.282,.032,.237,.026)
  box(upper,gold,s*.113,.695,-.298,.044,.052,.019)
  box(upper,ink,s*.113,.696,-.309,.024,.026,.006)
 }
 compass(upper,0,.807,-.285,.099,-1)
 line(upper,fog,[-.214,.952,-.206],[.214,.952,-.206],.046,.046,20)
 for(const s of [-1,1]){
  line(upper,red,[s*.118,.952,-.206],[s*.151,.952,-.206],.049)
  line(upper,brass,[s*.214,.952,-.206],[s*.222,.952,-.206],.043)
 }
 // A tied silk scarf, offset from the sleeve hinge.
 line(neck,peach,[0,.94,0],[0,1.165,0],.092)
 globe(neck,plum,0,1.015,.001,.217,.073,.194,null,22)
 globe(neck,red,0,1.049,.009,.221,.069,.192,null,22)
 globe(neck,plum,-.138,1,.139,.087,.067,.062)
 globe(neck,red,-.146,.996,.169,.069,.061,.05)
 globe(upper,red,-.12,.907,.19,.053,.13,.03,[0,.1,-.36])
 line(upper,sun,[-.131,.832,.218],[-.056,.862,.222],.007)
 compass(upper,.082,.925,.156,.039)
 // Brass goggles sit above a soft peaked cap. Faces are sculpted on both sides.
 globe(head,hair,0,1.323,-.031,.325,.306,.291,null,32)
 globe(head,peach,0,1.283,.056,.30,.258,.257,null,34)
 for(const s of [1,-1]){
  globe(head,peach,s*.291,1.262,.019,.055,.067,.045)
  globe(head,rose,s*.311,1.26,.055,.023,.042,.01)
  globe(head,hair,s*.264,1.331,.117,.052,.132,.047,[.2,.14*s,-.11*s])
  globe(head,ink,s*.11,1.29,.293,.033,.051,.019,[0,.33*s,0],20)
  globe(head,black,s*.112,1.291,.302,.024,.043,.013,[0,.33*s,0])
  globe(head,shine,s*.11-.007,1.312,.316,.009)
  globe(head,sky,s*.11+.008,1.265,.315,.005)
  globe(head,rose,s*.18,1.226,.249,.047,.017,.016,[0,.59*s,0])
  path(head,hair,[[s*.075,1.376,.287],[s*.113,1.393,.278],[s*.146,1.384,.25]],.009)
 }
 globe(head,nose,0,1.243,.311,.017,.011,.012)
 path(head,velvet,[[-.041,1.201,.299],[-.021,1.189,.304],[.008,1.185,.304],[.035,1.194,.299],[.046,1.203,.297]],.007)
 for(const [x,y,r,k]of [[-.209,1.421,.068,-.37],[-.092,1.464,.11,-.69],[.054,1.48,.111,-.63],[.178,1.447,.096,.48],[.247,1.409,.065,.21]]){
  globe(head,hair,x,y,.235-Math.abs(x)*.29,r,.107,.058,[.07,0,k])
 }
 for(let i=0;i<7;i++){
  const a=(i-3)*.405
  globe(head,i%2===0?hair:'#663436',.279*sin(a),1.236,-.258*cos(a),.082,.117,.084,[.16,0,-.28*sin(a)])
 }
 globe(head,navy,0,1.535,-.018,.365,.178,.323,null,30)
 globe(head,leaf,.008,1.568,-.018,.356,.164,.311,null,30)
 globe(head,ink,0,1.473,.152,.346,.036,.224,[-.028,0,0],28)
 path(head,gold,[[-.32,1.473,.235],[-.224,1.47,.321],[0,1.467,.376],[.224,1.47,.321],[.32,1.473,.235]],.007)
 globe(head,gold,0,1.733,-.02,.041,.018,.041)
 for(const s of [-1,1]){
  globe(head,hide,s*.291,1.497,.111,.041,.052,.047)
  line(head,gold,[s*.31,1.497,.118],[s*.34,1.497,.126],.027)
  const band=Array.from({length:18},(_,i)=>{const a=.45+(PI-.45)*i/17;return [s*.357*sin(a),1.55+.013*cos(a),.32*cos(a)-.018]})
  path(head,hide,band,.026)
  path(head,gold,band.map(([x,y,z])=>[x*1.055,y+.007,z*1.06]),.006)
  const x=.115*s,y=1.58,z=.287
  const rot=[-.15,.29*s,.02*s]
  globe(head,hide,x,y,z,.113,.105,.05,rot,18)
  rim(head,brass,x,y,z+.027,.094,.018,rot)
  rim(head,sun,x,y,z+.044,.087,.007,rot)
  globe(head,navy,x,y,z+.038,.087,.087,.033,rot,21)
  globe(head,sea,x,y+.01,z+.052,.071,.065,.027,rot,20)
  globe(head,shine,x-.024,y+.036,z+.078,.024,.01,.004,[-.1,.23*s,.47])
  globe(head,sky,x+.032,y-.023,z+.078,.01,.008,.005)
 }
 line(head,gold,[-.03,1.578,.309],[.03,1.578,.309],.013)
 // Turned leaf pin in the brim.
 path(head,brass,[[.293,1.494,.138],[.335,1.57,.122],[.38,1.691,.093]],.008)
 for(const [dx,dy,k]of [[.361,1.653,-.37],[.406,1.618,-.81]]){
  globe(head,dx<.38?gold:red,dx,dy,.106,.032,.097,.014,[0,0,k])
 }
 const plain=mergeGeometries(pieces,false)
 const combined=mergeVertices(plain,1e-6)
 plain.dispose()
 const faces=[],ix=combined.index.array
 for(let i=0;i<ix.length;i+=3){
  const a=ix[i],b=ix[i+1],c=ix[i+2]
  if(a!==b&&b!==c&&c!==a)faces.push(a,b,c)
 }
 combined.setIndex(faces)
 for(const part of pieces)part.dispose()
 const cloth=new T.MeshStandardMaterial({vertexColors:true,metalness:.035,roughness:.76})
 cloth.name='Hand-painted weatherproof enamel'
 const model=new T.SkinnedMesh(combined,cloth)
 model.name='Chartkeeper'
 root.add(model)
 root.updateMatrixWorld(true)
 model.bind(new T.Skeleton(bones))
 model.frustumCulled=false
 return {root,model,byName}
}

export async function makeKohaku(){
 const {root,model,byName}=kohakuModel()
 const old=globalThis.FileReader
 if(!old)globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(result=>{this.result=result;this.onloadend?.()})}}
 const out=new GLTFExporter()
 out.register(w=>({name:'VRMC_vrm',afterParse(){
  const colour=w.json.accessors[w.json.meshes[0].primitives[0].attributes.COLOR_0]
  // Unlike POSITION, colour bounds are optional. A changed coat may span any RGB value.
  delete colour.min;delete colour.max
  const humanBones=Object.fromEntries(Object.entries(byName).map(([key,node])=>[key,{node:w.nodeMap.get(node)}]))
  const meta={
   name:'Kohaku • 風待ち群島の測候士',version:'1.0',authors:['Kazemachi Islands'],
   references:['https://github.com/dj-thank/kazemachi-islands'],licenseUrl:'https://vrm.dev/licenses/1.0/',
   avatarPermission:'everyone',commercialUsage:'corporation',creditNotation:'unnecessary',
   allowRedistribution:true,modification:'allowModificationRedistribution',
   otherLicenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/'
  }
  w.json.extensions={...w.json.extensions,VRMC_vrm:{specVersion:'1.0',meta,humanoid:{humanBones}}}
  w.extensionsUsed.VRMC_vrm=true
  w.json.asset.copyright='CC0 1.0 • Kazemachi Islands'
 }}))
 try{
  const binary=await out.parseAsync(root,{binary:true,trs:true})
  const check=validateGLB(binary)
  if(!check.vrm||check.json.skins?.length!==1)throw Error('VRM export')
  return {binary,check}
 }finally{
  if(!old)delete globalThis.FileReader
  model.geometry.dispose();model.material.dispose();model.skeleton.dispose()
 }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {binary,check}=await makeKohaku()
 const dest=resolve(dirname(fileURLToPath(import.meta.url)),'../dist')
 mkdirSync(dest,{recursive:true})
 writeFileSync(resolve(dest,'Kohaku.vrm'),Buffer.from(binary))
 console.log('Kohaku.vrm •',binary.byteLength,'bytes •',check.triangles,'triangles •',check.json.skins[0].joints.length,'joints')
}
