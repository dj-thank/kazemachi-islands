// Mount each control to its own plinth. The controller can swap the face,
// turn it or change its scale. The foot of the mechanism stays put.
import {C,group,cyl,rod,ball} from './structures.mjs'
const {gold,teal,nav,white}=C
const mounts=new WeakMap(),templates=new Map()
function hardware(pack,type){
 if(!templates.has(type)){
  const piece=pack({id:'支柱_'+type,name:type==='axle'?'回転軸':'昇降台',category:'街の仕掛け',make:()=>{
   const g=group()
   if(type==='axle'){
    // Local y=0 meets the turquoise plate. The drive shaft runs behind
    // the sign, then enters the centre of its hub at local y=1.
    const z=-.544
    cyl(g,nav,0,.03,z,.191,.212,.076,16)
    cyl(g,gold,0,.079,z,.157,.171,.032,16)
    cyl(g,white,0,.51,z,.098,.136,.853,12)
    cyl(g,teal,0,.227,z,.14,.147,.276,12)
    cyl(g,gold,0,.374,z,.13,.13,.031,12)
    cyl(g,nav,0,.85,z,.105,.105,.32,12)
    rod(g,nav,[0,1,z-.068],[0,1,.015],.128,.124,16)
    rod(g,gold,[0,1,z-.098],[0,1,z+.118],.17,.17,16)
    ball(g,teal,0,1,z-.111,.112,.075,.059,12)
   }else{
    // The lift cup is wider under the two lobes of the fruit.
    const r=type==='fruit'?.446:.237
    cyl(g,nav,0,.077,0,.189,.269,.214,16)
    cyl(g,gold,0,.2,0,.191,.191,.09,16)
    cyl(g,white,0,.551,0,.124,.124,.653,12)
    cyl(g,teal,0,.817,0,r*.94,.119,.221,16)
    cyl(g,gold,0,.94,0,r,r,.12,16)
   }
   return g
  }})
  templates.set(type,piece)
 }
 return templates.get(type).clone()
}
export function fitControl(pack,base,token,family){
 const type=family===9?'gauge':family===6?'fruit':family===4||family===5?'cup':'axle'
 const bracket=type==='gauge'?null:hardware(pack,type)
 if(bracket){
  bracket.userData.mount=type
  base.add(bracket)
 }
 mounts.set(token,{base,bracket,type,family,wave:0})
 moveControl(token)
}
export function moveControl(token,wave){
 const rig=mounts.get(token)
 if(!rig)return
 const {base,bracket,type,family}=rig
 if(wave!=null)rig.wave=wave
 const plate=base.geometry.boundingBox.max.y*base.scale.y
 const bottom=token.geometry.boundingBox.min.y*token.scale.y
 if(type==='gauge'){
  token.position.y=base.position.y+plate-bottom-.004
  return
 }
 const centre=type==='axle'
  ?Math.max(2.14,plate+.389-bottom)+rig.wave*.198
  :plate+.491+rig.wave*.222-bottom
 token.position.y=base.position.y+centre
 // Sink the socket into the plinth slightly, including at both extremes
 // of the lift. All lengths here are in the same local metres as the toy.
 const reach=type==='axle'?centre:centre+bottom+(type==='fruit'?.102:.029)
 const x=family===5?-.4*token.scale.x:0
 bracket.position.set(x/base.scale.x,plate/base.scale.y,0)
 bracket.scale.set(1/base.scale.x,(reach-plate)/base.scale.y,1/base.scale.z)
}
