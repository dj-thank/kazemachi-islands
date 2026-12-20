// The lake's watchmaker built a second, narrower keyboard outside the
// handrail. An automaton plays it back. Its feet stay off the walking lane.
import {T,Yard,grp,draw,glow,mat,pool,pose,repeat,PI,S,C,tau} from './primitives.mjs'
import {clamp,wave,colors} from './route.mjs'
const {abs,min,max,floor,exp}=Math
const navy=0x142c4d,black=0x23192b,teal=0x037581,sea=0x00ada9,gold=0xf6bd55,milk=0xfff1c7
const lemon=0xffb522,feather=0xffd550,coral=0xe73e50,red=0xc32c44,white=0xfffdf0
export const stepTime=.275,beatStart=.036
const side=4.22,surface=1.238,pressDepth=.096
const notes=[0xff684b,0xffa13e,0xffcd41,0x96cf63,0x16d4bd,0x69d6ff,0xb993ff,0xff69a2]
const idleNote=0x324863
const keyTone=note=>note<0?idleNote:notes[note%8]
function buildFledgling(parent){
 const root=grp(parent),chest=grp(root,0,.276,0),head=grp(chest,0,.479,.032)
 const enamel=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const part=(g,fn,name)=>{const b=new Yard();fn(b);return draw(g,b,enamel,name)}
 const feet=[],wings=[],eyes=[]
 root.name='拍子鳥　湖のオルゴール'
 for(let s of [-1,1]){
   const shoe=grp(root,s*.165,0,.021)
   part(shoe,b=>{
     b.cyl(navy,0,.05,.026,.137,.137,.1,23)
     b.ball(navy,0,.059,.066,.146,.056,.196,20)
     b.ball(milk,0,.084,.061,.15,.058,.195,18)
     b.ball(red,0,.137,.067,.147,.091,.184,19)
     b.ball(coral,0,.156,.116,.144,.077,.135,19)
     b.cyl(red,0,.213,-.028,.122,.126,.129,18)
     b.cyl(milk,0,.267,-.028,.125,.126,.049,18)
     b.cyl(navy,0,.317,-.031,.064,.072,.157,16)
     for(let i=0;i<3;i++)b.rod(milk,[-.059,.244-.009*i,.088+.036*i],[.059,.244-.009*i,.088+.036*i],.011,7)
     b.ball(gold,s*.141,.136,.061,.011,.026,.026,11)
   },'赤い靴')
   feet.push([shoe,s])
 }
 part(chest,b=>{
   b.ball(navy,0,.16,-.015,.288,.247,.261,21)
   b.ball(teal,0,.186,.005,.276,.216,.268,19)
   b.ball(milk,0,.163,.124,.217,.197,.178,20)
   b.cyl(teal,0,.04,0,.265,.25,.059,24)
   b.tor(gold,0,.025,0,.249,.016,false,28)
   b.tor(coral,0,.307,0,.197,.067,false,32)
   b.ball(red,0,.294,.267,.062,.057,.036,15)
   for(let d of [-1,1]){
    b.ball(coral,.067*d,.298,.263,.068,.058,.038,14)
    b.rod(gold,[0,.259,.267],[d*.067,.328,.233],.014,8)
    b.ball(feather,d*.085,.20,-.259,.079,.058,.138,14)
   }
   b.ball(gold,0,.287,.307,.032,.032,.013,12)
   for(let j=0;j<2;j++)b.ball(0x065c64,0,.195-.071*j,.307,.019,.019,.017,9)
 },'湖水色の上着')
 const winding=grp(chest,0,.179,-.262)
 part(winding,b=>{
   b.rod(gold,[0,0,0],[0,0,-.188],.033,11)
   b.cyl(gold,0,0,-.172,.031,.031,.19,12,0,PI/2)
   for(let d of [-1,1])b.tor(gold,d*.071,0,-.182,.056,.023,true,19,7)
 },'ぜんまい')
 part(head,b=>{
   b.ball(lemon,0,.048,0,.328,.285,.299,23)
   b.ball(feather,0,.056,.028,.327,.284,.299,26)
   b.ball(milk,0,-.037,.132,.299,.186,.195,23)
   for(let d of [-1,1]){
     b.ball(0xff9064,d*.212,-.053,.275,.05,.026,.011,12)
     b.cyl(navy,d*.317,.036,0,.149,.149,.106,27,0,PI/2)
     b.cyl(sea,d*.373,.036,0,.123,.123,.044,24,0,PI/2)
     b.cyl(gold,d*.396,.036,0,.087,.087,.019,24,0,PI/2)
     b.cyl(milk,d*.41,.036,0,.051,.051,.013,15,0,PI/2)
   }
   const v=Array.from({length:17},(_,j)=>[.342*C(PI*j/16),.052+.331*S(PI*j/16),-.04])
   b.path(navy,v,.041,24,10)
   b.path(gold,v.map(p=>[p[0],p[1],.001]),.013,22,6)
   b.ball(0xcb4726,0,-.072,.325,.104,.038,.111,18)
   b.ball(0xfe832f,0,-.036,.333,.126,.046,.121,21)
   b.ball(gold,0,-.021,.365,.097,.036,.081,16)
   b.ball(lemon,-.041,.315,.161,.031,.086,.043,13)
   b.ball(feather,.014,.335,.154,.039,.107,.046,14)
   b.rod(white,[.28,.103,.159],[.335,.163,.123],.012,7)
 },'黄色い拍子鳥')
 for(let s of [-1,1]){
   const eye=grp(head,s*.132,.053,.297)
   eye.rotation.y=s*.389
   part(eye,b=>{
    b.ball(black,0,0,0,.054,.074,.024,17)
    b.ball(white,-.014,.032,.021,.017,.02,.007,10)
    b.ball(gold,.012,-.033,.021,.009,.008,.005,8)
   },'目')
   eyes.push(eye)
   const wing=grp(chest,.236*s,.24,0)
   part(wing,b=>{
     b.ball(teal,.048*s,-.065,.018,.101,.149,.12,16)
     for(let k=0;k<3;k++)b.ball(k===1?lemon:feather,s*(.101-k*.01),-.173-.021*k,.097-.084*k,.069,.121,.063,12)
     b.tor(gold,.076*s,-.117,.017,.091,.013,false,22)
   },'羽ばたき')
   wings.push([wing,s])
 }
 return function animate(t,u,z,contact,happy,reduce){
   // Air time spans the middle of a step. At either end both boot soles
   // are flat. The toy's chest compresses when the keys start moving.
   const air=4*u*(1-u),jump=reduce?0:air,lean=reduce?.14:1
   root.position.set(side,surface-contact*pressDepth+.348*jump,z)
   root.rotation.y=-1.21+.14*S(t*2.17)
   chest.position.y=.276-.062*contact+.027*jump+.008*C(4*t)
   chest.rotation.z=lean*(.093*S(t*11)+.087*S(z*PI))
   head.rotation.set(lean*(.143*C(.98+z*PI*2)-.094*jump),.137*S(t*2.287)*lean,.076*S(t*6)*lean)
   winding.rotation.z=z*1.14+.27*t
   const blink=1-.963*wave(.964,.999,S(3.781*t+2.442))
   for(let eye of eyes)eye.scale.y=blink
   for(let [shoe,s] of feet){
     shoe.position.y=jump*(.064+.044*s*C(z*PI))
     shoe.rotation.x=.26*jump*s*C(z*PI)
     shoe.position.z=.021+.09*jump*s*C(PI*z)
   }
   for(let [wing,s] of wings)wing.rotation.z=s*(.206+.319*happy+lean*(.934*jump+.119*S(t*9.331+s)+.12*contact))
   return {y:root.position.y,jump}
 }
}
// The near edge is stepped back far enough to clear the handrail and
// the first-person view, including a visitor at the very edge of the deck.
export function keyConcert(g){
 const pale=new Yard(),warm=new Yard(),keys=new Yard(),dark=new Yard()
 const touches=Array.from({length:12},(_,i)=>new T.Color())
 pale.box(navy,4.482,.551,6,2.31,.994,12.282)
 pale.box(0x126470,4.484,.642,6,2.346,.541,12.154)
 pale.box(0x9c4926,4.49,.993,6,2.394,.169,12.228)
 for(let y of [.262,.918,1.073])pale.box(gold,4.485,y,6,2.364,.038,12.278)
 for(let j of [-1,1])pale.box(navy,4.48,1.013,6+j*6.099,2.418,.576,.169)
 for(let k=0;k<=12;k++){
   pale.box(0xad6841,3.304,.594,k,.096,.628,.084)
   warm.ball(0xffc151,3.243,.656,k,.062,.063,.043,9)
 }
 keys.box(milk,0,-.081,0,1.939,.162,.953)
 keys.box(0xcfac75,0,-.131,0,1.952,.058,.962)
 keys.box(0xfffbf1,0,-.022,0,1.957,.035,.945)
 for(let i=0;i<12;i++){
    const z=i+.5
    if([0,1,3,4,5].includes(i%7)){
      dark.box(navy,5.008,1.309,z+.5,.919,.141,.299)
      dark.box(0x354261,5.012,1.379,z+.5,.917,.017,.287)
      dark.box(0xdfb05b,5.137,1.391,z+.5,.063,.009,.281)
    }
    pale.box(0x52312c,4.608,1.025,z,2.031,.082,.962)
    pale.box(gold,5.53,1.242,z,.124,.404,.994)
 }
 const cover=new Yard(),glints=new Yard()
 cover.box(white,0,.002,0,1.922,.006,.92)
 cover.box(white,-.972,-.055,0,.019,.096,.925)
 glints.box(white,0,.039,0,5.31,.006,.927)
 const press=repeat(g,keys.mesh(mat()),12),shine=repeat(g,cover.mesh(glow()),12),pulse=repeat(g,glints.mesh(glow()),12)
 const halo=new Yard()
 halo.tor(white,0,.008,0,.312,.029,false,38,7)
 const lines=repeat(g,halo.mesh(glow()),12)
 draw(g,pale);draw(g,warm,glow());draw(g,dark)
 const trace=pool(g,side,.5,1.321,1.488,0x341923,.47,surface+.009,T.NormalBlending)
 const bird=buildFledgling(g),tmp=new T.Color(),amber=new T.Color(0xffefad)
 const ivory=new T.Color(0xfff4d3)
 const flash=new Float32Array(12).fill(-10)
 let prior=-1,last=-100,origin=.5,end=.5,born=-10,oldGun=20,phase=0
 function reset(){last=-100;prior=-1;flash.fill(-10);origin=end=.5;born=-10;oldGun=20}
 return args=>{
  const {d,t,path,reduced,frame}=args,song=frame.data.song,since=path.elapse('keys'),age=path.age
  const pressKey=path.active.off
  if(age<last||last+5<age)reset()
  last=age
  let serial=(since-beatStart)/stepTime,concert=serial>=-.17&&serial<12
  let shift=0,held=-1
  // Walking independently strikes a key. A replay uses the timing of the
  // score itself, once for each of its twelve beats, rests included.
  if(prior!==pressKey&&pressKey>=0){flash[pressKey]=age}
  prior=pressKey
  const now=concert?clamp(floor(serial),0,11):clamp(pressKey>=0?pressKey:floor(d),0,11)
  if(concert&&serial>=0)flash[now]=max(flash[now],age-stepTime*(serial-now))
  const touch=(u)=>wave(-.062,.01,u)*(1-wave(.098,.227,u))
  if(concert&&since<oldGun-.1){origin=end;born=age}
  if(concert){
    const pos=clamp(serial,0,11),fr=pos-floor(pos)
    shift=wave(.195,.911,fr)
    const step=floor(pos)+.5+shift
    const join=abs(origin-.5)<.041?1:wave(0,.465,age-born)
    end=origin+(step-origin)*join
    if(join<1)shift=join
    if(shift===0&&join>=.997)held=floor(pos)
  }else{
    const to=now+.5
    if(oldGun<12*stepTime+beatStart||abs(to-(phase+.5))>.3||age-born>24){
      origin=end;phase=now;born=age
    }
    shift=abs(origin-to)>.008?wave(0,min(.762,.148+.069*abs(origin-to)),age-born):0
    end=abs(origin-to)>.008?origin+(to-origin)*shift:to
    if(abs(end-to)<.003){shift=0;held=now}
  }
  oldGun=since
  const jump=4*shift*(1-shift)
  let footY=0
  for(let i=0;i<12;i++){
    const time=age-flash[i],note=song[i]
    const tap=touch(time)
    const color=keyTone(note),v=clamp(1-time/.666),bright=v*v*(note>=0?1:.16)
    const sink=held===i?max(.388,tap):tap
    if(abs(end-i-.5)<.441)footY=sink
    pose(press,i,side,surface-pressDepth*sink,i+.5,0)
    pose(shine,i,side,surface-pressDepth*sink,i+.5,0)
    touches[i].copy(ivory).lerp(tmp.setHex(color),bright*.847)
    shine.setColorAt(i,touches[i])
    const heat=note<0?.17:1
    pulse.setColorAt(i,tmp.setHex(color).lerp(amber,.284))
    pose(pulse,i,0,0,i+.5,0,0,0,.001+min(1,v*2)*.657,bright<.004?.001:1,.001+v*.858*heat)
    if(bright<.004)pose(pulse,i,0,-.26,i+.5,0,0,0,.001)
    const r=wave(0,.431,time)
    lines.setColorAt(i,tmp.setHex(color).lerp(amber,.577))
    pose(lines,i,side,surface-pressDepth*sink+.011,i+.5,0,0,0,.804+.639*r,.001+1-r,.804+.639*r)
    if(r>.998||note<0)pose(lines,i,side,.48,i+.5,0,0,0,.001)
  }
  trace.position.z=end
  trace.position.y=surface+.009-pressDepth*footY
  trace.material.opacity=.73-.417*jump
  trace.scale.set(1+.28*jump,1+.36*jump,1)
  bird(t,shift,end,footY*(1-jump),concert?1:.32,reduced)
  for(const a of [press,shine,pulse,lines]){
    a.instanceMatrix.needsUpdate=true
    if(a.instanceColor)a.instanceColor.needsUpdate=true
  }
 }
}

