// The same seven sailors wave from the whale in the street, in photographs
// and in the film. Measurements are in metres on the model's own deck.
import {T,Yard} from './primitives.mjs'
const {cos,sin,PI,max}=Math, tau=2*PI
const stars=(b,x,y,z,r,c)=>{
 for(let k=0;k<4;k++)b.rod(c,[x,y,z],[x+r*cos(k*PI/2),y+r*sin(k*PI/2),z],r*.17,6)
}
export const portraits=[
 // first mate, ferry guide, café baker, lookout, florist, postie, deckhand
 [0xed4332,0x184670,0xbc6d37,0xfbecda,0x1e597e],
 [0x268484,0xba4935,0x173c59,0xfff6dd,0xffad49],
 [0xffebcd,0xfff6dc,0xe5986a,0xfff1d4,0xde4c4c],
 [0x124d75,0x105171,0xffd798,0xffffee,0xffaf48],
 [0xe46678,0xffb336,0x996946,0xffe6bd,0x62cec1],
 [0x248f98,0x237398,0xeaccb7,0xfff4df,0xef5733],
 [0xffba44,0xd05940,0x334f5b,0xffeee7,0x086f82]
]
export function outfit(C,i,h,suit,face,coat,hat,townMat) {
 const [,,fur,muzzle,accent]=portraits[i],bird=i===1||i===6,glasses=i===0||i===3
 const brim=i===2?C.coral:hat
 suit.cyl(accent,0,.003,0,.146,.148,.019,16)
 for(const d of [-1,1]){
  suit.rod(accent,[0,.15,.132],[d*.092,.217,.064],.018,7)
  suit.rod(C.ivory,[0,.124,.132],[d*.096,.192,.073],.007,6)
 }
 suit.ball(accent,0,.154,.141,.024,.023,.016,8)
 if(i===4||i===1){
   for(let s of [-1,1])suit.ball(accent,.039*s,.154,.144,.033,.024,.02,8)
   suit.ball(C.gold,0,.157,.164,.016,.016,.011,7)
 }
 if(i===5){
   suit.path(0x8c432d,[[-.11,.231,0],[-.077,.19,.099],[.04,.093,.127],[.115,.03,.077]],.019,11,6)
   suit.box(0x90432b,.126,.012,.053,.123,.101,.083,-.06,-.15)
   suit.box(C.gold,.128,.019,.105,.026,.029,.011)
   suit.box(C.ivory,.129,.072,.055,.086,.055,.022,.05,.22)
 }
 face.ball(fur,0,-.027,0,.167,.149,.152,17)
 for(const s of [-1,1]){
    if(bird){
      face.ball(muzzle,.058*s,-.034,.093,.088,.106,.059,12)
    }else{
      const big=i===0||i===4
      face.ball(fur,s*.144,big?.047:.029,.003,big?.061:.047,big?.061:.067,.038,10)
      face.ball(accent,s*.156,big?.05:.031,.027,.029,.035,.016,8)
    }
    face.ball(0xf58275,.107*s,-.058,.119,.031,.016,.013,8)
 }
 if(!bird){
    face.ball(muzzle,0,-.079,.112,.097,.069,.052,13)
    face.ball(C.black,0,-.051,.164,.034,.023,.018,11)
    face.ball(C.ivory,-.009,-.044,.181,.006,.004,.003,6)
    face.path(0x65322c,[[-.031,-.079,.162],[0,-.092,.165],[.031,-.079,.162]],.0048,10,5)
    for(const s of [-1,1]){
      for(let j=0;j<2;j++)face.rod(muzzle,[s*.075,-.073-.011*j,.143],[s*.152,-.064-.034*j,.165],.0031,5)
    }
 }else{
    face.ball(0xe4792d,0,-.077,.152,.047,.019,.047,10)
    face.ball(C.amber,0,-.057,.159,.059,.025,.054,12)
 }
 const e=new Yard(),look=new T.Group()
 h.add(look);look.position.set(0,-.008,.151)
 for(const s of [-1,1]){
    e.ball(C.black,s*.064,0,0,.021,.028,.014,10)
    e.ball(C.ivory,s*.064-.006,.009,.012,.007,.009,.004,7)
    if(glasses){
      face.tor(C.black,s*.066,-.008,.174,.051,.0082,true,18,6)
      face.rod(C.gold,[s*.113,.011,.164],[s*.157,.032,.036],.006,5)
    }else if(i===4||i===5){
      face.path(C.deep,[[s*.04,.016,.151],[s*.069,.026,.149],[s*.085,.017,.139]],.0042,7,5)
    }
 }
 if(glasses)face.rod(C.gold,[-.017,-.003,.18],[.017,-.003,.18],.006,6)
 look.add(e.mesh(townMat,'Blinking eyes '+i))
 if(i===2){
    face.cyl(hat,0,.106,.002,.138,.136,.085,15)
    for(let k=0;k<5;k++)face.ball(hat,.092*cos(tau*k/5),.154,.086*sin(tau*k/5),.079,.071,.08,11)
    face.ball(hat,0,.177,0,.111,.079,.109,11)
 }else{
    if(i===1||i===6){
      face.ball(hat,0,.102,0,.159,.095,.156,16)
      face.tor(brim,0,.098,0,.154,.022,false,20,6)
      face.ball(C.ivory,0,.203,0,.042,.042,.042,9)
    }else{
      face.cyl(hat,0,.11,0,.139,.178,.085,18)
      face.cyl(i===4?0xfade99:C.ivory,0,.068,.011,i===4?.212:.182,i===4?.221:.186,.018,21)
      face.cyl(i===4?C.coral:C.deep,0,.089,0,.166,.171,.026,16)
      face.ball(C.gold,0,.157,0,.025,.019,.025,9)
    }
    face.ball(C.gold,0,.118,.158,.037,.034,.013,10)
    face.ball(hat,0,.118,.172,.025,.025,.007,9)
    stars(face,0,.117,.18,.019,C.ivory)
 }
 if(i===4)for(const s of [-1,1]){
   for(let j=0;j<3;j++)face.ball(fur,s*(.149+.024*j),-.048-.062*j,.016,.048-.008*j,.044,.037,10)
   for(let j=0;j<5;j++)face.ball(0xff6a6c,s*(.154+.031*sin(j*tau/5)),.061+.032*cos(j*tau/5),.091,.021,.022,.02,7)
   face.ball(C.amber,s*.154,.061,.103,.021,.02,.016,7)
 }
 if(i===3){
   for(let s of [-1,1]){
     suit.rod(C.deep,[s*.077,.233,.055],[s*.042,.139,.171],.0064,6)
     suit.rod(C.deep,[s*.042,.139,.164],[s*.042,.113,.22],.036,11)
     suit.rod(C.gold,[s*.042,.114,.216],[s*.042,.109,.227],.041,11)
     suit.ball(0x338b9c,s*.042,.107,.228,.031,.031,.013,9)
   }
 }
 return look
}

export function rigging(d,lit,C){
 // Quarterdeck stair rails, underside stringers and a landing into the dome.
 d.box(C.woodLight,-.407,7.128,.926,.727,.151,.921)
 for(let s of [-1,1]){
   let z=1.25+s*.301
   d.rod(C.wood,[-2.652,4.874,z],[-.396,7.094,z],.071,7)
   for(let k=0;k<5;k++){
     const u=k/4,x=-2.59+u*2.202,y=5+2.15*u
     d.rod(C.brass,[x,y-.083,z],[x-.034,y+.633,1.25+s*.38],.021,7)
   }
   d.cyl(C.brass,-.406+s*.28,5.98,.96,.051,.068,2.24,10)
 }
 // Aft tower piers bear on braces through the edge of the deck.
 for(const x of [-4,3.8])for(const z of [-3.53,-2.67]){
   d.rod(C.brass,[x*.805,4.57,-2.432],[x,4.94,z],.098,9)
   d.rod(C.wood,[x*.79,3.8,-2.13],[x,4.94,z],.082,9)
 }
 for(const s of [-1,1]){
    // Inlaid life buoys are hung on the outer face so they never cross a guest.
    let x=3.931*s
    d.tor(C.ivory,x,5.394,4.288,.219,.056,true,32,8)
    for(let k=0;k<4;k++){
      const a=tau*(k+.5)/4
      d.path(C.coral,[-.324,-.164,0,.164,.324].map(f=>[x+.219*cos(a+f),5.394+.219*sin(a+f),4.288]),.061,7,7)
    }
    d.rod(C.deep,[x-.071,5.546,4.286],[x,5.723,4.206],.019,7)
    d.rod(C.deep,[x+.071,5.546,4.286],[x,5.723,4.206],.019,7)
    d.box(C.gold,2.115*s,5.182,4.208,.089,.079,.066)
 }
 for(let k=0;k<8;k++){
    let x=-3.57+k*1.02
    // Hand-pegged brass corners, each fitting centred on a plank.
    for(let j=0;j<4;j++)d.ball(C.brass,x+(j%2?.188:-.188),5.17,j<2?3.14:4.02,.015,.008,.015,6)
 }
 const planter=(x,z,sw)=>{
    d.cyl(C.shadow,x,5.025,z,.202,.161,.293,10)
    d.tor(C.gold,x,5.153,z,.195,.02,false,16,6)
    for(let j=0;j<8;j++){
      let a=j*2.397,b=.134+.084*cos(j*3.12)
      const p=[x+.204*cos(a),5.194+b,z+.214*sin(a)]
      d.rod(j%2?0x368e71:0x317565,[x,5.114,z],p,.032,6)
      d.ball(j%3?0x73b854:0x3b9d75,p[0],p[1],p[2],.061,.091,.063,8)
      if((j+sw)%2===0)d.ball(sw?0xec6050:0xffb430,p[0]-.01,p[1]+.064,p[2]+.041,.061,.059,.048,8)
    }
 }
 planter(-1.612,2.574,0);planter(.65,2.465,1)
 // A bunting of tiny wind bells under the stall canopy, and fruit in two trays.
 for(const [x,z]of [[-3,2.60],[2.6,2.58]]){
   d.box(C.roof,x,5.127,z+.308,1.092,.386,.091)
   d.box(C.gold,x,5.279,z+.362,1.096,.026,.041)
   for(let j=0;j<5;j++){
     const u=x+(j-2)*.191
     d.rod(C.wood,[u,6.198,z+.459],[u,6.067,z+.459],.005,5)
     lit.cyl(j%2?0xffb565:0xffe9b9,u,6.063,z+.459,.043,.061,.086,10)
     d.ball(C.gold,u,6.006,z+.459,.017,.027,.019,7)
     stars(d,u,5.141,z+.36,.077,C.ivory)
   }
 }
 for(let i=0;i<8;i++){
   const a=i*tau/8
   d.in(.2+1.339*sin(a),7.77,-.65+1.339*cos(a),a,y=>{
    y.box(C.gold,0,0,.064,.037,.391,.024);y.box(C.gold,0,.027,.064,.298,.028,.021)
    y.box(C.wood,0,-.239,.04,.467,.063,.212)
   })
 }
 d.tor(C.gold,.2,7.269,-.65,1.372,.044,false,44,6)
 for(let i=0;i<10;i++){
   const angle=tau*i/10
   d.path(C.gold,Array.from({length:9},(_,j)=>{
      let a=PI*j/16
      return [.2+1.404*cos(a)*sin(angle),8.283+1.313*sin(a),-.65+1.404*cos(a)*cos(angle)]
   }),.018,13,5)
 }
}
