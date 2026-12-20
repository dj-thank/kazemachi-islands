import {Yard,T,PI,S,C,tau,draw,glow,grp,V,texture,board,mat,tint,pool,halos} from './primitives.mjs'
const gold=0xfbb74f,brass=0xb67336,cream=0xffefbb,walnut=0x773923,red=0xba4245,ink=0x152440,teal=0x0c6a73
function enamel(s,t,metal,h){
 // Gently curved, turquoise filigree in the ribs of the carriage.
 const p=new Yard(),b=new Yard(),l=new Yard(),lights=[]
 for(let a of [-1,1]){
   p.box(walnut,a*.884,2.493,1.535,.83,.044,7.261)
   p.box(0x265760,a*.096,2.49,1.535,.197,.022,7.26)
   for(let x of [.196,.445,.621,1.128])b.box(gold,a*x,2.463,1.54,.021,.025,7.262)
   for(let i=0;i<38;i++){
      b.ball(gold,a*.559,2.471,-1.93+i*.186,.014,.014,.014,6)
   }
   for(let j=-1;j<=4;j++){
     const z=-.571+1.249*j
     for(let i of [0,1,2,3])p.box(i&1?0x833b22:0x984724,a*(.767+.127*i),2.461,z,.112,.021,1.168)
     b.box(gold,a*.886,2.439,z+.61,.894,.038,.028)
   }
   for(let z of [-1.96,.237,2.744,5.116]){
     p.box(walnut,1.27*a,1.61,z,.077,1.411,.143)
     b.box(gold,1.225*a,1.595,z,.018,1.326,.023)
     b.box(cream,1.237*a,1.027,z,.132,.04,.173)
     b.box(cream,1.237*a,2.164,z,.132,.047,.173)
     for(let v of [-1,1])b.path(gold,[[1.247*a,2.03,z],[1.23*a,2.165,z+v*.184],[1.274*a,2.219,z+v*.405]],.016,9,6)
   }
   for(let j=0;j<3;j++){
     const z=-.879+2.423*j
     p.box(walnut,a*1.291,2.29,z,.094,.119,2.398)
     b.box(gold,a*1.229,2.263,z,.029,.03,2.386)
     p.box(walnut,1.273*a,.933,z,.166,.057,2.398)
     b.box(gold,1.192*a,.928,z,.025,.039,2.397)
     for(let j=-3;j<=3;j++)b.box(gold,1.238*a,2.303,z+j*.205,.018,.05,.05,0,0,.785)
   }
   for(let z of [.828,5.011]){
     for(let y of [.262,.68,1.024,2.192,2.372])b.cyl(walnut,.709*a,y,z,.052,.052,.087,14)
     b.cyl(cream,.709*a,1.412,z,.041,.041,.637,16)
     for(let y of [1.072,1.721])b.cyl(brass,.709*a,y,z,.053,.058,.049,14)
   }
   for(let j=0;j<3;j++){
     // A folded night curtain against each end of the window, outside the passengers.
     const z=-1.979+2.365*j
     for(let i=0;i<6;i++){
       const y0=2.27-.26*S(i*.771),u=z+.036*i-.053
       p.cyl(i&1?0x922643:0xc24648,a*1.344,(2.312+y0)/2,u,.028,.018,2.312-y0,10)
       b.ball(cream,a*1.344,y0,u,.021,.03,.021,8)
     }
   }
   // Small etched metal plates, cup-shaped warm reading shades, brass lips.
   for(let z of [1.658,3.63]){
      p.box(0x593224,a*1.162,1.052,z,.036,.085,.151)
      b.box(gold,a*1.141,1.052,z,.016,.049,.12)
   }
 }
 for(let i=0;i<4;i++){
   const z=-1.056+1.716*i
   b.cyl(gold,0,2.466,z,.152,.147,.054,28)
   p.cyl(ink,0,2.423,z,.139,.127,.037,24)
   l.ball(cream,0,2.412,z,.125,.075,.125,22)
   b.tor(gold,0,2.395,z,.129,.009,false,34,7)
   lights.push([0,2.386,z,0xffdf94,.484])
 }
 // Wood relief and a little central clock above the door.
 for(let side of [-1,1]){
  for(let i=0;i<6;i++){
    const x=side*(.107+.165*i)
    p.box(i&1?0x0b5861:0x06616f,x,.682,5.121,.159,.93,.063)
    b.box(brass,x,.105,5.039,.141,.048,.02)
  }
  b.rod(gold,[.089*side,.629,5.018],[.089*side,1.054,5.018],.018,9)
  for(let y of [.633,1.045])b.rod(brass,[.089*side,y,5.018],[.089*side,y,5.121],.014)
 }
 b.box(brass,0,1.066,5.066,2.3,.028,.051)
 draw(s,p,t);draw(s,b,metal);draw(s,l,h)
 halos(s,lights,.63)
}
export function carriageLamps(g,ctx){
 const scene=grp(g),body=mat({roughness:.61}),metal=mat({metalness:.53,roughness:.34})
 enamel(scene,body,metal,glow())
 const hands=[]
 for(let [r,w,c,z]of [[.048,.007,0x103943,-1.925],[.067,.006,0x103943,-1.921],[.072,.003,0xe2362f,-1.916]]){
    const h=grp(scene,0,2.237,z),b=new Yard()
    b.box(c,0,r*.38,0,w,r*1.24,.004)
    b.ball(brass,0,0,.006,.008,.008,.004,12)
    draw(h,b,body);hands.push(h)
 }
 const beacon=grp(scene,0,0,5.028),b=new Yard()
 b.ball(0xffba31,0,0,0,.029,.029,.021,12)
 b.tor(cream,0,0,-.007,.043,.004,true,20)
 draw(beacon,b,glow())
 const seq=[[90,312],[266,210],[432,287],[621,170],[790,265],[928,155]]
 return (t,j)=>{
   const clock=ctx.minute()
   hands[0].rotation.z=-tau*clock/720;hands[1].rotation.z=-tau*clock/60;hands[2].rotation.z=-tau*t/60
   const v=Math.min(4.9999,Math.max(0,j.travel)*5),k=Math.floor(v),p=v-k
   beacon.position.set(2.1*(.5-(seq[k][0]*(1-p)+seq[k+1][0]*p)/1024),1.71+.998*(.5-(seq[k][1]*(1-p)+seq[k+1][1]*p)/512),5.028)
   beacon.scale.setScalar(.9+.21*S(t*5))
 }
}

