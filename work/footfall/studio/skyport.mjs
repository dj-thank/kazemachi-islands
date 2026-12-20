import {plazaDeck} from './rendezvous.mjs'
import {skyPeople} from './sky-people.mjs'
import {estuary} from './estuary.mjs'
import {keepsakes} from './keepsakes.mjs'
import {sunclock} from './sunclock.mjs'
import {sailHall} from './sail-hall.mjs'
import {citySurface} from './dockyard.mjs'
import {atmosphere} from './wind-sky.mjs'
import {axis} from './great-windmill.mjs'
import {terraces,islands} from './port-terraces.mjs'
import {settlements,distant,suburbs,previewSet} from './port-neighbours.mjs'
import {station,interchange} from './terminal.mjs'
import {traffic} from './sky-traffic.mjs'
import {finishings} from './port-carving.mjs'
import * as T from 'three'
export const stops=[
 ['全景',[281,155,878],[0,4,0],47],
 ['風車の前',[86,189,266],[0,173,0],58],
 ['空中回廊',[194,44,220],[15,75,0],63],
 ['見上げ',[93,-101,163],[0,32,0],76],
 ['風の通り道',[2,-58,220],[0,-49,-78],61],
 ['機関の下',[140,-300,264],[0,-89,0],60],
 ['上空',[0,680,224],[0,25,0],55],
 ['裏側',[-208,126,-666],[0,3,0],49],
 ['デッキ散策',[74.03,12.87,190.63],[48.98,14.34,196.91],75],
 ['風車港側',[319,125,388],[51,46,64],60],
 ['風見橋',[64.42,3.89,240.43],[12,83,0],75],
 ['柱廊の足元',[12,-93.6,72],[-5,-41,-27],78],
 ['屋根の上',[58,22.67,181],[8,105,4],83],
 ['南のはしけ',[102,-5,316],[-13,97,0],71],
 ['帆柱の根もと',[39,29.2,134],[13,142,0],77],
 ['振り子の下',[61,-722,231],[0,-370,0],63],
 ['機関の全長',[342,48,1114],[0,-138,0],49],
 ['帰港の灯',[58,185,246],[0,192,0],61],
 ['帆の展望台',[380,195,126],[112,98,0],53],
 ['空の大路',[318,214,992],[0,0,0],48],['雲上の都',[600,763,1354],[0,0,0],59],['白い環線',[79,72,592],[0,39,0],74],['外海から',[682,362,1620],[0,2,0],51],['大回廊の下',[56,-103,465],[0,23,0],68]
]
export function createPort(lib=previewSet()){
 const scene=new T.Scene(),port=new T.Group()
 scene.background=new T.Color(0xf4fbff)
 const hemi=new T.HemisphereLight(0xfbfaff,0xc7d7ef,2.42);scene.add(port,hemi)
 const sun=new T.DirectionalLight(0xfff3de,1.66)
 sun.position.set(-.49,.87,.44);scene.add(sun)
 const material=citySurface(),world=islands()
 const crown=new T.Group();crown.rotation.y=.248;port.add(crown)
 const wind=axis(port,material,crown)
 sailHall(crown,material)
 terraces(port,material)
 const landmarks=settlements(port,material,world,lib)
 const far=distant()
 suburbs(port,material,far)
 const deck=plazaDeck(port,material)
 const lines=estuary(port,material,world,far),kites=skyPeople(port,material,lib)
 finishings(port,material,crown)
 const activity=traffic(port,material,lib,crown),shops=station(port,material),bridge=interchange(port,material)
 const weather=atmosphere(scene,world,material);activity.stats.couriers=weather.count;activity.stats.flyingResidents=lines.flights;activity.stats.outerCars=lines.carCount
 scene.fog=new T.Fog(0xf4fbff,534,2320)
 const lights=keepsakes(port,crown,material,world)
 const light=sunclock(scene,sun,hemi)
 return {scene,material,world,far,deck,lines,lib,landmarks,stats:activity.stats,showStamps:lights.apply,setLight(mode){light.change(+(mode===1),+(mode===2))},mixLight:light.change,update(t,cam){light.update(t,cam);lines.tick(t);kites(t,cam);lights.update(t,cam);wind(t);activity.update(t,cam);shops(cam);bridge(cam);weather.update(t)}}
}
