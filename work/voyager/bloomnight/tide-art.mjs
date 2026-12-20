// Lightweight, seekable scenery shared by the walking route and its film lenses.
import {T,Yard,draw,grp,glow,mat,halos,PI,tau,S,C,pose} from './primitives.mjs'

export function loopOrrery(rail){
 const core=grp(rail,7,22,0),metal=new Yard(),lit=new Yard()
 core.rotation.y=PI/2
 // Inside the loop, well clear of the train's swept envelope (22 m radius).
 metal.tor(0xbd9658,0,0,0,6.4,.095,true,80,6)
 metal.tor(0x2d777c,0,0,0,5.75,.16,true,80,6)
 for(let i=0;i<32;i++){
  const a=i*tau/32,r=i%4?5.95:5.35
  metal.rod(0xf9cb78,[r*C(a),r*S(a),0],[6.22*C(a),6.22*S(a),0],i%4?.04:.075,6)
 }
 for(let i=0;i<8;i++){
  const a=i*tau/8,r=i%2?2.4:4.7
  lit.rod(i%2?0x75f5de:0xffd07e,[0,0,0],[r*C(a),r*S(a),0],.045,6)
  lit.ball(0xffe4aa,r*C(a),r*S(a),0,.17,.17,.17,8)
 }
 draw(core,metal,mat(),'The sky loop compass');const needles=draw(core,lit,glow(),'Eight points of the sky compass')
 const planets=new T.InstancedMesh(new T.IcosahedronGeometry(.28,1),new T.MeshBasicMaterial({color:0x9bfff0}),12)
 core.add(planets);planets.frustumCulled=false
 return t=>{
  needles.rotation.z=.08*S(t*.22)
  for(let i=0;i<12;i++){const a=t*.23+i*tau/12;pose(planets,i,4.1*C(a),4.1*S(a),.25*S(a*2),a,0,0,i%3?.55:1)}
  planets.instanceMatrix.needsUpdate=true
 }
}

export function harbourFestival(root){
 const solid=new Yard(),light=new Yard(),lanterns=[]
 // A clear, open front quay. Garlands are behind the public promenade.
 for(const x of [-4.15,0,4.15]){
  solid.cyl(0xe3ad58,x,6.42,4.04,.035,.055,2.55,8)
  solid.ball(0xffcb72,x,7.73,4.04,.09,.09,.09,8)
 }
 for(let span=0;span<2;span++){
  const x0=-4.15+span*4.15,p=[]
  for(let j=0;j<=24;j++){const u=j/24;p.push([x0+u*4.15,7.64-.42*S(u*PI),4.04])}
  solid.path(0xc99455,p,.018,30,5)
  for(let j=1;j<=6;j++){
   const u=j/7,x=x0+4.15*u,y=7.64-.42*S(u*PI)
   solid.rod(0xbe8e50,[x,y,4.04],[x,y-.18,4.04],.016,5)
   light.ball(j%2?0xffba70:0x8ef6df,x,y-.28,4.04,.12,.16,.12,10)
   solid.cyl(0xa96f35,x,y-.43,4.04,.08,.08,.045,8)
   lanterns.push([x,y-.28,4.04,j%2?0xffba70:0x8ef6df,.37])
  }
 }
 // A small mosaic plaza occupies the house removed from the observatory stair.
 solid.cyl(0x165a68,-.8,4.955,1.95,.6,.6,.07,32)
 for(let j=0;j<8;j++){
  const a=j*tau/8
  light.rod(0xeed597,[-.8,5.002,1.95],[-.8+.48*C(a),5.002,1.95+.48*S(a)],.012,5)
 }
 draw(root,solid,mat(),'Lantern quay, supported masts and arrival mosaic')
 draw(root,light,glow(),'Warm lanterns on the harbour quay');const haze=halos(root,lanterns,.36)
 // The whale breathes a living water-flower ahead of the town, away from roofs.
 const spout=grp(root,10.5,root.userData.vent,0),water=new Yard(),mist=new Yard(),drops=180
 for(let k=0;k<9;k++){
  const a=k*tau/9,p=[]
  for(let j=0;j<=24;j++){
   const u=j/24,r=2.35*S(u*PI*.65)
   p.push([r*C(a),7.5*u-2.2*u*u,r*S(a)])
  }
  water.path(k%3?0x7ceee3:0xffdf9b,p,.028,32,5)
  mist.path(0x71ded9,p,.092,32,5)
 }
 draw(spout,mist,glow({transparent:true,opacity:.1,depthWrite:false}),'Soft spray around the water petals')
 const jets=draw(spout,water,glow({transparent:true,opacity:.55,depthWrite:false}),'Nine petals of the whale water flower')
 const pearls=new T.InstancedMesh(new T.IcosahedronGeometry(.055,0),new T.MeshBasicMaterial({color:0xc6fff0}),drops)
 pearls.frustumCulled=false;spout.add(pearls)
 return (t,e)=>{
  const breath=.68+.2*S(t*.83),h=breath+.36*e
  spout.scale.set(1,h,1);spout.rotation.y=.08*S(t*.4)
  jets.material.opacity=.32+.22*breath+.2*e
  haze.material.uniforms.alpha.value=.28+.12*S(t*.7)
  for(let i=0;i<drops;i++){
   const u=((t*.23+i/drops)%1+1)%1,a=(i%9)*tau/9+(i%3-1)*.045,r=2.35*S(u*PI*.65)
   pose(pearls,i,r*C(a),7.5*u-2.2*u*u,r*S(a),0,0,0,.38+u*.6)
  }
  pearls.instanceMatrix.needsUpdate=true
 }
}

export function abyssGarden(g){
 const rock=new Yard(),lit=new Yard(),anemones=[]
 for(const side of [-1,1])for(let i=0;i<9;i++){
  const x=side*(4.55+(i%3)*.48),z=1.5+i*2.05
  rock.ball(i%2?0x123b5b:0x0a4960,x,-.22,z,.8,.45,.7,10)
  for(let j=0;j<5;j++){
   const a=j*tau/5,y=.28+(i+j)%3*.2,xx=x+.22*C(a),zz=z+.24*S(a)
   const p=[[xx,-.1,zz],[xx+.1*side,y,zz+.02],[xx+.3*side,y+.29,zz+.12]]
   lit.path(i%3?0x39bba9:0xb887d2,p,.045,10,5)
   lit.ball(i%3?0x96f8d4:0xf4d9ab,xx+.3*side,y+.29,zz+.12,.08,.1,.08,8)
  }
  anemones.push([x,.62,z,i%2?0x2ce5cf:0xaa8dff,1.25])
 }
 draw(g,rock,mat(),'Basalt shelves outside the walking envelope')
 draw(g,lit,glow(),'Bioluminescent branching coral gardens');const halos0=halos(g,anemones,.3)
 // A continuous golden ray constellation crosses overhead and never the path.
 const bird=new Yard()
 bird.sheet(0x4b998e,8,3,(u,v)=>{const x=(u*2-1)*.48,a=Math.abs(x)/.48;return [x,.07*S(v*PI),(-.17+.06*a)*(1-v)+(.26-.36*a)*v]})
 bird.path(0x8af5dc,[[-.48,0,-.12],[-.22,.06,.14],[0,0,.25],[.22,.06,.14],[.48,0,-.12]],.018,16,5)
 bird.path(0xffdf98,[[0,0,.25],[0,-.02,-.2],[.05,-.03,-.52]],.012,12,5)
 const rayGeometry=bird.mesh(glow()).geometry
 // Allocate the full instance buffer up front.
 const school=new T.InstancedMesh(rayGeometry,glow(),30);school.name='Thirty lantern rays in an overhead tide';school.frustumCulled=false;g.add(school)
 return (t,pulse)=>{
  halos0.material.uniforms.alpha.value=.22+.11*S(t*.61)+pulse*.09
  for(let i=0;i<30;i++){
   const a=i*.47+t*.16,z=3+(i*.73+t*.48)%16
   const x=1.8*S(a),y=4.85+.12*C(a*1.7)
   pose(school,i,x,y,z,.4*C(a),.12*S(a),.04*C(t+i),.65+.18*S(i*2))
  }
  school.instanceMatrix.needsUpdate=true
 }
}

