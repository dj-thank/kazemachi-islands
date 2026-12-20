import {T,Yard,PI,S,C,tau,draw,glow,grp,halos,mat,V,pose,repeat,pool} from './primitives.mjs'
import {brass,ink,verm,cream} from './deck-art.mjs'
import {rainbow} from './chorus.mjs'
import {wave,clamp} from './route.mjs'
import {enamelCabins,passengers} from './gondoliers.mjs'
const N=14,R=9.308,turn=2.318,centre=[-18,11.831,66.26],step=tau/N
const frameBlue=0x116f84,cranberry=0xe04c57
const wheelTilt=.083
export function summerWheel(parent,hue){
 const deck=grp(parent,...centre),spin=grp(deck),lod=grp(deck)
 deck.rotation.y=turn;deck.name='宵の観覧車'
 const b=new Yard(),l=new Yard(),g=new Yard(),rim=new Yard(),beacons=[]
 for(let i=0;i<N;i++){
   let a=i*step,x=R*S(a),y=-R*C(a)
   for(let h of [-1,1]){
     g.rod(cream,[0,0,h*.854],[x,y,h*.496],.086)
     rim.rod(i%2?hue:0xffeba4,[x*.21,y*.21,h*.962],[x*.938,y*.938,h*.591],.042,6)
     g.rod(brass,[x*.435,y*.435,h*.69],[R*S(a+step),-R*C(a+step),h*.497],.038)
     rim.ball(0xffe9af,x,y,h*.614,.156,.156,.146,8)
     g.rod(frameBlue,[x*.78,y*.78,h*.57],[R*S(a-step*.5),-R*C(a-step*.5),h*.54],.037,5)
   }
   g.rod(ink,[x,y,-1.15],[x,y,4.65],.084)
   for(let j=0;j<4;j++){
      const theta=a+j*step/4
      rim.ball(rainbow[(i+j)%9],8.64*S(theta),-8.64*C(theta),.781,.107,.106,.091,6)
      beacons.push([8.64*S(theta),-8.64*C(theta),.882,rainbow[(i+j)%9],1.51])
   }
 }
 for(let h of [-1,1]){
   g.tor(ink,0,0,h*.534,R+.098,.159,true,96)
   g.tor(hue,0,0,h*.546,8.6,.163,true,96)
   rim.tor(0xffd57f,0,0,h*.711,R+.065,.052,true,128)
   rim.tor(0xff9981,0,0,h*.721,8.5,.045,true,128)
   g.tor(brass,0,0,h*.76,4.15,.091,true,72)
   g.cyl(0x12647c,0,0,.892*h,1.31,1.41,.364,42,0,0,PI/2)
   rim.tor(0xffd584,0,0,h*1.114,1.153,.082,true,48)
   g.tor(0x0a6572,0,0,.73*h,5.562,.141,true,62)
   for(let j=0;j<14;j++){
    let a=step*(j+.5)
    g.in(0,0,h*.799,0,()=>{
     g.sheet(rainbow[(j+1)%9],7,5,(u,v)=>[1.85+3.34*u,u*u*1.33+(v-.54)*(.3+.86*S(u*PI*.813)),.14*S(v*PI)])
    },a)
   }
 }
 for(let side of [-1,1]){
   const z=(side<0?2.283:1.911)*side
   for(let s of [-1,1]){
     b.rod(ink,[0,0,z],[s*4.18,-11.788,z],.258,10)
     b.rod(cream,[s*.167,0,z+.13*side],[s*4.54,-11.709,z+side*.13],.117,7)
     l.rod(0xffc158,[s*.138,0,z+.268*side],[s*4.29,-11.621,z+.268*side],.042,5)
     b.box(ink,4.18*s,-11.535,z,1.14,.637,1.139)
     b.box(brass,s*4.18,-11.199,z,.911,.103,.907)
   }
   b.rod(ink,[-3.34,-8.7,z],[3.33,-8.7,z],.128)
   b.ball(ink,0,0,z,.658,.658,.596,15)
   b.cyl(brass,0,0,z+.492*side,.44,.47,.433,20,0,0,PI/2)
   l.cyl(0xffc86d,0,0,z+.727*side,.37,.37,.048,24,0,0,PI/2)
 }
 b.rod(0xc98427,[0,0,-2.15],[0,0,2.15],.293,12)
 b.box(ink,0,-12.414,0,12.07,1.039,6.735)
 b.box(hue,0,-13.053,0,11.66,.263,6.53)
 b.box(brass,0,-11.912,0,12.119,.13,6.782)
 l.box(0xffcd72,0,-12.086,0,12.23,.076,6.91)
 for(let s of [-1,1])b.box(ink,4*s,-13.896,0,1.65,1.39,5.841)
 const link=new Yard(),landing=grp(parent)
 for(let s of [-1,1]){
  link.rod(frameBlue,[-19,-1.32,66+s*1.98],[-9,-1.328,59.61+1.85*s],.393)
  link.rod(brass,[-17,-2.624,66+s*1.83],[-12,-.64,60+1.5*s],.116)
 }
 link.box(ink,-11.982,-.468,63.631,14.071,.788,2.931,.455)
 link.box(0xdb8c58,-11.982,-.071,63.631,14.118,.151,2.971,.455)
 for(let i=0;i<2;i++){
  let s=2*i-1
  link.rod(brass,[-7.579,.862,61.852+s*1.32],[-16,.855,65.726+s*1.361],.061)
  for(let j=0;j<=8;j++){
   const x=-7.579-8.421*j/8
   link.cyl(0xaa3e3e,x,.451,61.852+s*1.32+3.874*j/8,.063,.076,.894,8)
  }
 }
 draw(landing,link)
 draw(deck,b);draw(deck,l,glow())
 // Every car hangs in front of a single, rear drive assembly. Nothing
 // on the moving rims can now sweep the occupied volume of a gondola.
 spin.scale.z=.343;spin.position.z=-1.391
 draw(spin,g);draw(spin,rim,glow());halos(spin,beacons)
 const carriage=new Yard(),seats=new Yard(),panels=new Yard()
 for(let s of [-1,1]){
  carriage.box(0x98442f,0,-.796,s*.459,1.399,.22,.48)
  carriage.box(0x632b38,0,-.626,s*.689,1.38,.572,.122)
  carriage.box(0xffdaa0,0,-.674,s*.455,1.377,.089,.473)
  for(let h of [-1,1]){
    carriage.cyl(0xfdf8d7,s*.775,-.176,h*.669,.042,.065,1.839,7)
    carriage.cyl(brass,s*.775,.677,h*.669,.077,.092,.105,7)
  }
  carriage.rod(brass,[s*.693,.893,.014],[s*.32,1.191,0],.054,8)
 }
 carriage.box(ink,0,-1.023,0,1.829,.123,1.664)
 carriage.box(brass,0,-.913,0,1.926,.088,1.69)
 carriage.box(cream,0,-.386,0,1.954,.069,1.737)
 carriage.box(0xffe9b2,0,.742,0,1.994,.077,1.792)
 carriage.cyl(0xf9a03c,0,.827,0,.797,1.262,.174,8,.393)
 carriage.box(ink,0,1.164,0,.804,.17,.164)
 panels.box(0xffffff,0,-.631,0,1.924,.449,1.672)
 panels.box(0xffffff,0,.88,0,1.824,.155,1.726)
 for(let s of [-1,1])seats.box(0xffedab,0,-.635,.844*s,.679,.079,.035)
 enamelCabins(carriage,seats)
 const rideAlong=passengers(lod,N)
 const base=repeat(lod,carriage.mesh(mat()),N),colour=repeat(lod,panels.mesh(mat()),N),flash=repeat(lod,seats.mesh(glow()),N)
 for(let j=0;j<N;j++)colour.setColorAt(j,new T.Color(rainbow[j%9]))
 const locator=grp(deck)
 let angle=0,which=0,boost=0,last=0
 // Resolve the angular position before the camera and again at paint time.
 // Repeated calls at the same instant have zero displacement.
 function advance(time,scene,reduced){

  let dt=minStep(time-last);last=time
  const factor=(scene==='ride'?1.81:1)*(reduced?.56:1)
  angle=(angle+wheelTilt*dt*factor)%tau
 }
 function tick({time,player,scene,recital}){
  advance(time,scene,player.reduced)
  spin.rotation.z=angle
  for(let i=0;i<N;i++){
    let a=angle+i*step,x=R*S(a),y=-R*C(a)-1.172
    rideAlong(i,x,y,time,scene==='ride'&&!recital&&i===(which%N+N)%N,player.reduced,i===2?recital:null)
    for(const batch of [base,colour,flash])pose(batch,i,x,y,0,0,0,0,1)
  }
  for(const batch of [base,colour,flash])batch.instanceMatrix.needsUpdate=true
 }
 function board(){
    which=Math.round(-angle/step)
    boost=angle+which*step
 }
 function view(sceneTime=0,pan=0,tilt=0,outside=false,vertical=false){
   if(outside){
    deck.updateWorldMatrix(true,false)
    const a=pan+.508*S(sceneTime*.26-.891),height=4.73+3.72*S(sceneTime*.256-.674)
    const r=vertical?44:30.1
    const from=deck.localToWorld(V(S(a)*r,height,C(a)*r))
    const centre=deck.localToWorld(V(1.54*S(sceneTime*.244),-.559,0))
    return [from.toArray(),centre.toArray(),vertical?56:52]
   }
   const a=angle+which*step,x=R*S(a),y=-R*C(a)-1.169
   const bracket=Math.abs(Math.abs(x)+Math.min(0,y)*.359),support=(1-wave(1.09,2.79,bracket))*(1-wave(.49,2.19,y))
   const beam=1-wave(.31,1.87,Math.abs(y+8.7)),porthole=Math.max(support,beam*(1-wave(3.19,4.94,Math.abs(x))))
   // Mount the reverse lens on the outside of the rear inspection window.
   // Switch between the two windows without taking a path through the axle.
   const behind=C(pan)<0?1:0
   const offset=(1-behind)*(.253+2.196*porthole)-behind*2.57
   locator.position.set(x,y+.104,offset)
   locator.updateWorldMatrix(true,false)
   const h=wave(0,12,sceneTime),yaw=.038+.151*S(a-.137)+pan
   let base=locator.getWorldPosition(new T.Vector3())
   const aim=locator.localToWorld(V(S(yaw)*18,1.27-6.9*h+tilt*12,18*C(yaw)))
   return [base.toArray(),aim.toArray(),66]
 }
 function solo(sec,aspect,reduced){
   const a=angle+2*step,x=R*S(a),y=-R*C(a)-1.172
   const sway=reduced?0:.209*S(sec*.831-.85)
   // The front bracing begins at z=1.653. Keep this close-up between
   // that beam and the open side of the car for the entire revolution.
   deck.updateWorldMatrix(true,false)
   const pos=(u,w,h)=>deck.localToWorld(V(x+u,y+h,w)).toArray()
   const fov=Math.min(84,Math.max(53,2*Math.atan(.539/Math.max(.26,aspect))*180/PI))
   return [pos(sway,1.49,.194+.047*C(sec*1.09)*(reduced?0:1)),pos(.023,.03,.092),fov]
 }
 return {tick,view,board,advance,solo,get angle(){return angle},get slot(){return (which%N+N)%N},get far(){return deck}}
}
function minStep(t){return Math.max(0,Math.min(.142,t))}

