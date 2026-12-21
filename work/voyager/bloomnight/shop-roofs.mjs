// SPDX-License-Identifier: MIT
// Warehouse trusses, pagodas, tiled lanterns, station clocks and moving trade signs.
const {cos:C,sin:S,PI}=Math
const cream=0xfff1cd,wood=0x813923,ink=0x173e54,gold=0xffbb47,blue=0x41bad3,leaf=0x148365,red=0xdb5144
function trellis(b,h,w,d,paint,cap){
 const rise=1.87,run=w*.5+.29
 for(const side of [-1,1]){
  const roof=(u,v)=>[side*run*u,h+rise*(1-u),d*(v-.5)]
  b.sheet(paint,1,1,roof)
  for(const g of [-1,1]){
   const x=side*run*.5
   b.sheet(cap,1,1,(u,v)=>[side*run*u,h+rise*(1-u)*v,g*(d/2-.08)])
   b.rod(cream,[0,h+rise,g*d/2],[x*2,h,g*d/2],.114,6)
  }
  for(let k=0;k<7;k++)b.rod(cap,roof(0,k/6),roof(1,k/6),.054,5)
  b.box(cream,side*run,h-.038,0,.135,.177,d+.13)
 }
 b.rod(gold,[0,h+rise,-d*.54],[0,h+rise,d*.54],.119,8)
}
export function roofline(b,i,h,w,d,paint,cap,extra){
 const slab=(c,y,width,depth,height)=>b.box(c,0,h+y,0,width,height,depth)
 slab(ink,.04,w+.36,d+.38,.22)
 slab(cream,.198,w+.49,d+.53,.155)
 h+=.24
 switch(i){
  case 0:
   trellis(b,h,w,d+.33,paint,cap);break
  case 1:
   slab(paint,.11,w+.19,d+.21,.23)
   for(let side of [-1,1]){
    const x=w*.229*side
    b.cyl(cap,x,h+.296,0,1.76,1.76,.384,12)
    b.ball(paint,x,h+.433,0,1.742,1.32,1.742,12)
    b.cyl(gold,x,h+1.742,0,.1,.26,.44,8)
    b.ball(extra,x,h+2,0,.16,.16,.16,7)
   }break
  case 2:
   slab(paint,.13,w,d,.27)
   for(let k=-1;k<=1;k++){
    const x=k*w*.301,peak=k?1.41:2.19
    b.cyl(cap,x,h+.437,0,1.18,1.27,.45,6)
    b.cyl(k?paint:extra,x,h+.58+peak/2,0,.044,1.41,peak,6)
    b.ball(gold,x,h+.59+peak,0,.125,.125,.125,6)
   }break
  case 3:
   for(let k=0;k<4;k++){
    slab(k%2?paint:cap,.165+.355*k,w-.91*k,d-.51*k,.365)
    slab(k===3?gold:cream,.332+.355*k,w-.91*k+.14,d-.51*k+.14,.112)
   }
   for(let k=-1;k<=1;k++)b.cyl(extra,k*1.13,h+1.835,0,.097,.211,.79,8)
   break
  case 4:
   slab(paint,.27,w,d,.53)
   b.cyl(cream,0,h+.936,0,1.41,1.41,.917,12)
   for(let j=0;j<10;j++)b.at(1.391,h+.959,j*PI/5,()=>b.box(ink,0,0,0,.319,.581,.106))
   b.cyl(cap,0,h+1.566,0,1.4,1.821,.37,12)
   b.ball(extra,0,h+1.633,0,1.443,.836,1.443,12)
   b.cyl(gold,0,h+2.584,0,.03,.133,.72,7)
   break
  case 5:
   for(let k=0;k<6;k++){
    b.in((k-2.5)*w/6,h,0,0,()=>{
     b.cyl(k%2?extra:paint,0,.61,0,.84,.648,1.22,4,PI/4)
     b.cyl(cap,0,1.61,0,0,1.08,.82,4,PI/4)
     b.box(k%2?cream:paint,0,.44,0,.9,.89,d)
    })
   }
   break
  case 6:
   for(let k=-1;k<=1;k++)b.in(k*w/3,h,0,0,()=>trellis(b,0,w/3-.42,d+.25,k?paint:cap,k?cap:paint))
   break
  case 7:
   for(let k=0;k<3;k++){
    const y=h+.28+k*.72
    b.box(k%2?cap:paint,0,y,0,w-1.65*k,.568,d-k*.82)
    b.box(ink,0,y+.314,0,w+.6-k*1.632,.144,d+.51-k*.82)
    b.box(gold,0,y+.404,0,w+.48-k*1.632,.057,d+.44-k*.82)
   }
   break
  case 8:
   b.sheet(paint,11,1,(u,v)=>[(u-.5)*(w+.469),h+1.66*S(u*PI),(v-.5)*(d+.19)])
   for(const side of [-1,1]){
    b.sheet(cap,12,1,(u,v)=>[(u-.5)*(w+.455),h+v*1.66*S(u*PI),side*d*.5])
    for(let j=0;j<12;j++){
     const p=t=>[(t/12-.5)*(w+.46),h+1.66*S(t/12*PI),side*(d+.14)*.5]
     b.rod(cream,p(j),p(j+1),.085,6)
    }
   }
   for(let k=-2;k<=2;k++)b.box(ink,k*.73,h+.52,d*.5+.038,.484,.63,.11)
   break
  default:
   slab(cap,.12,w,d,.266)
   for(let side of [-1,1]){
    b.box(paint,side*w*.377,h+.425,0,1.1,.71,d-.411)
    for(let k=-1;k<=1;k++){
     let x=side*w*.377,z=k*1.23
     b.cyl(wood,x,h+1.145,z,.081,.098,.875,6)
     b.ball(k?leaf:0x6bb543,x,h+1.542,z,.597,k?.713:.923,.569,7)
     b.ball(extra,x+.19,h+1.666,z+.41,.2,.23,.2,6)
    }
   }
   for(let j=-3;j<=3;j++)b.box(cream,w*j/7,h+.525,d*.448,.073,.736,.073)
   b.box(gold,0,h+.892,d*.448,w,.11,.11)
 }
}
export function crest(b,g,k,h,w,d,colors){
 const [a,p,e]=colors
 const y=h+.268
 b.box(a,0,h+.066,0,w+.415,.44,d+.28)
 b.box(gold,0,y-.053,0,w+.517,.146,d+.36)
 b.in(0,y,0,0,()=>{
  const spine=(x,H,z=0)=>b.cyl(ink,x,H/2,z,.109,.166,H,7)
  switch(k){
   case 0:
    b.cyl(cream,0,2,0,1.01,1.62,4.03,9)
    b.cyl(a,0,4.617,0,.13,1.62,1.69,9)
    b.rod(gold,[0,3.27,0],[0,3.27,1.95],.29,8)
    for(let i=0;i<5;i++)g.in(0,0,0,0,()=>{
     g.box(wood,0,1.83,0,.159,3.72,.154);g.box(i%2?p:e,.383,2.38,0,.756,2.59,.122)
     for(let j=0;j<4;j++)g.box(cream,.4,1.13+.737*j,.081,.82,.07,.05)
    },i*2*PI/5)
    g.ball(gold,0,0,.095,.604,.604,.345,10);return
   case 1:
    b.box(p,0,1.41,0,4.65,2.897,2.47)
    b.cyl(a,0,3.414,0,.29,3.27,1.33,4,PI/4)
    b.cyl(gold,0,1.97,1.29,1.785,1.785,.31,32,0,0,PI/2)
    b.cyl(cream,0,1.97,1.46,1.628,1.628,.1,32,0,0,PI/2)
    for(let i=0;i<12;i++)b.in(0,1.97,1.55,0,()=>b.box(ink,0,1.36,0,.124,.316,.084),i*PI/6)
    g.box(red,0,.535,0,.118,1.45,.1);g.box(ink,.423,0,.052,.956,.166,.111)
    g.ball(gold,0,0,.142,.155,.155,.128,8);break
   case 2:
    for(let i=-2;i<=2;i++){
     const H=5.77-Math.abs(i)*1.42,x=i*1.801
     b.rod(leaf,[x*.68,0,0],[x,H,0],.157,7)
     b.ball(0x65b55a,x+.39,H*.512,.133,.863,.402,.346,8)
     const t=i?.63:1
     for(let j=0;j<7;j++)b.in(x,H,0,0,()=>b.ball(i?i<0?a:e:p,0,t,.11,t*.648,t*1.015,t*.5,8),j*PI*2/7)
     b.ball(gold,x,H,.393,t*.68,t*.68,t*.53,10)
    }break
   case 3:
    b.cyl(a,0,.488,0,1.74,2.27,.98,16)
    b.cyl(gold,0,1.4,0,1.07,1.68,.95,16)
    b.ball(p,0,3.324,0,1.66,1.66,1.66,16)
    b.tor(gold,0,3.324,0,2.714,.143,true,32,6)
    for(let i=0;i<8;i++)g.in(0,0,0,0,()=>g.ball(i%3?cream:e,0,2.702,0,.239,.239,.197,7),i*PI/4)
    g.tor(cream,0,0,0,2.086,.084,true,26,5)
    break
   case 4:
    for(let i=-3;i<=3;i++){
     const H=5.1-Math.abs(i)*.888
     b.in(i*1.09,0,0,0,()=>{
      b.cyl(i%2?e:p,0,H*.416,0,.664,.757,H*.903,5)
      b.cyl(i%2?a:0xb4f8fb,0,H,0,.001,.677,H*.311,5)
      b.rod(cream,[0,.18,.741],[0,H*.853,.651],.037,4)
     },-i*.099)
    }break
   case 5:
    for(let i=-6;i<=6;i++){
     const H=2.02+Math.abs(i)*.54+.31*C(i*3.14)
     b.cyl(i%2?gold:p,i*.605,H/2,0,.292,.32,H,9)
     b.cyl(cream,i*.605,H,0,.331,.322,.173,9)
     b.cyl(ink,i*.605,H+.095,0,.237,.237,.026,9)
     b.box(ink,i*.605,H-.44,.301,.21,.22,.063)
    }
    b.box(a,0,.37,.32,8.03,.698,.35);break
   case 6:
    for(let x=-1;x<=1;x++){
     const H=2.45+(x?0:1.51)
     b.cyl(wood,x*2.495,H/2,0,.193,.461,H,8)
     for(let j=0;j<6;j++){
      const X=x*2.495+C(PI*j/3)*1.1,Y=H+.48*S(j*2.094),Z=S(PI*j/3)*1.041
      b.ball(j%2?leaf:0x7ab744,X,Y,Z,1.367,1.317,1.212,8)
      b.ball(j%2?red:gold,X,Y,Z+1.064,.388,.45,.38,7)
     }
    }break
   case 7:
    b.cyl(a,0,.782,0,3.81,2.57,1.611,8)
    b.cyl(cream,0,1.502,0,3.83,3.64,.211,8)
    for(let i=-1;i<=1;i++){
     const H=i?4.634:6.247,x=2.136*i;spine(x,H)
     b.sheet(i?cream:p,6,5,(u,v)=>[x+(i===1?-1:1)*u*(1-v)*2.014,1.811+v*(H-2.13),.16+.684*S(u*PI)*(1-v)])
     b.box(i?e:red,x+.49,H-.249,0,.96,.451,.104)
    }break
   case 8:
    for(const side of [-1,1])b.in(0,.577,0,0,()=>{
      b.box(a,side*1.74,1.451,0,3.552,3.915,.813)
      b.box(cream,side*1.68,1.444,.448,3.195,3.51,.191)
      for(let i=0;i<5;i++)b.box(i===4?red:ink,side*1.577,.441+.488*i,.553,i===4?1.396:2.213,.119,.066)
    },side*.185)
    b.box(gold,0,1.95,.613,.143,3.887,.108);break
   case 9:
    for(let i=0;i<5;i++)b.cyl(i%2?red:cream,0,(i+.5)*.888,0,1.74-.145*(i+1),1.74-.145*i,.91,12)
    b.cyl(ink,0,4.53,0,1.515,1.566,.228,12)
    b.cyl(0xffee83,0,5.252,0,.77,.898,1.32,10)
    for(let j=0;j<6;j++)b.at(.891,5.278,j*PI/3,()=>b.cyl(ink,0,0,0,.051,.056,1.4,5))
    b.cyl(a,0,6.127,0,.16,1.267,.74,10)
    b.ball(gold,0,6.605,0,.19,.226,.19,8);break
  }
 })
}
