import * as T from 'three'
import {stalls,eachShop,marketLights,bouquet,displayShelf} from './market-day.mjs'
import {object,swatch as p,ribbon,tau,pi,C,S,polar,rng} from './dockyard.mjs'
const {milk,china,shade,slate,deep,marine,teal,aqua,mist,gold,sun,red,coral,blue}=p

// The middle trading arcade is built in local metres. Awnings, projecting
// wayfinding signs and shop counters can be inspected from either direction.
const signs=stalls.map(({id,name,en,color})=>[String(id+1).padStart(3,'0'),name,en,color])
function lettering(index){
 if(!globalThis.document)return
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=512;canvas.height=192
 const [number,title,sub,color]=signs[index]
 ctx.fillStyle='#143653';ctx.fillRect(0,0,512,192)
 ctx.fillStyle=color;ctx.fillRect(6,6,132,180)
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='800 60px Arial';ctx.fillText(number,72,105)
 ctx.font='800 57px "Yu Gothic UI", sans-serif';ctx.fillText(title,323,74)
 ctx.fillStyle='#b0e9ec';ctx.font='bold 24px Arial';ctx.fillText(sub,323,142)
 ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeRect(3,3,506,186)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return new T.MeshBasicMaterial({map:tex})
}
function pennants(root,frame,a,mat,kind){
 frame.at(201,11,a,()=>{
  frame.box(marine,0,5.11,1.08,.11,.094,3.73)
  for(const d of [-1,1])frame.cyl(teal,0,4.914,1.676+d*.871,.041,.041,.54,6)
  frame.box(gold,0,4.128,1.669,.16,1.159,2.967)
  frame.ball(gold,0,5.111,2.968,.133,.189,.133,8)
 })
 if(mat)for(let d of [-1,1]){
  const m=new T.Mesh(new T.PlaneGeometry(2.828,1.059),mat)
  m.name='通りの看板';m.userData.streetShop=stalls[kind].id
  m.position.fromArray(polar(202.669,15.128,a))
  m.position.add(new T.Vector3(d*.087*C(a),0,-d*.087*S(a)))
  m.rotation.y=a+d*pi/2
  root.add(m)
 }
}
function stall(b,w,kind,seed){
 displayShelf(b,w,seed,kind)
 const color=[0xea4c79,0x009ec1,0xf47d1d,0x4261bc][kind]
 const plank=0xd99857,light=0xffc577
 // The windows are recessed behind a striped scalloped valance.
 b.box(deep,0,2.487,-.23,w*.985,4.26,.23)
 b.box(0x47778a,0,2.28,-.087,w*.934,3.77,.041)
 for(let d of [-1,1]){
  b.box(0x6fb8c9,d*w*.219,2.847,-.039,w*.385,2.03,.086)
  b.box(0x99d8da,d*w*.219-.17,2.912,.023,.23,1.855,.016,0,-.409)
  b.box(0x99d8da,d*w*.219+.122,2.94,.024,.054,1.726,.016,0,-.409)
  b.box(milk,d*w*.476,2.49,.067,.14,4.706,.21)
  b.box(milk,d*w*.02,2.706,.054,.077,2.78,.149)
  b.box(gold,d*w*.476,.584,.094,.25,.671,.268)
  b.box(teal,d*w*.476,1.18,.104,.142,.174,.248)
 }
 b.box(0xffe4b8,0,.745,.142,w*.907,.994,.268)
 b.box(color,0,.741,.29,w*.851,.638,.036)
 b.box(0xffd95b,0,.76,.311,.37,.37,.024,0,pi/4)
 b.box(plank,0,1.34,.306,w*.927,.192,.879)
 b.box(light,0,1.405,.319,w*.941,.079,.896)
 b.box(marine,0,3.864,.05,w,.22,.187)
 for(let k=0;k<9;k++){
  const x=(k-4)*w/9,col=k%2===1?milk:color
  b.box(col,x,3.94,.433,w/9+.001,.161,1.52,0,0,.31)
  b.box(col,x,3.623,1.123,w/9+.003,.303,.081)
  b.ball(col,x,3.47,1.123,w*.055,.141,.041,7)
 }
 for(let j=0;j<3;j++){
  const x=(j-1)*w*.279
  if(kind===0){
   bouquet(b,x,j,seed)
  }else if(kind===1){
   b.box(deep,x,1.477,.296,.434,.099,.351)
   b.box(milk,x,1.684,.188,.51,.398,.117,0,0,-.217)
   b.box(teal,x,1.69,.249,.442,.307,.046,0,0,-.217)
   b.box(sun,x-.08,1.731,.296,.163,.053,.024,0,0,-.217)
  }else if(kind===2){
   b.box(china,x,1.48,.379,.82,.099,.54)
   for(let d of [-1,1]){
    b.ball(0xeaa041,x+.182*d,1.633,.361,.184,.127,.192,8)
    b.box(0xffdf94,x+.182*d,1.757,.361,.034,.027,.221,.437)
   }
  }else{
   b.box(0xeeb26f,x,1.606,.38,.69,.329,.41)
   b.box(milk,x,1.608,.38,.116,.335,.418)
   b.box(light,x+.046,1.918,.29,.484,.303,.314)
   b.box(coral,x+.046,1.917,.29,.067,.311,.32)
  }
 }
}
export function station(root,mat){
 const group=new T.Group(),paints=signs.map((_,i)=>lettering(i))
 group.name='第二回廊・風待ち駅';root.add(group)
object(group,mat,'花屋と乗場',b=>{
  eachShop(({q,w,kind,j,k})=>{
    b.at(201,11,q,()=>stall(b,w,kind,(j+1)*11+k))
    if(k===0||k===5||k===9)pennants(group,b,q-.0095,paints[kind],kind)
  })
 })
 marketLights(group,mat)
const center=new T.Vector3(...polar(201,11,.39))
 return cam=>{group.visible=cam.position.distanceTo(center)<218}
}


// A real bridge landing with openings cut into the guardrails, a pair of
// station clocks, a glazed waiting hall and a garland across the transfer.
export function interchange(root,material){
 const group=new T.Group();group.name='第三回廊・風見橋';root.add(group)
 const a=pi/12
 const posts=object(group,material,'風見橋と連絡口',b=>{
 b.at(236,2,a,()=>{
  b.box(0xdce6ec,0,-.114,8.02,12.89,.76,13.79)
  for(let i=0;i<11;i++)b.box(0xb9d0de,0,.271,4.434+1.021*i,12.33,.012,.044)
// The outer stairs and guardrails continue into rail-hall.mjs.
  for(let side of [-1,1]){
   const x=side*6.36
   b.box(teal,x,.031,9.47,.31,.531,10.921)
   b.box(gold,x,1.54,9.47,.21,.17,10.93)
   b.box(china,x,.98,9.47,.155,.15,10.93)
   for(let j=0;j<6;j++)b.cyl(marine,x,.9,4.21+2.084*j,.068,.091,1.24,6)
   b.box(0x3f96a2,side*3.46,.273,9.52,.17,.014,10.38)
   b.box(milk,side*2.02,.275,9.52,.182,.015,10.36)
   for(let j=0;j<10;j++){
    b.box(milk,side*3.23,.284,-.8-j*.678,.22,.047,.44)
   }
   const ring=side*5.73,post=7.65
   b.cyl(marine,ring,4.44,.49,.081,.117,8.57,9)
   b.cyl(milk,ring,2.103,.49,.23,.277,4.1,9)
   b.cyl(gold,ring,4.16,.49,.322,.34,.159,9)
   b.ball(mist,ring,8.96,.49,.257,.302,.257,10)
   b.box(marine,ring,6.89,.703,.14,.155,1.742)
   b.in(ring,6.77,1.44,0,()=>{
    b.cyl(deep,0,0,0,1.1,1.1,.49,40,0,0,pi/2)
    b.cyl(gold,0,0,.24,1.03,1.03,.086,40,0,0,pi/2)
    b.cyl(milk,0,0,.29,.977,.977,.075,40,0,0,pi/2)
    for(let n=0;n<12;n++){
     const q=tau*n/12
     b.box(n%3?marine:coral,.834*S(q),.834*C(q),.334,.057,n%3?.12:.173,.059,0,-q)
    }
    b.rod(deep,[0,0,.38],[.58,.361,.38],.038,7)
    b.rod(deep,[0,0,.375],[-.344,.238,.375],.066,7)
    b.ball(gold,0,0,.389,.118,.118,.074,9)
   })
  }
  const curve=x=>6.338+1.931*(x/5.731)**2
  b.path(marine,Array.from({length:19},(_,j)=>{const x=j*11.46/18-5.73;return [x,curve(x),.539]}),.031,33,5)
  for(let i=-8;i<=8;i++){
   const x=i*.644,y=curve(x),h=.67+.223*(i%2===0)
   const c=ribbon[(i+14)%12]
   b.sheet(c,2,4,(u,v)=>[x+(.573-.565*v)*(u-.5),curve(x+(.573-.565*v)*(u-.5))-v*h,.55+v*.13+.079*S(v*pi)])
   b.ball(0xffe66e,x,y+.04,.558,.059,.059,.059,6)
  }
 })
 for(let i of [0,1]){
  const n=13,start=i*tau/24+.016,end=(i+1)*tau/24-.018
  const span=(end-start)*234/n,color=i?0x0087a5:0x00ab7a
  for(let k=0;k<n;k++){
   const q=start+(end-start)*(k+.5)/n
   b.at(236,2,q,()=>{
    b.box(marine,0,3.42,-.752,span*.912,5.59,.487)
    b.box(0x96cedd,0,3.747,-.436,span*.823,4.78,.216)
    for(let j of [-1,1]){
     b.box(0xbcedf1,j*.718,3.892,-.284,.42,3.641,.053,0,-.28)
     b.box(0xbcedf1,j*.718-.348,3.88,-.275,.08,3.641,.074,0,-.28)
     b.box(china,j*span*.449,3.61,-.216,.235,6.884,.592)
     b.box(gold,j*span*.449,5.688,-.209,.311,.192,.692)
    }
    b.box(china,0,3.812,-.159,.128,4.932,.302)
    b.box(china,0,4.367,-.128,span*.842,.181,.298)
    b.box(color,0,.91,-.063,span*.884,1.29,.314)
    b.box(mist,0,1.501,.038,span*.826,.121,.293)
    b.box(milk,0,5.938,-.022,span*.891,.335,.498)
    b.box(i?0x00bace:0x0bc483,0,6.407,.26,span*.998,.371,1.842,0,0,.147)
    b.box(milk,0,6.153,1.138,span*.991,.146,.18)
    if(k%2===0){
     b.box(teal,0,4.381,.404,.108,1.59,.143)
     b.ball(0xffedde,0,3.644,.415,.302,.445,.302,11)
     b.cyl(gold,0,4.034,.416,.111,.335,.312,9)
    }
   })
  }
 }
 })
 const point=new T.Vector3(...polar(236,3,a))
 return cam=>{group.visible=cam.position.distanceTo(point)<149}
}

