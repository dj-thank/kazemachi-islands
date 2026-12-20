import * as T from 'three'
const {cos,sin,hypot,atan2,PI,min,max}=Math
const arc=a=>atan2(sin(a),cos(a))
const up=new T.Vector3(0,1,0)
const delta=new T.Vector3(),relative=new T.Quaternion()
const offsets=['↑','↗','→','↘','↓','↙','←','↖']
export function sighting(air,group,queue){
 const {position,yaw,pitch}=air.options
 let best=null,since=-Infinity
 for(const other of queue){
  if(!other.friend||other.mode>3)continue
  delta.copy(other.point)
  if(other.mode<3)delta.y+=1.4
  delta.multiplyScalar(group.scale.x).applyAxisAngle(up,group.rotation.y).add(group.position).sub(position)
  const d=other.escort?0:delta.length()
  if(other.signal===3&&other.mode===3&&d<=36)since=max(since,other.since)
  if(best&&d>=best.d)continue
  const azimuth=arc(atan2(delta.x,-delta.z)-yaw)
  const tilt=atan2(delta.y,hypot(delta.x,delta.z))-pitch
  const arrow=offsets[(Math.round(azimuth*4/PI)+8)%8]
  best={d,azimuth,tilt,arrow,close:d<=19&&other.mode===3}
 }
 return {best,since}
}
// The middle child is the compass. The two outer readouts are owned by sky-hud.
export function skyCompass(release,say){
 let button=null,choice=null,pilot=null,began=-Infinity,ring=-Infinity
 function build(){
  const panel=document.getElementById('flightReadout')
  if(!panel)return
  button=document.createElement('button')
  button.type='button';button.id='td-wing';button.hidden=true
  panel.insertBefore(button,panel.lastElementChild)
  for(const k of ['pointerdown','touchstart','mousedown'])button.addEventListener(k,e=>e.stopPropagation())
  button.addEventListener('click',press)
 }
 function press(e){
  e?.preventDefault();e?.stopPropagation()
  if(!choice||!pilot)return
  if(choice.close){
   const n=performance.now()
   if(n-ring<6700)return
   ring=began=n;release()
  }else pilot.turn(choice.azimuth,choice.tilt)
 }
 function hide(){
  if(button)button.hidden=true
  began=-Infinity;choice=pilot=null
 }
 function tick(a,group,queue,post,tmp){
  const air=a.air
  if(!air){hide();return}
  const n=performance.now(),{best,since}=sighting(air,group,queue)
  pilot=air;choice=best
  if(!choice){hide();return}
  if(!button)build()
  if(!button)return
  button.hidden=false
  began=max(began,since)
  const near=choice.close,done=n-ring<6700
  const text=near?(done?say('★ 飛行中','★ In flight'):say('★ 折り鳥を放つ','★ Send birds')):'★ '+choice.arrow+' '+Math.round(choice.d)+' m'
  const hint=near?say('一緒に飛ぶ仲間と折り鳥を放つ','Send paper birds to your flying companions'):say('近くの仲間の方を向く','Face your nearest companion')
  if(button.textContent!==text){
   button.textContent=text;button.title=hint;button.setAttribute('aria-label',hint+' · '+text)
  }
  const z=(n-began)/5400
  if(a.reduced||z<0||z>=1)return
  const cam=a.camera
  relative.setFromAxisAngle(up,-group.rotation.y).multiply(cam.quaternion)
  post.visible=true
  for(let i=0;i<post.count;i++){
   const a0=i*2.4,side=i%2?1:-1
   const p=max(0,min(1,(z-.018*i)/.846)),ease=p*p*(3-2*p)
   const r=2+ease*10
   const x=side*(.15+.57*sin(p*PI))+.098*sin(a0+z*6)
   const y=-.32+ease*.94+.13*sin(a0+z*4)
   tmp.position.set(x*min(.83,cam.aspect*.39)*r,y*r*.78,-r)
    .applyQuaternion(cam.quaternion).add(cam.position).sub(group.position)
    .applyAxisAngle(up,-group.rotation.y).divideScalar(group.scale.x)
   tmp.rotation.set(.51+cos(a0+z*17)*.15,PI-side*(.61-1.17*p),.46*sin(a0+z*11))
   tmp.quaternion.premultiply(relative)
   tmp.scale.setScalar(min(1,p*9,(1-p)*9)*(.12+.31*p)/group.scale.x)
   tmp.updateMatrix();post.setMatrixAt(i,tmp.matrix)
  }
  post.instanceMatrix.needsUpdate=true
 }
 return {tick,press,hide}
}
