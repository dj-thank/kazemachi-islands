// Scoped copy for cinematography.
import * as T from 'three'
import {colors} from '../../footfall/studio/playboard.mjs'
import {V,soften,clamp,arc,airDirection} from '../../footfall/studio/airchart.mjs'
import {Yard,swatch as c} from '../../footfall/studio/dockyard.mjs'
const {cos,sin,PI:pi,min,max,abs}=Math
// A little mail swallow and a local charter. These sit in world space,
// bank in a turn, and can be seen moving relative to the islands below.
const archive=new Map()
function piece(key,mat,paint){
 if(!archive.has(key)){
  const b=new Yard();paint(b);archive.set(key,b.mesh(mat).geometry)
 }
 return new T.Mesh(archive.get(key),mat)
}
export function swallow(index,material){
 const birds=new T.Group(),wings=[]
 const tone=parseInt(colors[index].slice(1),16)
 const body=piece('bird'+index,material,b=>{
  b.ball(tone,0,0,.011,.213,.222,.314,17)
  b.ball(c.milk,0,-.058,.107,.202,.182,.226,17)
  b.ball(tone,0,.134,.192,.238,.239,.236,17)
  b.ball(c.milk,0,.091,.246,.226,.18,.206,17)
  b.ball(c.gold,0,.096,.455,.091,.049,.112,9)
  b.ball(c.sun,0,.113,.457,.088,.031,.115,9)
  b.cyl(c.red,0,.003,.125,.228,.204,.079,15)
  b.ball(c.sun,0,-.038,.345,.038,.04,.031,8)
  for(const side of [-1,1]){
   b.ball(c.deep,side*.137,.132,.401,.037,.049,.031,9)
   b.ball(c.milk,side*.128,.153,.427,.011,.013,.012,6)
   b.ball(c.coral,.161*side,.057,.373,.036,.014,.023,7)
   b.ball(tone,side*.063,.328,.152,.044,.108,.057,8)
   b.in(.086*side,.054,-.326,-side*.29,k=>k.ball(tone,0,0,0,.082,.045,.245,10))
   b.ball(c.gold,side*.081,-.206,.031,.06,.039,.078,7)
  }
  b.box(c.milk,0,.118,-.217,.233,.14,.132)
  b.box(c.red,0,.118,-.29,.044,.143,.017)
  b.box(c.red,0,.131,-.289,.218,.028,.019)
 })
 birds.add(body)
 for(const s of [-1,1]){
  const m=piece('wing'+index+':'+s,material,b=>{
   b.ball(tone,s*.165,.03,0,.228,.062,.154,13)
   for(let j=0;j<3;j++){
    b.in(s*(.295-.04*j),.049,-.098*j,-s*.35,q=>q.ball(j===0?c.milk:tone,0,0,0,.198,.044,.062,10))
   }
  })
  m.position.set(s*.142,.06,0);wings.push({s,m});birds.add(m)
 }
 return {index,birds,wings}
}
