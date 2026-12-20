// The passengers ride in the local axes of the carriage. The hips stay on
// the top of the cushions. Look, breath, hands and shoes each have a phase.
import {Yard,T,PI,tau,C,S,V,grp,draw,mat,glow,tint,halos,pool} from './primitives.mjs'
import {wave,hump} from './route.mjs'
const gold=0xffbf48,cream=0xfff2d6,ink=0x231a32,boot=0x432840,sky=0x75dafb,milk=0xfffdee
const fern=0x126858,tea=0x167890,plum=0x673272,straw=0xe89a36
const blush=0xfa7771
const cycle=(a,i)=>a-i*Math.floor(a/i)
const bump=(t,m,r)=>Math.exp(-Math.pow((t-m)/r,2))
const wall=[-1,1]
const disc=(b,c,x,y,z,r,d,n=24)=>b.cyl(c,x,y,z,r,r,d,n,0,0,PI/2)
const art=(p,m,f,name='')=>{const b=new Yard();f(b);return draw(p,b,m,name)}
const faceSet=[
 // A small cat taking photos of the sky.
 [0xffb661,0xef5952,0x0c6b87,0xffe7aa,0x793b2d],
 // A white rabbit on her first trip to the Music Hall.
 [0xfff1d8,0x7554ac,0x14a68d,0xfa919a,0x427074],
 // A bespectacled bear, reading an invitation.
 [0xb57552,0x185763,0xf5ab35,0xfbd686,0x503124],
 // A songbird with a pocket harmonica.
 [0x9bd9ee,0x277a9a,0xe85e48,0x5668ac,0x194887]
]
function passport(b){
 b.box(0x8f3623,0,0,0,.315,.18,.031)
 b.box(0xfed47e,0,.01,.013,.299,.169,.012)
 b.box(cream,0,.009,.026,.288,.151,.008)
 for(let sign of wall)b.rod(0xbb6b37,[sign*.142,.081,.033],[0,-.007,.033],.0047,6)
 disc(b,0xb73336,0,-.007,.038,.033,.011)
 disc(b,gold,0,-.007,.045,.018,.005)
 for(let i=0;i<4;i++)b.box(i&1?tea:0xd6573c,i*.031-.137,-.05,.032,.016,.008,.006,0,.45)
}
function boxCamera(b){
 b.box(0x192942,0,0,0,.292,.171,.113)
 for(let y of [-.08,.08])b.box(gold,0,y,0,.296,.017,.126)
 b.box(ink,.005,.103,0,.128,.039,.086)
 b.box(milk,.103,.101,.01,.042,.016,.045)
 for(let [r,z,c]of [[.093,.065,gold],[.083,.089,ink],[.077,.119,0xe8bb61],[.064,.130,ink],[.052,.139,0x0b5d82]])disc(b,c,0,0,z,r,.027)
 b.ball(sky,-.012,.016,.157,.017,.013,.006,10)
 b.cyl(gold,-.09,.103,.018,.02,.02,.029,16)
 b.box(cream,-.11,.04,.058,.037,.021,.015)
}
function caseTag(b){
 b.box(0xffdf94,0,0,0,.205,.123,.016)
 b.box(0xb83a31,0,.013,.011,.198,.019,.012)
 for(let i of [-1,1])b.box(ink,i*.048,-.023,.011,.066,.006,.009)
 for(let i=0;i<6;i++)b.box(0xb66b35,-.069+.023*i,.044,.012,.004,.01,.009)
}
function reeds(b){
 b.box(0x3c2045,0,0,0,.253,.066,.148)
 for(let i=0;i<10;i++)b.box(i%3?cream:gold,-.112+.0248*i,.007,.075,.014,.027,.008)
 for(let y of [-.034,.034])b.box(gold,0,y,0,.267,.014,.156)
}
function passenger(p,i,side,z,k,material,patent){
 const [fur,coat,edge,lining,iris]=faceSet[i],seat=grp(p,.874*side,.628,z,k)
 seat.name=['空を撮る猫','初めての乗車券','便りを読む熊','ハーモニカの青い鳥'][i]
 seat.rotation.y=-side*PI*.5
 const torso=grp(seat,0,.105,.018),head=grp(torso,0,.502,.026)
 const eyes=[],paws=[],ears=[],shoes=[]
 art(torso,material,b=>{
   b.ball(coat,0,.091,0,.21,.179,.196,22)
   b.cyl(coat,0,.2,0,.146,.2,.248,28)
   b.cyl(edge,0,.075,0,.21,.217,.044,28)
   b.cyl(gold,0,.062,0,.218,.218,.011,28)
   b.cyl(edge,0,.332,0,.194,.201,.071,26)
   b.box(cream,.006,.305,.151,.11,.095,.015)
   for(let j=0;j<3;j++)b.ball(gold,0,.108+j*.066,.2-j*.009,.017,.017,.017,10)
   for(let s of wall){
    b.in(.054*s,.323,.182,0,h=>{h.ball(edge,0,0,0,.071,.042,.035,14);h.ball(coat,.03*s,0,.031,.024,.013,.008,9)},s*.27)
   }
   b.ball(gold,0,.321,.202,.042,.042,.034,20)
   b.box(cream,-.108,.207,.159,.071,.063,.021,0,.07)
   b.box(0xcc4d3c,-.11,.211,.173,.049,.015,.011,0,.07)
 },'鉛筆と切符のポケット')
 art(seat,material,b=>{
  b.ball(0x293650,0,.087,0,.198,.087,.153,19)
  for(let s of wall){
   b.rod(0x304465,[s*.101,.081,.045],[s*.117,.089,.303],.079,16)
   b.ball(0x213856,s*.117,.089,.303,.08,.08,.081,13)
  }
 })
 for(let s of wall){
   const foot=grp(seat,.117*s,.09,.303);shoes.push(foot)
   art(foot,material,b=>{
     b.cyl(0x293552,0,-.078,0,.072,.052,.16,16)
     b.cyl(cream,0,-.166,0,.057,.045,.107,14)
     b.cyl(edge,0,-.145,0,.059,.059,.024,16)
     b.ball(boot,0,-.222,.035,.074,.066,.114,20)
     b.ball(0x1a2036,0,-.26,.035,.071,.033,.112,17)
     b.box(gold,0,-.176,.097,.069,.019,.034)
   })
 }
 art(head,material,b=>{
   b.ball(fur,0,.118,0,.341,.303,.288,34)
   if(i===0){
    b.ball(cream,0,.047,.2,.219,.132,.091,26)
    for(let a of [-.062,0,.062])b.ball(0xcf642a,a,.317,.188,.023,.074,.026,14)
   }else if(i===2)b.ball(0xffd296,0,.029,.218,.182,.113,.093,27)
   if(i!==3){
     b.ball(i===1?0xef7771:ink,0,.066,.299,.032,.021,.022,16)
     if(i===0)for(let s of wall)for(let j=0;j<2;j++){
       b.rod(0x703c31,[s*.19,.033+.023*j,.219],[s*.383,.022+.046*j,.229],.0032,5)
     }
   }else{
    for(let s of wall)b.ball(milk,.117*s,.102,.177,.151,.152,.103,28)
    b.ball(0xffae28,0,.04,.29,.085,.04,.058,20)
    for(let j=0;j<3;j++)b.ball(0x3a73b9,(j-1)*.053,.406,.061,.047,.092-.018*j,.041,12)
   }
   for(let s of wall){
    b.in(s*.217,.029,.214,s*.59,h=>h.ball(blush,0,0,0,.05,.026,.013,15))
    if(i===2){
      b.tor(gold,s*.135,.129,.292,.094,.008,true,32,9)
      b.rod(0x693932,[s*.227,.13,.28],[s*.324,.118,-.03],.007,7)
    }
   }
   if(i===2)b.rod(gold,[-.044,.14,.291],[.044,.14,.291],.007,8)
   if(i===0){
    b.in(0,.375,-.016,0,g=>{
      g.ball(tea,0,0,0,.264,.098,.25,32)
      g.cyl(0x0b334a,0,-.031,0,.258,.26,.047,30)
      g.cyl(gold,0,-.023,0,.26,.26,.013,34)
      g.ball(gold,0,.087,0,.044,.022,.044,12)
      disc(g,gold,0,.004,.25,.047,.014,19)
    },-.087)
   }
   if(i===1){
    b.in(.074,.381,-.023,.391,j=>{
      j.cyl(coat,0,.032,0,.125,.17,.097,29)
      j.cyl(edge,0,.009,0,.154,.162,.044,29)
      j.cyl(lining,0,-.027,0,.201,.196,.019,28)
      for(let m=0;m<5;m++)j.ball(cream,.078+.027*S(m*tau/5),.041+.027*C(m*tau/5),.125,.022,.022,.021,10)
      j.ball(gold,.078,.041,.14,.018,.018,.019,10)
    },-.198)
   }
 },'こぼれる灯りの横顔')
 const mouth=grp(head,0,i===3?.012:.007,i===3?.294:i===2?.31:.292)
 const sm=art(mouth,material,b=>{if(i===3)b.ball(0xe38820,0,0,.012,.061,.023,.041,16);else b.path(ink,[[-.047,.015,0],[0,-.009,.002],[.047,.015,0]],.006,12,6)})
 const ah=art(mouth,material,b=>{b.ball(0x5a1d3a,0,-.009,.001,.044,.041,.011,19);b.ball(0xf88b80,0,-.028,.009,.029,.015,.004,15)})
 for(let s of wall){
   let ear=grp(head,s*(i===1?.199:.24),.301,-.041)
   ears.push(ear)
   art(ear,material,b=>{
    if(i===0){b.ball(fur,0,.065,0,.088,.159,.078,17);b.ball(0xfa9091,0,.084,.054,.041,.088,.031,14)}
    if(i===1){b.ball(fur,0,.102,0,.074,.228,.065,21);b.ball(lining,0,.106,.039,.052,.17,.034,20)}
    if(i===2){b.ball(fur,0,.045,0,.113,.109,.077,19);b.ball(lining,0,.049,.058,.067,.068,.028,18)}
    if(i===3){b.ball(edge,0,-.13,-.1,.101,.156,.08,16)}
   })
   const eye=grp(head,.133*s,.133,.253)
   eye.rotation.y=s*.254
   const open=grp(eye),pupil=grp(open,0,0,.029)
   art(open,material,b=>{
    b.ball(ink,0,0,0,.068,.089,.029,21)
    b.ball(milk,0,-.004,.005,.063,.081,.031,22)
   })
   art(pupil,patent,b=>{
     b.ball(iris,0,0,.004,.054,.071,.022,20)
     b.ball(ink,0,.009,.015,.046,.061,.016,24)
     b.ball(cream,-.016,.038,.027,.021,.021,.01,14)
     b.ball(0x96efff,.023,-.026,.029,.009,.009,.006,10)
   })
   const wink=art(eye,material,b=>b.path(ink,[[-.053,0,.029],[0,.023,.034],[.053,0,.027]],.008,12,7))
   const brow=art(eye,material,b=>b.path(i===1?0xcb7b67:iris,[[-.038,0,0],[0,.011,0],[.04,.002,0]],.009,9,6))
   brow.position.set(.009*s,.117,-.031)
   eyes.push({s,pupil,open,wink,brow})
 }
 const prop=grp(torso)
 art(prop,material,[boxCamera,caseTag,passport,reeds][i])
 const star=halos(prop,[[-.104,.048,.105,0xffefbc,.37],[.006,0,.194,0xd1fbff,.21]],0)
 for(let s of wall){
   const elbow=grp(torso),paw=grp(torso)
   const link=art(torso,material,b=>{b.cyl(coat,0,0,0,.071,.069,1,16)})
   const lower=art(torso,material,b=>{b.cyl(coat,0,0,0,.067,.062,1,16);b.cyl(edge,0,.271,0,.07,.07,.19,16);b.cyl(gold,0,.379,0,.067,.067,.055,16)})
   art(elbow,material,b=>b.ball(coat,0,0,0,.071,.071,.071,18))
   art(paw,material,b=>{b.ball(fur,0,0,0,.071,.069,.072,16);b.ball(fur,-.037*s,.034,.019,.039,.039,.041,11)})
   paws.push({s,elbow,paw,link,lower,base:V(.179*s,.277,0)})
 }
 const scratch=V(),up=V(0,1,0),end=V(),grip=V()
 function span(mesh,a,b){
   scratch.copy(b).sub(a);mesh.scale.y=Math.max(.0001,scratch.length())
   mesh.position.lerpVectors(a,b,.5);mesh.quaternion.setFromUnitVectors(up,scratch.normalize())
 }
 pool(p,seat.position.x,seat.position.z,.68,.85,0x231528,.71,.633,T.NormalBlending)
 function move(t,h,speed,nears){
   const f=cycle(h+(i===1?.629:.41*i),6.68+i*.24),k=cycle(t+i*1.238,4.4+.73*i)
   const brace=.036*S(2.94*t+i)+.039*C(4.38*h+i*1.91)*speed+.029*speed
   const pick=hump(.33,.973,1.54,2.08,f),flash=bump(f,1.275,.031),joy=hump(1.84,2.06,2.56,2.81,f)
   const greet=hump(1.34,1.86,3.28,3.84,f)
   const read=hump(.34,1.21,3.42,4.18,f)
   const whistle=hump(.1,.74,2.24,2.74,f)+hump(3.6,4.07,5.16,5.59,f)
   const glance=hump(.32,.74,1.57,1.93,f)+hump(4.22,4.78,5.63,6.352,f)
   const nod=C(h*6.73+i*1.37),bob=S(h*3.421+1.704*i),excite=i===0?joy:i===1?greet:i===2?read:whistle
   const breathe=.011*S(t*3.452+i*1.71)
   torso.position.y=.107+breathe*.38
   torso.rotation.set((i===2?.087*read:i===0?-.061*pick:.032*bob),-side*((i===0?.43:.21)+.087*bob+.21*glance),brace*.71,'YXZ')
   head.rotation.set(.038*nod+.019*S(t*3.571)+(i===0?-.118*pick:i===2?.323*read:i===1?-.172*greet:-.096*whistle),-side*((i===1?.228:.065)+.28*glance)+.114*S(k*2.05+i),.09*S(t*2.87+.877*i)+.109*excite*side)
   head.position.y=.49+breathe+.016*excite*nod
   const grin=i===1?.912*hump(1.75,2.05,2.412,2.56,f):joy*(i===2?.69:1)
   const say=i===1?greet*(.18+.38*S(f*5.431)**2)+nears*.486:i===0?.12+joy*.82:i===2?.49*nears:0
   sm.visible=say<.287;ah.visible=!sm.visible;ah.scale.y=.58+say*.63
   const blink=Math.max(bump(k,.275,.066),bump(k,2.871,.082),grin,i===0?bump(f,1.328,.142):0)
   for(let j=0;j<2;j++){
    const {s,pupil,wink,open,brow}=eyes[j]
    const shut=i===0&&s>0?Math.max(blink,pick*.91):blink
    open.visible=shut<.793;wink.visible=!open.visible;open.scale.y=1-.818*shut
    brow.position.y=.103+.015*excite+.006*nod;brow.rotation.z=s*(.12*nod+.21*grin)
    pupil.position.set(-s*.004-side*.008*glance,.001+.008*nod-(i===2?.013*read:0),.03)
    ears[j].rotation.set(.056*bob+.061*speed+.068*excite,0,-s*((i===1?.217:.382)+.076*nod+.11*excite))
    shoes[j].rotation.x=-.19+(.195+.141*excite)*S((3.14+i*.49)*t+1.71*i+s*1.14)
   }
   prop.rotation.set(0,0,0)
   if(i===0){prop.position.set(-.039*pick,.231+.369*pick,.351+.132*pick);prop.rotation.x=-.029-.093*pick}
   if(i===1){prop.position.set(-.133,.216+.049*bob,.284);prop.rotation.z=.107+.214*bob}
   if(i===2){prop.position.set(0,.151+.152*read,.288+.048*read);prop.rotation.x=-.97+.48*read;prop.rotation.z=.096*bob}
   if(i===3){prop.position.set(.012*S(t*5.11),.174+.314*whistle,.277+.104*whistle);prop.rotation.z=.067*nod}
   star.material.uniforms.alpha.value=i===0?flash*1.93:0;star.visible=i===0&&flash>.004
   prop.updateMatrix()
   for(let {s,elbow,paw,link,lower,base} of paws){
     const waveHand=i===1&&s===1,high=waveHand?greet:0
     if(waveHand){
       end.set(.296+high*(.186+.067*S(f*13.31)),.086+.479*high,.193+.082*high)
     }else{
       grip.set(s*[.15,.102,.158,.127][i],-.006,.004)
       end.copy(grip).applyMatrix4(prop.matrix)
     }
     paw.position.copy(end)
     const e=elbow.position
     e.lerpVectors(base,end,.46)
     e.x+=s*(.107+.017*nod);e.y-=.092-.038*excite;e.z+=.074
     span(link,base,e);span(lower,e,end)
   }
 }
 return {move,seat,head,torso,prop,paws}
}
export function company(cab){
 const p=grp(cab.node),m=mat({roughness:.65}),lacquer=mat({metalness:.088,roughness:.21})
 for(let i of cab.riders)i.root.visible=false
 const list=[[0,-1,1.672,.961],[1,1,2.092,.907],[2,-1,3.585,.909],[3,1,4.138,.921]].map(v=>passenger(p,...v,m,lacquer))
 tint(p,.284)
 const sway=[],fittings=new Yard()
 for(let s of wall)for(let j=0;j<5;j++){
   const x=s*.741,z=j*.918+.739,h=grp(p,x,2.388,z)
   fittings.cyl(0x794334,x,2.389,z,.043,.045,.054,12)
   art(h,m,b=>{
     b.box(0x83422a,0,-.09,0,.032,.205,.018)
     b.cyl(gold,0,-.182,0,.034,.033,.031,11)
     b.tor(j%2?cream:0xf6b546,0,-.267,0,.085,.018,true,25,8)
   })
   sway.push(h)
 }
 draw(p,fittings,m)
 let train=null,arrival=0
 cab.passengers=list
 return (t,j)=>{
   if(train!==j){train=j;arrival=0}
   if(j.stage==='enroute')arrival=j.age
   const time=j.stage==='enroute'?j.age:j.stage==='platform'?Math.min(0,j.age-.73):j.travel>.99?arrival+j.age:0
   const f=j.travel??0,speed=Math.min(1,Math.min(f,1-f)*11)
   for(let a of list)a.move(t,time,speed,wave(.74,.97,f))
   for(let i=0;i<sway.length;i++){
    sway[i].rotation.x=.058*S(2.787*t+i*.28)+.049*speed*S(4.23*t)+.108*(bump(time,1.242,.75)-bump(f,.93,.041))
    sway[i].rotation.z=.047*S(time*2.3+i*.4)+.075*speed*S(time*1.24)
   }
 }
}

