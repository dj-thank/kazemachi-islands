import * as T from 'three'
import {residents} from '../footfall/studio/residents.mjs'
import {Yard} from '../footfall/studio/dockyard.mjs'
import {V,group,mesh} from './stationery.mjs'
import {ramp,mix,cl} from './set.mjs'
import speech from './lip.json'
const {sin,cos,PI:pi,abs,max,min,exp,floor}=Math
function talking(at){
 for(const d of Object.values(speech)){
 const f=(at-d.start)*d.hz
 if(f>=0&&f<d.levels.length-1)return mix(d.levels[floor(f)],d.levels[floor(f)+1],f%1)
 }
 return 0
}
const headSphere=new T.SphereGeometry(1,48,32),orb=new T.SphereGeometry(1,26,18),up=V(0,1,0)
function actor(parent,n){
 const root=group(parent),g=residents[n-1].make(),m=g.children.slice()
 root.add(g)
 const materials=new Map()
 function finish(mat){
  if(materials.has(mat))return materials.get(mat)
  const copy=mat.clone()
  const warm=mat.color.getHex()===0xf4ba39
  copy.roughness=warm?.271:.515
  copy.metalness=warm?.19:.018
  copy.emissive.copy(copy.color).multiplyScalar(warm?.33:.212)
  copy.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float ridge = pow(1.-abs(dot(normalize(vViewPosition),normal)),3.4);
    vec3 N = inverseTransformDirection(normal,viewMatrix);
    outgoingLight += (vec3(.97,.66,.28)*max(0.,dot(N,vec3(-.73,.5,-.45)))+.29*vec3(.20,.72,.98))*ridge*.622;
    #include <opaque_fragment>`)
  }
  copy.customProgramCacheKey=()=> 'actor-shine-1'
  materials.set(mat,copy)
  return copy
 }
 for(const o of m){
  o.material=finish(o.material)
  if(o.geometry.type==='SphereGeometry')o.geometry=o.scale.x>=.16?headSphere:orb
  if(o.userData.detail)o.position.z+=n===22?.0042:.0033
 }
 const range=(i,j)=>m.slice(i,j+1)
 function pivot(x,y,z,kids){
  const p=group(g,x,y,z)
  for(const child of kids){child.position.sub(p.position);p.add(child)}
  return p
 }
 const eyes=(k,x,y,z,d)=>[-1,1].map((side,i)=>{
  const gaze=range(k+i*5,k+i*5+4)
  const eye=pivot(side*x,y,z,gaze)
  const pupil=gaze.slice(2).map(m=>[m,m.position.clone()])
  const [ax,ay,az]=gaze[0].position.toArray()
  const points=Array.from({length:11},(_,idx)=>{
    let u=(idx-5)*.2
    const X=d*1.317*u+ax,Y=ay+d*(.433-.575*u*u),[rx,ry,rz,h]=n===9?[.28,.27,.23,1.04]:[.48,.31,.34,1.03]
    const surface=rz*Math.sqrt(1-((X+x*side)/rx)**2-((Y+y-h)/ry)**2)
    return V(X,Y,surface-z+.1209*d)
  })
  const wink=mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points),16,.184*d,10,false),gaze[2].material)
  wink.position.copy(eye.position)
  return {eye,pupil,side,d,wink}
 })
 return {root,g,m,pivot,range,eyes}
}
function attention(eyes,t,offset,glance,smile=0){
 const wave=abs(((t+offset+1.97)%3.94)-1.97)
 const shut=max(1-ramp(.022,.103,wave),smile)
 for(let {eye,pupil,d,side,wink} of eyes){
  wink.visible=shut>.712;eye.visible=!wink.visible
  eye.scale.y=1-.917*shut;eye.rotation.z=side*.109*shut

  for(const [k,p] of pupil){
   k.position.copy(p);k.position.x+=d*.263*glance;k.position.y+=d*.064*sin(t*1.652)
  }
 }
}
function placeLink(m,a,b){
 const dir=b.clone().sub(a)
 m.position.lerpVectors(a,b,.5);m.scale.y=dir.length()
 m.quaternion.setFromUnitVectors(up,dir.normalize())
}
function impulse(q,width=.24){const r=((q%1)+1)%1;return exp(-r*r/(width*width))+.137*exp(-((r-.36)**2)/.047)}
export function lily(parent){
 const {root,g,m,pivot,range,eyes}=actor(parent,22)
 root.name='海月リリベル・ベル'
 const sockets=eyes(33,.18,1.06,.316,.05)
 const hands=[-1,1].map((s,j)=>{
 const h=pivot(s*.18,.812,.18,range(48+5*j,52+5*j))
 const bell=pivot(s*.33,.635,.25,range(1,0))
 for(const o of h.children.slice(1)){
  o.position.add(h.position).sub(bell.position)
  bell.add(o)
 }
 bell.position.sub(h.position);h.add(bell)
 return {h,bell,s,j}
 })
 const ribbon=pivot(.18,1.278,-.05,range(46,47))
 m[23].position.y-=.043;m[23].position.z-=.021
 const grin=[]
 for(let i=0;i<=24;i++){
  const a=pi*(i/24),x=-cos(a)*.0576,y=.964-sin(a)*.0479
  const z=.34*Math.sqrt(1-(x/.48)**2-((y-1.03)/.31)**2)
  grin.push(V(x,y,z+.005))
 }
 m[43].position.set(0,0,0);m[43].rotation.set(0,0,0)
 m[43].geometry=new T.TubeGeometry(new T.CatmullRomCurve3(grin),24,.0107,11,false)
 const mouth=group(g,0,.935,.325)
 const lip=mesh(mouth,headSphere,new T.MeshStandardMaterial({color:0x492443,roughness:.85}))
 lip.scale.set(.063,.046,.015)
 const tongue=mesh(mouth,orb,new T.MeshStandardMaterial({color:0xff8194}),0,-.021,.008)
 tongue.scale.set(.044,.018,.012)
 const head=pivot(0,.824,.006,[...range(21,32),...sockets.flatMap(q=>[q.eye,q.wink]),m[43],...range(44,45),ribbon,mouth,...hands.map(a=>a.h)])
 const hinges=[]
 for(let j=0;j<7;j++){
  const a=j*2*pi/7,x=sin(a)*.24,z=cos(a)*.16
  hinges.push({hi:m[3*j],lo:m[3*j+1],knee:V(x*1.25,.31,z),hip:V(x,.79,z).sub(head.position),ankle:V(x*1.55,.086,z+.08)})
 }
 const ripples=hinges.map(({ankle},j)=>{
  const m=mesh(g,new T.RingGeometry(.098,.113,44),new T.MeshBasicMaterial({color:[0xffb649,0x4ce9de,0xff7a61][j%3],transparent:true,depthWrite:false,blending:T.AdditiveBlending}),ankle.x,.0132,ankle.z)
  m.rotation.x=-pi*.5
  return m
 })
 const tip=V(),elbow=V()
 return {root,hands,perform(c,notes){
  const t=c.at,say=talking(t),intro=c.name==='hello',farewell=c.name==='see'
  const play=cl(ramp(114.8,115.27,t)-ramp(148.8,150,t))
  const phase=(c.bars+.012)/.36,small=sin(phase*pi),motion=sin(2.163*t)
  const bob=sin(t*4.01)*.011+play*(.041*small+.021*(notes.bass-.55))
  head.position.set(.046*play*sin(t*3.19),.825+bob+say*.026,.006+.022*say)
  head.rotation.set(-.036+.026*motion+.047*say+.054*small*play,.086*sin(t*1.417)+.087*play*sin(t*.94),.043*motion+.064*small*play)
  ribbon.rotation.z=.09*sin(t*4.2)+.11*bob/.072
  const look=.51+.24*cos(t*1.18)+.27*sin(t*3.7)
  attention(sockets,t,1.55,look,farewell?.99*ramp(.48,.7,c.lin)*(1-ramp(.8,.99,c.lin)):0)
  mouth.visible=say>=.155
  mouth.scale.set(1.02-.134*say,.37+.797*say,1)
  m[43].visible=say<.155
  m[43].scale.x=.982+.076*play*small
  for(const {h,bell,s,j} of hands){
   const strike=impulse(phase*.5+.5*j,.183)
   const k=j?notes.right:notes.left
   const wave=(intro||farewell)&&j===1?ramp(0,.218,c.lin)*(1-ramp(.812,1,c.lin)):0
   h.rotation.z=s*(.249+.126*sin(t*4.096+s)+play*(.39+.868*strike+.35*k)+wave*(1.182+.244*sin(t*13)))
   h.position.x=s*(.18+.053*wave)
   h.rotation.x=-.311-play*(.23+.111*small)-wave*.408
   bell.rotation.z=s*(.172+.164*sin(5.37*t+s)+strike*.252*play+.38*wave*sin(t*11+1.1))
   bell.rotation.x=-.053+.122*sin(t*4.8+.42*j)
  }
  head.updateMatrix()
  for(const [i,h] of hinges.entries()){
    const pulse=((phase*.49+5-i/7)%1+1)%1
    const pulseLamp=ripples[i]
    pulseLamp.scale.setScalar(.72+pulse*1.211)
    pulseLamp.material.opacity=play*(.018+1.478*ramp(0,.075,pulse)*(1-ramp(.08,.392,pulse)))
    pulseLamp.visible=pulseLamp.material.opacity>.028
    tip.copy(h.hip).applyMatrix4(head.matrix)
    elbow.copy(h.knee);elbow.x+=.016*sin(t*5.6+i)+tip.x*.064
    elbow.y+=.34*bob;elbow.z+=.016*cos(t*4.8+i)
    placeLink(h.hi,elbow,tip);placeLink(h.lo,h.ankle,elbow)
  }
 }}
}
export function fox(parent){
 const {root,g,m,pivot,range,eyes}=actor(parent,9)
 root.name='夕凪きつね・横笛'
 const sockets=eyes(18,.12,1.09,.209,.036)
 const ears=[-1,1].map((s,j)=>pivot(.178*s,1.218,0,[m[12+j],m[14+j]]))
 const tail=pivot(.134,.273,-.105,range(32,33))
 const head=pivot(0,.875,0,[m[11],...range(16,17),...sockets.flatMap(a=>[a.eye,a.wink]),m[28],...ears])
 const flute=pivot(0,.827,.33,range(36,41))
 const scarf=pivot(.191,.822,.245,range(30,31))
 const hands=[-1,1].map((s,j)=>{
 const paw=mesh(g,orb,m[11].material);paw.scale.set(.071,.061,.07)
 const sleeve=mesh(g,orb,m[17].material);sleeve.scale.set(.071,.063,.07)
 const finger=mesh(g,orb,m[17].material);finger.scale.set(.033,.058,.026)
 return {s,j,paw,sleeve,finger,arm:m[34+j]}
 })
 const baseTone=g.position.x
 g.position.x=baseTone*.061
 for(let i=0;i<5;i++){
  const x=-.338+.166*i
  const bevel=mesh(flute,new T.TorusGeometry(.032,.005,6,21),m[36].material,x,.003,.012)
  bevel.rotation.y=pi/2
 }
 return {root,perform(c,notes){
  const t=c.at,f=c.bars,play=cl(ramp(114.8,115.648,t)-ramp(148.7,149.8,t))
  const phase=f*pi/.36,spin=.054*sin(t*3.339)+.056*play*sin(phase)
  tail.rotation.z=.242*sin(t*3.73)+.16*spin;tail.rotation.y=.3*sin(t*1.825)
  head.rotation.z=spin;head.rotation.x=.051*sin(t*2.066)+.148*play
  head.rotation.y=.133*cos(t*1.992)*(1-play*.47)
  scarf.rotation.z=.139*sin(t*4.22)+spin
  ears[0].rotation.z=.128*sin(3.5*t);ears[1].rotation.z=-.136*cos(2.66*t)
  attention(sockets,t,.394,-.7+.3*cos(t*1.7),.94*play*ramp(.66,.93,sin(2.18*t)))
  flute.rotation.z=spin+.063*cos(phase*.5)
  flute.rotation.y=head.rotation.y*.618
  flute.position.x=.031*cos(t*1.823)
  flute.position.y=.721+.206*play+.034*sin(t*2.91)+play*.02*(notes.pitch-.47)
  flute.position.z=.325-.046*play+.035*cos(t*2.1)*(1-play)
  flute.updateMatrix()
  for(const {s,j,paw,sleeve,finger,arm} of hands){
   const wrist=V(.262*s,-.019,-.009).applyMatrix4(flute.matrix)
   const shoulder=V(.176*s,.733,.031)
   placeLink(arm,shoulder,wrist)
   paw.position.copy(wrist);sleeve.position.lerpVectors(wrist,shoulder,.275)
   finger.position.set(.23*s,.016+.041*(j?notes.left:notes.right),.018).applyMatrix4(flute.matrix)
   finger.rotation.x=.697
  }
 }}
}
