// Two approaches, one set of three impressions: city street facing in, market
// facing out. Brass stamp plates lie on the walker's ground, including on the pier.
import * as T from 'three'
import {townIdentity} from '../almanac/core.mjs'
const {PI,cos,sin,min,max,hypot,abs}=Math,tau=2*PI
const colours=['#d46242','#197974','#925078','#357498','#554e90','#a44758','#357759','#16718e','#935341','#b86329','#117481']
export const rows=[[19.05,13.83,8.5],[44.8,50.19,56.04]]
export function roadPoints(level,town){
 const {q}=level,result=[]
 for(let side=0;side<2;side++)for(let i=0;i<3;i++){
  const v0=rows[side][i],x0=(side?0:.21)+(i===1?-.8:.8)
  let found=null
  for(const dv of [0,.48,-.48,.95,-.95]){
   const h=q.at(x0,v0+dv,.0255),floor=level.ground(h.x,h.z,h.floor)
   if(floor==null||abs(floor-h.floor)>.12)continue
   let stable=true
   for(let j=0;j<8;j++){
    const f=level.ground(h.x+.73*cos(j*PI/4),h.z+.73*sin(j*PI/4),floor)
    if(f==null||abs(f-floor)>.012){stable=false;break}
   }
   if(!stable)continue
   found={i,side,town,x:h.x,y:floor,z:h.z,angle:q.a+(side?PI:0)}
   break
  }
  if(found)result.push(found)
 }
 return result
}
function die(){
 const page=document.createElement('canvas')
 page.width=page.height=256
 const pen=page.getContext('2d'),texture=new T.CanvasTexture(page)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 function draw(t,n,lit){
  const info=townIdentity(t),hue=(info.region*137.508)%360
  const ink=lit?'#fae4a7':colours[info.kind],gold=lit?'#784329':'#ffd987'
  const white=lit?'#0d4b5e':'#fff6dc',aqua=lit?'#17857b':'hsl('+hue+' 82% 79%)'
  pen.save();pen.clearRect(0,0,256,256);pen.translate(128,128)
  function circle(x,y,r,c){
   pen.beginPath();pen.arc(x,y,r,0,tau);pen.fillStyle=c;pen.fill()
  }
  const path=(c,width,...ps)=>{
   pen.strokeStyle=c;pen.lineWidth=width;pen.lineJoin='round';pen.lineCap='round'
   pen.beginPath();pen.moveTo(ps[0],ps[1])
   for(let i=2;i<ps.length;i+=2)pen.lineTo(ps[i],ps[i+1])
   pen.stroke()
  }
  for(const [r,c] of [[125,'#182f44'],[122,'#ffda88'],[116,ink],[91,aqua],[88,ink]])circle(0,0,r,c)
  for(let i=0;i<32;i++){
   pen.rotate(tau/32)
   if(i%4===3)path(white,5,-5,-101,0,-109,5,-101)
   else circle(0,-104,i%2?2:3,gold)
  }
  for(let i=0;i<2;i++){
   pen.save();pen.scale(i?1:-1,1)
   for(let j=0;j<3;j++)path(aqua,6,52,10+j*10,75-j*5,1+j*12)
   pen.restore()
  }
  if(lit){
   path(white,12,-38,-9,-10,20,41,-32)
  }else{
   pen.fillStyle=white;pen.fillRect(-46,-33,92,63)
   path(ink,5,-45,-30,0,0,45,-30)
   path(ink,4,-45,28,-13,-9);path(ink,4,45,28,13,-9)
   circle(0,0,12,'#cc5c43');circle(0,-1,6,'#ffca76')
  }
  for(let i=0;i<3;i++){circle(i*23-23,56,8,gold);circle(i*23-23,56,5,i<=n?white:ink)}
  pen.fillStyle=white;pen.font='bold 22px Georgia';pen.textAlign='center'
  pen.fillText('KZ '+String(t).padStart(3,'0'),0,-50)
  pen.restore();texture.needsUpdate=true
 }
 const mat=new T.MeshBasicMaterial({map:texture,alphaTest:.5,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1})
 return {draw,mat}
}
// A folded, double-sided paper swift, with a vermilion underside and a teal wing tip.
function swift(){
 const xyz=[],tones=[]
 const face=(col,a,b,c)=>{xyz.push(...a,...b,...c);const q=new T.Color(col);for(let i=0;i<3;i++)tones.push(q.r,q.g,q.b)}
 for(const s of [-1,1]){
  const tip=[0,.03,.36],tail=[0,.055,-.2],fold=[s*.09,-.05,-.15],wing=[s*.4,.07,-.23]
  face(0xf78451,tip,tail,fold);face(0xffedd0,tip,fold,wing)
  face(0x46d8c9,wing,[s*.32,.043,-.202],[s*.16,.049,.122])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
}
export function postRoad(){
 const group=new T.Group(),dies=Array.from({length:3},die)
 group.name='Letter walk · street and wharf'
 const plane=new T.PlaneGeometry(1.41,1.41).rotateX(-PI/2)
 const plates=Array.from({length:6},(_,i)=>{
  const mesh=new T.Mesh(plane,dies[i%3].mat)
  group.add(mesh);return mesh
 })
 const ring=new T.Mesh(new T.RingGeometry(.76,.79,52).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffe59d,side:T.DoubleSide}))
 const bits=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),38)
 const temp=new T.Object3D(),paper=swift()
 bits.frustumCulled=false
 for(let i=0;i<38;i++)bits.setColorAt(i,new T.Color([0xffe2a1,0xff9a70,0xfff3dc,0x53e2d2][i%4]))
 group.add(ring,bits,paper)
 let points=[],signature='',town=-1,mask=0,burst=null,side=-1,awarded=false
 function attach(level,t){
  town=t;signature='';burst=null;side=-1;mask=0;awarded=false
  points=roadPoints(level,t);updatePlates()
 }
 const done=i=>!!(mask&(1<<i))
 function updatePlates(){
  for(let i=0;i<3;i++)dies[i].draw(town,i,done(i))
  for(const m of plates)m.visible=false
  for(const p of points){
   const m=plates[p.i+3*p.side]
   m.visible=true
   m.position.set(p.x,p.y+.019,p.z);m.rotation.y=p.angle
  }
 }
 function claim(p,time,day,completed){
  if(signature!==day){
   signature=day;burst=null;mask=completed?7:0;side=-1;awarded=false;updatePlates()
  }
  if(completed&&mask!==7){mask=7;updatePlates()}
  if(mask===7||p.jump>.46||!(p.speed>.08))return 0
  for(const v of points){
   if(done(v.i)||hypot(p.x-v.x,p.z-v.z)>1.25||abs(p.floor-v.y)>.26)continue
   mask|=1<<v.i;side=v.side
   const last=mask===7
   const other=points.find(w=>w.side===side&&!done(w.i))
   burst={v,other,time,last};dies[v.i].draw(town,v.i,true)
   awarded=last
   return last?3:Number(done(0))+Number(done(1))+Number(done(2))
  }
  return 0
 }
 function aimed(p){
  return awarded&&points.some(v=>hypot(p.x-v.x,p.z-v.z)<1.95&&abs(p.floor-v.y)<.35)
 }
 function light(p,time,reduce,show,badge){
  group.visible=show
  if(!show)return
  bits.visible=ring.visible=paper.visible=false
  if(reduce)return
  const elapsed=burst?(time-burst.time)/1000:99
  if(elapsed<1.72){
   const {v,other,last}=burst,u=max(0,min(1,elapsed/1.72))
   const phase=1-(1-u)**2
   for(let i=0;i<38;i++){
    const angle=i*2.39996+u*(i%2?-1:1),r=.58+u*(1.1+.072*(i%9))
    const y=Math.sin(u*PI)*((last?2.2:1.1)+(i%6)*.22)
    temp.position.set(v.x+r*cos(angle),v.y+.091+y,v.z+r*sin(angle))
    temp.scale.set(.033,.072,.021).multiplyScalar((1-u**4)*(last?1.32:1))
    temp.rotation.set(u*6+i,angle,i*.63)
    temp.updateMatrix();bits.setMatrixAt(i,temp.matrix)
   }
   bits.visible=true;bits.count=38;bits.instanceMatrix.needsUpdate=true
   if(other){
    const dx=other.x-v.x,dz=other.z-v.z
    paper.visible=true
    paper.position.set(v.x+dx*phase+.3*sin(tau*u),v.y+.33+2.35*sin(u*PI),v.z+dz*phase)
    paper.rotation.set(.48*cos(PI*u),Math.atan2(dx,dz),sin(6*u)*.57)
    paper.scale.setScalar(min(1,u*7,(1-u)*6))
   }
  }else if(mask!==7){
   let next=null,nearest=Infinity
   for(const v of points)if(!done(v.i)){
    const d=hypot(p.x-v.x,p.z-v.z)
    if(d<nearest){next=v;nearest=d}
   }
   if(next&&nearest<=16){
    ring.visible=true;ring.position.set(next.x,next.y+.026,next.z)
    ring.scale.setScalar(1+.064*sin(time*.004))
    bits.visible=true;bits.count=9
    for(let i=0;i<9;i++){
     const u=(time*.00094+i*.236)%1,a=i*2.4+time*.0013
     temp.position.set(next.x+.64*sin(a),next.y+.062+.69*u,next.z+.64*cos(a))
     temp.rotation.set(a,u*PI,sin(a)*.51)
     temp.scale.set(.036,.068,.036).multiplyScalar(sin(u*PI))
     temp.updateMatrix();bits.setMatrixAt(i,temp.matrix)
    }
    bits.instanceMatrix.needsUpdate=true
   }
  }else if(badge&&p.speed>.28){
   const a=p.yaw
   bits.visible=true;bits.count=18
   for(let i=0;i<18;i++){
    const u=(time*.0011+i*.273)%1,r=.4+.55*u,side=(i%2===0?1:-1)*(.38+.16*sin(i*31+u*5))
    temp.position.set(p.x-r*sin(a)+cos(a)*side,p.floor+.06+.43*sin(u*PI),p.z+r*cos(a)+sin(a)*side)
    temp.scale.set(.028,.056,.024).multiplyScalar(sin(u*PI))
    temp.rotation.set(i,u*PI,u*3.1)
    temp.updateMatrix();bits.setMatrixAt(i,temp.matrix)
   }
   bits.instanceMatrix.needsUpdate=true
  }
 }
 return {group,attach,claim,aimed,light,get locations(){return points},get mask(){return mask},get ready(){return awarded}}
}
