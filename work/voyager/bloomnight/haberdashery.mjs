// A shared set of small practical props, cut to the actors' original scale.
// These use the same joint palette as the actor, including both moving wrists.
import * as T from 'three'
import {Yard} from '../../footfall/studio/dockyard.mjs'
import {scores} from './musicians.mjs'
const honey=0xffb52e,ivory=0xffefcd,pearl=0xfffbef,scarlet=0xd8373d,
 lapis=0x153952,thread=0xfdce81,blue=0x30b4cc,moss=0x18726a,rose=0xf05a7e
const {sin:S,cos:C,PI}=Math
const costumes=new Map()
export function costume(d,bind,body){
 const id=d.shape,style=d.n===3265||d.n===3266?4:(d.n*71+(d.n%19))%4
 const key=id+style*30
 let geo=costumes.get(key)
 if(!geo){
   const [x,y,z,k]=bind
   const b=new Yard(),weights=[]
   const c=[scarlet,blue,rose,moss,0x16848c][style],h=[lapis,scarlet,moss,0x4d3b70,lapis][style]
   const bone=(l,fn)=>{fn();while(weights.length<b.xyz.length/3*2)weights.push(l,1)}
   const palm=(l,x,y,z,r=.069,glove=ivory,s=x<0?-1:1)=>bone(l,()=>{
    b.ball(glove,x,y,z,r,r*1.06,r,10)
    b.ball(glove,x-s*.73*r,y+.34*r,z+.25*r,.5*r,.495*r,.46*r,8)
    b.ball(thread,x+s*r*.31,y-r*.37,z+r*.789,r*.273,r*.247,r*.151,7)
   })
   const badge=(l,x,y,z,size=.04,back=c)=>bone(l,()=>{
    b.cyl(back,x,y,z,size,size,.018,13,0,0,PI*.5)
    b.tor(thread,x,y,z+.009,size,.004,true,14,5)
    for(let j=0;j<4;j++)b.in(x,y,z+.011,0,()=>{
     b.ball(pearl,0,size*.471,0,size*.163,size*.366,size*.177,6)
    },PI*j/2+.4)
    b.ball(honey,x,y,z+.016,.22*size,.22*size,.22*size,7)
   })
   const hem=(l,x,y,z,w,d,r=.006)=>bone(l,()=>{
    b.rod(honey,[x-w*.5,y,z],[x+w*.5,y,z],r,7)
    for(let s of [-1,1])b.ball(ivory,x+s*(w*.5-r*2),y,z+d,r*1.715,r*1.715,r*1.715,7)
   })
   const bosom=(l,x,y,z,sz=.92)=>bone(l,()=>b.in(x,y,z,0,()=>{
    for(let s of [-1,1]){
     b.in(s*.075,0,0,0,()=>{
       b.ball(c,0,0,0,.086,.055,.037,10)
       b.rod(thread,[-s*.06,0,.023],[s*.044,.012,.029],.006)
       b.rod(h,[0,-.016,-.01],[s*.017,-.092,-.029],.022,5)
     },s*.25)
    }
    b.ball(honey,0,0,.029,.037,.036,.024,10)
    b.ball(pearl,-.009,.011,.051,.009,.01,.007,6)
   },0,0,sz))
   const pair=(fn)=>{fn(-1,2);fn(1,3)}
   function make(){
    if(scores[id]){
     const [a,grip,end]=scores[id]
     pair((s,l)=>{
       const w=[s*grip[0],grip[1],grip[2]]
       palm(l,...w,id===7?.076:.061)
       bone(l,()=>{
        const near=w.map((v,j)=>v+((j===0?s:1)*a[j]-v)*.204)
        const far=w.map((v,j)=>v+((j===0?s:1)*a[j]-v)*.318)
        b.rod(c,near,far,id===7?.079:.061,12)
        b.rod(honey,near,near.map((x,j)=>x+.24*(far[j]-x)),id===7?.081:.063,12)
       })
       if(id===7)bone(l+6,()=>{
        b.ball(s<0?c:h,s<0?-.17:.20,s<0?.67:.69,.44,.032,.032,.032,10)
       })
     })
    }
    switch(id){
    case 0:
     badge(0,0,.81,.254,.038)
     bone(3,()=>{b.ball(honey,.59,1.47,.10,.044,.044,.044,9);b.rod(c,[.42,1.08,.091],[.45,1.155,.094],.024,8)})
     for(let i=0;i<3;i++)badge(0,0,.53-i*.12,i?.205:.23,.022,h)
     break
    case 1:
     bone(5,()=>{
      b.box(h,.27,.449,.354,.224,.141,.021)
      b.box(ivory,.27,.477,.37,.181,.098,.013)
      for(const s of [-1,1])b.rod(c,[.27+s*.087,.52,.379],[.27,.458,.38],.005)
      b.ball(scarlet,.27,.455,.385,.019,.02,.01,8)
     })
     hem(1,0,1.312,.222,.317,.002)
     break
    case 2:case 25:{
     let hh=id===2?.54:.45,zz=id===2?.488:.51
     pair((s,l)=>{
      bone(l,()=>{
       const edge=s*(id===2?.352:.351)
       b.box(honey,edge,hh,zz-.012,.018,.337,.034)
       for(let j of [-1,1])b.ball(ivory,edge,hh+j*.138,zz+.008,.012,.012,.008,7)
       for(let j=0;j<3;j++){
        const x=s<0?-.317:.292
        b.rod(s<0?lapis:ivory,[s*.397,hh+.071-j*.063,zz-.199],[s*.401,hh+.039-j*.046,zz-.042],.018,7)
        b.ball(ivory,s*.397,hh+.039-j*.046,zz-.038,.023,.019,.026,8)
        b.rod(ivory,[s*.401,hh+.039-j*.046,zz-.042],[x,hh+.008-j*.047,zz+.002],.018,7)
       }
      })
     })
     bone(4,()=>{
      for(let i=0;i<7;i++){
       let x=(i-3)*(id===2?.0576:.0558)
       for(let y of [-.118,.118])b.ball(thread,x,hh+y,zz-.026,.008,.008,.011,6)
      }
     })
     break
    }
    case 3:
     bone(4,()=>{b.tor(honey,.37,1.394,-.1,.166,.009,false,19,5)})
     badge(0,0,.721,.287,.061)
     break
    case 4:
     palm(4,-.344,.642,.373,.064);palm(4,.242,.626,.378,.062)
     bone(4,()=>{for(let j=0;j<3;j++)b.rod(honey,[.286+j*.036,.65,.357],[.286+j*.036,.65,.404],.051,14)})
     break
    case 5:
     pair(s=>{palm(4,s*.436,.69,.217);bone(4,()=>b.rod(h,[s*.435,.72,.22],[s*.435,.822,.23],.029,9))})
     badge(0,0,.37,.337,.043)
     break
    case 6:
     badge(0,.367,.674,.285)
     bone(4,()=>{for(let j=0;j<3;j++)b.ball(pearl,(j-1)*.127,j===1?1.308:1.209,.018,.017,.019,.017,7)})
     break
    case 7:
     badge(1,-.228,1.208,.235)
     bone(0,()=>{
      for(let r of [.088,.156])b.tor(h,.0,.6865,.42,r,.004,false,25,4)
      for(let y of [.473,.64])b.tor(honey,0,y,.42,.279,.009,false,25,5)
     })
     break
    case 8:
     palm(4,-.331,.817,.335,.062);palm(4,.286,.817,.335,.061)
     bone(4,()=>{for(const x of [-.394,.392,.423])b.rod(honey,[x-.012,.83,.34],[x+.008,.83,.34],.041,14)})
     break
    case 9:
     pair((s,l)=>badge(l,s*.47,.55,.398,.043))
     bosom(0,0,.712,.32,.78)
     break
    case 10:
     hem(0,0,.337,.406,.459,.007)
     break
    case 11:
     bone(1,()=>b.tor(honey,.15,1.07,.347,.103,.008,true,21,6))
     palm(3,.372,.667,.231,.052);badge(0,0,.522,.351,.045)
     break
    case 12:
     palm(2,-.266,.793,.284,.043);palm(4,.031,.817,.257,.044)
     bone(4,()=>{for(let y of [.55,.608])for(let s of [-1,1])b.ball(h,s*.06,y,.304,.009,.033,.01,6)})
     break
    case 13:
     badge(0,0,.58,.243,.057)
     bone(0,()=>{for(let y of [.16,.306])b.tor(honey,0,y,0,.261,.011,false,20,5)})
     break
    case 14:
     pair((s,l)=>palm(l,s*.39,s<0?.526:.652,.15,.052))
     badge(0,0,.48,.239)
     break
    case 15:
     palm(2,-.409,.563,.229,.067)
     palm(3,.409,.696,.272,.059)
     // The four small steel strings are tensioned from the tailpiece to the keys.
     bone(3,()=>{
      for(let j=-1;j<=1;j++)b.rod(0xffeabf,[.276+j*.015,.278,.355],[.508+j*.015,1.059,.286],.0028,5)
      for(let j=0;j<3;j++){
       let x=.535+j*.018,y=1.089+j*.057
       b.rod(honey,[x-.061,y+.017,.243],[x+.059,y-.016,.24],.008,7)
       b.ball(ivory,x+.057,y-.016,.24,.018,.018,.017,8)
      }
      b.ball(h,.333,.48,.336,.042,.051,.01,12)
      b.tor(honey,.333,.48,.347,.045,.005,true,14,5)
     })
     bosom(0,0,.553,.244,.694)
     // A pressed blue flower is tied to the outside stalk.
     bone(5,()=>{
      for(let j=0;j<5;j++)b.in(-.152,1.059,.076,0,()=>b.ball(j%2?0x448ee5:0x65bff7,0,.048,0,.032,.047,.017,9),j*PI*.4)
      b.ball(honey,-.152,1.059,.099,.027,.027,.021,10)
     })
     break
    case 16:
     palm(2,-.59,.553,.1,.058);palm(3,.589,.76,.1,.055)
     badge(4,0,.48,.245)
     bone(2,()=>b.tor(honey,-.59,.393,.1,.104,.008,false,16,5))
     break
    case 17:
     bone(4,()=>b.tor(honey,0,.966,0,.22,.011,false,21,5))
     palm(2,-.483,.561,.293,.045);badge(2,-.502,.593,.334,.035)
     break
    case 18:
     bone(0,()=>b.tor(honey,0,.411,.36,.202,.009,false,23,5))
     badge(0,0,.853,.197)
     break
    case 19:
     // The bird really carries a ruled book. Individual short bars of ink.
     bone(0,()=>{
      for(let j=0;j<5;j++){
       const y=.827-j*.109
       for(let i=0;i<3;i++)b.box(j===0?c:h,-.117+.06*i,y,.207,i!==2?.044:.025,.012,.006)
      }
      b.rod(honey,[-.25,.287,.199],[-.25,.971,.199],.009,7)
      for(let y of [.31,.37,.884,.938])b.box(thread,-.244,y,.204,.081,.013,.014)
     })
     badge(4,.101,.661,.246,.033)
     break
    case 20:badge(4,.105,.805,.236,.035);hem(0,0,.918,.211,.292,0);break
    case 21:
     pair((s,l)=>palm(l,s*.331,.634,.25,.045))
     bone(1,()=>{for(let j=0;j<5;j++)b.ball(j%2?ivory:honey,(j-2)*.114,.884,.297-.02*(j-2)**2,.017,.017,.016,8)})
     break
    case 22:
     hem(0,0,.41,.555,.73,.006)
     bone(0,()=>{for(let i=0;i<9;i++)b.box(i%2?honey:c,-.32+i*.08,.458,.554,.055,.009,.012)})
     break
    case 23:
     hem(0,0,.408,.461,.641,0);badge(0,.195,.602,.287)
     break
    case 24:
     badge(0,.015,.836,.3)
     bone(1,()=>{b.tor(honey,0,1.509,0,.139,.008,false,20,5);b.tor(honey,0,1.594,0,.144,.008,false,20,5)})
     break
    case 26:
     pair(s=>palm(4,s*.213,.593,.392,.052))
     // A hollow, flared brass lip, valves, ferrules and a crook on the horn.
     bone(4,()=>{
      b.in(.44,.74,.39,0,()=>{
       b.tor(honey,0,.135,0,.15,.012,false,24,6)
       b.cyl(0x632c3d,0,.136,0,.139,.117,.006,23)
       b.tor(thread,0,.138,0,.117,.006,false,25,5)
       for(let i=0;i<5;i++)b.at(.152,.121,i*PI*.4,()=>b.ball(honey,0,0,0,.008,.009,.007,7))
      },-.30)
      for(let j=0;j<3;j++){
       let x=-.048+.048*j
       b.rod(honey,[x,.546,.42],[x,.713,.42],.014,9)
       b.cyl(pearl,x,.71,.42,.021,.019,.014,12)
      }
      b.path(honey,[[-.136,.74,.39],[-.193,.805,.356],[-.16,.861,.35],[-.035,.877,.343]],.014,12)
      b.rod(ivory,[-.052,.879,.343],[.002,.881,.344],.022,10)
      b.tor(honey,0,.59,.425,.197,.009,true,26,5)
     })
     pair((s,l)=>bone(6+(s>0?1:0),()=>b.ball(honey,s*.44,1.32,.03,.024,.024,.024,9)))
     break
    case 27:
     pair((s,l)=>badge(l,s*.556,.713,.165,.036))
     bosom(0,0,.647,.142,.64);break
    case 28:
     pair((s,l)=>badge(l,s*.61,.6,.142,.028))
     bone(0,()=>{b.tor(honey,0,.79,.166,.412,.019,true,37,7);b.tor(thread,0,.79,.171,.309,.004,true,37,5)})
     break
    case 29:
     pair((s,l)=>palm(l,s*.44,.911,.181,.053));badge(0,0,.558,.234,.048)
     break
    }
   }
   b.in(x,y,z,0,make,0,0,k)
   if(!weights.length)return null
   geo=b.mesh(body.material).geometry
   if(geo.attributes.position.count!==weights.length/2)throw Error('Costume binding '+id)
   geo.setAttribute('gestureRig',new T.Float32BufferAttribute(weights,2))
   costumes.set(key,geo)
 }
 const fitting=new T.Mesh(geo,body.material)
 fitting.name='work clothes and instruments'
 body.parent.add(fitting)
 return fitting
}

