// 帆便ペリコ aboard the crossing. The white face, teal wings, orange bill,
// sailor cap and red satchel are from the resident's design (r_02). Keep the
// feet separate from the animated rig. The keel, not the horizon, is 'down'.
import {T,Yard,grp,V,draw,mat,glow,tint,S,C,PI,tau,texture,board,halos,pool} from './primitives.mjs'
import {localCitizen} from './cast-pool.mjs'
import {wave} from './route.mjs'
const ivory=0xffeed7,white=0xfff7ed,teal=0x037d84,deep=0x164552,ink=0x132b45,copper=0xb05526,brass=0xffad36,honey=0xffcf63,heel=0x803d27,orange=0xe97122,flush=0xfc9876,red=0xcc4039,strap=0x783f27
const {max,min,pow,hypot}=Math
const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
function letter(b,x,y,z,a,k=1,pale=ivory){
 b.in(x,y,z,0,()=>{
  b.box(pale,0,0,0,.254,.153,.014)
  for(let s of [-1,1]){
    b.rod(copper,[0,-.019,.008],[s*.123,.072,.008],.0035,5)
    b.rod(0xc78e60,[.035*s,.011,.008],[s*.123,-.073,.008],.0025,5)
  }
  b.ball(red,0,-.012,.009,.023,.022,.009,8)
  b.ball(honey,0,-.011,.017,.012,.012,.004,6)
 },a,0,k)
}
function captain(g){
 const floor=.0655,x=-.373,z=-.827,s=.879
 const root=grp(g,x,floor,z,s)
 root.name='帆便ペリコ　渡り便の甲板'
 const feet=new Yard(),cloth=new Yard()
 // These aren't jumping skeletons: when the bosun sways to the call, the
 // ankle joint moves on its axis and both soles stay on the deck.
 for(let side of [-1,1]){
  const xx=.127*side
  feet.ball(heel,xx,.034,.032,.117,.034,.157,14)
  feet.ball(orange,xx,.063,.043,.118,.053,.159,13)
  feet.ball(brass,xx,.075,.077,.113,.052,.134,13)
  feet.cyl(orange,xx,.147,-.014,.043,.049,.216,10)
  feet.cyl(ink,xx,.153,-.014,.064,.06,.041,13)
 }
 draw(root,feet)
 pool(g,x,z+.047,.716,.539,0x2b1010,.78,floor+.002,T.NormalBlending)
 const rocking=grp(root,0,.163,0),body=grp(rocking,0,-.163,0)
 cloth.ball(white,0,.553,0,.335,.413,.274,24)
 cloth.ball(ivory,0,.51,-.072,.328,.344,.254,22)
 cloth.ball(white,0,.347,-.301,.18,.143,.171,15)
 for(let s of [-1,1]){
   cloth.in(.281*s,.551,-.011,0,()=>{
    cloth.ball(teal,0,0,0,.109,.275,.181,16)
    for(let i=0;i<3;i++)cloth.ball(i===1?0x1a9093:deep,.028*s,-.136+i*.038,-.061-i*.043,.057,.133,.068,10)
   },s*.158)
   for(let y of [.762,.812])cloth.path(y===.762?teal:ink,arc(12,u=>{const x=s*(.217-.164*u),h=y-.106*u;return [x,h,.273*Math.sqrt(1-(x/.335)**2-((h-.553)/.413)**2)+.011]}),.018,12,5)
 }
 // Red leather post bag. Letter paper edge is tucked behind the flap.
 cloth.path(strap,[[-.207,.848,.052],[-.177,.79,.18],[-.067,.641,.255],[.065,.518,.277],[.223,.411,.266]],.03,18,8)
 cloth.in(.17,.428,.271,0,()=>{
   cloth.box(0x843721,0,-.026,0,.285,.215,.123)
   letter(cloth,-.025,.053,.029,.104,.835)
   cloth.box(red,0,-.031,.063,.29,.207,.040)
   cloth.box(0xf36242,0,.003,.087,.287,.118,.015)
   for(let i=0;i<9;i++)cloth.box(0xffae76,(i-4)*.031,-.044,.097,.015,.003,.002)
   cloth.box(heel,0,-.042,.098,.04,.069,.008)
   cloth.ball(honey,0,-.038,.107,.021,.022,.011,8)
 },-.091)
 cloth.cyl(teal,0,.863,0,.196,.227,.109,24)
 cloth.tor(honey,0,.85,0,.221,.013,false,30,6)
 cloth.ball(red,0,.836,.201,.065,.058,.054,11)
 draw(body,cloth)
 const head=grp(body,0,1.106,.014),face=new Yard(),highlight=new Yard()
 face.ball(white,0,0,0,.274,.287,.248,26)
 face.ball(ivory,0,-.096,-.103,.245,.162,.179,18)
 const eyes=[]
 for(const s of [-1,1]){
   face.ball(flush,.199*s,-.047,.155,.055,.027,.025,10)
   face.path(0x603437,arc(6,u=>[s*(.092+.075*u),.147+.012*S(PI*u)-.011*u,.194-.057*u]),.012,8,5)
   const a=grp(head,.122*s,.052,.221)
   a.rotation.y=.386*s
   const eye=new Yard()
   eye.ball(ink,0,0,0,.053,.071,.027,16)
   eye.ball(0x323344,0,-.023,.015,.042,.033,.019,12)
   eye.ball(0x111e36,0,.007,.016,.04,.05,.019,14)
   eye.ball(0xfffef5,-.013,.029,.037,.016,.018,.007,10)
   eye.ball(ivory,.022,-.019,.034,.009,.009,.006,8)
   draw(a,eye);eyes.push(a)
 }
 face.ball(0xb04226,0,-.122,.267,.139,.072,.107,18)
 face.ball(brass,0,-.062,.381,.176,.062,.308,24)
 face.ball(orange,0,-.086,.413,.183,.029,.313,23)
 for(let s of [-1,1])face.ball(0x9a511e,s*.071,-.012,.336,.012,.007,.019,9)
 const mandible=grp(head,0,-.102,.215),bill=new Yard()
 bill.ball(0xe58839,0,-.02,.05,.155,.051,.12,16)
 bill.ball(0x7a2722,0,-.008,.207,.157,.012,.286,18)
 bill.ball(0xe96e54,0,-.005,.198,.081,.012,.154,12)
 bill.ball(0xee8c39,0,-.04,.192,.16,.041,.306,22)
 draw(mandible,bill)
 // Soft bell-shaped crown, braided hatband and a brass albatross badge.
 const cap=grp(head,0,.211,-.053)
 cap.rotation.set(-.11,0,.076)
 const hat=new Yard()
 hat.cyl(ink,0,.008,0,.236,.228,.081,33)
 hat.cyl(teal,0,.079,0,.289,.229,.104,33)
 hat.ball(0xf6efdd,0,.128,0,.284,.081,.274,19)
 hat.tor(honey,0,.017,0,.235,.009,false,44,6)
 hat.tor(white,0,.116,0,.275,.017,false,44,6)
 hat.ball(ink,0,-.011,.187,.194,.026,.165,21)
 hat.path(honey,arc(20,u=>[.18*C(PI*u),-.012,.205+.138*S(u*PI)]),.007,21,5)
 hat.ball(ink,0,.07,.261,.072,.068,.021,16)
 hat.tor(brass,0,.07,.276,.061,.008,true,24,6)
 hat.box(white,0,.071,.284,.071,.047,.009)
 for(let s of [-1,1]){
   hat.rod(teal,[.034*s,.091,.292],[0,.067,.292],.004,6)
   for(let i=0;i<3;i++)hat.rod(brass,[.071*s,.052+i*.019,.252],[s*(.102+i*.017),.058+i*.025,.225-i*.005],.009,6)
 }
 draw(cap,hat)
 draw(head,face)
 return (t,call)=>{
  const echo=wave(.01,.74,call),r=.086*S(t*1.83)
  rocking.rotation.set(.019*S(t*2.7)-.045*echo,.048*S(t*2.1),-.027*C(t*1.733))
  head.rotation.set(.064+r*.48+.081*echo*S(t*11),.163+.158*C(t*1.57)-.099*echo,-.089+.058*C(2.13*t)-.105*echo)
  mandible.rotation.x=.011+(.174+.076*S(t*22.14)+.029*S(t*29.7))*echo
  const blink=1-.961*wave(.992,1,S(t*1.89-.9))
  for(let i=0;i<2;i++)eyes[i].scale.y=blink
 }
}
export function postalDeck(g,dye,town){
 const periko=captain(g),goods=new Yard(),lamp=new Yard()
 const passenger=localCitizen([1,9,17,3,12,9,30,16,1,9][town%10],1)
 const geom=passenger.geometry
 if(!geom.boundingBox)geom.computeBoundingBox()
 if(!geom.boundingSphere)geom.computeBoundingSphere()
 const bounds=geom.boundingBox,p=geom.attributes.position
 let reach=0
 for(let i=0;i<p.count;i++)reach=max(reach,hypot(p.getX(i),p.getZ(i)))
 const sc=min(.627,.358/reach)
 passenger.position.set(.441,.0655,-.832);passenger.scale.setScalar(sc)
 g.add(passenger)
 pool(g,.441,-.82,.612,.5,0x2b1010,.76,.068,T.NormalBlending)
 // Parcels on the after locker and an unoccupied viewing bay at the bow.
 for(let i=0;i<4;i++){
  let x=(i-1.5)*.377,y=.767,z=-1.765
  let h=[.187,.224,.165,.279][i]
  goods.box([teal,0xdf8055,ivory,0xc75d4e][i],x,y+h/2,z,.318,h,.286)
  goods.box(0xffc65f,x,y+h/2,z,.034,h+.004,.289)
  goods.box(heel,x,y+h/2,z,.324,.027,.288)
  goods.box(ivory,x+.083,y+h+.001,z,.088,.002,.12,.068)
  goods.rod(0x8b6441,[x+.08,y+h+.003,z-.044],[x+.082,y+h+.003,z+.036],.003,6)
 }
 for(let s of [-1,1]){
   for(let i=-5;i<6;i++){
    goods.cyl(0xd5973b,.874*s,.714,i*.281,.075,.071,.078,8)
    const z=i*.281+.141
    if(i%2)goods.rod(0xf7cd87,[.877*s,.15,z-.138],[.877*s,.65,z+.138],.021,6)
    goods.box(ink,.85*s,.007,i*.33,.037,.032,.27)
   }
   goods.rod(copper,[.897*s,.384,-1.688],[.897*s,.384,1.687],.024,7)
   goods.rod(0xfbb749,[.889*s,.39,-1.688],[.889*s,.39,1.687],.012,7)
   // Braided rigging and three signal pennants on each stay.
   for(let end of [-1,1])for(let j=0;j<6;j++)
    goods.tor(j%2===0?honey:copper,.911*s,1.176+j*.029,1.553*end,.085,.016,false,14,5)
   const y=2.098
   goods.path(0xad7d46,arc(19,u=>[s*.913,y-.23*S(u*PI),1.551*(u*2-1)]),.011,20,5)
   for(let j=0;j<7;j++){
    const z=1.553*((j+1)/4-1)
    goods.sheet([red,honey,0x14747a,ivory,dye[0]][j%5],5,2,(u,v)=>{
      const d=z+.277*(u-.5)*(1-v)
      return [s*(.914+.036*v),y-.23*C(d*PI/3.102)-v*.246,d]
    })
   }
 }
 draw(g,goods)
 return (t,call)=>{
  periko(t,call)
  passenger.rotation.y=-.343-.114*S(1.892*t)+.152*call
 }
}
