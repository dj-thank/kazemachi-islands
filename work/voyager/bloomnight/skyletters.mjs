// Messages are painted on a round paper surface. Nothing typed here leaves
// this page. The same surface is used for the release, quay and end of the walk.
import {T,Yard,V,draw,grp,PI,tau,S,C,texture,glowTex,mat,glow,free,pool,rng,unit,pose} from './primitives.mjs'
import {lastDeck,wave,clamp,mix} from './route.mjs'
import {dyes,hex} from './hanabi.mjs'
import {brass,ink} from './deck-art.mjs'
const {cos,sin,max,min,abs,atan2,ceil}=Math
function letters(c,text,width){
 const chars=Array.from(text),lines=[]
 let line=''
 for(const char of chars){
  const full=line+char
  if(line&&c.measureText(full).width>width){
   const split=line.lastIndexOf(' ')
   if(split>line.length*.47){lines.push(line.slice(0,split));line=line.slice(split+1)+char}
   else{lines.push(line);line=char}
  }else line=full
 }
 if(line)lines.push(line);return lines
}
function paper(word,tint,lite){
 const [name,warm,cool,soft]=dyes[tint]
 return texture(lite?1024:2048,lite?384:768,(c,w,h)=>{
  if(lite)c.scale(.5,.5)
  w=2048;h=768
  let f=c.createLinearGradient(0,0,0,h)
  for(const [k,a]of [[0,cool],[.18,warm],[.42,soft],[.69,soft],[.88,warm],[1,cool]])f.addColorStop(k,hex(a))
  c.fillStyle=f;c.fillRect(0,0,w,h)
  let m=c.createLinearGradient(0,0,w,0)
  for(let i=0;i<=8;i++)m.addColorStop(i/8,i%2?'#6821102a':'#ffdda878')
  c.fillStyle=m;c.fillRect(0,0,w,h)
  for(let i=-1;i<36;i++){
   c.strokeStyle=i%2?'#62210c2a':'#fffee432';c.lineWidth=2.8
   c.beginPath();c.moveTo(0,i*h/35);c.lineTo(w,i*h/35);c.stroke()
  }
  for(let j=0;j<32;j++){
   const x=(j+.5)*64
   c.fillStyle='#2d0d0613';c.fillRect(x,0,2,h)
   for(const y of [83,h-83]){
    c.save();c.translate(x,y);c.rotate(PI*.25)
    c.fillStyle='#fff8ccbc';c.fillRect(-8,-8,16,16);c.restore()
   }
  }
  c.fillStyle='#fff8ddad'
  c.textAlign='center';c.textBaseline='middle'
  const x=w*.5
  c.beginPath();c.roundRect(x-302,144,604,480,68);c.fill()
  c.strokeStyle='#8c442365';c.lineWidth=2;c.stroke()
  c.strokeStyle='#fff9c5c7';c.lineWidth=5;c.beginPath();c.roundRect(x-312,134,624,500,74);c.stroke()
  let font=111,lines
  do{
    c.font='700 '+font+'px "Yu Mincho","Hiragino Mincho ProN","Yu Gothic UI",serif'
    lines=letters(c,word,503)
    if(lines.length*font<345)break
    font-=4
  }while(font>36)
  c.fillStyle='#391f34'
  for(let j=0;j<lines.length;j++)c.fillText(lines[j],x,h*.5+(j-(lines.length-1)*.5)*font*1.1,505)
  for(let d of [-1,1]){
   c.save();c.translate(x,h*.5+d*193);c.fillStyle='#9d472a';c.rotate(PI*.25);c.fillRect(-8,-8,16,16);c.restore()
   c.fillStyle='#bb5d35a0';c.fillRect(x-128,h*.5+d*193-1,102,2);c.fillRect(x+26,h*.5+d*193-1,102,2)
  }
 })
}
function model(p,word,c,lite){
 const q=grp(p),r=.78,h=.825,root=grp(q)
 const profile=[]
 for(let i=0;i<=22;i++){
  const k=i/22
  profile.push(new T.Vector2(.525+.256*Math.pow(S(PI*k),.57)+.006*C(26*PI*k),-h+2*h*k))
 }
 const geo=new T.LatheGeometry(profile,60,-PI,tau)
 const surface=new T.Mesh(geo,new T.MeshBasicMaterial({map:paper(word,c,lite),side:T.DoubleSide,toneMapped:false}))
 root.add(surface)
 const b=new Yard(),light=new Yard()
 for(let side of [-1,1]){
  const y=h*side
  b.cyl(0x512638,0,y,0,.536,.543,.099,28)
  b.cyl(0x682931,0,y+side*.068,0,.493,.493,.038,28)
  light.tor(0xffde89,0,y+side*.043,0,.536,.016,false,40,6)
  light.cyl(0xffcf68,0,y+side*.097,0,.435,.412,.025,20)
  for(let i=0;i<24;i++){
   const a=tau*i/24
   light.ball(0xffdf7f,S(a)*.538,y,C(a)*.538,.025,.024,.025,4)
  }
 }
 b.path(brass,Array.from({length:22},(_,i)=>[.44*C(i*PI/21),.9+.364*S(i*PI/21),0]),.023,31,5)
 light.ball(0xfff4ab,0,1.277,0,.041,.054,.041,8)
 b.rod(ink,[0,-.89,0],[0,-1.22,0],.014)
 b.ball(brass,0,-1.168,0,.052,.078,.052,8)
 const col=dyes[c][1]
 for(let i=0;i<7;i++){
  const a=i*2.445
  b.rod(i%3?0xe04632:col,[0,-1.193,0],[.067*S(a),-1.39-C(a)*.058,.066*C(a)],.012,5)
 }
 draw(q,b,mat({roughness:.54,metalness:.16}));draw(q,light,glow())
 const aura=new T.Sprite(new T.SpriteMaterial({map:glowTex(),transparent:true,opacity:.59,color:col,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}))
 aura.position.z=-.14;aura.scale.set(7.2,7.2,1);q.add(aura)
 return q
}
export function skyLetters(parent,town){
 let layers=null,pieces=[],signature='',ring,halo,shine,trail
 const end=lastDeck(town),r=rng(5130+town)
 const motes=Array.from({length:150},(_,i)=>[i*2.401,r(),r(),r(),i%7])
 function make(data,lite){
  if(layers)free(layers)
  pieces=[];layers=grp(parent)
  if(!data.wishes.length)return
  const wishes=data.wishes.slice(lite?-4:-8).reverse()
  for(let [i,[station,color,word]]of wishes.entries()){
   const lamp=model(layers,word,color,lite||i>1)
   const other=lamp.clone(true);layers.add(other);pieces.push([lamp,other])
  }
  shine=pool(layers,-3.37,60.12,6.52,5.13,dyes[data.accent][1],.77,.062)
  ring=grp(layers)
  trail=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),motes.length)
  trail.instanceMatrix.setUsage(T.DynamicDrawUsage);trail.frustumCulled=false
  for(let i=0;i<motes.length;i++)trail.setColorAt(i,new T.Color(dyes[(data.accent+i%3)%10][i%2?1:3]))
  ring.add(trail)
  const b=new Yard(),f=new Yard()
  for(let j=0;j<38;j++){
   const a=j*1.76,k=S(j*87.11)*.3+1
   const x=S(a)*(5.3+j*.74),y=3.62+j*.53,z=1.73+C(a)*(4.84+j*.65)
   b.cyl(0x6c3034,x,y-.26*k,z,.17*k,.14*k,.039*k,9)
   b.cyl(0x683039,x,y+.26*k,z,.14*k,.17*k,.039*k,9)
   f.cyl(j%3?0xffce80:dyes[data.accent][1],x,y,z,.214*k,.186*k,.495*k,10)
   f.ball(0xffefa3,x,y-.284*k,z,.035*k,.08*k,.035*k,6)
  }
  halo=grp(layers);draw(halo,b);draw(halo,f,glow())
 }
 function update(frame,u,v){
  const {data,scene,time:t,at,player}=frame,lite=player.options.lite
  const id=JSON.stringify([data.wishes,lite])
  if(signature!==id){signature=id;make(data,lite)}
  if(!pieces.length)return
  const releasing=scene==='wish',f=wave(0,8,at)
  const last=v>140||v>=(end+63)*.5&&v>76
  const q=player.level.q,p=player.world.local(frame.cam.position),o=q.uv(p.x,p.z)
  const sway=player.reduced?.23:1
  const offset=-3.68-.16*C(t*1.92)+.386*f
  layers.visible=!scene||releasing||scene==='ride'
  if(!layers.visible)return
  for(let i=0;i<pieces.length;i++){
   const [one,two]=pieces[i],side=i%2?1:-1,age=t+i*4.889
   const d=3.55+i*.691
   one.visible=(releasing||v>15&&v<98)
   if(releasing&&!i){
    one.position.set(offset,2.428+6.2*f+.088*S(at*1.326),63.691+1.51*f+.183*S(at*.8))
    one.scale.setScalar(.917+.088*f)
   }else{
    one.position.set(4.37*side+S(age*.45)*.49,d+.41*sway*C(.92*age),61.94+2.21*C(age*.231)+i*1.37)
    one.scale.setScalar(i?.34:.39)
   }
   one.rotation.set(0,atan2(o.u-one.position.x,o.v-one.position.z),.044*sway*S(age*1.23),'YXZ')
   two.visible=!releasing&&v>end-51
   two.position.set(side*(3.18+.45*i)+.69*S(age*.53),2.42+i*.594+.316*sway*C(age*.784),end-1.639-i*.597+.423*S(age))
   two.rotation.set(0,atan2(o.u-two.position.x,o.v-two.position.z),.078*sway*S(age*.81),'YXZ')
   two.scale.setScalar(i?.43:.56)
  }
  shine.visible=!last;shine.material.opacity=.51+.18*C(t*3.928)
  halo.visible=!!(releasing||last)
  halo.position.set(0,1.54*S(t*.56),last?end+12:76.7)
  halo.rotation.y=t*.026
  ring.visible=!!releasing
  if(!ring.visible)return
  ring.position.copy(pieces[0][0].position)
  for(let i=0;i<motes.length;i++){
    const [a,b,h,k,l]=motes[i],x=(b+t*(.091+k*.32))%1,d=(1.31+.91*h+2.89*x)*(.834+.13*C(i+t)),th=a+t*(.36+.176*h),y=-3+6.11*x
    const size=(.019+.031*h)*Math.pow(S(x*PI),.58)*(.76+.24*C(t*4.414+3.2*i))
    pose(trail,i,d*S(th),y,d*C(th),t*3,t*2+h,0,size,size*1.9,size)
  }
  trail.instanceMatrix.needsUpdate=true
 }
 return update
}

