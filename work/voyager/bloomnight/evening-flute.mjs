// 夕凪きつね · The flautist on the golden post car.
// Boots at zero. Nothing moves the contact patches. The lips, flute, paws
// and finger pivots ride the same upper-spine frame, even during the inhale.
import {T,Yard,grp,PI,S,C,draw} from './primitives.mjs'
const navy=0x152341,ink=0x1a1632,ivory=0xffedcd,white=0xfffdf2
const berry=0xbb2750,coral=0xff5258,pink=0xffac94,honey=0xffaf37
const fur=0xf88931,gold=0xffc04c,goldHi=0xffe494,teal=0x077481,sea=0x0da599
const {min,max}=Math,tau=PI*2
const clamp=t=>min(1,max(0,t))
const sine=(t,mid,width)=>{const x=clamp(1-Math.abs(t-mid)/width);return x*x*(3-2*x)}
const blossom=(b,x,y,z,r,col)=>{
  for(let j=0;j<5;j++){
    const a=j*tau/5
    b.ball(col,x+r*.58*S(a),y+r*.58*C(a),z,r*.371,r*.36,r*.188,8)
  }
  b.ball(gold,x,y,z+r*.15,r*.33,r*.33,r*.17,9)
}
const line=(b,c,x,y,z,a,r)=>b.rod(c,[x-a,y,z],[x+a,y,z],r,10)
export function eveningFlute(lod){
 const root=grp(lod),waist=grp(root,0,.36,0),body=grp(waist,0,-.36,0)
 root.name='夕凪きつね　風の小節'
 const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const build=(p,fn,n)=>{const b=new Yard();fn(b);return draw(p,b,paint,n)}
 build(root,b=>{
   for(const d of [-1,1]){
     const x=d*.072
     b.cyl(navy,x,.106,-.003,.042,.033,.128,15)
     b.cyl(ivory,x,.089,-.005,.034,.036,.042,13)
     b.cyl(berry,x,.1,-.005,.035,.036,.01,13)
     b.ball(navy,x,.044,.019,.064,.041,.091,20)
     b.ball(0x224566,x,.053,.048,.059,.026,.059,16)
     b.cyl(ivory,x,.015,.033,.064,.062,.03,24)
     b.ball(ivory,x,.022,.027,.064,.018,.091,22)
     b.cyl(0x734031,x,.006,.019,.057,.057,.012,20)
     for(let j=0;j<2;j++)line(b,ivory,x,.077+j*.002,.053-j*.018,.032,.004)
     b.ball(gold,x+.043*d,.066,.053,.009,.008,.008,7)
   }
   b.cyl(teal,0,.238,0,.108,.182,.226,32)
   b.cyl(navy,0,.137,0,.18,.185,.03,32)
   b.cyl(gold,0,.146,0,.182,.184,.007,32)
   b.cyl(sea,0,.155,0,.18,.181,.011,32)
   for(let j=-5;j<=5;j++){
     const k=.395*j
     b.ball(j%2?ivory:gold,.175*S(k),.17,.175*C(k),.0066,.0073,.006,7)
     if(!(j%2))b.path(0x349593,[[.172*S(k),.18,.172*C(k)],[.15*S(k),.229,.15*C(k)],[.129*S(k),.291,.129*C(k)]],.004,6,5)
   }
 },'紺の靴と飾り裾')
 const tail=grp(root,.084,.191,-.079)
 build(tail,b=>{
   b.path(fur,[[0,0,0],[.103,.031,-.055],[.198,.122,-.078],[.23,.187,-.058]],.062,17,11)
   b.ball(fur,.192,.154,-.073,.088,.133,.084,18)
   b.ball(fur,.22,.209,-.055,.077,.086,.077,16)
   b.ball(ivory,.249,.26,-.042,.069,.075,.065,18)
   b.cyl(ivory,.259,.3,-.048,.002,.064,.132,16,0,-.18)
 },'しっぽ')
 build(body,b=>{
   b.ball(teal,0,.405,0,.13,.15,.116,19)
   b.cyl(berry,0,.344,0,.124,.125,.051,27)
   b.cyl(gold,0,.364,0,.125,.124,.008,27)
   b.box(gold,0,.344,.123,.052,.036,.016)
   b.box(navy,0,.344,.132,.032,.023,.008)
   for(let d of [-1,1]){
     b.rod(0x075660,[.091*d,.488,.061],[.002*d,.386,.113],.026,9)
     b.rod(ivory,[.095*d,.489,.078],[.009*d,.397,.134],.009,8)
     b.ball(teal,.125*d,.466,.002,.062,.063,.067,13)
   }
   b.cyl(berry,0,.516,0,.124,.128,.076,24)
   b.tor(coral,0,.51,0,.121,.019,false,31)
   b.ball(berry,-.087,.491,.123,.062,.038,.043,12)
   b.box(berry,-.108,.425,.119,.066,.129,.031,.14,-.26)
   b.box(goldHi,-.121,.377,.144,.067,.006,.011,.14,-.26)
   blossom(b,-.087,.491,.162,.026,ivory)
   b.ball(fur,0,.691,0,.21,.179,.174,30)
   b.ball(fur,0,.634,.014,.208,.119,.161,22)
   for(const d of [-1,1]){
     b.ball(ivory,.078*d,.616,.115,.126,.069,.085,21)
     b.ball(ivory,.052*d,.611,.167,.068,.051,.044,17)
     b.ball(pink,.145*d,.631,.183,.03,.014,.008,14)
     b.path(0x91352e,[[.048*d,.743,.162],[.082*d,.761,.156],[.107*d,.758,.149]],.006,9,7)
     for(let i=0;i<2;i++){
       const y=.605-i*.018
       b.rod(0xf6cc99,[d*.148,y,.188],[d*(.229+i*.009),y+.009-i*.009,.193],.00225,6)
     }
   }
   b.cyl(0x252039,0,.637,.211,.028,.009,.033,13)
   b.ball(navy,0,.646,.208,.028,.012,.025,15)
   b.ball(white,-.008,.653,.227,.007,.004,.003,8)
   b.rod(0x64343a,[0,.624,.214],[0,.604,.212],.004,9)
   b.ball(ink,0,.594,.209,.021,.014,.009,12)
 },'風の笛吹き')
 const eyes=[],ears=[],keys=[]
 for(const d of [-1,1]){
   const ear=grp(body,.112*d,.784,-.011)
   build(ear,b=>{
     b.cyl(fur,0,.066,0,.009,.096,.214,19)
     b.cyl(ivory,0,.07,.039,.004,.061,.153,13,-.019,0,-.201)
     b.cyl(pink,0,.074,.05,.003,.035,.116,11,0,0,-.202)
     b.ball(ink,0,.17,.004,.011,.012,.009,11)
     if(d<0){
        b.rod(0x379186,[-.018,.005,.095],[-.092,.041,.062],.011,7)
        blossom(b,-.043,.012,.094,.045,berry)
        blossom(b,-.016,.044,.087,.032,white)
        b.rod(goldHi,[-.052,.006,.092],[-.056,-.055,.09],.003,7)
        b.ball(gold,-.056,-.059,.09,.013,.014,.014,11)
     }
   },'耳と花飾り')
   ears.push([ear,d])
   const e=grp(body,.087*d,.694,.154)
   e.rotation.y=.33*d
   build(e,b=>{
     b.ball(ink,0,.001,.002,.037,.047,.016,17)
     b.ball(white,0,0,.008,.033,.044,.016,18)
     b.ball(0x673531,-.002*d,-.001,.013,.028,.039,.016,17)
     b.ball(ink,-.002*d,.006,.018,.025,.032,.015,17)
     b.ball(white,-.009,.021,.033,.011,.013,.005,9)
     b.ball(goldHi,.012,-.017,.029,.005,.006,.002,8)
   },'星の瞳')
   eyes.push(e)
 }
 const flute=grp(body,0,.589,.226)
 build(flute,b=>{
    line(b,0x6d3425,.087,0,0,.294,.019)
    line(b,0xcd7730,.086,.003,.003,.281,.017)
    for(let x of [-.203,-.192,-.122,-.106,-.031,.02,.158,.173,.326,.353,.372]){
     line(b,goldHi,x,0,0,.0034,.0213)
    }
    b.ball(ink,-.207,.001,0,.005,.0135,.013,8)
    b.ball(goldHi,.001,0,-.015,.024,.01,.01,9)
    for(let x of [.042,.077,.111,.144,.208,.249,.286]){
     b.ball(navy,x,.013,.009,.008,.0055,.009,8)
    }
    b.tor(gold,.333,-.024,0,.012,.003,true,16,6)
    b.rod(berry,[.333,-.034,0],[.333,-.078,0],.0045,6)
    b.ball(gold,.333,-.079,0,.012,.013,.012,9)
    b.cyl(berry,.333,-.108,0,.008,.017,.042,12)
 },'金糸の横笛')
 // The elbow ends stay overlapped by their short sleeves. Moving fingers
 // lift independently from the three keys on each paw.
 for(const d of [-1,1]){
   const x=d<0?.018:.255
   const elbow=d<0?[-.155,-.174,-.101]:[.215,-.194,-.123]
   build(flute,b=>{
     b.rod(teal,[d*.127,-.13,-.227],elbow,.05,12)
     b.ball(teal,...elbow,.051,.05,.055,12)
     const cuff=[x-.037,-.071,-.021]
     b.rod(sea,elbow,cuff,.042,15)
     b.ball(sea,...cuff,.042,.04,.042,15)
     b.rod(ivory,[x-.057,-.095,-.041],[x-.018,-.05,-.003],.048,18)
     b.rod(fur,cuff,[x,-.036,.005],.031,12)
     b.ball(fur,x,-.034,.004,.048,.03,.035,14)
     b.ball(ivory,x,-.026,.015,.041,.021,.032,12)
     b.ball(ivory,x-.026,-.006,-.016,.017,.029,.014,12)
   },'両袖')
   for(let j=0;j<3;j++){
     const finger=grp(flute,x+(j-1)*.024,-.024,.024)
     build(finger,b=>{
      b.rod(ivory,[0,0,.001],[0,.04,.008],.011,9)
      b.rod(ivory,[0,.04,.008],[0,.049,-.011],.011,9)
      b.ball(ivory,0,.05,-.011,.0116,.0116,.0116,9)
     },'運指')
     keys.push(finger)
   }
 }
 return {p:root,floor:-.337,play(t,factor=1,music=null){
   // Three phrases with a staggered change of fingering and a rest for breath.
   const a=(t+1.54)%3.778,breath=sine(a,2.96,.398),beat=S(t*5.93-.91)
   const played=music?.note?.touch??0
   const roll=factor*(.063*beat+.038*played+.021*S(9.92*t)-.036*breath)
   waist.rotation.set(.059*S(t*2.92)*factor-.054*breath,.162*S(t*2.37)*factor-.059,roll)
   waist.position.y=.36+.006*beat*factor-.006*breath
   tail.rotation.z=factor*(.194*S(t*3.62)+.051*S(t*6.3))
   tail.rotation.x=.161*C(t*2.87)*factor
   for(const [ear,d] of ears){
     ear.rotation.z=d*(-.24+.088*beat*factor+.096*breath)
     ear.rotation.x=factor*.133*S(t*5.11+d*.9)
   }
   const blink=1-.962*max(sine(a,.57,.114),sine(a,2.92,.211))
   for(let e of eyes)e.scale.y=blink
   flute.rotation.set(.014*beat,.062+.042*C(t*4.23),.046*beat-.108*breath)
   flute.position.y=.59-.04*breath
   flute.position.z=.226+.017*breath
   keys.forEach((k,i)=>{
      const idle=max(0,S(t*(9.871+i*.33)+i*2.65))**2
      const fingers=music?(.12+.87*(music.note.key*6/7>i?1:0))*played+idle*(1-played):idle
      k.rotation.x=(-.347*fingers-.087*breath)*(.35+.65*factor)
   })
 }}
}

