// SPDX-License-Identifier: MIT
import {crownLine,localFront,mounted,putSign,signOf} from './market-crown.mjs'
import {T,Yard,PI,S,C,grp,draw,glow,mat} from './primitives.mjs'
import {english} from './language.mjs'
import {duoShape,trail,ringShape,fireflyShape,volume,tally} from './footlights.mjs'
import {walkTiles,rigging} from './trade-walk.mjs'
import {shopGlass,canopy,townPaint} from './street-style.mjs'
import {stock,front,tradePaint,cableToy} from './trade-fittings.mjs'
import {makeSolid} from './town-toy.mjs'
import {person as castMember} from '../castbook/islands.mjs'
import {gait} from '../walkin/figures.mjs'
import {localCitizen} from './cast-pool.mjs'
import {crest,roofline} from './shop-roofs.mjs'
import {street,crossroads,journal,version,districtKind,did,delivery} from './street-life.mjs'
const milk=0xfff1d3,ivory=0xfff8e6,ink=0x173b50,brass=0xffba48,wood=0x814129,glass=0x338a98,coral=0xf94c4c,leaf=0x2e9270
const surface=mat({roughness:.76,metalness:.043}),lamp=glow()
const shadePlane=new T.CircleGeometry(1,16).rotateX(-PI/2)
const shadeInk=new T.MeshBasicMaterial({transparent:true,color:0x3d2146,opacity:.22,depthWrite:false})
shadePlane.userData.sharedNight=shadeInk.userData.sharedNight=true
const {abs,min,max,cos,sin,hypot}=Math,turn=2*PI
function tint(c,w){
 const out=[16,8,0].map(shift=>Math.round(((c>>shift)&255)*(1-w)+((milk>>shift)&255)*w))
 return out[0]*65536+out[1]*256+out[2]
}
function arbor(b,l,v){
 const {x,y,z,type,r,side}=v
 b.in(x,y,z,0,()=>{
  b.cyl(ink,0,.118,0,r,r,.236,9)
  b.cyl(type?coral:brass,0,.44,0,r*.9,r*.716,.481,9)
  b.cyl(milk,0,.674,0,r*.986,r*.954,.139,9)
  if(!type){
   b.cyl(ink,0,2.72,0,.065,.172,4.33,8)
   b.cyl(brass,0,4.4,0,.44,.187,.38,8)
   b.cyl(ink,0,5.38,0,.12,.667,.49,8)
   b.ball(brass,0,5.661,0,.101,.183,.101,7)
   b.box(ink,side*.524,3.66,0,1.26,.064,.076)
   b.box(coral,side*.743,2.933,0,.713,1.443,.049)
   b.box(milk,side*.743,2.91,0,.297,.297,.074,0,PI/4)
   l.cyl(0xffe494,x,y+4.893,z,.331,.281,.703,8)
   return
  }
  b.cyl(wood,0,1.841,0,.107,.187,2.424,8)
  for(let j=0;j<5;j++)b.at(r*.57,2.46+.872*S(j*2.1),turn*j/5,()=>{
   b.rod(wood,[0,-.04,-r*.57],[0,.4,0],.09,5)
   b.ball(j%2?0x40aa6e:leaf,0,.387,0,.754*r,.93*r,.838*r,7)
   b.ball(j%2?brass:0xed673a,0,.344,r*.71,.153,.163,.143,6)
  })
  b.ball(0x80bd52,0,3.541,0,r*.871,1.04*r,.846*r,8)
 })
}
function wall(b,l,h,shop,k,seed,gear){
 const {width:w,height:H,depth:d,j}=h
 const paint=townPaint(k,seed,j,shop),[body,a,p,e]=paint,shade=tint(a,.16),front=d*.5
 b.in(h.x,h.y,h.z,h.theta,()=>{
  b.box(body,0,H/2,-.03,w,H,d)
  b.box(a,0,.314,0,w+.173,.624,d+.135)
  b.box(milk,0,.659,0,w+.176,.09,d+.139)
  b.box(shade,0,3.088,0,w+.182,.288,d+.165)
  b.box(ink,0,H-.166,0,w+.122,.268,d+.131)
  for(let side of [-1,1]){
   for(let z of [1,-1])b.box(a,side*(w/2-.079),H/2,z*front,.184,H,.22)
   for(let i=0;i<2;i++){
    const z=(i-.5)*d*.405
    b.box(p,side*(w/2+.038),1.994,z,.097,1.968,1.287)
    b.box(ink,side*(w/2+.102),1.964,z,.096,1.601,1.047)
    b.box(milk,side*(w/2+.148),1.963,z,.057,.075,1.063)
    b.box(milk,side*(w/2+.146),1.94,z,.046,1.589,.069)
   }
   if(j>0)for(let n=0;n<3;n++)b.box(milk,side*(w/2-.24),1+n*.79,front+.157,.44,.233,.084)
  }
  shopGlass(b,signOf(seed).motif,seed,j,w,H,front,paint)
  if(j)roofline(b,(shop.roof+signOf(seed).motif+signOf(seed).profile[j])%10,H,w,d,e,a,p)
  else crest(b,gear,k,H,w,d,shop.paint)
 })
 l.in(h.x,h.y,h.z,h.theta,()=>{
  for(let side of [-1,1])l.box(0xffd572,side*(w/2-.528),2.066,front+.19,.268,.5,.241)
 })
}
function details(b,l,t,h,item,solid){
 const {width:w,depth:d,j}=h,[a,p,e]=item.paint
 const z=d/2,k=districtKind(t)
 b.in(h.x,h.y,h.z,h.theta,()=>{
   front(b,l,h,k,item,t)
   localFront(b,t,h)
   // Deep window recesses, painted wooden counters, a framed shop door and a valance.
   b.box(ink,0,1.612,z+.049,w-.82,2.176,.167)
   const x0=(w-2.21)*.50
   b.box(a,-x0,1.325,z+.158,1.509,2.61,.104)
   b.box(wood,-x0,1.281,z+.233,1.232,2.501,.071)
   b.box(0x317c87,-x0,1.682,z+.294,.989,1.207,.058)
   b.box(milk,-x0,1.699,z+.342,.055,1.167,.054)
   b.box(milk,-x0,1.576,z+.342,1.026,.064,.067)
   b.ball(brass,-x0+.457,.974,z+.336,.089,.089,.111,7)
   for(let i=-1;i<2;i++)b.box(i===0?creamGlow():a,.645,1.273+i*.517,z+.194,w-2.614,.078,.324)
   stock(b,j,k,w,z,item.paint)
   b.box(shade(),.601,.516,z+.379,w-2.461,1.034,.85)
   b.box(milk,.601,1.022,z+.435,w-2.361,.133,.92)
   b.box(brass,.603,.885,z+.829,w-2.436,.052,.044)
   canopy(b,k,t,h,item)
   // A sign is physically bolted to the upper façade, behind the roof sculpture.
   const sw=(j?3.74:4.62)
   b.box(ink,0,3.501,z+.461,sw+.193,.954,.279)
   b.box(brass,0,3.504,z+.622,sw+.108,.884,.066)
   b.box(a,0,3.506,z+.662,sw,.78,.042)
   for(const side of [-1,1]){
    b.rod(ink,[side*(w/2-.495),2.489,z+.175],[side*(w/2-.495),2.821,z+1.247],.048,5)
    b.cyl(wood,side*(w/2-.531),1.619,z+.134,.084,.114,3.21,6)
    b.cyl(brass,side*(w/2-.529),2.335,z+.191,.176,.162,.123,8)
   }
   if(solid){
    const xx=j?1.194:1.35
    b.cyl(wood,xx,1.117,z+.591,.48,.46,.071,11)
    b.in(xx,1.149,z+.592,0,()=>{for(const part of solid.out)b.push(part.g,part.c,part.matrix)})
   }
   if(j)for(let i=0;i<4;i++){
    const x=-1.011+i*.412
    if(j===1){
     b.cyl(wood,x,1.154,z+.633,.17,.138,.159,7)
     b.ball(i%2?e:coral,x,1.297,z+.618,.177,.168,.159,7)
     b.rod(leaf,[x,1.39,z+.62],[x+.106,1.53,z+.62],.04,5)
    }else if(j===2){
     b.cyl(i%2?e:p,x,1.271,z+.604,.15,.15,.393,8)
     b.cyl(milk,x,1.463,z+.604,.17,.17,.038,7)
    }else if(j===3){
     b.cyl(i%2?brass:p,x,1.17+.08*i,z+.52,.147,.121,.19+.16*i,8)
    }else{
     b.box(i%2?milk:e,x,1.31,z+.52,.364,.434,.168)
     b.box(coral,x-.098,1.424,z+.612,.1,.101,.013)
    }
   }
   if(j===4){
    b.box(coral,1.528,1.63,z+.494,1.001,1.076,.441)
    b.box(ink,1.528,1.762,z+.727,.706,.119,.049)
    b.box(milk,1.528,1.45,z+.738,.414,.224,.039)
    b.box(coral,1.528,2.17,z+.491,1.132,.16,.549)
   }
   if(j===3)for(let i=0;i<5;i++)b.rod(i%2?e:brass,[.91+i*.26,2.38,z+.707],[.91+i*.26,1.362+.183*S(i*1.64),z+.707],.07,8)
   function shade(){return tint(a,.11)}
   function creamGlow(){return milk}
 })
}
function pavement(b,l,m,d){
 const {pad,yaw}=m,kind=districtKind(m.t),[a,p,e]=tradePaint(kind)
 const tone=townPaint(kind,m.t,0,d.stores[0])[4],plank=[0,6,7,8].includes(kind)
 b.in(pad.x,pad.y,pad.z,yaw,()=>{
  b.cyl(tint(tone,.284),0,.006,0,16.55,16.55,.014,72)
  if(plank){
   for(let j=-12;j<=16;j++){
    const v=j*.703
    for(let i=0;i<3;i++){
     const w=i===0?2.31+j%2*.47:i===1?3:2.31-j%2*.47
     const u=i===0?-3.81+w*.5:i===1?j%2*.47:3.81-w*.5
     b.box(tint(tone,.011+.102*((j+12+i*5)%4)),u,.019,v,w-.02,.014,.682)
    }
   }
  }else for(let j=-4;j<=5;j++)for(let i=-3;i<=3;i++){
    const u=i*1.074,w=j*2.141
    b.box((i+j+kind)%3?tint(tone,kind===3?.073:.291):tone,u,.018,w,1.045,.014,2.092)
  }
  for(let side of [-1,1]){
    b.box(a,side*3.875,.025,1.35,.106,.018,19.823)
    for(let j=-3;j<=4;j++)b.box(brass,side*3.88,.039,j*2.48,.362,.02,.356,PI/4)
  }
  b.cyl(a,0,.081,0,2.61,2.61,.013,44)
  b.cyl(milk,0,.094,0,2.401,2.401,.014,44)
  for(let j=0;j<10;j++)for(let i=0;i<10;i++){
    const c=+d.mail.stamp[j][i]
    if(c)b.box([0,ink,brass,coral,leaf,ivory][c],(i-4.5)*.323,.108,(j-4.5)*.323,.33,.015,.33)
  }
  b.box(a,0,.025,13,5.88,.021,2.12)
  for(let j=-2;j<=2;j++)b.box(milk,j*1.02,.046,13,.491,.023,.491,PI/4)
  walkTiles(b,m)
  rigging(b,m)
 })
 for(const v of m.fixtures)arbor(b,l,v)
}
function lettering(root,m,d){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=640
 const g=canvas.getContext('2d'),mesh=new T.BufferGeometry(),xyz=[],uv=[],indices=[]
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2
 const inked=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false})
 for(const h of m.houses){
   const i=h.j,w=(i?3.65:4.54)/2
   for(let t=0;t<4;t++){
    const p=h.world(t%2?w:-w,3.51+(t<2?.357:-.357),h.depth*.5+.707)
    xyz.push(p.x,p.y,p.z)
    uv.push(t%2,1-(i+(t<2?.01:.99))/5)
   }
   indices.push(...[0,2,1,1,2,3].map(n=>i*4+n))
 }
 mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));mesh.setIndex(indices)
 const signs=new T.Mesh(mesh,inked)
 root.add(signs)
 let lang=null
 function update(){
  if(lang===english)return
  lang=english
  g.clearRect(0,0,1024,640);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
  for(const [i,slot]of d.stores.entries()){
   g.fillStyle='#fff7da';g.strokeStyle='#122c43';g.lineWidth=12
   g.font='900 '+(english?90:103)+'px system-ui,"Yu Gothic UI",sans-serif'
   const msg=slot[english?'en':'ja'][0]
   g.strokeText(msg,512,i*128+65,962);g.fillText(msg,512,i*128+65,962)
  }
  texture.needsUpdate=true
 }
 update()
 return {update,dispose(){mesh.dispose();texture.dispose();inked.dispose()}}
}
function flower(t,h,x,r,b){
 const gold=0xffcb40
 for(let i=0;i<6;i++)b.in(x,h,0,0,()=>b.ball(i%2?t:milk,0,r*.74,0,r*.416,r*.713,r*.18,6),i*PI/3)
 b.ball(gold,x,h,.07,r*.5,r*.5,r*.34,7)
}
export function shoppingStreet(origin,plan,b,l){
 if(!plan)return null
 const t=plan.t,data=street(t),k=districtKind(t)
 const gear=new Yard()
 for(const h of plan.houses)wall(b,l,h,data.stores[h.j],k,t,gear)
 const {pad}=plan
 const meshes=[],crowd=[],root=grp(origin)
 let paint=null,signs,rotor,curtain,station,revision=-1,mark=[],clock=0
 let emblem,shuttle,target,duo,showers,archive,lastCleared=0
 const stepLights=now=>{
  const live=trail(t)
  if(live&&!target){
   const lampRing=new Yard(),flakes=new Yard()
   ringShape(lampRing,k)
   fireflyShape(flakes)
   target=draw(root,lampRing,lamp)
   showers=draw(root,flakes,lamp)
   meshes.push(target,showers)
  }
  if(!target)return
  if(live?.n&&!duo){
   duo=[0,1].map(side=>{
    const bed=new Yard()
    duoShape(bed,side)
    const disc=draw(root,bed,lamp)
    disc.rotation.y=plan.yaw
    meshes.push(disc)
    return disc
   })
  }
  if(duo)for(const [i,m]of duo.entries()){
   m.visible=!!live?.n&&live.index<4
   if(m.visible){
    const p=plan.at(i?1.04:-1.04,live.route[live.index].w)
    m.position.set(p.x,p.y+.116,p.z)
    m.scale.setScalar(.974+.046*S(now*4.62+PI*i))
    target.position.copy(m.position)
    lastCleared=0
   }
  }
  target.visible=!!live&&!live.n&&live.index<3
  if(target.visible){
   const route=live.route[live.index],p=plan.at(route.u,route.w)
   target.position.set(p.x,p.y+.135,p.z)
   target.rotation.y=now*1.07
   target.scale.setScalar(.953+.056*S(now*4.7))
   lastCleared=0
  }
  if(live&&live.index===live.route.length&&!lastCleared)lastCleared=now
  if(!live)lastCleared=0
  const sec=now-lastCleared
  showers.visible=lastCleared>0&&sec<5
  if(showers.visible){
   showers.position.copy(target.position)
   showers.position.y+=1.141+1.793*S(sec*PI/5)-1.12*sec
   showers.rotation.y=now*1.156
  }
 }
 const near=()=> {
  if(signs)return
  const city=new Yard(),lit=new Yard(),bolt=[new Yard(),new Yard(),new Yard()]
  for(const h of plan.houses){
    const j=h.j,item=data.stores[j]
    const solid=j<3?makeSolid(data.objects[j],item.paint,1.385,1.305):null
    details(city,lit,t,h,item,solid)
    if(j<3){
     const X=h.width*.296,Y=h.height-.44,Z=h.depth*.5+.64
     city.in(h.x,h.y,h.z,h.theta,()=>{
       city.rod(ink,[X,Y,Z-.72],[X,Y,Z+.925],.066,6)
       city.cyl(brass,X,Y-.688,Z+.69,.913,.924,.173,17,PI/2,0,PI/2)
       city.cyl(milk,X,Y-.688,Z+.69,.809,.81,.197,17,PI/2,0,PI/2)
       const model=makeSolid(data.objects[j],item.paint,1.375,1.48)
       for(const dir of [-1,1])city.in(X+.162*dir,Y-.688-model.height*.5,Z+.69,PI/2*dir,()=>{
        for(const part of model.out)city.push(part.g,part.c,part.matrix)
       },0,0,.874)
     })
    }
    const person=localCitizen((t*17+j*9)%29+1,0),p=h.world(j===0?-2.54:-2.31,0,h.depth/2+1.112)
    person.scale.setScalar(.935+.052*S(t+j))
    person.position.set(p.x,p.y+.027,p.z)
    person.rotation.y=h.theta;root.add(person)
    crowd.push({person,h,p})
    const tag=new Yard()
    tag.cyl(brass,0,.016,0,.3,.299,.047,4,PI/4,0,PI/2)
    tag.cyl(ink,0,.016,.042,.219,.219,.048,4,PI/4,0,PI/2)
    tag.box(milk,0,.036,.082,.048,.235,.05);tag.box(milk,0,.031,.085,.212,.052,.046)
    const star=draw(root,tag,lamp)
    meshes.push(star);mark.push(star)
    const at=h.world(-2.32,2.17,h.depth/2+1.176)
    star.position.set(at.x,at.y,at.z);star.rotation.y=h.theta
    if(j===2)bolt.forEach((x,k)=>x.in(h.x,h.y,h.z,h.theta,()=>{
     x.box(0xffffff,-.28+k*.65,1.962,h.depth*.5+.426,.624,.949,.048)
    }))
  }
  pavement(city,lit,plan,data)
  const art=signOf(t),tablet=new Yard(),beam=plan.gantries[1],mid=(beam.anchors[0]+beam.anchors[1])/2
  const toy=mounted(art,2.25,1.976)
  putSign(tablet,toy)
  tablet.cyl(brass,0,-.062,0,1.165,1.075,.142,18)
  emblem=draw(root,tablet,surface);meshes.push(emblem)
  const base=plan.at(mid,beam.z)
  emblem.position.set(base.x,base.y+beam.y+.171,base.z)
  city.in(pad.x,pad.y,pad.z,plan.yaw,()=>{
   city.box(art.paint[0],mid,beam.y-.018,beam.z,beam.anchors[1]-beam.anchors[0]+.315,.184,.32)
   city.box(brass,mid,beam.y-.067,beam.z+.166,beam.anchors[1]-beam.anchors[0]+.29,.068,.063)
  })
  const car=new Yard()
  cableToy(car,k,data.stores[0].paint)
  shuttle=draw(root,car,surface)
  meshes.push(shuttle)
  const cross=plan.gantries[1],hw=cross.anchors
  city.in(pad.x,pad.y,pad.z,plan.yaw,()=>{
   city.rod(ink,[hw[0],5.111,.432],[hw[1],5.111,.432],.033,5)
   for(const cap of hw){
    city.rod(ink,[cap,5.111,.432],[cap,cross.y,cross.z],.042,5)
    city.ball(brass,cap,5.111,.432,.105,.111,.106,6)
   }
  })
  lit.in(pad.x,pad.y,pad.z,plan.yaw,()=>{
   const [hot,fresh,chill]=tradePaint(k)
   for(const line of [plan.gantries[1]]){
     if([3,4,5,8].includes(art.motif))continue
     const [a,b]=line.anchors
     for(let u=0;u<17;u++){
      const x=a+(b-a)*u/16,w=PI*u/16,y=line.y-(art.motif===1?.04:.774)*S(w)
      lit.ball(u%4===0?fresh:0xffdf88,x,y,line.z+.151*C(w),.076,.076,.084,6)
     }
   }
  })
  signs=lettering(root,plan,data)
  if(gear.xyz.length){
   rotor=draw(root,gear,surface)
   const home=plan.houses[0],p=home.world(0,home.height+.268+[3.27,1.97,0,3.324][k],k===0?1.975:k===1?1.671:0)
   rotor.position.set(p.x,p.y,p.z);rotor.rotation.order='YXZ';rotor.rotation.y=home.theta
   meshes.push(rotor)
  }
  paint=bolt.map(()=>mat({color:0xffffff}))
  curtain=bolt.map((x,i)=>draw(root,x,paint[i]))
  meshes.push(draw(root,city,surface),draw(root,lit,lamp),...curtain)
  const prop=new Yard()
  prop.box(brass,0,.027,0,1.122,.052,.592)
  prop.box(0xffefc1,0,.082,0,.95,.067,.483)
  // A postbox flag rises only on the two streets named in the active letter.
  prop.rod(ink,[0,0,0],[0,1.217,0],.037,6)
  prop.box(coral,.253,1.046,0,.514,.318,.043)
  prop.box(milk,.226,1.045,.029,.231,.138,.018)
  const h=plan.houses[4],p=h.world(1.34,3.977,h.depth*.5+.414)
  station=draw(root,prop,surface);station.position.set(p.x,p.y,p.z);station.rotation.y=h.theta
  meshes.push(station)
  for(const side of [-1,1]){
   const o=localCitizen((t*17+(side>0?6:5)*9)%29+1,0)
   o.scale.setScalar(side===1?.848:.967)
   root.add(o);crowd.push({person:o,mask:o,side,dist:0,walk:null,guest:0,away:0})
  }
  for(const entry of crowd){
    const shadow=new T.Mesh(shadePlane,shadeInk)
    shadow.scale.set(.626,1,.427)
    root.add(shadow);entry.shadow=shadow
  }
  for(const h of plan.houses){
    const shadow=new T.Mesh(shadePlane,shadeInk)
    shadow.scale.set(h.width*.604,1,h.depth*.68)
    const p=h.world(0,0,.789)
    shadow.position.set(p.x,p.y+.033,p.z)
    shadow.rotation.y=h.theta
    root.add(shadow)
  }
 }
 const centre=new T.Vector3(),scale=new T.Vector3()
 let last=-1
 return {update(now,view,show){
  const v=view.position
  origin.localToWorld(centre.set(pad.x,pad.y,pad.z))
  const d=v.distanceTo(centre)/origin.getWorldScale(scale).x
  if(d>72&&!show||d>115){root.visible=false;return}
  near();root.visible=true
  if(now-last<.03&&revision===version())return
  const dt=Math.max(0,min(.14,now-last))
  last=now
  signs.update()
  stepLights(now)
  if(revision!==version()){
   revision=version()
   paint.forEach((m,i)=>m.color.setHex(journal.colors[t*10+i+5000]??data.stores[2].paint[i]))
   station.visible=delivery()?.go===t
   if(volume(t)&&!archive&&tally(t)===10){
    const g=new Yard(),book=volume(t),toy=makeSolid(book.artifact,book.paint,2.21,2.68)
    g.cyl(ink,0,-1.291,0,.108,.188,2.694,8)
    g.cyl(brass,0,.122,0,1.068,1.189,.244,12)
    g.in(0,.241,0,0,()=>{for(const o of toy.out)g.push(o.g,o.c,o.matrix)})
    archive=draw(root,g,surface)
    const post=plan.houses[4],pt=post.world(0,post.height+2.41,0)
    archive.position.set(pt.x,pt.y,pt.z)
    meshes.push(archive)
   }
   mark.forEach((s,j)=>s.visible=did(t,j))
  }
  const [left,right]=plan.gantries[1].anchors
  const span=(right-left)*.5-.975
  const pos=(right+left)*.5+span*S(now*(.37+(t%9)*.014)+t)
  const at=plan.at(pos,.432)
  shuttle.position.set(at.x,at.y+5.112,at.z)
  shuttle.rotation.order='YXZ'
  shuttle.rotation.y=plan.yaw
  shuttle.rotation.z=.073*S(now*1.791+t)
  emblem.rotation.y=plan.yaw+(journal.workshop[t]?now*.685:.192*S(now*.89))
  if(rotor)rotor.rotation.z=k===1?-.381*now:k===0?now*.852:now*.337
  if(archive)archive.rotation.y=now*.32
  const guestHere=crossroads.town===t&&crossroads.player
  const player=guestHere?plan.local(guestHere.x,guestHere.z):null
  const duet=trail(t)?.n||0
  for(const row of crowd){
   const {h,side,shadow}=row
   if(side){
    const guest=guestHere&&(duet?(side===1?duet:crossroads.guests.find(id=>id!==duet)):crossroads.guests[side===1?1:0])||0
    if(guest!==row.guest){
      if(row.rig){row.rig.g.removeFromParent();row.rig.dispose();row.rig=null}
      row.guest=guest;row.mask.visible=!guest
      row.rig=guest?castMember(root,guest,{lite:true,expressive:true}):null
      row.walk=row.rig?gait(row.rig):null
      row.person=row.rig?.g||row.mask
      row.dist=0;row.duetZ=null
    }
   }
   const {person}=row
   if(h){
    const g=1+.023*S(now*2.37+t*h.j+1)
    person.scale.y=person.scale.x*g
    const facing=guestHere&&hypot(guestHere.x-person.position.x,guestHere.z-person.position.z)<3.61
    const look=facing?Math.atan2(guestHere.x-person.position.x,guestHere.z-person.position.z):h.theta+.222*S(now*.827+h.j*2.389)
    person.rotation.y+=Math.atan2(S(look-person.rotation.y),C(look-person.rotation.y))*(1-Math.exp(-dt*4.9))
   }else{
    const q=now*(side>0?.245:.189)+t*1.29+side*1.715
    const partner=duet&&player&&side===1
    let z=6.536*S(q),u=side*(1.986+.321*C(q*2)),walkPower=1
    if(partner){
      // The local walks alongside the player, pauses and turns toward them.
      const next=max(-6.68,min(8.826,player.w-1.222))
      const prev=row.duetZ??next
      z=row.duetZ=prev+max(-dt*5.71,min(dt*5.71,(next-prev)*(1-Math.exp(-dt*5.5))))
      u=2.449+.088*S(1.8*z)
      walkPower=min(1,abs(z-prev)/max(.001,dt*1.84))
    }else row.duetZ=null
    // Yield on the inside of the lane, clear of the counters and the shopkeepers.
    const pass=player&&abs(player.w-z)<(partner?.839:2.03)&&abs(player.u-u)<(partner?.943:1.32)
    row.away+=((pass?1:0)-row.away)*(1-Math.exp(-dt*6.19))
    const x=u-side*row.away*1.374,p=plan.at(x,z)
    const y=p.y+(x*x+z*z<6.61?.111:.031)
    const yaw=plan.yaw+(partner?Math.atan2(player.u-x,player.w-z-6.45*walkPower):Math.atan2(-side*.64*S(2*q),6.536*C(q)+.0001))
    const look=person.rotation.y+Math.atan2(S(yaw-person.rotation.y),C(yaw-person.rotation.y))*(1-Math.exp(-dt*8.1))
    if(row.rig){
     row.dist+=min(.32,hypot(p.x-person.position.x,p.z-person.position.z))
     row.rig.act(now,{x:p.x,y,z:p.z,yaw:look,breathe:1,feel:partner?.681:row.away*.4,reply:partner?.32*(1-walkPower):0})
     row.walk.advance(row.dist,partner?walkPower:min(1,.214+abs(C(q))))
    }else{
     person.position.set(p.x,y,p.z)
     person.rotation.y=look+.018*S(now*6)
     person.scale.y=person.scale.x*(1+.03*S(now*7.8+side))
    }
   }
   shadow.position.set(person.position.x,person.position.y+.019,person.position.z)
   shadow.rotation.y=person.rotation.y
  }
 },dispose(){for(const o of crowd)o.rig?.dispose();signs?.dispose();paint?.forEach(m=>m.dispose());for(const m of meshes)m.geometry.dispose();root.removeFromParent()}}
}
export function protectMarket(solid,market){
 if(!market)return
 for(const w of market.bounds)solid(w.x,w.y,w.z,w.hw,w.hd,w.h,w.a)
 const home=market.houses[0]
 solid(home.x,home.y+home.height,home.z,home.width*.435,2.11,[7.6,4.39,7.81,6.47,6.61,5.76,5.91,6.661,4.811,7.163][districtKind(market.t)],home.theta)
}
