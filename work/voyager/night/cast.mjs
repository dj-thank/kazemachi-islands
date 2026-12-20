import {T,V,v,S,C,pi,tau,abs,min,max,seg,sat,mix,ramp,wave,pulse,swing,group,mesh,lock,built,material,unlit,velvet,brass,lit,cotton,halo,soft,colour,ink,night,navy,sea,mint,ice,teal,cream,milk,gold,gilt,amber,red,rose,plum,iris,dust,wood,berry,seal,star,disk,wheel,mapEach} from './art.mjs'
import {traveler} from '../reply/traveler.mjs'
import {lily} from '../encore/cast.mjs'
import signals from './lips.json'
export function voice(id,t){
 let best=0
 for(const d of signals)if(d.who===id){
  const f=(t-d.at)*d.hz,i=Math.floor(f)
  if(i>=0&&i<d.env.length-1)best=max(best,mix(d.env[i],d.env[i+1],f-i))
 }
 return best
}
export function passenger(parent,which,x=0,y=0,z=0,sc=1){
 const t=which==='T',actor=t?traveler(parent):lily(parent)
 const g=actor.root;g.position.set(x,y,z);g.scale.setScalar(sc)
 const down=t?0:-new T.Box3().setFromObject(g,true).min.y+y
 const shadow=soft(g,0x321440,0,.004-down/sc,.058,t?.582:.52,t?.34:.37,.56)
 const boots=t?actor.boots.map(e=>[e.parent,e.parent.position.clone()]):null
 const nod=t?1.09:1.043
 const pivot=actor.head
 return {g,actor,pivot,which,shadow,act(time,o={}){
  const {yaw=0,look=0,pan=0,pitch=0,tilt=0,smile=0,wave:hello=0,bow=0,play=0,bell=0,weight=0,point=0,other=0,walk=0,stride=0}=o
  const say=o.say??voice(which,time),w=walk*S(stride)
  if(t){
   actor.act(time,6.98+time*.016,say,0,0)
   const eyes=actor.head.children.filter(e=>e.isGroup&&e.children.length===2&&e.children[0].isGroup&&Math.abs(e.position.y-.031)<.002)
   for(let i=0;i<eyes.length;i++){
    const a=eyes[i],s=a.position.x>0?1:-1,eye=a.children[0],pupil=eye.children[1]
    const shut=max(smile,pulse((time+1.437)%3.76-1.12,.069),pulse((time+1)%7.076-.41,.077))
    eye.visible=pupil.visible=shut<.611;a.children[1].visible=!eye.visible
    eye.scale.y=1-.27*shut;pupil.scale.y=1
    pupil.position.set(-.011*s+look*.021,.004-.021*pitch+.002*C(2.536*time),.007)
   }
   pivot.rotation.set(pitch+.034*C(time*2.961),pan+.036*S(2.17*time),tilt+.049*S(time*2.861))
   actor.body.rotation.set(bow+walk*.117,0,weight*.061+.028*C(time*3.14))
   actor.body.position.y=.36+.009*C(3.46*time)+.046*abs(w)
   for(let j=0;j<2;j++){
    const sign=j*2-1,q=j?other:point
    const h=actor.wings[j];h.rotation.set(-.238-.062*S(time*3.22+sign)-q*1.29-.36*bow+.581*sign*w,-.156*sign,-.13*weight+sign*(.371+.098*C(time*3.335+sign)-q*.147+hello*(j?0:1.942+.262*C(13.455*time))))
    const [f,a]=boots[j]
    f.position.copy(a);f.position.y+=max(0,walk*C(stride)*sign)*.116;f.position.z+=sign*.193*w
    f.rotation.x=max(0,walk*C(stride)*sign)*.362
   }
  }else{
   actor.perform({at:time,bars:time*1.031,say,play,look,smile,tilt:pitch,turn:pan,lean:tilt,wave:hello},{bass:.53+bell*.471,left:bell,right:bell})
   for(const {h,j}of actor.hands)if(point>0){h.rotation.x-=point*(j?.791:1.12);h.rotation.z*=1-.82*point}
  }
  g.position.set(o.x??x,(o.y??y)+down,o.z??z);g.rotation.y=yaw
  return lock(g,[0,nod,.188])
 }}
}
const cocoa=0x492337,eyeDark=0x19142e
function irisPair(head,kind){
 const eyes=[]
 const scale=kind==='dad'?.887:kind==='pilot'?.936:1
 const center=kind==='mina'?0x267c84:kind==='pilot'?0x135460:kind==='hare'?0xb04958:0x704031
 for(let s of [-1,1]){
  const g=group(head,.183*s,.005,.328,scale)
  g.rotation.y=s*.278
  const discs=group(g,0,0,.008);discs.scale.z=.764
  built(discs,b=>{
   b.ball(eyeDark,0,.005,0,.129,.158,.043,38)
   b.ball(milk,0,-.003,.011,.119,.145,.048,35)
   for(let i=0;i<2;i++)if(!['dad','hare'].includes(kind))b.path(eyeDark,[[.075*s,.089-i*.024,.017],[s*.122,.111-i*.03,.006],[s*(.141+i*.01),.142-i*.037,.007]],.008,9,7)
  },{roughness:.46},'まぶた')
  const iris=group(discs,0,0,.032);iris.scale.z=.814
  built(iris,b=>{
   b.ball(0x231936,0,.001,0,.098,.129,.045,35)
   b.ball(center,0,-.017,.009,.092,.111,.044,34)
   b.ball(kind==='mina'?0x6de6c7:gold,0,-.057,.025,.073,.062,.031,27)
   b.ball(0x101632,0,.011,.017,.076,.104,.049,34)
   b.ball(0x191134,0,.032,.029,.066,.074,.042,31)
   for(let i=-1;i<=1;i++)b.ball(0xecfcfc,i*.027,-.088+.008*abs(i),.058,.0028,.01,.003,9)
  },{roughness:.264,metalness:.061})
  built(iris,b=>{
   b.ball(milk,-.033,.055,.068,.031,.033,.008,22)
   b.ball(0xffecbe,.034,-.034,.061,.012,.012,.004,16)
   b.ball(0xfffcda,.008,.088,.066,.009,.009,.006,13)
  },lit(1.616),'星の映りこみ')
  const lid=built(g,b=>{
   b.path(cocoa,mapEach(19,i=>[.103*(i/9-1),.051*S(i*pi/18)-.018,.052-.026*(i/9-1)**2]),.014,18,8)
   b.path(cocoa,[[.077*s,.021,.041],[.111*s,.022,.039],[.129*s,.034,.034]],.008,10)
  },cotton)
  const brow=group(head,.202*s,.184,.295)
  brow.rotation.y=s*.341
  built(brow,b=>b.path(kind==='dad'?milk:0x61354a,[[-.059,-.009,0],[-.037,.009,.007],[.011,.017,.009],[.063,-.002,.004]],kind==='dad'?.018:.01,15))
  eyes.push({g,discs,lid,brow,iris,s})
 }
 return (t,l,down,shut,feel)=>{
  for(const {g,discs,lid,brow,iris,s}of eyes){
   discs.visible=shut<.806;discs.scale.y=1-.96*shut;lid.visible=!discs.visible
   iris.position.set(-s*.014+.022*l,.004-.018*down,.039-.002*abs(l))
   brow.position.y=.186+.021*max(0,feel)+.007*C(t*3.471+s*.49)
   brow.rotation.z=s*(-.11+.286*min(0,feel)-.132*max(0,feel))
  }
 }
}
function uniform(body,kind,color,bevel){
 const child=kind==='mina',dad=kind==='dad',pilot=kind==='pilot',hare=kind==='hare'
 const tunic=child?0x1c8085:dad?0x9d363e:pilot?0x184561:0x168481
 const edge=child?0x123957:dad?0x533037:pilot?0x102853:0x1f4669
 built(body,b=>{
  b.ball(tunic,0,.281,.012,.327,.353,.237,39)
  b.ball(edge,0,.092,0,.289,.161,.201,35)
  b.ball(tunic,0,.127,.015,.328,.184,.234,35)
  b.ball(cream,0,.263,.098,.229,.269,.172,34)
  for(let i=0;i<3;i++)for(let j=-1;j<=1;j++){
   const x=(j+(i%2?.41:0))*.083,y=.149+i*.066
   if(abs(x)<.16)b.in(x,y,.256-x*x*1.376,.3*j,()=>b.ball(0xd48b51,0,0,0,.016,.023,.008,12),-.291*j)
  }
  if(child||pilot){
   for(let s of [-1,1])b.in(.236*s,.261,.113,s*.34,()=>b.ball(tunic,0,0,0,.123,.258,.12,32),-.086*s)
   b.in(0,.247,.077,0,()=>{
    b.path(0x583145,[[-.224,.186,.071],[-.127,.123,.183],[.053,-.022,.203],[.179,-.101,.169],[.297,-.155,.098]],.038,25,9)
    b.path(0xde8842,[[-.224,.188,.104],[-.127,.124,.212],[.053,-.022,.238],[.179,-.101,.204],[.297,-.155,.141]],.024,25,9)
    b.in(.229,-.129,.151,.373,()=>{
     b.box(0x753b30,0,0,0,.174,.141,.087)
     b.box(0xe48330,0,.018,.027,.192,.106,.071)
     b.ball(gilt,0,.016,.061,.027,.029,.011,18)
     b.ball(gold,0,.024,.073,.018,.018,.011,14)
    },.119)
   })
  }
  if(dad||hare){
   b.in(0,.206,.191,0,()=>{
    b.box(dad?0xfbc46d:0xf77642,0,0,0,.372,.359,.106)
    b.ball(dad?0xfbc46d:0xf77642,0,.013,.053,.196,.196,.049,26)
    b.box(dad?0xad4635:0x09787d,0,-.059,.114,.235,.096,.026)
    b.box(cream,0,-.021,.137,.241,.018,.008)
    for(let s of [-1,1])b.rod(0x823a34,[s*.176,.19,-.07],[s*.14,.047,.085],.024,10)
    for(let i=0;i<3;i++)b.ball(cream,.036*(i-1),-.069,.136,.006,.009,.009,7)
    if(dad)b.rod(milk,[.045,-.038,.149],[.077,.092,.151],.012,9)
   })
  }
  const scarf=child?0xfb632e:pilot?0xf6623c:dad?0x136b68:0xc13452
  b.in(0,.406,.037,0,()=>{
   b.ball(scarf,0,.022,0,.354,.111,.262,37)
   b.in(0,.002,.088,0,()=>b.ball(scarf,0,0,0,.352,.079,.198,35),.099)
   b.rod(cream,[-.021,-.021,.279],[.048,.011,.28],.005,8)
   seal(b,-.02,-.013,.286,.068,navy,gold)
  })
 },velvet(),'仕立てた服')
 const tail=group(body,-.24,.421,-.034)
 built(tail,b=>{
  for(const [j,d]of [.293,.211].entries()){
   const path=(q,r)=>[-q*d,(2*r-1)*(.05+.017*q)+q*(-.148+j*.187)+.036*S(5*q),-.051*q-.047*S(3.2*q)+.026*r]
   b.sheet(0xe64530,14,4,path)
   b.sheet(gold,3,4,(q,r)=>path(.784+.111*q,r))
   for(let k=0;k<6;k++)b.rod(cream,path(1,k/5),path(1.08,k/5),.004,6)
  }
 },cotton)
 return tail
}
function ears(head,kind,outer,inside){
 const all=[]
 for(const s of [-1,1]){
  const ear=group(head,s*.313,.202,-.045);all.push(ear)
  built(ear,b=>{
   if(kind==='hare'){
    b.ball(milk,0,.286,0,.138,.432,.096,36)
    b.ball(0xfa9d99,0,.298,.018,.091,.369,.091,32)
    b.ball(0xf7b790,0,.241,.047,.061,.239,.066,28)
   }else{
    b.sheet(outer,26,19,(q,w)=>[s*(.128*q+.047*S(.5*pi*q))+.127*C(w*tau)*(1-q*q),q*.244-.052,.148*S(w*tau)*(1-q*q)])
    b.in(.077*s,.056,.048,0,()=>b.ball(inside,0,0,0,.066,.147,.049,21),s*-.587)
    b.in(.097*s,.107,.051,0,()=>b.ball(outer,0,0,0,.034,.11,.031,21),s*-.684)
   }
  },velvet(),'耳の飾り羽')
 }
 return all
}
function cap(head,kind){
 const o=group(head,0,.305,-.011);o.rotation.z=-.102
 if(kind==='pilot'){
  built(o,b=>{
   b.ball(0x643229,0,-.122,-.039,.486,.298,.386,47)
   b.cyl(0x422333,0,.041,0,.402,.442,.084,50)
   b.cyl(0x994d32,0,.041,0,.404,.446,.038,50)
   for(const s of [-1,1]){
    b.in(s*.15,-.009,.356,s*.233,()=>{
     disk(b,0x64332b,0,0,0,.139,.083)
     disk(b,gold,0,0,.008,.13,.089);disk(b,ink,0,0,.031,.112,.082)
     b.ball(0x1b6684,0,0,.056,.104,.104,.047,32)
     b.in(.02,.039,.092,0,()=>b.ball(0x9af3e3,0,0,0,.077,.014,.006,24),-.581)
     b.ball(milk,-.05,-.006,.102,.012,.012,.004,16)
    })
    b.in(s*.421,-.3,-.011,s*1.413,()=>{
     disk(b,dust,0,0,0,.123,.06)
     disk(b,gilt,0,0,.019,.096,.074)
     disk(b,ink,0,0,.068,.081,.02)
     star(b,gold,0,0,.084,.069)
    })
   }
   b.rod(gold,[-.044,-.001,.384],[.044,-.001,.384],.016,10)
  },brass,'夜間飛行のゴーグル')
 }else if(kind==='dad'){
  built(o,b=>{
   b.cyl(0xe5dacb,0,.013,0,.298,.326,.104,38)
   b.cyl(0x116978,0,.055,0,.313,.318,.033,38)
   b.ball(milk,0,.134,0,.369,.124,.321,34)
   wheel(9,a=>b.at(.245,.156,a,()=>b.ball(milk,0,0,0,.124,.093,.114,22)))
   b.ball(milk,0,.179,0,.212,.117,.217,26)
  },cotton,'喫茶室の帽子')
  built(head,b=>{
   for(const s of [-1,1]){
    b.in(.187*s,.006,.416,.221*s,()=>b.tor(gilt,0,0,0,.176,.012,true,54,9))
    b.rod(gold,[.352*s,0,.381],[s*.449,-.039,.073],.012,8)
    b.in(.133*s,-.193,.351,0,()=>b.ball(milk,0,0,0,.132,.051,.058,25),.168*s)
   }
   b.path(gold,[[-.026,.028,.446],[0,.047,.452],[.026,.028,.446]],.012,14)
  },brass,'真鍮の丸眼鏡')
 }else if(kind==='mina'){
  o.rotation.z=-.139;o.position.x=.079
  built(o,b=>{
   b.ball(0xac4924,0,.012,0,.321,.092,.276,34)
   b.ball(0xf28921,0,.054,0,.359,.112,.3,46)
   b.ball(0xffb135,0,.094,-.031,.326,.094,.273,36)
   b.ball(0xcd5723,0,.194,-.042,.043,.024,.039,23)
   b.in(0,0,0,0,()=>b.ball(0xe0731e,0,.01,.203,.331,.03,.173,36),.044)
   b.path(0xffda69,mapEach(21,i=>[.316*C(pi*i/20),.003+.012*C(pi*i/20),.199+.167*S(pi*i/20)]),.0083,26,7)
   seal(b,.138,.113,.265,.078,0x14666f,cream)
   for(let i=0;i<3;i++)b.in(.161+.031*i,.157,.215-i*.013,.218,()=>b.ball(i===1?0xffeaab:0x139697,0,.051,0,.022,.101-i*.019,.019,15),-.466-i*.274)
  },cotton,'ミナの黄色いベレー')
 }else{
  built(o,b=>{
   b.ball(0xe5ab48,0,.015,0,.549,.045,.396,38)
   b.cyl(gold,0,.067,0,.219,.273,.153,32)
   b.cyl(0x007672,0,.062,0,.268,.276,.05,32)
   b.ball(gold,0,.136,0,.224,.03,.229,26)
   wheel(6,a=>b.ball(milk,-.131+.049*C(a),.09+.049*S(a),.277,.033,.033,.025,14))
   b.ball(amber,-.131,.09,.297,.038,.038,.015,15)
  },cotton)
 }
 return o
}


export function owl(p,kind='mina',x=0,y=0,z=0,size=1){
 const mom=kind==='pilot',dad=kind==='dad',kid=kind==='mina',bunny=kind==='hare',who=kid?'M':mom?'P':dad?'D':'F'
 const coat=kid?0xc86938:mom?0x964535:dad?0x894333:milk
 const crown=kid?0x9c4030:mom?0x682838:dad?0x65303a:milk
 const pad=kid?0xffe2b3:dad?0xf9c986:mom?0xffdda1:milk
 const tunic=kid?teal:mom?navy:dad?0x992e42:teal
 const childV=kid?.808:dad?1.127:1
 const g=group(p,x,y,z,size*childV),body=group(g,0,.246,0)
 const head=group(body,0,.724,.014)
 head.name=({M:'ミナ',D:'父',P:'母',F:'花配達'})[who];g.name='024 '+head.name
 const contacts=[]
 for(const s of [-1,1]){
  const boot=group(g,.145*s,0,.053+s*.006);boot.rotation.y=s*.15
  built(boot,b=>{
   b.ball(0x362237,0,.047,.048,.135,.047,.201,26)
   b.ball(mom?0x45253a:dad?0x753621:0xae4624,0,.092,.058,.129,.073,.199,31)
   b.cyl(wood,0,.141,0,.107,.112,.122,21)
   b.cyl(mom?0xcc6134:amber,0,.185,0,.123,.124,.039,22)
   b.cyl(dust,0,.239,0,.089,.099,.117,22)
   b.rod(cream,[-.062,.125,.172],[.065,.125,.172],.011,7)
   b.ball(gold,.119*s,.171,.011,.018,.019,.019,12)
  },cotton)
  contacts.push({boot,y:-new T.Box3().setFromObject(boot.children[0],true).min.y+y,s})
 }
 const shadow=soft(g,0x28142c,.003,.003,.038,.562,.395,.59)
 const tail=uniform(body,kind)
 const tufts=ears(head,kind,crown,0xfba175)
 built(head,b=>{
  b.ball(coat,0,.006,0,.478,.403,.357,62)
  b.ball(pad,0,-.072,.078,.47,.31,.283,51)
  b.ball(milk,0,-.165,.141,.354,.208,.216,42)
  for(let s of [-1,1]){
   b.in(.193*s,.014,.145,.287*s,()=>{
    b.ball(pad,0,.011,.012,.271,.28,.192,45)
    b.ball(milk,0,-.015,.047,.246,.252,.174,44)
    b.ball(0xff9378,.121*s,-.136,.172,.075,.039,.021,26)
    for(let i=0;i<3;i++)b.ball(milk,s*(.088+.025*i),-.14+.009*S(3*i),.194,.0056,.0059,.003,10)
   })
   for(let i=0;i<3;i++){
    b.in((.391+i*.027)*s,-.148+.047*i,.073,.37*s,()=>{
     b.ball(coat,0,.043,0,.038,.106,.064,27)
     b.ball(pad,.036*s,.002,.005,.026,.057,.068,22)
    },.467*s)
   }
   if(!bunny)for(let j=0;j<3;j++){
    b.in((.057+j*.042)*s,.242+.014*j,.243-.029*j,0,()=>b.ball(0xf2ab65,0,0,0,.014,.046,.013,14),(.152+.211*j)*s)
   }
  }
  if(!bunny){
   b.ball(crown,0,.232,.218,.081,.103,.073,28)
   b.in(0,.174,.254,0,()=>b.ball(coat,0,0,0,.037,.089,.055,26))
   b.ball(0xffedaf,0,.219,.293,.018,.039,.008,21)
  }
 },velvet(),'ハート型の顔羽')
 const mouth=group(head,0,-.099,.364)
 const snout=group(mouth),chin=group(mouth,0,-.03,.012)
 if(!bunny){
  built(snout,b=>{
   b.ball(0xff9724,0,0,.019,.067,.044,.065,30)
   b.ball(0xffc33b,0,.013,.027,.058,.034,.059,26)
   b.in(0,-.003,.057,0,()=>b.ball(amber,0,0,0,.035,.047,.031,24),0,.415)
   b.ball(0xffea8a,-.017,.029,.072,.012,.009,.008,10)
  },{roughness:.419})
  built(chin,b=>b.ball(0xf57d25,0,0,.021,.049,.039,.045,29),{roughness:.46})
 }else{
  built(snout,b=>{
   for(const s of [-1,1])b.ball(0xfff6dd,.066*s,.011,.026,.081,.061,.05,27)
   b.ball(0x6d3743,0,.039,.062,.038,.026,.018,23)
   b.path(dust,[[-.071,-.006,.077],[-.042,-.019,.077],[0,-.004,.081],[.041,-.019,.077],[.071,-.006,.077]],.006,15)
  },cotton)
 }
 const lips=group(mouth,0,-.047,.04)
 built(lips,b=>{
  b.ball(0x561629,0,-.003,.011,.051,.046,.038,24)
  b.ball(rose,0,-.021,.039,.034,.023,.014,22)
 },cotton)
 const face=irisPair(head,kind)
 const hat=cap(head,kind)
 const arms=[]
 for(let s of [-1,1]){
  const shoulder=group(body,s*.268,.344,0)
  built(shoulder,b=>{
   b.ball(tunic,0,-.127,.005,.108,.222,.144,28)
   b.cyl(tunic,0,-.139,0,.089,.116,.176,23)
   b.cyl(gold,0,-.217,0,.119,.124,.021,27)
   b.cyl(ink,0,-.238,0,.12,.119,.03,27)
   b.cyl(gold,0,-.261,0,.119,.118,.012,24)
   b.ball(coat,.004*s,-.293,0,.096,.129,.114,27)
   for(let i=0;i<3;i++){
    b.in(.008*s,-.303,-.072+i*.072,0,()=>b.ball(bunny?milk:i===1?pad:0xf4ba76,0,-.049,0,.068,.104-.017*abs(i-1),.052,22),.061*s,(i-1)*-.235)
   }
   b.ball(pad,.013*s,-.306,.113,.047,.066,.052,18)
  },velvet(),'羽')
  const tip=group(shoulder,0,-.437,0)
  arms.push({s,shoulder,tip})
 }
 const meridian=kind==='pilot'?1.637:kind==='dad'?.196:kind==='mina'?.451:3.111
 const bendY=body.position.y,neck=head.position.y
 const act=(t,o={})=>{
  const {yaw=0,tilt=0,pan=0,pitch=0,bow=0,lift=0,right=.12,left=.16,reachR=.19,reachL=.2,point=0,hello=0,look=0,down=0,smile=0,feel=0,step=0,stride=0,spin=0}=o
  const a=t+meridian,weight=step*S(stride)
  const talk=o.say??voice(who,t)
  const blink=max(pulse((a+.317)%3.31-.771,.081),pulse((a+.527)%7.128-3.215,.073))
  const shut=max(smile,blink)
  g.rotation.y=yaw;g.position.set(o.x??x,o.y??y,o.z??z)
  for(const {boot,y:dy,s}of contacts){
   const swing=max(0,s*C(stride))*step
   boot.rotation.x=.483*swing
   boot.position.y=swing*.114
   boot.position.z=.053+s*.006+.209*s*weight
  }
  body.rotation.set(bow+.018*C(2.143*a)+step*.121,spin+.036*S(a*3.139)+.087*weight,.03*S(a*3.376)+.076*weight-.018*hello)
  body.position.y=bendY+lift+.012*S(3*a)+.012*talk+.047*abs(weight)
  head.position.y=neck+.009*S(3.272*a)
  head.rotation.set(pitch+.026*C(a*3.714)+.041*talk,pan+.05*S(a*2.452),tilt+.044*C(a*3.377)+.054*weight)
  face(a,look,down,shut,feel)
  hat.rotation.x=-.03+.02*S(4.43*a)+.083*talk
  tufts.forEach((e,i)=>{e.rotation.z=(i?1:-1)*(bunny?-.204+.151*S(5.211*a+i)-.259*hello:-.057+.079*S(4.8*a+i)+.183*tilt)})
  tail.rotation.set(.427+.23*S(5.183*a)+.71*step,0,.171+.217*C(a*4.67))
  snout.rotation.x=-.219*talk
  chin.position.y=-.026-.084*talk;chin.rotation.x=.662*talk
  lips.visible=talk>.075;lips.scale.set(.83+.343*talk,.31+1.125*talk,1)
  for(const {s,shoulder}of arms){
   const reach=s<0?reachR:reachL,spread=s<0?right:left
   const wave=hello*(s===-1?1:0),p=point*(s===1?1:0)
   shoulder.rotation.set(-reach-.061*C(a*4.931+s)-.803*p-.674*s*weight,.115*s+.034*S(4*a),(spread+.142+.051*C(4.133*a+s)+.943*p+(1.894+.37*S(12.346*a))*wave)*s,'YXZ')
  }
  return lock(head,[0,-.045,.193])
 }
 return {g,head,body,pivot:head,arms,act,shadow,who}
}


const palmAxis=V(0,-1,0)
export function grip(shoulder,point,blend=1,offset=.346,range=[.91,1.17]){
 const target=shoulder.parent.worldToLocal(v(point)).sub(shoulder.position)
 const l=target.length(),aim=new T.Quaternion().setFromUnitVectors(palmAxis,target.normalize())
 shoulder.quaternion.slerp(aim,blend)
 shoulder.scale.y=mix(1,max(range[0],min(range[1],l/offset)),blend)
 return l
}
