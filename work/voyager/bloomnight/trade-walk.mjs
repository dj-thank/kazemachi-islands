// SPDX-License-Identifier: MIT
import {gateway,crownLine,signOf} from './market-crown.mjs'
import {arcade} from './street-style.mjs'
import {tradePaint} from './trade-fittings.mjs'
import {districtKind} from './street-life.mjs'
const {PI,sin:S,cos:C,abs}=Math
const gold=0xffbc42,white=0xfff2ce,wine=0xa63839,ink=0x173b50,green=0x3a9957,copper=0xb65738,light=0x8ad5cf
const blades=(b,x,y,z,c,r)=>{
 b.cyl(gold,x,y+.008,z,r*.117,r*.111,.023,8)
 for(let i=0;i<6;i++)b.in(x,y,z,i*PI/3,()=>{
  b.box(c,0,0,r*.328,r*.191,.012,r*.515,.162)
  b.box(white,0,.004,r*.516,r*.187,.013,r*.077)
 })
}
const petal=(b,x,y,z,c,r,n)=>{
 b.in(x,y,z,0,()=>{
  for(let i=0;i<n;i++)b.at(r*.495,0,2*PI*i/n,()=>b.ball(c,0,0,0,r*.281,.009,r*.474,6))
  b.cyl(gold,0,.007,0,r*.257,r*.261,.017,8)
 })
}
// Everything here lies inside the existing pad and below the minimum flight clearance,
// or is an overhead fitting suspended from two actual points on the buildings.
export function walkTiles(b,m){
 const kind=districtKind(m.t),[a,p,e]=tradePaint(kind)
 for(const side of [-1,1]){
  const x=side*2.89,w=(m.t%7)*.137
  for(let i=0;i<9;i++){
   const z=10.63-i*2.123,q=x+.351*S(i*1.2+w+side*.214)
   if(kind===1){
    b.box(i%2?0xafa190:0xbb9b77,side*1.939,.036,z,2.673,.019,.436)
    for(const s of [-1,1]){
     const u=side*1.939+s*.77
     b.box(ink,u,.046,z,.123,.015,2.122)
     b.box(gold,u,.055,z,.059,.01,2.122)
    }
   }else if(kind===5){
    for(let j=0;j<3;j++){
     const zz=z+(j-1)*.706
     b.box(ink,x-side*.44,.038,zz,1.953,.022,.704)
     b.box(white,x-side*.458,.052,zz,1.814,.016,.651)
     if(![0,3].includes((i*3+j)%7))b.box(a,x+side*.031,.063,zz-.35,.988,.016,.298)
    }
   }else if(kind===0)blades(b,q,.05,z,i%2?a:e,1.055)
   else if(kind===2)petal(b,q,.048,z,[a,p,e][(i+m.t)%3],.63+.075*S(m.t+i),5+i%2)
   else if(kind===3){
    const next=x+.351*S((i+1)*1.2+w+side*.214)
    if(i<8)b.rod(a,[q,.045,z],[next,.045,z-2.123],.025,4)
    b.cyl(a,q,.044,z,.49,.493,.013,10)
    b.box(gold,q,.057,z,.772,.012,.167,PI/4)
    b.box(p,q,.057,z,.183,.012,.836,PI/4)
    b.cyl(white,q,.067,z,.16,.16,.011,8)
   }else if(kind===4){
    for(let j=-1;j<=1;j++){
     b.box(j===0?a:e,q,.045,z+j*.531,.57,.025,.572,PI/4)
     b.box(j===0?p:white,q,.061,z+j*.531,.366,.01,.366,PI/4)
    }
   }else if(kind===6){
    b.cyl(i%2?copper:e,q,.049,z,.51,.514,.017,13)
    b.box(green,q+.173,.064,z-.462,.508,.017,.244,.857)
    b.cyl(white,q-.164,.065,z-.21,.105,.105,.012,7)
   }else if(kind===7){
    for(const s of [-1,1])b.box(i%3===0?p:a,x+.38*s,.048,z,.971,.019,.197,-s*.527)
   }else if(kind===8){
    b.in(q,.044,z,S(i+tune(m.t))*.26,()=>{
     b.box(a,0,0,0,1.433,.017,1.011)
     for(const s of [-1,1]){
      b.box(white,.337*s,.014,0,.652,.013,.88)
      for(let n=0;n<3;n++)b.box(n===0?e:p,.331*s,.024,(n-1)*.202,.483,.009,.065)
     }
    })
   }else{
    for(let j=0;j<6;j++){
     const u=z+j*.3537
     b.box(j%2?a:e,x+.303*S(u*3),.045,u,1.384,.021,.359)
     b.box(light,x+.293*S(u*3),.061,u,.618,.012,.196)
    }
   }
  }
 }
}
const tune=t=>(t*3%26)/7
const shades=[0x24afa0,0xffde83,0xe45c44,0xff994b,0x217098]
export function rigging(b,m){
 const t=m.t,k=signOf(t).motif,[a,p,e]=signOf(t).paint
 // A crossbar and two braces span the street, with either a garland, signal,
 // folded sun shade, lanterns or a line of objects belonging to the local trade.
 for(let row=0;row<3;row++){
  const first=row===0
  if(first){gateway(b,m);continue}
  const {pair,z,y,anchors:[u0,u1]}=m.gantries[row]
  const center=(u0+u1)*.5
  const pt=v=>[u0+(u1-u0)*v,y-(k===1?.04:.774)*S(v*PI),z+.151*C(v*PI)]
  for(let j=0;j<2;j++){
   const h=pair[j],u=j?u1:u0,r=pt(j)
   if(first)b.rod(ink,[u,5.3,10.54],r,.059,6)
   else {
    b.rod(ink,[u,3.306,r[2]],r,.071,6)
    b.rod(ink,[u,(Math.min(h.height,y)-.61),r[2]],[u+(j?.52:-.52),Math.min(h.height,y)-1,r[2]],.051,6)
   }
   b.ball(gold,...r,.115,.122,.111,6)
  }
  if(row===2){crownLine(b,t,m.gantries[row]);continue}
  if(arcade(b,k,t,m.gantries[row],row))continue
  if(k===1){
   b.rod(a,pt(0),pt(1),.119,6)
   for(let i=0;i<12;i++){
    const p0=pt(i/12),p1=pt((i+1)/12)
    b.rod(a,[p0[0],y+.49*(i%2),z],[p1[0],y+.49*((i+1)%2),z],.05,5)
    b.rod(a,[p0[0],y+.49,z],[p1[0],y+.49,z],.055,5)
   }
   b.box(ink,center,y-.388,z,2.433,.653,.425)
   for(let j=-2;j<=2;j++)b.ball(j===0?gold:j>0?0x56daa2:0xff6841,center+j*.44,y-.362,z+.247,.157,.16,.082,8)
   continue
  }
  const n=12
  for(let i=0;i<n;i++){
   const left=pt(i/n),right=pt((i+1)/n)
   b.rod(ink,left,right,.026,5)
   const [x,h,w]=pt((i+.5)/n),c=[a,p,e,white,shades[(t+row)%5]][(i+row+t)%5]
   const length=.258+.133*(i%2)+.119*S(t+i*2.321)
   if(k===2||k===6){
    b.rod(green,left,right,.11,5)
    b.ball(green,x,h,w,.434,.178,.162,6)
    b.rod(green,[x,h,w],[x,h-length,w],.042,4)
    if(k===2){
     for(let j=0;j<5;j++)b.ball(i%2?p:a,x+.195*S(j*PI*.4),h-length+.195*C(j*PI*.4),w,.155,.149,.133,6)
     b.ball(white,x,h-length,w+.12,.136,.141,.09,7)
    }else{
     b.ball(i%3===0?gold:i%2?0xe85546:0xe8983d,x,h-length,w,.245,.251,.243,8)
     b.ball(0x88bf43,x+.177,h-length+.239,w,.193,.092,.164,6)
    }
   }else if(k===3||k===4||k===5){
    b.rod(gold,[x,h,w],[x,h-length,w],.025,5)
    const yy=h-length
    if(k===3){
     b.tor(p,x,yy-.257,w,.25,.03,true,10,4)
     b.ball(i%2?white:light,x,yy-.255,w,.185,.182,.177,8)
     b.rod(gold,[x,yy,w],[x,yy-.506,w],.024,4)
    }else if(k===4){
     b.cyl(c,x,yy-.142,w,.052,.224,.293,5)
     b.cyl(i%2?a:e,x,yy-.472,w,.221,.014,.376,5)
    }else{
     b.cyl(p,x,yy-.19,w,.084,.091,.439,7)
     b.ball(i%2?e:a,x-.125,yy-.376,w,.188,.132,.093,7)
     b.rod(p,[x,yy,w],[x+.195,yy-.105,w],.062,6)
    }
   }else if(k===7||k===8||k===0&&i%2){
    b.sheet(c,3,4,(u,f)=>[left[0]*(1-u)+right[0]*u-.132*f,(1-u)*left[1]+right[1]*u-f*(k===7?.708:.56),left[2]*(1-u)+right[2]*u+.14*S(f*PI)])
    if(k===8)b.box(white,x-.079,h-.261,w+.171,(u1-u0)/n*.66,.138,.031)
   }else{
    b.cyl(gold,x,h-.118,w,.042,.052,.253,5)
    b.ball(c,x,h-.421,w,.23,.281,.23,7)
    b.cyl(ink,x,h-.663,w,.109,.101,.064,6)
    b.cyl(white,x,h-.426,w,.235,.244,.072,8)
   }
  }
 }
}
