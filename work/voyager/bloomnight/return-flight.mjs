// The opened letter takes you back to its real author. The escort lasts only
// as long as that particular route. The moment you steer, the sky is yours.
import {T,grp,mat,glow,Yard,draw,PI,S,C,free,pose,repeat,rng} from './primitives.mjs'
import {wave,clamp} from './route.mjs'
import {paperModel} from './selected-letter.mjs'
const {min,max}=Math
function makeWings(card){
 const controls=[]
 for(const d of [-1,1]){
   const elbow=grp(card,.482*d,.091,-.036)
   const spar=new Yard()
   spar.ball(0xcc653b,.027*d,0,0,.082,.086,.048,12)
   spar.ball(0xffbe5a,.027*d,0,.028,.059,.058,.041,16)
   spar.ball(0x057076,.027*d,0,.063,.033,.034,.019,12)
   spar.rod(0x963d34,[.008*d,0,-.025],[.35*d,.111,-.118],.021)
   spar.rod(0xffd775,[.035*d,.019,-.024],[.35*d,.133,-.118],.011)
   draw(elbow,spar,mat({metalness:.47,roughness:.31}))
   const wing=grp(elbow,.262*d,.064,-.107),feather=new Yard()
   for(let j=0;j<7;j++){
    const length=.712-j*.047
    const p=(u,v)=>{
      const y=(.57-.062*j)*u+.167*S(PI*(u*.793-.11))-.044*j+(.16-.009*j)*(1-1.82*v)*S(PI*u)**.646
      return [d*(-.219+length*u),y,.187*u*u+.087*(v-.5)**2+.019*j+.026*S(PI*u)]
    }
    feather.sheet(j%2?0xffeece:0xfffbe9,11,5,p)
    const ink=j===0?0xffb357:j%2?0xd5894b:0x92dce1
    feather.sheet(ink,11,1,(u,v)=>{const k=p(u,.956+.044*v);k[2]+=.00151;return k})
    for(let a=0;a<2;a++){
     const [x,y,z]=p(.71+.13*a,.493)
     feather.ball(j%2?0xef8249:0x13777a,x,y,z+.003,.014-.005*a,.013-.004*a,.009,7)
    }
   }
   draw(wing,feather,mat({emissive:0xffca8b,emissiveIntensity:.49}))
   controls.push({d,elbow,wing})
 }
 return (f,k,reduced)=>{
   for(const {d,elbow,wing}of controls){
      const spring=reduced?0:(S(f)+.093*S(3*f))
      elbow.rotation.z=d*(-.67*(1-k)-.041+(.361*spring+.144)*k)
      wing.rotation.z=d*((reduced?0:.46*S(f-.761))-.22)*k
      wing.rotation.y=d*((reduced?0:.43*C(f-.822))-.172)
      elbow.scale.setScalar(.041+.959*k)
   }
 }
}
function stream(root,town){
 const make=rng(town*7123+9302)
 const n=213
 const a=new Yard()
 // Folded silk leaves on the outside of the luminous lane.
 a.sheet(0xffffff,2,1,(u,v)=>[u*1.36-.7,(v-.5)*S(PI*u)*.65,.12*S(PI*u)])
 a.sheet(0xfff3a7,2,1,(u,v)=>[.68-u*1.36,(v-.5)*S(PI*u)*.51,.19*S(PI*u)+.005])
 const winglets=repeat(root,a.mesh(glow()),n)
 const seeds=Array.from({length:n},(_,i)=>{
    const hex=[0xf44453,0xff701f,0xfbb439,0xfff2c6,0xffacbb,0x20dbd6,0x0485b7]
    winglets.setColorAt(i,new T.Color(hex[(i*17+town)%hex.length]))
    return [make(),make(),make(),make()]
 })
 const sparkle=new Yard()
 sparkle.ball(0xffffff,0,0,0,.062,.046,.146,6)
 const pins=repeat(root,sparkle.mesh(glow()),128)
 const colours=[0x22767e,0xff9135,0xf95d43,0xffb644,0xfff1c1,0xffe29c]
 for(let i=0;i<pins.count;i++)pins.setColorAt(i,new T.Color(colours[(i*13+town)%6]))
 return (t,age,bright,x,y,small)=>{
   const w=bright
   winglets.visible=pins.visible=w>.001&&!small
   if(!winglets.visible)return
   for(let i=0;i<n;i++){
     const [r,u,v,a]=seeds[i]
     const along=(u+t*.384)%1,j=i%6
     const theta=j*PI/3+1.9*along+.761*t+.39*v
     const z=3.3+37*(1-along)**1.697
     const k=S(PI*along)**.71
     const wth=.418*z*(.68+.66*along+.29*r)
     const p=x*.657+wth*S(theta),q=y*.739+wth*C(theta)
     const l=.0089*z*(.4+1.43*a)*k*w
     pose(winglets,i,p,q,-z,3.13*C(theta)+a,4.11*t,v*4.31+theta,l)
   }
   winglets.instanceMatrix.needsUpdate=true
   for(let i=0;i<pins.count;i++){
     const [r,u,v,a]=seeds[i]
     const k=(u+t*.955)%1
     const rr=1.708+1.131*k+v*.51
     const z=5.01-k*3.773
     const width=.043+r*.078
     const tail=z*.051*rr
     const s=(.13+.42*r)*S(k*PI)*w
     pose(pins,i,x*z/5.+(.741*rr+tail)*(i%2?1:-1),y*z/5.+.223*C(8.062*k-.54*age)+width*v*1.271,-z,0,0,0,s,s,s*(.7+1.59*a))
   }
   pins.instanceMatrix.needsUpdate=true
 }
}
function guide(root,town){
 const lane=grp(root)
 lane.name='返事をたどる渡り鳥 '+town
 const {s,card}=paperModel(lane,town)
 card.visible=false
 const beat=makeWings(s),wind=stream(lane,town)
 
 function animate({time,cam,player:{air,reduced},town:from},task){
   const {age,t,duration}=task
   const wide=clamp(cam.aspect*.969,.38,1)
   const o=air.options
   const f=Math.max(.001,wave(.02,.54,age)*wave(1,.867,t))
   const motion=wave(0,.29,t)*wave(.95,.636,t)
   const T=reduced?1:age
   const side=reduced?0:S(T*1.084+.314)
   const angle=2*PI*T*1.51
   const open=wave(.234,1.022,age)
   const small=air.proximity.near.s
   const size=2*Math.tan(cam.fov*PI/360)/1.48
   // Constrain the formation to the actual flight heading. No lens overlay:
   // a turn of the head leaves the mailbird behind and takes back control.
   const near=air.proximity.score
   const scale=Math.max(.12,min(1,small+wave(39,121,near)),cam.near*.58)
   lane.position.copy(o.position);lane.quaternion.copy(cam.quaternion)
   lane.scale.setScalar(size*scale)
   const x=wide*(side*1.324*motion+.64*S(1.91*T)*motion-.886*(1-motion))
   const y=-.427+.219*S(T*.899)+.579*motion*C(T*1.491)+.046*S(angle-.55)
   const depth=4.73-2.083*wave(1.72,.11,age)+wave(.461,.914,t)*1.526
   s.position.set(x,y,-depth)
   s.scale.setScalar((1.04+.49*wave(1.92,.31,age))*(.06+.94*wide)*f)
   s.rotation.set(.081*S(angle)+.127,side*.221+.11*C(T*2.01),.174*side+.119*C(T*1.73))
   beat(angle,open,reduced)
   wind(T,age,motion,x,y,reduced)
 }
 return {animate,dispose(){free(lane)}}
}
export function skyCourier(){
 let wanted=null,rig=null,traced=null,delay=0
 function close(){rig?.dispose();wanted=traced=rig=null}
 return {
  follow(t){close();wanted=t;delay=.44},
  animate(root,frame){
   if(wanted==null)return
   const mission=frame.player.air?.progress
   if(!mission||mission.to?.site?.id!==wanted-1||mission.style!=='route'){
     if(!rig&&delay>0){delay-=.0333;return}
     return close()
   }
   if(traced&&mission!==traced)return close()
   if(!rig){traced=mission;rig=guide(root,wanted)}
   rig.animate(frame,mission)
  },
  close
 }
}

