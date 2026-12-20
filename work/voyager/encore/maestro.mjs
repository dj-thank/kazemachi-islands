import {T,V,v,S,C,pi,tau,mix,abs,max,min,frac,step,ramp,seg,pulse,swing,wave,group,built,colour,trace,material,halo,lamp} from './rig.mjs'
const {milk,white,gold,cream,red,brass,sea,aqua,ink,blue,crimson,lemon}=colour
const indigo=0x082545,royal=0x0c4474,berry=0xdb0b36
function skate(parent,side){
 const g=group(parent,.211*side,0,0)
 built(g,b=>{
  b.ball(berry,0,.228,.049,.193,.128,.32,27)
  b.ball(indigo,0,.156,.054,.203,.081,.326,27)
  b.ball(0xff692e,0,.259,.143,.194,.123,.229,27)
  b.cyl(berry,0,.329,-.05,.169,.141,.168,24)
  b.cyl(milk,0,.397,-.05,.18,.166,.064,24)
  b.ball(milk,0,.313,.186,.136,.091,.122,27)
  for(let k=0;k<3;k++)b.rod(gold,[-.105,.387-k*.013,.106+k*.055],[.105,.387-k*.013,.105+k*.055],.016,8)
  for(let k of [-1,1]){
   b.rod(brass,[0,.121,k*.146],[0,.044,k*.146],.033,8)
   b.rod(gold,[0,.121,k*.146],[0,.044,k*.146+k*.061],.019,7)
  }
  b.path(white,[[0,.091,-.312],[0,.034,-.212],[0,.028,.157],[0,.051,.294],[0,.117,.361]],.028,24,7)
  b.ball(gold,0,.117,.361,.034,.034,.034,11)
  b.ball(gold,.171*side,.253,0,.03,.069,.067,16)
 })
 return g
}
function scarf(p,side){
 const g=group(p,.052*side,1.173,-.344)
 const stripe=trace(g,34,(q,t)=>{
  const pos=V(side*(.056+.283*q)+.218*S(q*11-7*t)*q,q*(.224+.205*side-.32*q)+.154*S(q*9-12*t)*q,-q*(1.247+.238*side))
  const u=V(.065*C(q*5+t*3),.091+.031*S(q*5+t*3),.019).multiplyScalar(.816+.431*q)
  return [pos.clone().sub(u),pos.clone().add(u)]
 },material(side<0?0xe31743:0xff5030,{roughness:.482,side:T.DoubleSide}))
 return stripe.update
}
export function maestro(parent){
 const g=group(parent),coat=group(g,0,.391,0)
 built(coat,b=>{
  b.ball(indigo,0,.414,0,.471,.534,.407,42)
  b.ball(white,0,.443,.119,.426,.483,.354,44)
  b.ball(royal,0,.387,-.263,.301,.375,.263,31)
  b.ball(indigo,0,.196,-.428,.22,.147,.31,24)
  for(const side of [-1,1]){
   b.path(royal,[[.201*side,.827,.301],[.311*side,.57,.319],[.442*side,.387,.15],[.459*side,.251,-.078]],.082,24,10)
   b.path(gold,[[.201*side,.823,.379],[.294*side,.58,.398],[.431*side,.337,.224]],.016,21,8)
   b.in(.115*side,.733,.432,0,()=>{
    b.ball(berry,0,0,0,.136,.103,.069,22)
    b.ball(red,.036*side,.036,.051,.071,.029,.016,17)
   },side*.19)
  }
  b.ball(gold,0,.726,.491,.059,.066,.048,21)
  for(let j=0;j<2;j++)b.ball(indigo,0,.516-.136*j,.468,.042,.044,.021,19)
  b.ball(crimson,0,.829,0,.414,.126,.435,37)
  b.tor(gold,0,.848,0,.425,.015,false,48)
 })
 const arms=[],feet=[],leg=[],scarfTails=[]
 for(const s of [-1,1]){
  const arm=group(coat,.352*s,.65,.008)
  built(arm,b=>{
   b.sheet(indigo,30,24,(u,r)=>{
    const x=u*.656,y=-.029+.067*S(pi*u),inv=Math.pow(max(0,S(pi*u**.617)),.639)
    return [s*x,y+.101*S(tau*r)*inv,-.341*u*u+.216*inv*C(tau*r)]
   })
   b.sheet(white,30,13,(u,r)=>{
    const x=u*.67,y=-.037+.065*S(pi*u),inv=Math.pow(max(0,S(pi*u**.617)),.639)
    return [s*x,y-.099*S(pi*r)*inv,-.331*u*u+.221*inv*C(pi*r)]
   })
   b.in(s*.454,.024,-.158,.78*s,()=>{b.cyl(gold,0,0,0,.128,.129,.053,22,0,pi/2);b.ball(red,0,.079,.018,.038,.034,.062,17)})
  })
  const lg=group(g,s*.218,.416,-.021)
  built(lg,b=>{b.cyl(indigo,0,.04,0,.139,.113,.268,26);b.cyl(cream,0,.002,0,.137,.118,.076,23)})
  arms.push({s,arm});feet.push({s,ft:skate(g,s),lg});scarfTails.push(scarf(g,s))
 }
 const face=group(coat,0,.871,.016)
 built(face,b=>{
  b.ball(indigo,0,.345,0,.59,.531,.535,57)
  b.ball(white,0,.198,.158,.538,.302,.401,48)
  for(const s of [-1,1]){
   b.ball(white,s*.192,.352,.31,.32,.339,.244,42)
   b.ball(0xff9977,s*.345,.2,.467,.106,.062,.039,26)
   b.ball(cream,s*.371,.205,.5,.028,.012,.011,13)
   b.path(royal,[[s*.107,.572,.482],[s*.19,.606,.478],[s*.276,.592,.461]],.022,15,8)
   b.in(.554*s,.352,-.038,s*pi/2,()=>{
    for(const [j,c] of [royal,brass,gold,ink,aqua].entries()){
     const r=[.218,.192,.181,.155,.117][j]
     b.cyl(c,0,0,.029*j,r,r,.1,33,0,0,pi/2)
    }
    b.ball(cream,0,0,.188,.019,.078,.023,14)
    b.ball(cream,0,0,.189,.059,.021,.023,14)
   })
  }
  b.path(ink,[[-.56,.398,0],[-.484,.718,0],[-.218,.891,0],[.169,.921,0],[.49,.731,0],[.56,.416,0]],.042,38,10)
  b.in(-.089,.812,-.069,.071,()=>{
   b.cyl(berry,0,0,0,.366,.334,.087,36)
   b.ball(0xee263e,0,.063,0,.428,.126,.382,39)
   b.tor(gold,0,-.024,0,.339,.019,false,38)
   b.ball(gold,0,.213,0,.072,.053,.068,23)
   b.ball(crimson,0,.224,0,.042,.049,.042,17)
  },.205,-.12)
  b.ball(0xfb6317,0,.146,.558,.139,.057,.086,25)
  b.ball(0xffad22,0,.212,.557,.167,.087,.155,31)
  b.ball(0xffdd4d,-.03,.247,.612,.092,.046,.068,16)
 })
 const eyes=[-1,1].map(s=>{
  const eye=group(face,.196*s,.381,.524)
  built(eye,b=>{
   b.ball(0x06152b,0,0,0,.089,.122,.051,33)
   b.ball(0x138e9a,0,-.033,.032,.067,.076,.021,25)
   b.ball(0x061831,-.011,.006,.039,.066,.092,.026,31)
   b.ball(white,-.029,.051,.066,.034,.038,.021,22)
   b.ball(white,.028,-.047,.062,.012,.013,.011,18)
  })
  return eye
 })
 // Keep the runner on the highest key under it. Key height and body roll
 // change independently. Do the solve in world space on actual blade vertices.
 for(const pair of feet){
  const pos=pair.ft.children[0].geometry.getAttribute('position')
  pair.blade=[];pair.raise=0
  for(let i=0;i<pos.count;i++)if(pos.getY(i)<.075)pair.blade.push(V().fromBufferAttribute(pos,i))
 }
 const mark=V()
 function pin(height,jump){
  g.updateWorldMatrix(true,true)
  let minGap=1e4
  for(const f of feet){
   const {ft,lg,blade,raise}=f
   const clearance=.244*raise+1.497*jump
   for(let j=0;j<5;j++){
    let gap=1e4
    for(const b of blade){
     mark.copy(b).applyMatrix4(ft.matrixWorld)
     gap=min(gap,mark.y-height(mark.x,mark.z))
    }
    const dy=(clearance-gap)/g.matrixWorld.elements[5]
    if(abs(dy)<.000002)break
    ft.position.y+=dy;lg.position.y+=dy
    ft.updateWorldMatrix(true,false)
   }
   for(const b of blade){
    mark.copy(b).applyMatrix4(ft.matrixWorld)
    minGap=min(minGap,mark.y-height(mark.x,mark.z))
   }
  }
  return minGap
 }
 function dance(t,turn,accent,tilt,heave=0){
  const cycle=tau*t,hop=abs(C(cycle))**1.871
  coat.position.y=.415+.054*hop+.072*accent
  coat.rotation.set(.057+.081*C(cycle)+.112*accent,-.133+.249*S(cycle),.098*C(cycle)+.201*tilt)
  face.rotation.set(-.054+.063*S(cycle*2),turn-.214*S(cycle+.314),.153*C(cycle-.42)-.091*tilt)
  for(const eye of eyes)eye.scale.y=1-.964*pulse(frac(t*.209+.264)-.5,.0173)
  for(const {s,arm} of arms){
   arm.rotation.z=(.437+.292*C(cycle*s+1.972*s)+.622*accent)*s
   arm.rotation.x=.633-.553*accent;arm.rotation.y=s*.284-.329*C(cycle)
  }
  for(const pair of feet){
   const {s,ft,lg}=pair
   const lift=max(0,S(cycle)*s),stride=C(cycle)*s;pair.raise=lift
   ft.position.set(s*(.209+.163*lift+.22*heave),.244*lift+.144*heave,min(.34,.32*stride+.147*s*heave))
   ft.rotation.set(.243*lift-.359*heave*s,.234*s,-.17*s*lift)
   lg.position.copy(ft.position);lg.position.y+=.436;lg.position.z-=.031
   lg.rotation.x=-.931*stride
  }
  for(const f of scarfTails)f(t)
 }
 return {g,coat,face,dance,pin}
}
