// Celebrate with the same cast that appears on the quays and in the film.
// Set the feet from the measured extrema after the artist's scale & rotation.
import {residents} from '../../footfall/studio/residents.mjs'
import {T,Yard,tint} from './primitives.mjs'
const masks=new Map()
const skin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
skin.userData.sharedNight=true
const plates=[{SphereGeometry:new T.SphereGeometry(1,5,3),CylinderGeometry:new T.CylinderGeometry(1,1,1,5),ConeGeometry:new T.ConeGeometry(1,1,5)},
 {SphereGeometry:new T.SphereGeometry(1,9,7),CylinderGeometry:new T.CylinderGeometry(1,1,1,10),ConeGeometry:new T.ConeGeometry(1,1,10)}]
export function localCitizen(which,detail=1){
 const i=1+(which+residents.length-1)%residents.length,key=i*10+detail
 if(masks.has(key))return masks.get(key).clone()
 const info=residents[i-1],g=info.make(),b=new Yard()
 g.updateMatrixWorld(true)
 g.traverseVisible(a=>{
  if(!a.isMesh)return
  const geom=plates[detail]?.[a.geometry.type]??a.geometry
  if(detail===0&&geom.attributes.position.count>540)return
  b.push(geom,a.material.color.getHex(),a.matrixWorld)
 })
 const m=b.mesh(skin,info.name),geo=m.geometry
 geo.translate(0,-geo.boundingBox.min.y,0)
 const height=1.6/geo.boundingBox.max.y
 geo.scale(height,height,height)
 geo.userData.sharedNight=true;tint(m,.5)
 masks.set(key,m)
 return m.clone()
}
