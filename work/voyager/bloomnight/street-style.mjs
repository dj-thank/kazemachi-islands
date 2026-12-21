// SPDX-License-Identifier: MIT
// Architectural details follow the existing envelopes of the upper wall and
// cantilever. Local dyes and house numbers are stable as time moves on.
import {houseBook} from './quarter-book.mjs'
import {tradePaint} from './trade-fittings.mjs'
const {sin:S,cos:C,PI}=Math
const rice=0xfff2d5,tea=0x6e3323,pine=0x1b6964,leaf=0x5a9b43,gold=0xffc65a,
 steel=0x244458,glass=0x81dbe1,red=0xe34b38,pink=0xff7198,white=0xfffbeb
const types=[
 // Plaster, structural frame, upper sash, soffit, paving.
 [0xffdbac,0x874026,0x268b96,0xeb713a,0xe4b177],
 [0xda9673,0x214a51,0x91e5dd,0xfca82d,0x9daaa7],
 [0xffebdb,0x2e8067,0xace0c8,0xe24776,0xf7c3c6],
 [0x354d81,0x172549,0xeab84f,0x3853a1,0x5e729b],
 [0xcab8e8,0x60368e,0x72dfef,0x9f74ca,0xb5b5df],
 [0xb34838,0x682237,0xffda84,0xa32a42,0xc79279],
 [0xf6d493,0x613c22,0x49834d,0x95ae41,0xe3c27f],
 [0x518599,0x173e68,0xf59836,0xdb4d36,0xd9a468],
 [0x984835,0x562b2a,0xe2b262,0x1a8577,0xb68b66],
 [0xeafbec,0x197387,0x5bbfc7,0x1b879f,0x7ec7c8]
]
function mix(a,b,r){
 const ch=i=>Math.round((((a>>i)&255)*(1-r)+((b>>i)&255)*r))
 return ch(16)<<16|ch(8)<<8|ch(0)
}
export function townPaint(k,t,j,item){
 const [wall,beam,sash,edge,walk]=types[k],noise=.07+.21*(.5+.5*S(t*.923+j*2.39))
 const zone=houseBook[t]
 const [a,p,e]=zone.paint,stone=zone.profile[j]/7
 return [mix(mix(wall,0xfff7d9,.21),p,.28+stone*.29),mix(beam,a,.69),mix(sash,e,.58),mix(edge,p,.73),mix(walk,e,.33)]
}
export function shopGlass(b,k,t,j,w,H,z,paint){
 const [,beam,sash]=paint
 const inset=z+.058,foot=3.26,span=H-foot-.17
 const rows=span>3.4?2:1,h=span/rows
 const count=[4,5,4,3,4,6,3,3,2,4][k]+(j===0?1:0),pitch=(w-.71)/count
 for(let n=0;n<rows;n++){
  const y=foot+(n+.5)*h
  if(n)b.box(beam,0,y-h*.5,inset,w,.169,.21)
  for(let i=0;i<count;i++){
   const x=pitch*(i-(count-1)/2),lit=(t*11+i*3+n+j)%7<2
   const glassTone=lit?0xffdd8a:mix(sash,steel,.32+.22*C(t+i*1.396+n))
   const r=Math.min(h*.389,pitch*.403)
   if(k===7||k===9||k===3){
    // Copper portholes, foaming sea glass and astronomical observation slits.
    b.cyl(k===9?beam:gold,x,y,inset+.072,r,r,.233,12,0,0,PI/2)
    b.cyl(steel,x,y,inset+.21,r*.842,r*.842,.062,12,0,0,PI/2)
    b.cyl(k===3?(lit?gold:0x5694b5):glassTone,x,y,inset+.251,r*.674,r*.674,.033,12,0,0,PI/2)
    if(k===3){
     b.box(gold,x,y,inset+.284,.065,h*.949,.064)
     b.box(gold,x,y,inset+.292,pitch*.82,.056,.072)
     b.box(white,x,y,inset+.334,.194,.194,.055,0,PI/4)
    }else{
     b.box(rice,x,y+r*.17,inset+.282,r*1.273,.069,.053)
     if(k===9)b.box(beam,x,y,inset+.29,.071,r*1.449,.058)
    }
   }else if(k===4){
    b.sheet(beam,1,1,(u,v)=>[x+(u-v)*pitch*.486,y+(u+v-1)*h*.49,inset+.086])
    for(const side of [-1,1]){
     b.sheet(side===1?glassTone:glass,1,2,(u,v)=>[x+side*u*(1-Math.abs(v-.5)*2)*pitch*.412,y+(v-.5)*h*.808,inset+.174])
    }
    b.box(gold,x,y,inset+.186,.048,h*.923,.068)
   }else if(k===8){
    b.box(beam,x,y,inset,pitch-.084,h-.081,.189)
    const levels=h>2.5?3:2
    for(let a=0;a<levels;a++){
     const hh=(h-.201)/levels,sy=y-h/2+.137+hh*a
     for(let v=0;v<7;v++){
      const w0=(pitch-.335)/7,X=x+(v-3)*w0
      const ht=hh*(.52+.361*S((t+i*4+v+j*3+a)*1.997)**2)
      b.box([red,pine,gold,0x395990,0xcd7544,rice][(v+i+a+t)%6],X,sy+ht*.5,inset+.169,w0*.872,ht,.214)
      b.box(gold,X,sy+ht*.754,inset+.281,w0*.802,.042,.036)
     }
     b.box(tea,x,sy-.025,inset+.171,pitch-.07,.112,.321)
    }
   }else if(k===1||k===5){
    const rw=pitch*.401,ty=y+h*.38-rw
    b.cyl(k===1?rice:gold,x,ty,inset+.058,rw,rw,.176,12,0,0,PI/2)
    b.cyl(glassTone,x,ty,inset+.156,rw*.779,rw*.779,.069,12,0,0,PI/2)
    const d=ty-y+h*.422
    b.box(k===1?rice:gold,x,ty-d*.5,inset+.094,rw*2,d,.119)
    b.box(glassTone,x,ty-d*.5+.037,inset+.169,rw*1.561,d-.065,.068)
    b.box(beam,x,ty,inset+.213,rw*1.704,.072,.064)
    b.box(beam,x,y-h*.029,inset+.22,.062,h*.702,.059)
    b.box(beam,x,y-h*.4,inset+.174,pitch*.96,.128,.358)
   }else{
    b.box(beam,x,y,inset+.031,pitch*.817,h*.778,.167)
    b.box(glassTone,x,y,inset+.146,pitch*.681,h*.665,.087)
    b.box(white,x,y,inset+.225,.058,h*.692,.075)
    b.box(white,x,y+.04,inset+.231,pitch*.729,.057,.072)
    b.box(beam,x,y-h*.386,inset+.203,pitch*.965,.114,.312)
    if(k===2){
     const sy=y-h*.339
     b.box(t%2?tea:pine,x,sy,inset+.351,pitch*.788,.222,.343)
     for(let l=-1;l<=1;l++){
      const X=x+l*pitch*.212
      b.ball(leaf,X,sy+.193,inset+.39,.219,.163,.178,5)
      b.ball([pink,white,gold,red][(i+l+1+t)%4],X,sy+.272,inset+.467,.152,.162,.131,6)
     }
    }else if(k===6){
     for(let side of [-1,1])b.box(leaf,x+side*pitch*.386,y,inset+.261,pitch*.163,h*.763,.139)
    }else{
     for(const side of [-1,1])b.rod(beam,[x+side*pitch*.492,y-h*.46,inset+.212],[x+side*pitch*.213,y+h*.46,inset+.212],.057,5)
    }
   }
  }
 }
 if(k===7||k===9){
  for(let j=0;j<2;j++)b.box(j?k===7?white:red:beam,0,H-.281-j*.157,z+.248,w,.151,.249)
 }
}
// A shop canopy changes both its cross-section and edge silhouette by trade.
export function canopy(b,k,t,h,shop){
 const w=h.width,z=h.depth*.5,[,beam,sash,edge]=townPaint(k,t,h.j,shop)
 const span=w-.44,N=h.j?9:13,unit=span/N
 const [primary,accent]=tradePaint(k)
 if(k===1||k===6||k===8){
  const wood=k===1?steel:k===6?tea:beam
  b.box(wood,0,2.854,z+.641,span+.115,.14,1.293)
  for(let i=0;i<N;i++){
   const x=(i-(N-1)/2)*unit
   b.box(k===1?i%2?0x94ccbb:sash:k===8?i%2?pine:edge:i%2?0x965333:0xb86936,x,2.975,z+.653,unit-.025,.109,1.249)
   if(k===6)b.box(wood,x,2.831,z+1.164,.109,.304,.197)
   if(k===8)b.box([red,pine,gold,0x5989a1][(i+t)%4],x,2.756,z+1.244,unit-.046,.352,.099)
  }
  b.box(k===1?accent:wood,0,2.937,z+1.26,span+.133,.209,.084)
  if(k===1)for(let i=-2;i<=2;i++)b.box(steel,i*span*.225,2.937,z+.661,.071,.296,1.274)
  return
 }
 if(k===5||k===3){
  const height=k===5?.432:.304
  b.box(edge,0,2.916,z+.628,span,.196,1.241)
  for(let i=0;i<N;i++){
   const x=(i-(N-1)/2)*unit
   b.box(k===5?primary:beam,x,2.781,z+1.179,unit+.003,height,.22)
   if(k===5)b.sheet(i%2?edge:primary,3,3,(u,v)=>[x+unit*(u-.5),2.63-v*.167*S(u*PI),z+1.279+.021*S(u*PI)])
   b.box(gold,x,2.793,z+1.309,.131,.131,.051,0,k===5?0:PI/4)
  }
  for(let s of [-1,1])b.box(gold,0,2.789+s*height*.48,z+1.28,span+.054,.048,.06)
  return
 }
 for(let i=0;i<N;i++){
  const x=(i-(N-1)/2)*unit,c=i%2?mix(rice,accent,.132):edge
  if(k===4){
   b.sheet(i%2?glass:sash,1,1,(u,v)=>[x+(u-.5)*unit,3.125-.261*v,z+.019+1.212*v])
   b.sheet(i%2?0x996bcf:beam,2,1,(u,v)=>[x+(u-.5)*unit,2.873-.462*v*S(PI*u),z+1.231])
   b.box(rice,x,2.87,z+1.224,unit+.015,.061,.06)
  }else if(k===7){
   b.sheet(c,3,5,(u,v)=>[x+(u-.5)*unit,3.118-.438*v+.131*S(PI*v)-.098*S(PI*u)*v,z+.036+1.214*v])
   b.rod(beam,[x+.5*unit,3.095,z],[x+.5*unit,2.672,z+1.26],.033,4)
  }else{
   b.sheet(c,2,5,(u,v)=>[x+(u-.5)*unit,3.125-.424*(1-C(v*PI*.5)),z+.014+1.239*S(v*PI*.5)])
   if(k===2)b.ball(i%2?pink:edge,x,2.696,z+1.253,unit*.501,.224,.061,7)
   else b.box(c,x,2.595,z+1.245,unit+.006,.25,.09)
   if(k===9)b.box(i%2?edge:rice,x,2.577,z+1.29,unit*.387,.057,.056)
  }
 }
}
// Stay inside the same overhead collider. A clear sight line is kept through
// the arch so the next workshop and its trade sign can be read from spawn.
export function arcade(b,k,t,line,row){
 const {anchors:[lo,hi],z,y}=line,width=hi-lo,mid=(hi+lo)*.5,outer=z+.226
 if(k===3||k===5||k===8||k===4){
  const [a,p,e]=tradePaint(k)
  const h=k===5?1.677:k===4?1.271:1.565
  const at=(v,shift=0)=>[lo+width*v,y-h*(1-S(PI*v))+shift,outer]
  for(let i=0;i<18;i++){
   const v=i/18,q=(i+1)/18
   b.rod(k===8?tea:a,at(v),at(q),.152,6)
   b.rod(k===4?white:p,at(v,.172),at(q,.172),.043,5)
   const [x,Y]=at((i+.5)/18)
   if(k===5){
    const length=.23+.163*C(PI*i/3)
    b.cyl(p,x,Y+.064+length/2,outer,.111,.118,length,7)
   }else if(i%2===0)b.box(k===8?rice:p,x,Y,outer+.131,.133,.133,.066,0,PI/4)
   if(i%3===0&&k!==5)b.rod(a,at(v),[lo+width*v,y+.263,outer],.038,5)
  }
  for(const u of [lo,hi])b.rod(a,[u,y-h,outer],[u,y,z],.137,6)
  if(k!==5)b.rod(a,[lo,y+.281,outer],[hi,y+.281,outer],.092,6)
  if(k===4)for(let i=1;i<12;i++){
   const [x,Y]=at(i/12)
   b.cyl(i%2?glass:e,x,Y-.323,outer,.248,.012,.678,4,PI*.25)
  }
  if(k===8)for(const dir of [-1,1]){
   b.sheet(rice,5,3,(u,v)=>[mid+dir*u*1.031,y-.409+.237*S(u*PI)-v*.61,outer+.182])
   b.rod(tea,[mid,y,outer+.126],[mid,y-1.056,outer+.126],.042,5)
  }
  if(k===3){
   b.tor(gold,mid,y-.685,outer,.501,.047,true,20,4)
   b.ball(0xffdf8a,mid,y-.69,outer,.298,.3,.199,8)
   b.rod(gold,[mid,y,outer],[mid,y-.689,outer],.027,5)
  }
  return true
 }
 return false
}
