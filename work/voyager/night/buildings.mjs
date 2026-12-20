import {T,V,v,u,S,C,pi,tau,abs,min,max,mix,sat,seg,ramp,wave,pulse,frac,step,swing,complex,group,mesh,lock,built,finish,Yard,material,unlit,velvet,brass,lit,cotton,halo,lamp,soft,colour,ink,night,navy,sea,mint,ice,teal,cream,milk,gold,gilt,amber,red,rose,plum,iris,dust,wood,berry,seal,star,disk,wheel,mapEach,tile,brush,rng,curve,lettering,line,view,mshot,setupLook,pointsLight,sparkles,polar,hex,pile,at,ribbon,raw,stars,lantern,moth,outline,arc,trace,lightmap} from './art.mjs'
export const rock=0x544269,bluestone=0x596995,iron=0x2c3f65,black=0x132138,slate=0x3f577b,elm=0x27303f,
 alabaster=0xffe8bc,pale=0xffcd9d,spice=0xd34b3a,blue=0x11588d,moss=0x14857c,sage=0x72c191,emerald=0x13675e,copper=0xc66a41,bronze=0xaa5223
export const roofs=[0x176375,0x134c80,0xa73639,0x2f4f86,0x9a475a,0x265676,0x226781,0x3454a1,0x91446c,0xd65e35,0x008275,0x6467a2,0x12596f]
export const bricks=[0xdf8371,0xffc485,0xda7155,0xffddad,0xb85b5d,0xffd4a4,0xec9c6e,0x7cbfbd,0xe3a6a4,0xa4afd6,0xffd3a7]
export const windowColors=[0xffb854,0xffde84,0xff9d46,0xffda8d,0xff7841,0xffdb87,0x81e9fc,0xffd798]
export function half(b,c,x,y,z,r,depth,n=18){
 b.in(x,y,z,0,()=>b.cyl(c,0,0,0,r,r,depth,n,0,0,pi/2))
}
export function scallop(b,c,x,y,z,w,n=7,d=.68){
 const r=w/(n*2)
 b.box(c,x,y+.041,z+d*.475,w,.076,d,0,0,.173)
 for(let i=0;i<n;i++){
  const xp=x-w*.5+(i+.5)*r*2,col=i%2?cream:c
  b.box(col,xp,y+.078,z+.49*d,r*2,.068,d+.022,0,0,.189)
  disk(b,col,xp,y-.041*d,z+.985*d,r,.081,10)
 }
}
export function peak(b,col,x,y,z,r,h,rank=0,n=17){
 const profile=rank%3===0?[[1.04,0],[1.14,.122],[1,.18],[.918,.34],[.676,.624],[.146,.871],[.107,1]]:rank%3===1?
 [[1.11,0],[1.061,.156],[.858,.276],[.474,.591],[.248,.83],[.09,1]]:
 [[1.08,0],[1.06,.151],[.929,.19],[.969,.34],[.874,.471],[.679,.619],[.43,.758],[.161,.876],[.108,1]]
 const q=profile.map(([u,v])=>[u*r,v*h])
 b.in(x,y,z,0,()=>{
  b.lathe(col,q,n)
  b.cyl(bronze,0,.016*h,0,r*1.081,r*1.019,.103*h,n)
  b.ring(gold,r*1.074,.048*h,r*.035,n,5)
  if(n>=12)wheel(n>17?10:6,a=>b.path([gilt,bronze,amber][rank%3],q.map(([t,b])=>[S(a)*t,b,C(a)*t]),.028*r,n>17?16:9,5))
  b.cyl(gilt,0,h,0,.029*r,.163*r,r*.538,10)
  b.ball(gold,0,h+.226*r,0,.117*r,.131*r,.117*r,8)
 })
}
export function gable(b,x,y,z,w,h,d,roof,frame,brick,trim=true){
 for(const s of [-1,1]){
  b.sheet(brick,1,1,(u,k)=>[w*(u-.5)*(1-k),k*h,s*d*.5])
  const len=Math.hypot(w*.5,h),p=-s*Math.atan2(h,w*.5)
  b.box(roof,x+s*w*.253,y+h*.51,z,len+.451,.218,d+.47,0,p)
  if(trim){
   b.box(frame,x+s*w*.253,y+h*.516,z+d*.5+.197,len+.532,.143,.173,0,p)
   b.box(iron,x+s*w*.5,y,z,.16,.154,d+.46)
  }
 }
 b.rod(frame,[x,y+h+.105,z-d*.55],[x,y+h+.105,z+d*.55],.092,6)
}
// Matched transforms for diffuse and emissive geometry.
export function together(bs,x,y,z,yaw,fn,roll=0,pitch=0,size=1){
 const take=i=>i===bs.length?fn(...bs):bs[i].in(x,y,z,yaw,()=>take(i+1),roll,pitch,size)
 take(0)
}
export function lamphouse(bs,param){
 const {w,h,d,k=0,detail=1,rand=rng(k*92+132),reverse=0}=param
 const [b,l]=bs
 const brick=param.brick??bricks[k%bricks.length],cap=param.roof??roofs[(k+1)%roofs.length],frame=param.frame??[wood,amber,cream,0x8c4a46,0x2b526c][k%5],awning=param.shade??[red,teal,amber,0xbe3d63][k%4]
 const roofH=param.roofH??w*(.284+rand()*.312)
 const shade=0x4f3a49
 b.box(brick,0,h*.5,0,w,h,d)
 b.box(rock,0,.226,0,w+.116,.452,d+.144)
 b.box(frame,0,h-.094,0,w+.192,.231,d+.218)
 const nc=w>4.74?3:2,nr=Math.max(1,Math.floor(h/2.02))
 const step=h/nr,ww=w/(nc+.147)
 for(let side=0;side<(reverse?2:1);side++){
  together(bs,0,0,0,pi*side,()=>{
   for(let j=0;j<nr;j++){
    const y=(j+.508)*step
    if(j||detail)b.box(frame,0,j*step+.162,d/2,w+.058,.084,.23)
    for(let i=0;i<nc;i++){
     const x=(i-(nc-1)/2)*ww,op=j===0&&i===nc-1&&detail
     const wy=op?step*.791:step*.507,wx=ww*.626,zc=d*.5
     const col=param.light||windowColors[Math.floor(rand()*windowColors.length)]
     b.box(shade,x,y,zc,wx+.143,wy+.151,.217)
     if(rand()<.861||op)l.box(col,x,y,zc+.117,wx,wy,.043)
     else b.box(iron,x,y,zc+.117,wx,wy,.043)
     if(detail){
      b.box(frame,x,y,zc+.151,.062,wy,.073)
      b.box(frame,x,y+wy*.141,zc+.158,wx,.061,.076)
      b.box(frame,x,y-wy*.518,zc+.158,wx+.1,.096,.239)
      if(op){
       b.box(wood,x,y-wy*.34,zc+.154,wx,.387*wy,.072)
       b.ball(gold,x+wx*.36,y-wy*.16,zc+.229,.059,.052,.043,7)
      }
     }
    }
   }
   if(!side&&detail){
    for(let s of [-1,1])b.box(frame,w*.482*s,h*.5,d*.5,w*.042,h,.159)
    scallop(b,awning,0,step*.924,d*.5,w*1.03,7,.746)
    if(nr>1&&k%3===1){
     b.box(wood,0,step+.187,d*.5+.417,w*.879,.142,1.004)
     for(let n=0;n<=10;n++)b.box(frame,w*(n/10-.5)*.888,step+.523,d*.5+.902,.06,.616,.063)
     b.box(gilt,0,step+.856,d*.5+.902,w*.932,.082,.117)
    }
   }
  })
 }
 if(detail){
  // Weatherboarding, carved gables and side lights, visible in the moving roof shot.
  for(const sign of [-1,1]){
   for(let j=0;j<nr;j++){
    b.box(frame,sign*(.5*w+.03),j*step+.183,0,.114,.141,d+.073)
    for(let k=0;k<2;k++){
     const y=(j+.51)*step,xx=sign*(w*.5+.04),z=d*(k-.5)*.498
     b.box(frame,xx,y,z,.166,step*.582,d*.25)
     l.box(windowColors[(k+j)%6],xx+sign*.099,y,z,.028,step*.483,d*.214)
     b.box(wood,xx+sign*.127,y,z,.039,step*.533,.068)
     b.box(wood,xx+sign*.127,y+.214,z,.039,.062,d*.248)
    }
   }
  }
 }
 if(k%4){
  b.in(0,h,0,0,()=>gable(b,0,0,0,w,roofH,d,cap,k%3?gilt:alabaster,brick,detail))
  disk(b,frame,0,h+roofH*.326,d*.5,w*.11,.127,12)
  disk(l,0xffce69,0,h+roofH*.326,d*.5+.081,w*.078,.031,12)
  if(detail)b.box(frame,0,h+roofH*.326,d*.5+.129,.063,w*.157,.081)
  if(detail)for(const s of [-1,1])for(let j=1;j<8;j++){
   const f=j/8
   b.box(frame,s*w*.5*f,h+roofH*(1-f)+.176,0,.052,.04,d+.419)
  }
  b.box(wood,-w*.269,h+.641*roofH,-d*.268,w*.13,roofH*.791,w*.13)
  b.box(copper,-w*.269,h+roofH*1.052,-d*.268,w*.16,.221,w*.17)
 }else{
  b.cyl(cap,0,h+.233*roofH,0,w*.471,w*.752,roofH*.5,8)
  peak(b,cap,0,h+.429*roofH,0,w*.45,roofH*1.295,k,detail?12:8)
  b.box(cream,0,h,0,w+.293,.147,d+.286)
 }
 if(detail&&k%5===3){
  const x=.257*w,z=d*.449
  b.cyl(copper,x,h-.307,z,w*.165,w*.165,h*.341,10)
  peak(b,cap,x,h-.304+.171*h,z,w*.199,.41*w,2,12)
 }
}
export function evergreen(b,x,y,z,h,seed=0,fine=false){
 const col=[0x158468,0x03596a,0x458968,0x127263,0x598553,0x198677][seed%6]
 b.cyl(wood,x,y+.19*h,z,h*.036,h*.052,.382*h,6)
 if(seed%4===1)b.ball(col,x,y+.615*h,z,h*.328,h*.424,h*.331,fine?14:7)
 else for(let i=0;i<3;i++)b.cyl(i===1?0x368674:col,x,y+h*(.425+.191*i),z,.016*h,(.264-i*.045)*h,.429*h,fine?13:7)
 if(fine){
  for(let i=0;i<5;i++){
   const a=2.39996*i+seed
   b.ball([0x3e9576,0x6ea059,0x409977][i%3],x+S(a)*.193*h,y+(.41+i*.077)*h,z+C(a)*.193*h,.158*h,.151*h,.159*h,9)
  }
 }
}
export function clock(g,x,y,z,r=1,face=0,roman=false){
 const root=group(g,x,y,z,r)
 root.rotation.y=face
 const tex=brush(1024,1024,(c,w,h)=>{
  c.scale(512,512);c.translate(1,1);c.fillStyle='#ffe6ac';c.beginPath();c.arc(0,0,1,0,tau);c.fill()
  const navy='#252847',dull='#bb7423'
  for(let n=0;n<60;n++){
   c.save();c.rotate(n*tau/60)
   c.fillStyle=n%5?navy:dull
   const w=n%5?.011:.024
   c.fillRect(-w*.5,-.972,w,n%5?.057:.114)
   if(!(n%5)){c.fillStyle=navy;c.beginPath();c.arc(0,-.519,.011,0,tau);c.fill()}
   c.restore()
  }
  for(let i=0;i<12;i++){
   const s=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i]
   if(roman)c.font='700 .184px Georgia'
   else c.font='700 .228px Georgia'
   c.fillStyle=navy;c.textAlign='center';c.textBaseline='middle'
   c.save();c.translate(.716*S(i*pi/6),-.716*C(i*pi/6)+.004)
   c.scale(.001,.001);c.font=roman?'600 171px Georgia':'600 222px Georgia'
   c.fillText(roman?s:String(i||12),0,0);c.restore()
  }
  c.lineWidth=.005;c.strokeStyle=dull;for(const a of [.47,.483,.965]){c.beginPath();c.arc(0,0,a,0,tau);c.stroke()}
  c.scale(.001,.001);c.font='italic 680 77px Georgia';c.fillStyle='#985728';c.textAlign='center';c.fillText('Starfall',0,269)
 })
 built(root,b=>{
  disk(b,iron,0,0,-.13,1.148,.218,74)
  b.tor(copper,0,0,-.025,1.061,.117,true,91)
  b.tor(gold,0,0,.043,1.008,.038,true,96)
  wheel(12,a=>{b.ball(amber,1.087*S(a),1.087*C(a),.066,.052,.052,.053,9)})
 },brass)
 tile(root,2,2,tex,0,0,.029,{alphaTest:.29})
 const needles=mapEach(3,i=>{
  const h=group(root,0,0,.058+.027*i)
  const w=[.073,.049,.017][i],l=[.523,.814,.916][i],c=i===2?0xcf2d24:0x172345
  built(h,b=>{
   b.box(c,0,l*.398,0,w,l*1.098,.018)
   disk(b,c,0,-l*.192,0,w*1.039,.024,17)
   star(b,c,0,l*.816,.016,w*1.51,.613,4,.011)
   b.box(c,0,l*.926,.007,w*.692,w*.713,.019,0,pi/4)
   if(i===2){disk(b,0xcd6921,0,0,.032,.101,.036,30);disk(b,gold,0,0,.053,.064,.014,28)}
  },lit(1.071))
  return h
 })
 return {root,set(s){
  needles[0].rotation.z=-s*tau/43200;needles[1].rotation.z=-(s%3600)*tau/3600
  needles[2].rotation.z=-(Math.floor(s)+step(seg(0,.143,frac(s)),3))*tau/60
 }}
}

