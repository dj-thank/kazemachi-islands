import {ribbon,swatch as p,pi,C,S,object,tau} from './dockyard.mjs'
import * as T from 'three'
const {milk,china,shade,marine,deep,teal,gold,mist}=p
// These are the local street signs, also used for choosing the nearest shop.
// The district number on each hanging board must be its playable destination.
export const stalls=[
 {id:2,name:'花市場',en:'FLOWER MARKET',color:'#d63468'},
 {id:1,name:'環状駅',en:'SKY RAILWAY',color:'#007d8b'},
 {id:7,name:'帆船港',en:'AIRSHIP PIER',color:'#ba5817'},
 {id:8,name:'図書の塔',en:'BOOK & LETTER',color:'#4a56b9'}
]
export function eachShop(put){
 for(let j=-1;j<=3;j++){
  const a=j*tau/24+.025,start=a+.016,end=a+tau/24-.018
  const w=(end-start)*199/11
  for(let k=0;k<11;k++){
   const q=start+(end-start)*(k+.5)/11,kind=((k/3|0)+j+3)%4
   put({q,w,kind,j,k})
  }
 }
}
const signs=[]
eachShop(({q,k,kind})=>{if(k===0||k===5||k===9)signs.push({a:q-.0095,...stalls[kind]})})
export function shopHere(angle){
 let choice=null
 for(const row of signs){
  const d=(angle-row.a)*204.49
  if(d>=-4.5&&d<=17&&(!choice||Math.abs(d-4.2)<Math.abs(choice.distance-4.2)))choice={...row,distance:d}
 }
 return choice
}
// Flower heads are small independent rosettes, growing out from the stem.
export function bouquet(b,x,j,seed){
 const ceramic=[0x00848e,0xe77f59,0xfffcf1,0x2767ab]
 const hues=[0xf45878,0xff9933,0xffdc64,0xfaf4d2,0xcb628b,0x9584fc]
 const col=ceramic[(j+seed)%4]
 b.cyl(col,x,1.625,.42,.202,.132,.355,11)
 b.cyl(milk,x,1.784,.42,.22,.207,.063,11)
 b.cyl(0x805240,x,1.813,.42,.179,.179,.022,11)
 b.cyl(gold,x,1.53,.42,.164,.157,.032,11)
 for(let k=0;k<3;k++){
  const a=tau*k/3+seed*1.97,v=.42+.11*C(a),u=x+.165*S(a)
  const h=2.074+(k===1?.19:0)+.081*S(seed+j*5+k*2)
  b.rod(0x21796a,[x,1.766,.42],[u,h,v],.017,5)
  b.in(x+.11*S(a),1.905+.035*k,.42+.085*C(a),a,()=>{
   b.ball(k===0?0x1e9b64:0x63b533,0,0,0,.082,.046,.157,7)
  },.42,.61)
  const color=hues[(j+seed*2+(k===0?1:0))%hues.length]
  b.in(u,h,v,-.72+.4*S(a),()=>{
   for(let z=0;z<5;z++){
    const f=tau*z/5+seed*.635
    b.in(.087*S(f),.083*C(f),0,0,()=>b.ball(color,0,0,0,.052,.085,.046,6),-f)
   }
   b.ball(0xffc435,0,0,.047,.062,.06,.055,8)
  },a*.6,-.33)
 }
}
export function displayShelf(b,w,seam,kind){
 const x0=w*.406*(seam%2?1:-1)
 b.rod(deep,[x0,2.94,.78],[x0,3.717,.78],.019,6)
 b.cyl(0xf9bb4b,x0,3.032,.78,.062,.107,.17,8)
 b.ball(0xffe9ac,x0,2.871,.78,.133,.19,.133,10)
 b.cyl(deep,x0,2.704,.78,.075,.04,.051,7)
 // A brass hand-painted motif and a lip on each bench replace a flat colour panel.
 b.box(0xf8cc8a,0,.478,.327,w*.836,.041,.028)
 b.box(0xf8cc8a,0,1.024,.327,w*.836,.041,.028)
 for(let s of [-1,1]){
  b.box(0xffe6a5,s*w*.401,.765,.327,.04,.562,.028)
  b.box(milk,s*.397,.77,.335,.146,.146,.038,0,.785)
  b.box(milk,s*.802,.77,.335,.45,.039,.041)
  b.cyl(0xc69256,s*w*.382,.777,.639,.058,.041,1.185,7)
  b.ball(gold,s*w*.382,1.318,.65,.082,.107,.078,7)
 }
 if(kind===1){
  for(let i=0;i<6;i++){
   b.box(i%2?milk:gold,-.65+.27*i,2.632,.16,.138,.049,.072)
   if(i<5)b.box(marine,-.52+.27*i,2.463,.16,.153,.037,.072)
  }
 }
 if(kind===3){
  for(let i=0;i<3;i++){
   const x=(i-1)*1.125
   b.box(0xe29a57,x,2.557,.14,1.074,.071,.33)
   for(let k=0;k<6;k++){
    const h=.28+.129*(1+S(k*2.7+seam))
    b.box(ribbon[(i*3+k+seam)%12],x-.415+k*.157,2.606+h/2,.143,.143,h,.297,0,k===5?-.19:0)
    b.box(gold,x-.415+k*.157,2.684,.293,.137,.035,.022)
   }
  }
 }
}
const makeGarden=(b,x,z,seed)=>{
 b.box(0xc78f67,x,.482,z,.421,.432,2.056)
 b.box(milk,x,.658,z,.484,.105,2.16)
 b.box(teal,x,.495,z,.449,.096,2.095)
 for(let k=-3;k<=3;k++){
  const h=.964+.115*C(k*2.4+seed),u=x+.05*C(k),v=z+.288*k
  b.ball(k%2?0x2a9f77:0x76b740,u,.823,v,.181,.182,.253,8)
  b.ball(k%2===0?0xff8c89:0xfff6b8,u,h,v,.148,.135,.168,7)
  b.ball(gold,u-.092,h+.084,v,.042,.034,.053,6)
 }
}
export const streetLamps=[]
for(let j=-1;j<=3;j++)for(let k=0;k<5;k++){
 const a=j*tau/24+.026+.049*k
 if(Math.abs((a+pi/6)%(pi/6)-pi/12)>=.038)streetLamps.push({j,k,a})
}
export function marketLights(group,mat){
 object(group,mat,'市場・花壇と風鈴',b=>{
  let count=0
  for(const {j,k,a} of streetLamps){
    b.at(201,11,a,()=>{
     const c=ribbon[(k+j+5)%12]
     b.cyl(teal,0,2.78,6.003,.044,.081,5.172,8)
     b.cyl(gold,0,5.258,6.003,.133,.082,.24,8)
     b.ball(c,0,5.566,6,.211,.302,.211,10)
     for(let side of [-1,1]){
      b.rod(deep,[0,4.98,6],[side*.635,4.762,6],.034)
      b.cyl(gold,side*.577,4.503,6,.073,.142,.41,7)
      b.ball(0xffe4a0,side*.577,4.212,6,.201,.316,.201,10)
     }
     if((count++%3)!==2)makeGarden(b,-1.24,5.981,j*9+k)
     const curve=t=>[.209*S(t*pi),5.237-.83*S(t*pi),6-5.82*t]
     b.path(marine,Array.from({length:13},(_,i)=>curve(i/12)),.017,21,5)
     for(let i=1;i<9;i++){
      const t=i/9,[x,y,z]=curve(t)
      b.ball(0xffdd84,x,y,z,.067,.07,.067,7)
      if(i%3!==0){
       const cc=ribbon[(i+4*j+k+12)%12]
       b.sheet(cc,3,3,(v,u)=>[x+.19*S(pi*u/2)+.012*C(v*4),y-.594*u+.189*(2*v-1)**2*u,z+(v-.5)*.387])
       b.box(0xfffcf1,x+.187,y-.328,z,.012,.116,.116,0,0,.785)
      }else{
       b.rod(gold,[x,y,z],[x,y-.231,z],.016,5)
       b.cyl(c,x,y-.339,z,.077,.181,.226,11)
       b.ball(gold,x,y-.52,z,.076,.09,.079,7)
       b.box(mist,x,y-.694,z,.058,.233,.13,0,.19)
      }
     }
    })
  }
 })
}
