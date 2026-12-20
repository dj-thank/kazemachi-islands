// SPDX-License-Identifier: MIT
// Fumi, the night-shift post tern. The exported rig and animation clips are CC0.
import * as T from 'three'
const {PI,sin,cos}=Math
export function makeTern({colour=0x18bbb3,light=false,swatch=false}={}){
 const {Group,Mesh,SphereGeometry,BoxGeometry,MeshStandardMaterial,TorusGeometry}=T
 const mat=new Map(),ba=new SphereGeometry(1,light?6:18,light?4:12),wide=light?new SphereGeometry(1,8,5):ba,cube=new BoxGeometry(1,1,1),ring=new TorusGeometry(1,.109,light?3:6,light?10:29)
 function material(c){
  if(!mat.has(c))mat.set(c,new MeshStandardMaterial({color:c,metalness:c===gold?.38:.05,roughness:c===gold?.44:.82}))
  const fabric=mat.get(c)
  if(swatch&&c===teal)fabric.userData.dye=true
  return fabric
 }
 function joint(parent,name,x,y,z){
  const g=new Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 function piece(g,geo,c,x,y,z,w,l,d,rx=0,ry=0,rz=0){
  const m=new Mesh(geo,material(c));m.position.set(x,y,z);m.scale.set(w,l,d);m.rotation.set(rx,ry,rz);g.add(m);return m
 }
 const dot=(g,c,...args)=>piece(g,light&&Math.max(...args.slice(3,6))>.378?wide:ba,c,...args)
 const box=(g,c,...args)=>piece(g,cube,c,...args)
 const hoop=(g,c,x,y,z,r)=>piece(g,ring,c,x,y,z,r,r,r)
 const ink=0x142e43,mid=0x126b88,teal=swatch?new T.Color(colour):colour,mint=0x96f3d9,cream=0xfff7d9,gold=0xffbc51,rust=0xc24038,red=0xff634f,clay=0x783e34,tan=0xb36139
 const bird=new Group();bird.name='Fumi'
 const jacket=joint(bird,'Coat',0,.32,0)
 const head=joint(jacket,'Beak',0,.794,0)
 dot(jacket,mid,0,.307,0,.407,.412,.306)
 dot(jacket,cream,0,.3,.103,.345,.388,.253)
 for(let i=0;i<3;i++)dot(jacket,gold,0,.18+i*.118,.355,.026,.026,.012)
 dot(jacket,ink,0,.195,-.035,.407,.073,.31)
 dot(jacket,red,0,.594,-.012,.466,.103,.37)
 dot(jacket,rust,0,.553,-.032,.447,.088,.344)
 const tail=joint(jacket,'Ribbon',.258,.57,-.264)
 for(const s of [-1,1]){box(tail,s<0?red:rust,s*.034,-.183,-.075,.082,.403,.036,.38,0,s*.23);box(tail,gold,s*.061,-.312,-.132,.088,.055,.038,.38,0,s*.23)}
 dot(head,teal,0,.038,0,.438,.423,.368)
 dot(head,cream,0,.013,.128,.398,.37,.298)
 dot(head,gold,0,-.063,.438,.131,.054,.127)
 dot(head,clay,0,-.098,.429,.108,.029,.108)
 for(const s of [-1,1]){
  dot(head,cream,s*.284,-.046,.236,.117,.104,.082)
  dot(head,ink,s*.157,.04,.401,.053,.073,.028)
  dot(head,0xffffff,s*.151,.071,.423,.018,.022,.012)
  dot(head,red,s*.244,-.069,.35,.066,.032,.017,0,s*.38)
  hoop(head,clay,s*.166,.045,.391,.125).rotation.y=s*.34
  hoop(head,gold,s*.166,.045,.4,.117).rotation.y=s*.34
  dot(head,gold,s*.386,.052,.151,.064,.067,.054)
 }
 box(head,gold,0,.06,.415,.107,.022,.024)
 // A navy peaked cap, a scalloped braid and the mail insignia.
 dot(head,ink,0,.354,-.022,.446,.135,.403)
 dot(head,mid,0,.411,-.039,.417,.12,.375)
 dot(head,gold,0,.324,-.01,.428,.037,.399)
 dot(head,ink,0,.289,.28,.342,.029,.229)
 dot(head,gold,0,.54,-.055,.078,.046,.075)
 box(head,gold,0,.417,.352,.169,.098,.026)
 for(const s of [-1,1])box(head,ink,s*.037,.424,.375,.111,.011,.01,0,0,s*.57)
 for(const s of [-1,0,1])dot(head,teal,s*.106,-.008,-.287,.112,.216,.121,-.18,0,s*.28)
 // A folded ivory envelope and rose-coloured seal are legible from the chase camera.
 box(jacket,clay,0,.29,-.309,.544,.433,.132)
 box(jacket,tan,0,.265,-.38,.54,.319,.08)
 box(jacket,cream,0,.397,-.405,.373,.193,.026)
 for(const s of [-1,1]){
  box(jacket,mid,s*.09,.434,-.422,.208,.014,.009,0,0,s*.5)
  box(jacket,clay,s*.177,.209,-.438,.061,.255,.034)
  box(jacket,gold,s*.177,.199,-.458,.075,.074,.019)
 }
 dot(jacket,red,0,.391,-.424,.046,.046,.018)
 const feet=[],fins=[]
 for(const s of [-1,1]){
  const wing=joint(jacket,'Wing'+(s>0?'R':'L'),s*.334,.524,0);fins.push(wing)
  dot(wing,mid,s*.039,-.144,.005,.123,.189,.195)
  for(let i=0;i<3;i++){dot(wing,i===1?mint:teal,s*.09,-.245-i*.035,-.094+.096*i,.097,.17,.077,0,0,.06*s)}
  dot(wing,gold,s*.078,-.115,0,.112,.035,.202)
  const shoe=joint(bird,'Boot'+(s>0?'R':'L'),s*.157,.38,0);feet.push(shoe)
  dot(shoe,ink,0,-.132,0,.093,.203,.086)
  dot(shoe,clay,0,-.272,.06,.142,.098,.19)
  dot(shoe,ink,0,-.329,.056,.148,.057,.193)
  dot(shoe,gold,0,-.211,.01,.112,.026,.098)
 }
 const clips=[]
 for(const [name,length] of [['Idle',3.6],['Walk',.72],['Fly',1.08],['Wave',1.6],['Dance',1.2]]){
  const times=Array.from({length:17},(_,i)=>i*length/16),tracks=[]
  const rotate=(node,angles)=>{
   const values=times.flatMap((_,i)=>new T.Quaternion().setFromEuler(new T.Euler(...angles(i*PI/8))).toArray())
   tracks.push(new T.QuaternionKeyframeTrack(node.name+'.quaternion',times,values))
  }
  const fly=name==='Fly',step=name==='Walk',dance=name==='Dance'
  rotate(head,t=>[.034*sin(t*2),sin(t)*(dance?.34:.16),.065*cos(t)])
  rotate(tail,t=>[.25*cos(t*2)+(fly?1.08:step?.51:0),.08*sin(t),.16*cos(t)])
  rotate(jacket,t=>[fly?-.24:0,dance?.29*sin(t):0,(dance?.16:.017)*sin(t)])
  for(let i=0;i<2;i++){
   const s=i*2-1
   rotate(fins[i],t=>[step?-.43*sin(t)*s:0,0,s*(fly?1.4+.47*cos(t):dance?1.02+.55*cos(t):name==='Wave'&&i?2.12+.36*sin(t*3):.126+.05*sin(t))])
   rotate(feet[i],t=>[step?.48*sin(t)*s:fly?.42:dance?.17*sin(t*2)*s:0,0,s*.04])
  }
  clips.push(new T.AnimationClip(name,length,tracks))
 }
 return {scene:bird,animations:clips}
}
