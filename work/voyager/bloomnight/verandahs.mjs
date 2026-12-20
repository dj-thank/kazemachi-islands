// When the player gets off the train each neighbourhood has its own trade.
// All ornament hangs from the existing fascia or the roof truss. The pedestrian
// axis and the central launch/arrival path stay free of overhead bunting.
import {T,PI,tau,Yard,grp,draw,glow,mat,tint,pool,halos,S,C,rng} from './primitives.mjs'
const ink=0x132e49,wood=0x8e4a32,bark=0x633034,brass=0xf2b750,ivory=0xffefce,royal=0x095462
const coral=0xea515e,sky=0x34a7c1
const neighbourhoods=[
 [/ベーカリー|風待ち広場|パン|小麦/,0xb94935,0xe4873a,0xffd676,'wheat'],
 [/果樹園|梨|くだもの/,0x147854,0x7ec65c,0xffc62a,'orchard'],
 [/花|植物|庭|草地/,0xb63860,0xff7991,0xffbc83,'petals'],
 [/灯台|水路|川|水上/,0x0a4a70,0x179999,0xa5e5d3,'shells'],
 [/港|岬|海|船/,0x144880,0x378baf,0xef564b,'flag'],
 [/楽|工房|劇場/,0x593d87,0xb45880,0xffc86b,'music'],
 [/天文|水晶|科学/,0x07416b,0x207ca5,0x55d4eb,'star'],
 [/文庫|古書|本|図書/,0x84333b,0xcc7137,0xedb755,'books'],
 [/駅|車庫|時計/,0x146b68,0x46948b,0xffb847,'star'],
 [/郵便|市場|茶屋|広場|橋/,0x9b423e,0xe66444,0xffbc47,'flag']
]
const slice=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
function flower(b,p,q,size=1){
 for(let i=0;i<7;i++)b.in(0,0,0,0,()=>b.ball(i%3?p:q,0,.63*size,0,.339*size,.529*size,.25*size,7),i*tau/7)
 b.ball(0xffc94e,0,0,.14*size,.364*size,.364*size,.245*size,9)
}
function pear(b,k){
 b.ball(k,0,-.114,0,.619,.584,.549,12);b.ball(k,0,.264,0,.377,.486,.379,11)
 b.rod(wood,[0,.684,0],[-.122,.994,0],.063,6)
 b.in(-.071,.839,0,0,()=>b.ball(0x36a45c,.247,.014,.092,.377,.146,.075,8),.275)
 b.ball(0xfff5cc,-.325,.121,.423,.068,.105,.044,7)
}
function token(b,l,kind,p,q,g){
 if(kind==='petals'){
   flower(b,q,g,.86)
   for(const j of [-1,1])b.in(j*.544,-.53,-.181,0,()=>b.ball(0x287d53,.113*j,0,0,.58,.277,.127,7),.57*j)
 }else if(kind==='orchard')pear(b,g)
 else if(kind==='flag'||kind==='shells'){
   b.rod(brass,[0,-.53,0],[0,.93,0],.049,7)
   b.ball(q,0,-.507,0,.864,.231,.175,10)
   b.sheet(ivory,5,5,(u,v)=>[-.029-u*.67*v,.82-1.29*v,.14*S(PI*u)+.036*S(PI*v)])
   b.sheet(g,5,5,(u,v)=>[.051+u*.59*v,.63-1.06*v,.133*S(PI*u)+.013*S(PI*v)])
   b.ball(p,0,-.698,0,.65,.145,.126,9)
   b.ball(coral,0,.906,0,.078,.081,.084,8)
 }else if(kind==='music'){
   b.ball(q,-.362,-.526,0,.412,.267,.197,12)
   b.rod(g,[-.042,-.537,0],[-.042,.883,0],.083,8)
   b.path(brass,[[-.041,.877,0],[.218,.609,.017],[.463,.484,0],[.5,.268,0],[.45,.162,0]],.093,12,6)
 }else if(kind==='wheat'){
   b.ball(g,0,-.073,-.025,.996,.461,.377,13)
   for(let j=-1;j<=1;j++)b.in(j*.42,.172,.207,0,()=>b.ball(0xc06932,0,0,0,.071,.24,.096,6),-.36)
   for(let j of [-1,1]){
    b.rod(brass,[.12*j,-.858,-.01],[1.034*j,.082,-.01],.04,6)
    for(let i=0;i<3;i++)b.in(j*(.509+i*.223),-.73+i*.21,0,0,()=>b.ball(g,0,0,0,.174,.091,.069,6),.544*j)
   }
 }else if(kind==='books'){
   for(let s of [-1,1])b.in(.412*s,0,0,.46*s,()=>{
    b.box(p,0,0,0,.912,1.32,.145);b.box(ivory,0,.028,.08,.827,1.133,.113)
    for(let j=0;j<4;j++)b.box(wood,0,.266-.146*j,.14,.494,.038,.015)
   })
 }else{
   for(let j=0;j<8;j++)b.in(0,0,0,0,()=>{
     b.cyl(j%2?g:q,0,.53,0,.011,.247,j%2?.56:.915,6)
   },j*PI/4)
   b.ball(brass,0,0,.013,.376,.387,.217,10)
   b.ball(ivory,0,0,.165,.215,.217,.115,10)
 }
}
export function streetDress(parent,town,W){
 const name=W.short(town)
 const [_,deep,pale,edge,kind]=neighbourhoods.find(q=>q[0].test(name))||neighbourhoods[town%10]
 const g=grp(parent),b=new Yard(),l=new Yard(),r=rng(1649+town)
 g.name=name+'・朝市の軒飾り'
 const leaves=kind==='petals'||kind==='orchard'
 const light=[0xffd988,0xffc873,0xffeead]
 for(let side of [-1,1]){
  // The local X axis runs along one bay of the 5.105 metre storefront.
  for(let i=0;i<4;i++){
   const z=11.116+i*5.202
   function frontage(a,illuminated){
    a.in(9.71*side,0,z,-side*PI*.5,()=>{
      if(illuminated){
       a.box(0xffd18f,0,2.263,3.643,4.945,.036,.042)
       for(let k=0;k<9;k++){
        const f=(k-4)*.556
        a.ball(light[(k+i)%3],f,2.306,3.731,.033,.033,.028,6)
       }
       return
      }
      a.box(wood,0,2.246,3.684,5.047,.054,.061)
      a.box(brass,0,2.498,3.686,5.107,.036,.075)
      for(let j=0;j<9;j++){
       const f=(j-4)*.5666
       a.box(j%2?ivory:deep,f,2.353,3.719,.557,.255,.023)
       a.cyl(j%2?ivory:pale,f,2.247,3.721,.222,.265,.029,14,0,0,PI*.5)
       a.box(brass,f,2.275,3.743,.102,.101,.022,0,.7854)
      }
      for(let s of [-1,1]){
       a.box(deep,s*2.394,1.413,2.436,.128,2.828,.154)
       a.box(wood,s*2.394,2.148,2.688,.125,.114,.41)
       a.rod(brass,[s*2.392,2.116,2.493],[s*2.392,2.354,3.382],.042,7)
       // Carved shutters sit outside each glass pane and do not cross the door.
       a.box(deep,s*2.213,1.374,2.391,.215,2.223,.172)
       for(let j=0;j<9;j++)a.box(pale,s*2.213,.615+j*.189,2.48,.154,.118,.023)
       a.box(brass,s*.639,1.11,2.463,.054,2.225,.076)
       a.box(wood,s*1.449,.385,2.49,1.447,.177,.224)
       a.box(brass,s*1.444,.478,2.535,1.501,.038,.25)
       a.box(wood,s*1.444,1.26,2.46,.053,1.656,.037)
       for(let j=0;j<2;j++){
        const x=s*(1.098+j*.66)
        a.box(j%2?0xffefc5:0xd99968,x,1.904,2.47,.559,.445,.022)
        a.box(j%2?pale:deep,x,1.874,2.491,.529,.034,.021)
       }
      }
      // A deeply coloured fascia and a row of hanging lanterns.
      a.box(ink,0,3.187,2.477,4.979,.371,.198)
      a.box(deep,0,3.16,2.613,4.871,.302,.087)
      for(let s of [-1,1]){
       a.box(brass,1.428*s,3.104,2.668,1.984,.042,.022)
       for(let j=0;j<5;j++)a.box(j%2?pale:ivory,(.714+.342*j)*s,3.206,2.666,.067,.074,.047,0,PI*.25)
      }
      if(i!==1){
       a.cyl(ink,0,3.248,2.658,.485,.485,.135,24,0,0,PI*.5)
       a.cyl(ivory,0,3.248,2.768,.414,.414,.145,24,0,0,PI*.5)
       a.tor(brass,0,3.248,2.819,.451,.044,true,28,6)
       a.in(0,3.248,2.925,0,()=>token(a,l,kind,deep,pale,edge),0,0,.34)
      }
      if(leaves){
       for(let s of [-1,1]){
        const xs=s*2.162,ys=3.185
        a.path(0x115336,slice(15,u=>[xs+.129*S(11*u),ys-.073*C(9*u)-1.662*u,2.693+.035*C(9*u)]),.034,15,5)
        for(let j=0;j<11;j++){
          const y=ys-j*.139,x=xs+.067*S(j*1.2)+(j%2?.094:-.102)
          a.in(x,y,2.737,0,()=>a.ball(j%2?0x137c51:0x46a360,0,0,0,.138,.081,.057,6),j%2?.541:-.562)
          if(j%4===0)a.in(x,y,2.835,0,()=>kind==='orchard'?pear(a,edge):flower(a,pale,j%2?0xffa8ad:0xffeeee),.16,0,.158)
        }
       }
      } else for(let d of [-1,1]){
       a.box(wood,d*1.84,4.881,2.453,.188,1.155,.216)
       for(let j=0;j<3;j++)a.box(j===1?edge:deep,1.84*d,4.527+j*.295,2.58,.313,.238,.066)
      }
    })
   }
   frontage(b,false);frontage(l,true)
  }
  // Clock spandrels tied directly to the canopy, framing the town's sign.
  for(let j=0;j<3;j++){
   const x=side*(1.17+j*1.102),y=5.16-j*.301
   b.rod(ink,[x,y+.066,31.36],[x,y+.129,31.907],.091,7)
   b.box(deep,x,y-.107,31.382,1.079,.718-j*.051,.162,0,-side*.272)
   b.box(brass,x,y+.162,31.298,1.131,.048,.056,0,-side*.272)
   b.in(x,y-.102,31.237,PI,()=>token(b,l,kind,deep,pale,edge),0,0,.258)
  }
 }
 // Rosettes made of glazed tiles, with unobstructed access up the centre.
 for(let j=0;j<3;j++)for(let u of [-1,1]){
   const z=11.477+j*8.151,x=3.243*u
   b.cyl(deep,x,.036,z,.517,.517,.004,12)
   b.cyl(0xffe7b3,x,.039,z,.43,.43,.002,12)
   for(let a=0;a<8;a++)b.in(x,.041,z,tau*a/8,()=>b.box(a%2?deep:pale,0,0,.222,.082,.001,.237))
 }
 draw(g,b,mat({roughness:.84}));draw(g,l,glow());tint(g,.235)
 return (u,v,active)=>{g.visible=active&&v<106&&v>-82&&Math.abs(u)<92}
}
