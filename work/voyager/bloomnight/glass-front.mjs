// Station coordinates. The short branch starts just after the ticket gates.
// Its open ends, railings, hoof stops and walking envelope share these dimensions.
export const CX=20.5,CZ=50,LIP=.0255,bridgeZ=41.5
const {sin,cos,PI,hypot,abs}=Math
const tau=PI*2,teal=0x126061,marine=0x123c50,mint=0x72d6be,gold=0xecac52,warm=0xffdb83,white=0xffedce,dark=0x173049
export const inStudio=(u,v)=>u>=2.14&&u<22.32&&Math.abs(v-bridgeZ)<1.56||hypot(u-CX,v-CZ)<7.21||abs(u-CX)<1.58&&v>41&&v<=45.5
export function roomFloor(u,v){
 if(u>=2.04&&u<=21.76&&abs(v-bridgeZ)<=1.126)return true
 if(abs(u-CX)<1.013&&v>=bridgeZ&&v<=45.87)return true
 const r=hypot(u-CX,v-CZ)
 return r>=1.96&&r<=5.23
}
export function roomSolids(box){
 box(12,bridgeZ,-1.72,20,3.12,1.799)
 box(CX,42.9,-1.72,3.33,3.74,1.799)
 // A low cylinder and a roof made of narrow occupied strips. Leave air over the bridge.
 for(let i=-6;i<=6;i++){
   const x=i*1.1,z=Math.sqrt(7.13**2-(Math.max(0,abs(x)-.55))**2)
   box(CX+x,CZ,-2.77,1.11,z*2,2.795)
   box(CX+x,CZ,3.47,1.11,z*2,1.3+z*.727)
 }
 box(CX,CZ,8.67,2.422,2.422,2.95)
 for(let i=0;i<18;i++){
    let a=tau*(i+.5)/18
    box(CX+6.72*sin(a),CZ-6.72*cos(a),-.16,.271,.271,4.58)
 }
 box(CX,CZ,.01,2.89,2.89,2.67)
}
export function glassPier(b,l,rail,accent){
 const x=CX,z=CZ
 // L-shaped extension from the station. Align all top faces with the market.
 function segment(u,v,w,d){
   b.box(marine,u,-.536,v,w,1.057,d)
   b.box(teal,u,-1.213,v,w*.95,.315,d*.955)
   b.box(gold,u,-.314,v,w+.012,.072,d+.018)
   b.box(mint,u,-.894,v,w+.01,.038,d+.017)
   b.box(0xac6646,u,-.0285,v,w,.071,d)
 }
 segment(12.214,41.5,19.428,3.08)
 segment(x,43.53,2.86,1.12)
 for(let k=0;k<46;k++){
  const u=2.51+.421*(k+.5)
  b.box([0xc1835b,0xab6847,0xbd8059,0xb57348][k%4],u,.0125,41.5,.413,.026,3.06)
  if(k%4===1)l.box(warm,u,.03,41.5,.21,.009,.21,PI/4)
 }
 for(let i=0;i<4;i++)b.box(i%2?0xb8764f:0xce8864,x,.0125,43.182+i*.32,2.86,.026,.308)
 rail(2.38,40.02,21.91,40.02,9,teal)
 rail(2.38,42.98,19.1,42.98,8,teal)
 rail(21.91,40.02,21.91,43.54,2,teal)
 rail(19.1,42.98,19.1,43.54,1,teal)
 for(let s of [-1,1]){
  b.box(white,12.1,.032,41.5+1.15*s,19.2,.01,.037)
  l.box(mint,12.1,.029,41.5+1.23*s,19.2,.007,.037)
 }
 // Deep stepped cast brass base, with a copper drum and a floor mosaic.
 b.cyl(marine,x,-.935,z,7.015,6.68,1.84,48)
 b.cyl(teal,x,-2.47,z,6.68,3.87,1.25,48)
 b.cyl(gold,x,-3.13,z,3.9,3.69,.161,36)
 b.cyl(marine,x,-3.54,z,3.74,.81,.667,36)
 b.cyl(gold,x,-4.02,z,.82,.47,.36,16)
 b.cyl(white,x,-.041,z,6.957,6.97,.133,64)
 b.cyl(mint,x,-.261,z,7.006,7.011,.159,64)
 b.tor(gold,x,-1.336,z,6.811,.127,false,48,5)
 b.cyl(teal,x,.026,z,4.59,4.606,.004,60)
 b.cyl(0x255768,x,.031,z,3.21,3.221,.004,60)
 for(let r of [1.83,2,3.18,4.39,4.63,5.12])b.tor(r===4.39?gold:0xfcdb8f,x,.03,z,r,.021,false,64,4)
 for(let i=0;i<48;i++){
   const a=i*tau/48,u=sin(a),v=cos(a),key=i%3===0
   const w=key?white:i%2?gold:mint
   b.box(w,x+4.08*u,.035,z+4.08*v,key?.154:.063,.007,key?.412:.195,a)
   b.box(key?gold:teal,x+4.883*u,.029,z+4.883*v,.188,.008,.188,a+.785)
   if(key)l.box(warm,x+2.56*u,.037,z+2.56*v,.29,.006,.29,a+.785)
 }
 // Glasshouse silhouette stays present in adjacent towns too.
 const aa=18
 for(let i=0;i<aa;i++){
  const a=tau*(i+.5)/aa,c=cos(a),s=sin(a)
  const p=x+6.641*s,q=z-6.641*c
  const pt=(y,r)=>[x+r*s,y,z-r*c]
  b.cyl(marine,p,1.853,q,.075,.109,3.66,8)
  b.cyl(gold,p,.369,q,.139,.191,.689,8)
  b.cyl(gold,p,3.383,q,.181,.093,.364,8)
  if(i!==aa-1){
    let a0=a+PI/aa,u=x+6.541*sin(a0),v=z-6.541*cos(a0)
    b.box(teal,u,.414,v,2.294,.796,.23,-a0)
    b.box(gold,u,.871,v,2.332,.133,.266,-a0)
  }
  let h=pt(3.58,6.64)
  for(let j=1;j<=6;j++){
    const w=j/6*1.423,next=pt(3.58+4.99*sin(w),6.64*cos(w))
    b.rod(i%3===0?gold:teal,h,next,i%3===0?.105:.082,6);h=next
  }
  l.ball(warm,p,3.16,q,.105,.131,.105,5)
 }
 b.tor(teal,x,3.53,z,6.65,.131,false,54,6)
 b.tor(gold,x,3.698,z,6.632,.047,false,54,5)
 b.tor(gold,x,6.995,z,4.844,.066,false,54,5)
 b.cyl(marine,x,8.54,z,1.013,1.184,.39,24)
 b.cyl(gold,x,8.85,z,.76,1.086,.29,24)
 l.cyl(0xffdfa2,x,9.31,z,.64,.64,.73,16)
 b.cyl(teal,x,9.96,z,.102,.941,.82,16)
 b.cyl(gold,x,10.58,z,.027,.055,.75,8)
 l.ball(warm,x,10.985,z,.155,.155,.155,6)
 // A work table. Radius is subtracted from the walking envelope above.
 b.cyl(marine,x,.218,z,1.194,1.39,.385,36)
 b.cyl(gold,x,.407,z,1.184,1.231,.107,36)
 b.cyl(teal,x,.653,z,1.42,.944,.455,36)
 b.cyl(marine,x,.93,z,1.61,1.629,.17,48)
 b.tor(gold,x,1.008,z,1.581,.043,false,48,6)
 l.tor(warm,x,.821,z,1.368,.026,false,48,4)

}
