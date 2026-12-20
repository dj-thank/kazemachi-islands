import * as T from 'three'
import {lily,fox} from './cast.mjs'
import {V,group,courier} from './stationery.mjs'
import {Yard,rng} from '../footfall/studio/dockyard.mjs'
const {PI:pi,sin,cos}=Math
function deck(parent){
 const base=group(parent)
 const b=new Yard(),c=new Yard()
 const sea=0x027779,yellow=0xffbd35,red=0xee583c,white=0xfff1c6,navy=0x123953
 b.cyl(0x354351,0,-.207,0,3.26,3.31,.391,86)
 b.cyl(sea,0,-.015,0,3.231,3.239,.028,94)
 for(let i=0;i<70;i++){
  const a=i*2*pi/70
  b.in(2.348*sin(a),.003,2.348*cos(a),a,()=>{
   b.box(i%5===0?yellow:white,0,0,0,.063,.008,i%5===0?.41:.237)
  })
 }
 for(let rad of [1.964,2.692,2.74,3.145])b.ring(yellow,rad,.003,.012,138)
 b.cyl(0x158088,0,-.003,0,1.731,1.694,.008,94)
 const railpoints=[]
 for(let i=0;i<=8;i++){
  const a=1.383+i*.435
  let x=sin(a)*3.129,z=cos(a)*3.129
  b.cyl(navy,x,.341,z,.048,.074,.682,19)
  b.cyl(yellow,x,.68,z,.082,.088,.137,16)
  b.cyl(white,x,.137,z,.1,.144,.27,16)
  b.ball(yellow,x,.792,z,.093,.144,.093,18)
  const s=railpoints.at(-1)
  if(s)for(const y of [.327,.621]){
   const array=Array.from({length:11},(_,j)=>[s.x+(x-s.x)*j/10,y-(y>.4?.101:.074)*sin(j/10*pi),s.z+(z-s.z)*j/10])
   b.path(y<.4?white:yellow,array,y<.4?.016:.027,19,8)
  }
  railpoints.push({x,z})
 }
 const random=rng(4930)
 for(const [x,z] of [[-2.45,.142],[1.933,-.832],[2.6,-1.233],[-2.286,-1.76],[-1.405,-2.369]]){
  b.cyl(0xd04a34,x,.179,z,.243,.156,.358,25)
  b.cyl(0xffba2f,x,.302,z,.255,.245,.093,31)
  b.cyl(0x663d2a,x,.359,z,.225,.21,.01,25)
  for(let j=0;j<12;j++){
   const ang=2.399*j,X=x+.156*sin(ang),Z=z+.139*cos(ang),h=.541+random()*.417
   b.rod(0x07755b,[X,.344,Z],[X,h,Z],.011)
   b.in(X,h-.181,Z,ang,()=>b.ball(0x4bab67,0,0,0,.038,.123,.052,13),.73)
   b.in(X,h,Z,(random()-.5)*1.512,()=>{
    const cc=[red,0xffc926,white,0xff8962][j%4]
    for(let m=0;m<6;m++){
     let v=m*pi/3
     b.in(sin(v)*.063,cos(v)*.063,0,0,()=>b.ball(cc,0,0,0,.046,.077,.024,14),-v)
    }
    b.ball(yellow,0,0,.017,.052,.054,.037,17)
   },-.31,-.281,random()*.39+.67)
  }
 }
 base.add(b.mesh(new T.MeshStandardMaterial({roughness:.63,vertexColors:true})))
 const a=lily(base),f=fox(base)
 const letter=courier(parent)
 letter.body.visible=true
 const cv=document.createElement('canvas')
 cv.width=cv.height=128
 const ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [k,v] of [[0,.76],[.4,.58],[.7,.24],[1,0]])grad.addColorStop(k,'rgba(2,25,36,'+v+')')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(cv)
 for(const [x,z,w,h,o] of [[-.72,0,1.732,1.103,.7],[.815,-.222,1.151,.712,.62],[.96,-.22,.419,.373,.89],[.669,-.22,.452,.374,.85],[1.93,-.855,.87,.712,.8],[-2.45,.142,.91,.71,.7]]){
  let s=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:o,depthWrite:false}))
  s.position.set(x,.01,z);s.rotation.x=-pi/2;base.add(s)
 }
 const drop=new T.PointLight(0xffe6c4,6.304,19,1.795)
 base.add(drop);drop.position.set(1.845,3.041,1.872)
 return {a,f,base,letter}
}
export function cover(ctx,r){
 const b=ctx.props.poster??=deck(r.scene)
 const {a,f,base,letter}=b,{cam,input:z}=r
 const [x,y,d,sc,rot]=z.head||[-1.78,-1.497,-5.44,1.13,.28]
 base.position.copy(V(x,y,d).applyQuaternion(cam.quaternion).add(cam.position));base.quaternion.copy(cam.quaternion)
 base.rotateY(z.tilt||0);base.scale.setScalar(sc)
 a.root.position.set(-.726,.004,.017)
 f.root.position.set(.813,.004,-.221)
 a.root.rotation.y=rot
 f.root.rotation.y=-.019+.17*rot
 const now={name:z.act||'hello',at:z.now||113.172,lin:z.lin||.345,bars:(z.now||113.172)-115.2}
 const note={left:.65,right:.73,pitch:.44,bass:.12}
 a.perform(now,note);f.perform(now,note)
 const [ex,ey,depth,k,pitch]=z.letter||[1.57,-.802,5.733,.527,.229]
 letter.body.position.copy(V(ex,ey,-depth).applyQuaternion(cam.quaternion).add(cam.position))
 letter.body.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(.11,pi-.301,pitch,'YXZ')))
 letter.body.scale.setScalar(k)
 letter.beat(1.95)
}
