import {stories,newTerrain} from './chapters.mjs'
import {hub,plan} from './itineraries.mjs'
import {makeMonument,colors as palettes} from './monuments.mjs'
import {featured,RAIL,MARKET,HALL,parks,ringPlans} from './places.mjs'
import * as T from 'three'
import {pack} from './world.mjs'
import {C,group,cyl,ball,box,rim,rod,place,tau,pi,cos,sin} from './structures.mjs'
import {districts,placeCity,rng,themes,neighbors} from './atlas.mjs'
const {white,ice,nav,red,gold,teal,lemon,orange,pink,blue,mint,green}=C
const hues=[red,orange,gold,teal,blue,pink,green,0x8663ea]
function miniature(kind,variant,id){
 let rand=rng(30*variant+kind),[,label,a,b]=themes[kind],g=group()
 function island(x,h,z,r,main=false){
 let q=place(g,group(),x,h,z)
 cyl(q,main?a:b,0,-.29*r,0,r,.29*r,.56*r,12)
 cyl(q,ice,0,-.61*r,0,.61*r,.23*r,.25*r,10)
 cyl(q,main?nav:a,0,-.79*r,0,.28*r,.12*r,.28*r,9)
 cyl(q,white,0,.04*r,0,r,r,.16*r,14)
 if(main)return
 for(let j=0;j<6;j++){let th=j*2.4,m=place(q,group(),.6*r*sin(th),0,.6*r*cos(th),th)
 let h=(.29+rand()*.63)*r
 box(m,j%3?white:nav,0,h*.5,0,r*.33,h,r*.34)
 cyl(m,j%2?a:b,0,h+r*.07,0,.064*r,.29*r,.23*r,6)}
 }
 if(variant===3){
 // Distinct distant silhouettes share landmark and arrival coordinates with the
 // full city. These three destinations retain their original working landmarks.
 if(id===RAIL){
 island(0,0,-5,13.6,true);island(0,.37,21.9,11.5,true)
 for(let [x,y,z,r] of [[-33,.56,8,8.6],[38.4,3,-5,8.95],[-31,5,-26,7.68],[25,2,-33,8.1],[0,3,-42,7]])island(x,y,z,r)
 cyl(g,white,0,7.4,-5,7,10,15,16);cyl(g,teal,0,20,-5,.32,8,12,16);ball(g,gold,0,26,-5,1.3,1.3,1.3,7)
 for(let k=0;k<2;k++){
 const q=ringPlans[k]
 rim(g,q.paint,0,q.y,q.cz,q.r,.918,false,36)
 rim(g,k?nav:teal,0,13+k*5,-5,10.34,.84,false,24).rotation.x=k?.98:1.86
 for(let j=0;j<4;j++){let th=q.phase+(j-1)*4.16/q.r;box(g,j%2?q.paint:white,q.r*sin(th),q.y+1.56,q.cz+q.r*cos(th),3.96,2.03,2.02,th)}
 }
 box(g,nav,0,7,16.65,17,1.24,4.68);box(g,a,0,11.8,17,16,1.13,5)
 ball(g,lemon,0,14,5.3,3.33,3.33,.94,9)
 }else if(id===MARKET){
 island(0,0,7,10.49,true);island(0,-1,27,7.46,true);island(0,5,-38,11.4,true)
 rim(g,green,0,3.35,26,3.88,.86,true,18)
 for(let [k,[x,y,z]] of parks.entries()){
 island(x,y,z,9.28,true);let c=[pink,gold,blue][k]
 rod(g,ice,[x,y,z],[0,0,7],1.15,1.15,5)
 box(g,c,x,y+2,z-3.7,6,4,4)
 for(let j=-1;j<=1;j++)ball(g,c,x+j*4,y+1.5,z+1.13,1.96,2.3,1.69,6)
 }
 rod(g,ice,[0,0,7],[0,-1,27],1.42,1.42,5)
 for(let side=-1;side<=1;side++){
 let x=side*8,y=side?14:23,r=side?4:7
 cyl(g,teal,x,8,-38,.71,.74,2*(y-8),6)
 for(let j=0;j<9;j++){let t=j*tau/9;box(g,j%2?a:b,x+r*sin(t),y+r*cos(t),-38,r*.53,r*.98,1.85,0,-t)}
 ball(g,lemon,x,y,-38,r*.63,r*.63,1.94,8)
 }
 }else if(id===HALL){
 island(0,1.03,4,12.42,true);island(0,3,-17,11.4,true)
 for(let k=0;k<4;k++)rim(g,[teal,gold,pink,nav][k],0,1.75+k*.76,4,13.06+2.91*k,1.45,false,32)
 for(let i=-8;i<=8;i++){
 let h=15+.307*i+.059*i*i
 box(g,i%8?gold:nav,i*1.11,4+h*.5,-17,i%8?.46:1.52,h,1.52)
 box(g,red,i*1.11,h+4,-17,1.8,1.81,2.8)
 }
 for(let j of [-1,1])for(let i=0;i<6;i++){
 let h=19-i*1.76
 cyl(g,[0x8651da,red,gold][i%3],j*(12+i*1.72),5+h*.5,-18+i*1.2,1.03,1.22,h,8,0,-j*.28)
 }
 island(0,2.5,34.1,7.4,true);island(35,2.5,5,8.01);island(-34,3,4,8.56)
 for(let j=0;j<8;j++)box(g,j%2?white:nav,0,3,22+j*1.32,6,.9,1.32)
 }
 return g
 }
 island(0,0,-12,16,true)
 for(let [x,y,z,r] of [[-29,-2,8,11.7],[25,1.6,8,12],[34,4,-19,8],[0,-3,31,8],[-47,2,-17,9],[12,5,-42,8]]){
 island(x,y,z,r);rod(g,ice,[0,0,-12],[x,y,z],1.42,1.42,5)}
 let m=place(g,group(),0,1,-12)
 cyl(m,white,0,1,0,10,12,3.5,18)
 cyl(m,a,0,3,0,11,11,1,18)
 for(let i=0;i<12;i++){let x=12*sin(i*pi/6),z=12*cos(i*pi/6)
 cyl(m,i%2?nav:b,x,3,z,.35,1,5+rand()*5,5)}
 if(kind===1){ball(m,b,0,17,0,6,6,6,10);for(let j=0;j<3;j++)rim(m,j?a:gold,0,17,0,9+j,.6,true,24).rotation.x=j*.88}
 else if(kind===2){cyl(m,0x906330,0,8,0,1,2.4,14,8);for(let i=0;i<8;i++)ball(m,[green,a,mint][i%3],6*sin(2.4*i),12+i*1.54,6*cos(2.4*i),5,4.6,5,7)}
 else if(kind===4||kind===0){cyl(m,nav,0,9,0,1,4,15,8);for(let i=0;i<10;i++)box(m,i%2?a:b,7*sin(i*pi/5),17+7*cos(i*pi/5),0,3.5,7.6,2,0,-i*pi/5);ball(m,gold,0,17,0,4,4,2.2,10)}
 else if(kind===5){for(let i=0;i<=8;i++)box(m,i%8?gold:a,i*1.8-7.2,12,0,i%8?.54:2,20-i*.55,2);box(m,b,0,21,0,17,2.8,4,0,-.16)}
 else if(kind===6){for(let i=0;i<9;i++){box(m,i%2?b:a,0,i*2+5,0,16-i,2,11,i*.46);box(m,white,0,i*2+5,0,16.4-i,1.18,11.1,i*.46)}}
 else if(kind===7){cyl(m,a,0,12,0,1,6,22,10);for(let j=0;j<3;j++)rim(m,j%2?b:a,0,6+6*j,0,10,1.18,false,20).rotation.x=1.12+.45*j}
 else if(kind===8){for(let i=0;i<8;i++){let h=17-i;cyl(m,i%2?a:b,i*sin(i*2.4),h/2+4,i*cos(i*2.4),1.9,2.71,h,5);cyl(m,ice,i*sin(i*2.4),h+7,i*cos(i*2.4),0,2,6,5)}}
 else if(kind===9){ball(m,a,0,7,0,12,4,5,10);for(let k of [-1,1]){cyl(m,nav,k*4,17,0,.4,.4,19,5);cyl(m,k>0?b:gold,k*5,17,1,0,6,13,3)}}
 else{for(let j=0;j<7;j++)cyl(m,j%2?white:a,0,5+j*3,0,5-.44*j,5.44-.44*j,3,10);cyl(m,red,0,27,0,0,4,6,10)}
 for(let i=0;i<4;i++){let t=rand()*tau;ball(g,i%2?a:b,42*sin(t),12+rand()*18,42*cos(t),2.4,3,2.4,7)}
 rim(g,b,0,-6,-9,46,.72,false,42).rotation.z=.12
 return g
}
export function routes(){
 let edges=[],keys=new Set()
 for(let d of districts)for(let {d:p} of neighbors(d,4)){
 let k=Math.min(d.id,p.id)+'/'+Math.max(d.id,p.id)
 if(!keys.has(k)){edges.push([d,p]);keys.add(k)}}
 return edges
}
function closeModel(d){
 const g=group(),{sites,edges}=plan(d.id),all=[hub,...sites]
 const [a,b]=palettes[d.zone]
 place(g,makeMonument(d.id),0,.01,-9)
 for(let [i,[x,y,z,r]] of all.entries()){
 let p=place(g,group(),x,y,z)
 cyl(p,white,0,-.06*r,0,r,r,.12*r,16)
 cyl(p,i?b:a,0,-.2*r,0,r*.98,r*.73,.19*r,16)
 cyl(p,ice,0,-.45*r,0,.76*r,.23*r,.32*r,10)
 if(i){
 cyl(p,white,0,r*.23,0,.38*r,.38*r,r*.46,8)
 cyl(p,a,0,.51*r,0,.09*r,.5*r,r*.19,7)
 box(p,b,-r*.45,r*.17,.23*r,1.2,r*.32,1.2)
 }
 }
 for(let [i,j] of edges){let v=all[i].slice(0,3),w=all[j].slice(0,3);v[1]-=.6;w[1]-=.6;rod(g,white,v,w,.94,.94,5)}
 return g
}
export function cosmos(){
 // Keep the three distant variants of a theme together. District order is permuted.
 const root=group(),models=themes.map((_,kind)=>Array.from({length:3},(_,variant)=>
   pack({id:'sky'+(variant*themes.length+kind),make:()=>miniature(kind,variant)})))
 const proxies=districts.map(d=>{
 const choices=models[d.kind]
 const p=placeCity(newTerrain(d.id)||d.id===0?pack({id:'sky'+(40+d.id*10+d.kind),make:()=>d.id===0?miniature(0,2):closeModel(d)}):featured(d)?pack({id:'sky'+(30+d.kind),make:()=>miniature(d.kind,3,d.id)}):choices[d.zone%choices.length].clone(),d)
 if(d.id>=50)p.scale.y*=.78+.206*d.height
 p.userData.d=d.id;root.add(p);return p
 })
 const batches=group(),byGeometry=new Map()
 for(let p of proxies){
 let batch=byGeometry.get(p.geometry)||[];batch.push(p);byGeometry.set(p.geometry,batch)
 }
 for(let [geo,list] of byGeometry){
 const combined=new T.InstancedMesh(geo,list[0].material,list.length)
 list.forEach((p,i)=>{p.updateMatrix();combined.setMatrixAt(i,p.matrix)})
 combined.instanceMatrix.needsUpdate=true;combined.computeBoundingSphere();batches.add(combined)
 }
 batches.visible=false;root.add(batches)
 let lines=[],colors=[],flights=[],cloud=[],tints=[],rand=rng(931),tmp=new T.Vector3()
 for(let [a,b] of routes()){
 let c=new T.Color(a.accent),from=a.center.clone(),to=b.center.clone(),mid=from.clone().lerp(to,.5)
 mid.y+=(rand()-.49)*132;mid.x+=(rand()-.5)*64
 let path=new T.QuadraticBezierCurve3(from,mid,to)
 let start=Math.min(.31,54/from.distanceTo(to))
 let prev=path.getPoint(start)
 for(let i=1;i<=14;i++){let v=path.getPoint(start+(1-start*2)*i/14)
 lines.push(...prev.toArray(),...v.toArray());colors.push(...c.toArray(),...c.toArray());prev=v}
 for(let j=0;j<3;j++){flights.push({path,s:start,f:rand()*.029+.011,phase:rand()});cloud.push(0,0,0);tints.push(...new T.Color(hues[Math.floor(8*rand())]).toArray())}
 }
 const geo=(v,c)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
 const tracks=new T.LineSegments(geo(lines,colors),new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.43,depthWrite:false}));root.add(tracks)
 const traffic=new T.Points(geo(cloud,tints),new T.PointsMaterial({vertexColors:true,size:3.46}));root.add(traffic);traffic.frustumCulled=false
 const bands=pack({id:'upper',make:()=>{
 let q=group()
 for(let k=0;k<9;k++){let r=358+k*345,h=-125+rand()*272,g=place(q,group(),0,h,0,k,.15*sin(k+2),.08*cos(k))
 for(let j=0;j<24;j++){let a=j*tau/24,c=hues[(j+k)%8],w=j%4?.83:2.3
 let m=rim(g,c,0,0,0,r,w,false,20,.235);m.rotation.z=a
 let m2=rim(g,c,0,0,0,r+9,.45,false,22,.261);m2.rotation.z=a
 for(let i=0;i<6;i++){let t=a+i*.009;box(g,i?nav:c,r*cos(t),0,r*sin(t),i?4:14,1,1.2,-t)}
 }}
 return q}})
 root.add(bands)
 const update=(t,position,far,active,batch=false)=>{
 bands.visible=active<0||active>=50||position.distanceToSquared(districts[active].center)>185*185
 batches.visible=batch&&active===-1
 for(let i=0;i<500;i++){let p=proxies[i];p.visible=!batches.visible&&i!==active&&position.distanceToSquared(p.position)<far*far}
 let pos=traffic.geometry.attributes.position
 for(let i=0;i<flights.length;i++){let {path,s,f,phase}=flights[i];path.getPoint(s+((t*f+phase)%1)*(1-s*2),tmp);pos.setXYZ(i,tmp.x,tmp.y,tmp.z)}
 pos.needsUpdate=true
 }
 return {root,proxies,update,batches,pickables:()=>batches.visible?proxies:proxies.filter(p=>p.visible)}
}
