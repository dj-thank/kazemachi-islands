import {T,PI,S,C,grp,V,texture,mat,Yard,draw,glow,free,board,tau} from './primitives.mjs'
import {wave,hump,mix} from './route.mjs'
const colors=[0xea7554,0x1a8c91,0xd25968,0x6660a0,0x2f69aa,0xaa4269,0xda5a38,0x52742c,0x107680,0x864e72]
const number=n=>String(n).padStart(3,'0')
// The same mapping is used to colour the 500 envelopes in the air.
export const slot=i=>(i*213+122)%500+1
const matrix=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0)
const widthAt=cam=>2*Math.tan(cam.fov*PI/360)
function tracked(stream,cam,read,town,force=null){
 const results=[]
 if(stream&&stream.visible&&stream.parent?.visible){
   stream.updateWorldMatrix(true,false)
   for(let i=0;i<500;i++){
     let to=slot(i);if(force&&to!==force)continue
     stream.getMatrixAt(i,matrix)
     const width=matrix.getMaxScaleOnAxis()
     const origin=V().setFromMatrixPosition(matrix).applyMatrix4(stream.matrixWorld)
     const p=origin.clone().project(cam),u=p.x,v=p.y
     const visible=p.z>0&&p.z<1&&width>.019&&Math.abs(u)<.93&&Math.abs(v)<.79
     if(!visible&&!force)continue
     const priority=(read.includes(to)?10:0)+(to===town?3:0)+u*u*.92+v*v*.817+(1-Math.min(width,1))*.083
     const quaternion=new T.Quaternion(),scale=new T.Vector3();stream.matrixWorld.clone().multiply(matrix).decompose(new T.Vector3(),quaternion,scale)
     results.push({to,i,origin,visible,priority,width,quaternion})
   }
 }
 results.sort((a,b)=>a.priority-b.priority)
 if(results.length)return results[0]
 return {to:force||Array.from({length:500},(_,n)=>n+1).find(t=>t!==town&&!read.includes(t))||1,i:-1,visible:false}
}
export function paperModel(root,id){
 const s=grp(root),tone=colors[id%10],red=0xd44e37
 function tri(parent,coords,color){
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3))
   const q=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide,toneMapped:false}));parent.add(q)
   return q
 }
 const base=new Yard(),seal=new Yard(),trim=new Yard(),stitch=new Yard()
 base.box(0xf3d6a2,0,0,-.027,1,.628,.034)
 base.box(0xb96642,0,0,-.005,.964,.591,.013)
 tri(s,[[-.5,-.311,.022],[-.5,.316,.022],[.106,-.08,.022]],0xffedc5)
 tri(s,[[.5,-.313,.023],[.5,.316,.023],[-.077,-.097,.023]],0xf8dfa4)
 tri(s,[[.495,-.313,.026],[-.498,-.313,.026],[0,.065,.026]],0xffedc7)
 const flap=grp(s,0,.315,.036)
 tri(flap,[[-.5,0,.001],[.5,0,.001],[0,-.41,.001]],0xfff7d8)
 for(let d of [-1,1]){
   trim.rod(0xc77c34,[d*.49,-.006,.004],[0,-.401,.004],.0047)
   trim.rod(0xefc57b,[d*.42,-.017,.004],[0,-.369,.004],.0027)
 }
 for(let k=0;k<19;k++){
   stitch.box(k%2===0?tone:0xf6a84e,-.46+.051*k,-.274,.039,.032,.034,.004,0,.371)
 }
 const crest=grp(flap,0,-.332,.018)
 seal.cyl(red,0,0,0,.088,.088,.018,28,0,0,PI/2)
 seal.tor(0xf2a243,0,0,.011,.064,.0041,true,30)
 for(let i=0;i<8;i++){
   let a=i*tau/8
   seal.box(0xffdc73,.027*S(a),.027*C(a),.012,.009,i%2?.022:.037,.004,0,-a)
 }
 seal.ball(0xffebbe,0,0,.016,.013,.013,.004)
 const card=grp(s,0,0,.009)
 const printed=texture(1024,608,(c,w,h)=>{
   c.fillStyle='#fff8df';c.fillRect(0,0,w,h)
   c.fillStyle='#396569';c.font='bold 31px Georgia';c.fillText('K A Z E M A C H I    /    A I R    M A I L',57,76)
   c.fillStyle='#a34b32';c.font='600 81px Georgia';c.fillText('No. '+number(id),58,174)
   c.font='bold 28px Georgia';c.fillStyle='#4c716f';c.fillText('For the one who rang the bells',62,251)
   c.textAlign='center';c.save();c.translate(878,122);c.rotate(-.136)
   c.fillStyle='#ba5039';c.lineWidth=5;c.strokeStyle=c.fillStyle
   for(const r of [87,75]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
   c.font='bold 51px Georgia';c.fillText(number(id),0,17);c.restore()
   c.fillStyle='#c7b48d'
   for(let i=0;i<4;i++)c.fillRect(63,322+i*63,w-140,2)
 })
 board(card,0,0,0,0,.929,.541,printed)
 draw(s,base,glow());draw(flap,trim,glow());draw(s,stitch,glow());draw(crest,seal,mat({emissive:0x5d2910,emissiveIntensity:1.33}))
 return {s,flap,card,crest}
}
export function incoming({stream,camera,read,home,force,root,s}){
 const source=tracked(stream,camera,read,home,force)
 const set=grp(root),rig=paperModel(set,source.to)
 set.name='差出人のある一通　'+number(source.to)
 const start=source.visible?camera.worldToLocal(source.origin.clone()).divideScalar(s):V(2.8,2,-17)
 // Keep the chosen letter on its true line of sight with a gentle ease
 // in depth. Fast depth changes would turn the last metre into a jump.
 const sourceQ=source.quaternion?camera.quaternion.clone().invert().multiply(source.quaternion):new T.Quaternion()
 const targetQ=new T.Quaternion(),euler=new T.Euler()
 const initial=[camera.position.toArray(),camera.getWorldDirection(V()).add(camera.position).toArray(),camera.fov]
 function update(cam,age){
  if(stream&&source.i>=0&&stream.parent?.visible){
   stream.setMatrixAt(source.i,zero);stream.instanceMatrix.needsUpdate=true
  }
  set.position.copy(cam.position);set.quaternion.copy(cam.quaternion);set.scale.setScalar(s)
  set.visible=age<2.48
  if(!set.visible)return
  const f=wave(.036,1.12,age),rise=hump(0,.85,1.13,1.8,age),travel=wave(.025,.93,age),open=wave(1.123,1.756,age),slide=wave(1.48,2.1,age)
  const rz=-Math.max(1.41,Math.abs(start.z)),d=1.517
  const z=Math.exp(mix(Math.log(-rz),Math.log(d),travel))
  const h=widthAt(cam),w=h*cam.aspect,wa=Math.min(h*.69,w*.70)
  rig.s.position.set((start.x/-rz*(1-f)-.119*w*rise)*z,(start.y/-rz*(1-f)+h*(.026+.077*rise-.117*open-.68*slide-.72*wave(1.89,2.44,age)))*z,-z)
  targetQ.setFromEuler(euler.set(open*.069,-.121*rise,.038*S(3*age)-.046*open,'YXZ'))
  rig.s.quaternion.copy(sourceQ).slerp(targetQ,f)
  rig.s.scale.setScalar(z*mix((source.width||.438)/(-rz),wa,wave(.39,1.39,age)))
  rig.flap.rotation.x=-open*PI*.928
  rig.card.position.y=.36*wave(1.489,1.909,age)+.34*slide
  rig.crest.scale.setScalar(1-wave(1.21,1.515,age))
 }
 return {source,initial,update,close(){free(set)}}
}
