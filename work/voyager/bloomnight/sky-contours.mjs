// SPDX-License-Identifier: MIT
// A contour is shared by the close mesh, both instanced distance meshes
// and flight collision. Town IDs in the renderer are zero based.
import {editions} from './town-editions.mjs'
export const circuit=[53,58,55,52,57,60,56,59,54,51]
export const districts=[
 ['風車の翼','Windmill wings',0x086577,0x11bab6,0xffb742],
 ['月の階段','Lunar stair',0x35367f,0x7471e2,0xffcb70],
 ['木漏れ日の森','Hanging grove',0x146365,0x69bd58,0xffb838],
 ['空の瀑布','Sky falls',0x105286,0x17bce3,0xabffff],
 ['七枚の花弁','Seven petals',0x943966,0xff7295,0xffd391],
 ['風のパイプオルガン','Wind organ',0x663560,0xc94854,0xffbe48],
 ['重なる書架','Book terraces',0x165460,0x03a493,0xffc369],
 ['環状の街','Orbital junction',0x193e74,0x188ac8,0xffc04d],
 ['逆さ水晶','Crystal spires',0x43397f,0x9971ff,0x5bedff],
 ['雲を渡る船','Cloud clipper',0x1a4667,0xdc5743,0xffc146]
]
const {sin,cos,PI,abs,hypot,max,min,round}=Math,turn=2*PI
export const kindAt=id=>id<50?-1:id*7%10
// Keep the arrival axis and the central plaza open. The housing mesh,
// lit windows, roof machinery and flight volumes all read these storeys.
export function storeys(id,x,z,h,style){
 if(id<50||id===466)return h
 const k=kindAt(id),u=z+12,r=hypot(x,u)
 if(r<26||r>76)return h
 const a=Math.atan2(x,-u),m=abs(x),f=.5+.5*sin(x*.73+u*.21+style)
 const ridge=[7*max(0,cos(a*4)),12*(.5+.5*sin(2*a)),6*f,
   12*max(0,1-m/28),6*max(0,cos(a*7)),13*max(0,1-m/67),
   3*max(0,Math.floor(-u/16)),8*max(0,1-abs(r-48)/16),
   15*f*f,11*max(0,1-m/23)][k]
 const wave=editions[id+1]?.[3]
 const s=8+4*a/PI,sector=Math.floor(s),frac=s-sector
 const extra=wave?(1-frac)*wave[sector%8]+frac*wave[(sector+1)%8]:0
 // A low gap through the southern roofs frames the station and the central tower.
 if(u>4)return max(2,round(h*.55+extra*.48))
 return min(23,h+round((ridge*(.64+.36*f)+extra*.72)*min(1,(-u+4)/14)))
}
// All foundation pieces start below the promenades. Each outer piece
// overlaps a parent, down to the final fins. No disconnected satellites.
const cache=new Map()
export function terraces(k){
 if(cache.has(k))return cache.get(k)
 const [,,shade,paint,trim]=districts[k],cream=0xfff2cd,rows=[]
 const pod=(x,z,top,r,h,foot,color,faces=12,cap=trim,spin=0)=>{
  rows.push({x,z:z-12,top,r,h,foot,color,faces,cap,spin})
 }
 const polar=(n,start,fn)=>{for(let j=0;j<n;j++){
  const a=start+turn*j/n
  fn(sin(a),cos(a),j,a)
 }}
 pod(0,0,-5.3,10.7,9,9,shade,16)
 pod(0,0,-10.1,29,14,15,shade,16,paint)
 const neck=(r,h)=>pod(0,0,-20,r,h,2,paint,12)
 switch(k){
 case 0:
  polar(5,.42,(x,z,i,a)=>{
   pod(22*x,22*z,-11.4,14,12,7,shade,6,trim,a)
   pod(40*x+7*z,40*z-7*x,-10,12.6,9,4,paint,5,cream,a)
  });neck(16,24);break
 case 1:
  polar(11,-.26,(x,z,i)=>pod(31*x,31*z,-11-i*1.86,11.7,9,8.9,i%2?shade:paint,10))
  neck(20,15);break
 case 2:
  polar(6,.2,(x,z,i)=>{
   pod(27*x,27*z,-11.4,18,16+(i%3)*4,6.8,paint,9,0xb5e75e)
   pod(22*x,22*z,-21,8,19+(i%2)*11,2.6,shade,7,trim)
  });neck(17,38);break
 case 3:
  pod(0,0,-11.6,40,11,33,shade,24,cream)
  polar(9,.2,(x,z,i)=>pod(34*x,34*z,-13,5.3,22+12*(1+cos(i*2.73)),2.5,paint,8,trim))
  neck(20,16);break
 case 4:
  polar(7,0,(x,z,i,a)=>{
   pod(29*x,29*z,-10.6,15,14,6,paint,10,cream,a)
   pod(42*x,42*z,-11.8,12.2,9,3.6,paint,9,trim,a)
  });neck(15,14);break
 case 5:
  for(let i=-6;i<=6;i++){
   const u=abs(i),z=14-.38*i*i
   pod(i*7.1,z,-11.8,5,15+(6-u)*6+(i%2===0?6:0),4.2,u%2?paint:shade,9,trim)
  }
  pod(0,-5,-13,30,14,18,shade,10,cream);break
 case 6:
  for(let j=0;j<6;j++)pod(0,0,-11.8-4.66*j,47-3*j,5.2,43-3*j,j%2?shade:paint,4,cream,.79+.19*j)
  break
 case 7:
  pod(0,0,-11.2,48,6.2,44,shade,24,trim)
  pod(0,0,-17,36,12,24,paint,24,cream)
  pod(0,0,-28,28,6,24,shade,24,trim);neck(16,24);break
 case 8:
  polar(9,0,(x,z,i,a)=>pod(x*30,z*30,-10.4,12,16+27*(.5+.5*cos(i*2.81)),.36,i%2?paint:shade,5,trim,a))
  neck(17,43);break
 case 9:
  for(let i=-3;i<=3;i++){
   const w=23-abs(i)*4.2
   pod(i*16,0,-11.1,w,10+w*.71,w*.47,shade,8,cream,PI/8)
   pod(i*16,0,-15.5,w*.95,3.4,w*.85,paint,8,trim,PI/8)
  }
  neck(19,21)
 }
 cache.set(k,rows)
 return rows
}
export function foundations(b,id,detail){
 const k=kindAt(id)
 if(k<0)return
 const [,,shade,paint,trim]=districts[k]
 for(const p of terraces(k)){
  const {x,z,top,r,h,foot,color,faces,cap,spin}=p,n=detail===2?faces:min(faces,detail?10:6)
  b.cyl(color,x,top-h/2,z,r,foot,h,n,spin)
  if(!detail)continue
  b.cyl(cap,x,top-.49,z,r+.14,r+.12,.99,n,spin)
  if(detail<2||h<4)continue
  // Vertical fluting, glazed portholes and a second ledge under the cornice.
  const stone=k===3&&r<8,slim=k===5||stone
  const band=1.65,rad=r+(foot-r)*band/h
  b.cyl(shade,x,top-band,z,rad+.12,rad,.6,n,spin)
  for(let j=0;j<faces;j++){
   const a=spin+turn*j/faces,c=cos(a),s=sin(a)
   const y=top-2.01
   if(slim||k===8||j%2===0)b.rod(stone?0x9cfbf9:slim?trim:cap,
    [x+s*(r+2*(foot-r)/h),y,z+c*(r+2*(foot-r)/h)],
    [x+s*foot,top-h+.04,z+c*foot],slim?.23:.128,4)
   if(!slim){
    const angle=a+PI/faces
    const dist=(r+(foot-r)*2.7/h)*cos(PI/faces)
    b.box(j%4===0?0xffdc6d:0xfff6d3,x+sin(angle)*dist,top-2.7,z+cos(angle)*dist,min(2.25,rad*.25),.92,.42,angle)
   }
  }
 }
}
export function guardFoundations(solid,id){
 const k=kindAt(id)
 if(k<0)return
 for(const {x,z,top,r,h,foot,faces,spin} of terraces(k)){
  const radius=r*cos(PI/faces)+.22
  solid(x,top-h,z,radius,radius,h,spin+PI/faces-PI/2,faces,(foot*cos(PI/faces)+.18)/radius)
 }
}
