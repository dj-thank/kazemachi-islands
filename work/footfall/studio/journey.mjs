import * as T from 'three'
import {commuterPosition,RAIL,MARKET} from './places.mjs'
import {point} from './atlas.mjs'
// A short tracking shot on the upper line. Both camera and lens target are
// evaluated in the same frame as the four cars, before the city's placement.
export function windowView(d,t){
 const [x,y,z,a]=commuterPosition({userData:{line:1,car:1}},t)
 const f=(dx,dy,dz)=>point(d,[x+Math.cos(a)*dx+Math.sin(a)*dz,y+dy,z-Math.sin(a)*dx+Math.cos(a)*dz])
 return {eye:f(8.67,5.97,9.3),focus:f(-1.2,.13,-1.84)}
}
export function coach(camera,scene,lib){
 const carriage=new T.Group()
 scene.add(camera);camera.add(carriage);carriage.visible=false
 // The airborne line is built once. The rails taper out behind the train.
 const wake=new T.Group(),starMat=new T.MeshBasicMaterial({color:0xfda239}),nodes=[]
 const dot=new T.OctahedronGeometry(.107,0)
 for(let k=0;k<4;k++){
 const path=new T.CatmullRomCurve3(Array.from({length:12},(_,i)=>{
 let t=i/11
 return new T.Vector3(-24+30*t,-1.056-(1-t)**3*(6+k*1.1),-.585+k*.39+3.35*(1-t)**3)
 }))
 const line=new T.Mesh(new T.TubeGeometry(path,36,k===0||k===3?.062:.025,6,false),new T.MeshBasicMaterial({color:[0x1fbbb0,0xffba21,0xf17b43,0x287baa][k]}))
 wake.add(line)
 }
 for(let i=0;i<24;i++){let m=new T.Mesh(dot,starMat);nodes.push(m);wake.add(m)}
 function set(to){
 carriage.clear()
 if(to==null){carriage.visible=false;return}
 const line=to===MARKET?0:1
 for(let i=0;i<3;i++){
 const car=lib['p_car'+line+(i===1?'1':'0')].clone()
 car.position.set((1-i)*4.16,0,Math.abs(i-1)*-.19)
 car.rotation.y=(1-i)*.095+((line===1&&i===0)||(line===0&&i===2)?Math.PI:0)
 carriage.add(car)
 }
 carriage.add(wake);carriage.visible=true
 }
 function move(t){
 if(!carriage.visible)return
 const h=Math.tan(camera.fov*Math.PI/360)*23,w=h*camera.aspect
 const ratio=Math.sin(Math.PI*t)**.47
 for(let [i,m] of nodes.entries()){
 const f=(t*1.6+i*.1763)%1
 m.position.set(-5.87-17.34*f,-.6-3*f*f+Math.sin(i*32.76)*1.74*f,Math.sin(i*2.47)*1.21)
 m.scale.setScalar((1-f)*1.21);m.rotation.set(i,t*8,t*10+i)
 }
 carriage.position.set(w*(-.46+t*.92),h*(-.16+.058*Math.sin(t*Math.PI*2)),-23)
 carriage.rotation.set( .24+.15*Math.sin(t*6.28),.18-.86*Math.sin(t*Math.PI),.14-.27*t,'YXZ')
 carriage.scale.setScalar(Math.min(1.54,w*.092)*ratio)
 }
 return {set,move}
}
