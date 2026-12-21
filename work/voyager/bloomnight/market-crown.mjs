// SPDX-License-Identifier: MIT
import {houseBook,portalBook} from './quarter-book.mjs'
import {makeSolid} from './town-toy.mjs'
const {PI,cos:C,sin:S}=Math,cream=0xfff0c8,brass=0xffbe44,ink=0x193850,leaf=0x239b69
export const signOf=t=>houseBook[t]
export const portOf=t=>portalBook[Math.ceil(t/10)]
// Thin bronze armatures join small parts in the freestanding signs.
export function mounted(record,span,height){
 const art=makeSolid(record.parts,record.paint,span,height)
 const anchors=[]
 for(const part of art.out){
  const e=part.matrix.elements
  let x=e[12],y=e[13],z=e[14]
  if(part.g.type==='TorusGeometry'){x+=e[0]*part.g.parameters.radius;y+=e[1]*part.g.parameters.radius}
  const p=[x,y,z]
  let end=[x,0,z],best=y*y
  for(const a of anchors){
   const s=(x-a[0])**2+(y-a[1])**2+(z-a[2])**2
   if(s<best){end=a;best=s}
  }
  part.support=[p,end];anchors.push(p)
 }
 return art
}
export function putSign(b,art){
 for(const o of art.out){b.push(o.g,o.c,o.matrix);b.rod(brass,...o.support,.026,5)}
}
export function crownLine(b,t,g){
 const {anchors:[a,z],z:w,y}=g,W=z-a,x=(z+a)/2,r=signOf(t),gate=portOf(t)
 const [dark,color,glint]=gate?.paint||r.paint
 const level=y-.98
 b.box(dark,x,level,w,W+.4,.38,.82)
 b.box(cream,x,level-.182,w,W+.49,.097,.84)
 b.box(brass,x,level+.18,w,W+.51,.092,.89)
 if(gate){
  const art=mounted(gate,W*.949,3.55)
  b.in(x,level+.215,w,0,()=>putSign(b,art))
 }
 for(const u of [a,z]){
  b.cyl(dark,u,level+.294,w,.136,.21,2.201,8)
  b.cyl(glint,u,level+1.365,w,.21,.29,.121,8)
  b.cyl(color,u,level+1.714,w,.048,.381,.639,6)
  b.ball(brass,u,level+2.017,w,.146,.148,.145,7)
 }
 for(let i=0;i<=12;i++){
  const u=a+(i+.5)/13*W,h=.239+.104*r.profile[i%5]
  if(r.motif%3===1){
   b.box(i%2?color:glint,u,level-.19-h*.42,w,W/13*.917,h*.85,.091)
   b.box(cream,u,level-.18-h*.67,w+.063,W/13*.83,.041,.045)
  }else if(i%2===0){
   b.rod(dark,[u,level,w],[u,level-.23-h*.394,w],.035,5)
   b.ball(i%4?glint:color,u,level-.25-h*.394,w,.161,.212,.161,7)
  }
 }
}
// The entrance is built on the two lamp footings. The rigid span keeps the aisle open.
export function gateway(b,m){
 const r=signOf(m.t),[dark,body,tone]=r.paint
 const {z,y,anchors:[left,right]}=m.gantries[0]
 const W=right-left,k=r.motif
 for(const x of [left,right]){
  b.cyl(dark,x,2.45,10.54,.186,.235,4.503,8)
  for(let i=0;i<5;i++)b.cyl(i%2?brass:tone,x,1.26+i*.696,10.54,.247,.26,.122,8)
  b.rod(dark,[x,4.26,10.54],[x,y,z],.15,7)
  b.rod(body,[x,3.74,10.54],[x*.858,y-.29,z],.111,7)
 }
 const curve=v=>[left+W*v,y-.048-(k===1||k===7?.078:k===2||k===6?.43:.91)*(1-S(PI*v)),z]
 if(k===1||k===7){
  b.box(body,0,y-.061,z,W+.22,.261,.473)
  b.box(dark,0,y+.156,z,W+.41,.201,.656)
  b.box(tone,0,y+.232,z,W+.445,.087,.686)
 }
 for(let i=0;i<18;i++){
  const u=i/18,v=(i+1)/18,mid=(u+v)*.5,p=curve(u),q=curve(v),[x,h]=curve(mid)
  const c=[tone,body,cream,body,dark][(i+m.t)%5]
  if(k!==1&&k!==7)b.rod(dark,p,q,.102,6)
  if(k===2||k===6){
   b.ball(leaf,x,h,z,.388,.246,.171,6)
   b.ball(i%2?tone:body,x,h-.114,z+.161,.199,.183,.162,7)
   if(i%3===1)b.ball(cream,x,h+.099,z+.163,.164,.155,.149,7)
  }else if(k===1||k===7){
   const len=.527+.185*S(PI*v*3)+r.profile[i%5]*.049
   b.box(c,x,h-.14-len/2,z,.493,len,.073)
   b.box(brass,x,h-.121-len*.85,z+.049,.443,.05,.029)
  }else if(k===8||k===4){
   const len=.565+r.profile[i%5]*.092
   b.cyl(c,x,h-len*.43,z,.217,.013,len,5)
   b.cyl(cream,x,h-.016,z,.24,.241,.109,5)
  }else if(k===5){
   const H=.32+r.profile[i%5]*.128
   b.cyl(c,x,h-H*.47,z,.132,.152,H,8)
   b.cyl(brass,x,h-H*.91,z,.189,.18,.093,8)
  }else{
   b.rod(brass,p,[p[0],y+.14,z],.024,4)
   b.rod(body,[p[0],y+.14,z],[q[0],y+.14,z],.08,6)
   if(i%2){
    b.rod(brass,[x,h,z],[x,h-.424,z],.034,4)
    b.tor(c,x,h-.396,z,.235,.06,true,10,5)
    b.ball(k===3?brass:tone,x,h-.409,z,.117,.117,.088,6)
   }
  }
 }
 for(const x of [left,right])b.rod(dark,[x,y-1,z],[x,y+.172,z],.167,7)
}
export function localFront(b,t,h){
 const {j,width:w,height:H,depth:d}=h,r=signOf(t),[a,p,e]=r.paint,k=r.motif
 const style=(k+j+r.profile[j])%6,z=d*.5+.325
 if(H<4.83)return
 const top=H-.29,H1=top-4.04
 // Bay windows, sun screens, eaves and living walls, placed outside the glass.
 const side=j%2?1:-1
 for(const s of [-1,1]){
  const x=s*(w*.5-.265)
  b.box(a,x,2.212,z-.218,.358,4.413,.271)
  b.box(e,x,3.324,z-.049,.384,.396,.124,0,PI/4)
 }
 if(style===0||style===4){
  b.box(a,0,4.095,z+.144,w-.381,.155,.814)
  for(let n=-3;n<=3;n++){
   const x=n*(w-.97)/7
   b.box(p,x,4.275,z+.387,.684,.29,.318)
   b.ball(n%2?leaf:0x81bc54,x,4.494,z+.37,.365,.239,.265,6)
   b.ball(n%2?e:cream,x+.176,4.566,z+.557,.148,.165,.153,6)
  }
 }else if(style===1||style===2){
  for(let n=0;n<6;n++){
   const x=(n-2.5)*(w-.47)/6
   b.box(a,x,4.04+H1/2,z,.093,H1+.113,.18)
   if(style===2||n%2===0)b.rod(p,[x-(w-.62)/12,4.04,z],[x+(w-.62)/12,top,z],.078,6)
  }
  b.box(e,0,top,z,w+.12,.146,.382)
 }else{
  for(let i=0;i<5;i++){
   const x=(i-2)*(w-.485)/5,ww=(w-.43)*.2,h0=top-.18+r.profile[(i+j)%5]*.063
   b.box(i%2?p:a,x,h0,z,ww,.32,.673)
   b.box(e,x,h0-.12,z+.307,ww+.013,.076,.126)
   if(style===5)b.box(i%2?e:cream,x,h0-.308,z+.217,ww*.981,.375,.087)
  }
 }
 b.rod(a,[side*w*.46,3.01,z-.14],[side*w*.46,3.86,z+.23],.062,6)
}
