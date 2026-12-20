// Parts are indexed by the original mesh order in residents.mjs, before
// batching. A hand and the instrument it is gripping share a joint. Stance
// and swing are still computed from distance along the actual walking route.
import * as T from 'three'
import {percussion,scores} from './musicians.mjs'
import {costume} from './haberdashery.mjs'
const {sin:S,cos:C,min,max,PI}=Math
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const hold=(t,a,b,c,d)=>ease((t-a)/(b-a))*ease((d-t)/(d-c))
const mod=(n,v)=>n-Math.floor(n/v)*v
// Order: face, left/right sleeve, held tool, trailing ornament, L/R ear.
// Everything without a binding belongs to the chest. Soft-bodied characters
// keep their face on the mantle; glasses follow the same deformation.
const roles=[
 [43, .221,.72, '15-33|34 36|35 37-39|||16-17|18-19'], // baton
 [33, .25,.79, '13-28|11|12||29-32'],                  // wings and post bag
 [65, .231,.677,'13-37 63-64|||38-59|60-62|14 16|15 17'],
 [41, .27,.33, '|24-26|34-36|38-40'],                  // claws and gramophone
 [40, .23,.71, '|||29-39||12|13'],
 [59, .27,.61, '|||35-57'],
 [44, .38,.49, '|14|15|36-41|30-32'],
 [52, .265,.72,'14-34 50-51|46 48|47 49|||15 17|16 18'],
 [42, .21,.711,'11-28|||34-41|32-33|12 14|13 15'],
 [28, .27,.69, '4-21|22 24 26|23 25 27'],
 [56, .204,.66,'14-40|41 43 45|42 44 46||55|15-20|21-26'],
 [42, .231,.738,'14-32 33|34|35-38'],
 [53, .187,.743,'15-39|||40-52'],
 [46, .19,.71,'|13-14 38|15-16 39|36-37|40-45'],
 [45, .176,.667,'13-32|33 35-38|34 39-42'],
 [38, .198,.739,'|28|29-37||6-10'],                // reed crown
 [46, .432,.766,'|31 33-36|32 37-38|39-45'],
 [40, .312,.404,'|36-39||11-13'],
 [55, .239,.771,'17-32 37-38|34-36|40-42||33 39|31-32|37-38'],
 [42, .224,.858,'21-34 39-41|35|36|37-38'],
 [32, .215,.74,'|||26-28'],                           // snail's record stays on its shell
 [58, .149,.774,'21-47|48-52|53-57'],
 [62, .233,.69,'|55-56|57-58'],
 [58, .239,.759,'14-32|52-54|55-57||33|15|16'],
 [39, .221,.793,'14-27 30-36|28|29'],
 [49, .249,.576,'|||26-45'],
 [43, .229,.714,'13-14 19-32|||36-42|33-35|29-30|31-32'],
 [39, .322,.913,'|30-31|33-34||35-37'],
 [48, .402,.764,'|43-44|45-46|38-40'],
 [55, .234,.844,'13-27 51-54|35-41|42-48||49-50|26|27']
]
const cache=new WeakMap()
function assignments(base,index){
 if(cache.has(base))return cache.get(base)
 const [count,px,py,desc]=roles[index],ranges=base.blocks
 if(ranges.length!==count)throw Error('Changed resident mesh '+index+' '+ranges.length+' expected '+count)
 const labels=new Uint8Array(count)
 desc.split('|').forEach((list,k)=>{
  for(const range of list.split(' '))if(range){
   const [a,b=a]=range.split('-').map(Number)
   if(b>=count||b<a||k>=7)throw Error('joint '+index+' '+range)
   labels.fill(k+1,a,b+1)
  }
 })
 const drum=scores[index]
 if(drum)for(const l of [0,1])for(const part of drum[5][l])labels[part]=8+l
 // Split the bellows at its seven ribs. The hands are locked to the end plates.
 if(index===2||index===25){
  let c=index===2?40:26
  if(index===2){labels[38]=2;labels[39]=3}
  labels[c+8]=2;labels[c+9]=3
  for(let i=10;i<=19;i++)labels[c+i]=2+(i%2)
 }
 if(index===12){labels[42]=2;labels[51]=2;labels[52]=2}
 if(index===28)labels[39]=8
 const p=base.geom.attributes.position,att=new Float32Array(p.count*2)
 let j=0
 for(let v=0;v<p.count;v++){
  while(v>=ranges[j][0])j++
  const bone=labels[j]
  att[v*2]=bone
  att[v*2+1]=bone&&p.getY(v)>.235?1:ease((p.getY(v)-.115)/.392)
 }
 const [x,y,z,k]=base.bind
 const head=desc[0]==='|'?0:1
 const info={joints:new T.BufferAttribute(att,2),height:base.y,pivot:[x,y,z,k],head,px,py}
 cache.set(base,info)
 return info
}
function material(base,palette,trim,rig,light){
 const paint=base.clone(),add=base.onBeforeCompile,key=base.customProgramCacheKey()
 const pick=trim?'vec2('+rig.head+'.0,1.0)':'gestureRig'
 paint.onBeforeCompile=function(s,r){
   add.call(this,s,r)
   s.uniforms.gesturePalette=palette
   s.uniforms.counterLight=light
   s.fragmentShader='uniform float counterLight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=counterLight*diffuseColor.rgb*vec3(1.,.84,.64)*(.79+.18*max(0.,normal.y));
      #include <opaque_fragment>
   `)
   s.vertexShader='uniform mat4 gesturePalette[10];\n'+(trim?'':'attribute vec2 gestureRig;\n')+s.vertexShader
   s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`
    #include <beginnormal_vertex>
    vec2 gr=${pick};
    mat4 moveG=gesturePalette[int(gr.x+.1)];
    objectNormal=normalize(mix(objectNormal,mat3(moveG)*objectNormal,gr.y));
   `).replace('#include <begin_vertex>',`
    #include <begin_vertex>
    transformed=mix(transformed,(moveG*vec4(transformed,1.)).xyz,gr.y);
   `)
 }
 paint.customProgramCacheKey=()=>key+'-cart-greeting-'+pick
 return paint
}
export function silhouette(base,d,body,acc){
 const id=d.shape,rig=assignments(base,id)
 body.geometry.setAttribute('gestureRig',rig.joints)
 const [cx,cy,cz,scale]=rig.pivot
 const q=Array.from({length:10},()=>new T.Matrix4()),palette={value:q},light={value:0}
 const aux=new T.Matrix4(),rot=new T.Euler(0,0,0,'YXZ'),p=new T.Vector3(),c=new T.Vector3(),k=new T.Matrix4()
 const drum=percussion(id,rig.pivot,q),things=costume(d,rig.pivot,body)
 let m1=null,m2=null
 const identity=()=>{
    if(m1&&body.material!==m1){m1.dispose();m1=null}
    if(m2&&acc.material!==m2){m2.dispose();m2=null}
    m1??=body.material=material(body.material,palette,false,rig,light)
    m2??=acc.material=material(acc.material,palette,true,rig,light)
    if(things)things.material=m1
 }
 function bone(i,parent,x,y,z,rx,ry,rz,dy=0){
   p.set(x,y,z);rot.set(rx,ry,rz,'YXZ')
   c.copy(p).applyEuler(rot);p.sub(c);p.y+=dy
   k.makeRotationFromEuler(rot);k.setPosition(p)
   if(parent<0)q[i].copy(k)
   else q[i].multiplyMatrices(q[parent],k)
 }
 const sx=rig.px*scale,sy=cy+rig.py*scale
 const faceY=base.y,hinge=faceY-.188*scale
 const phase=d.phase,tempo=d.stepHz,n=d.n
 const left=n%2?1:-1,temper=.74+.42*((n*457)%399)/399
 const mallet=[7,10,18,22,23].includes(id),flipper=[1,6,11,13,16,24,27].includes(id)
 const conductor=[0,21,14,28,29].includes(id)
 const tune=[2,4,5,8,12,25,26].includes(id)
 
 const watch=()=>[rig,q,drum]
 function pose(t,breathe,reply,feel,say,profile){
   identity()
   light.value=profile?.serviceFill||0
   if(!breathe){for(let m of q)m.identity();return}
   const a=tempo*t+phase,beat=a*(1.565+.092*(n%6)),time=mod(a*1.042+.303*(n%11),7.631)
   const tread=profile?.pace||0,travel=profile?.stride??0
   const answer=Math.min(1,Math.max(0,profile?.greet||0,reply,.75*say))
   const shift=hold(time,.09,.61,1.61,2.044)
   const work=hold(time,2.11,2.471,4.328,5.044)
   const listen=hold(time,4.68,5.373,5.995,6.43)
   const nod=hold(time,5.93,6.272,6.47,6.884)
   const up=hold(time,6.58,6.963,7.069,7.485)
   const look=(profile?.look??0)*.381+.193*left*(shift-listen*.89)+.064*S(beat)
   const hello=answer*.7+(.68*shift+.54*listen)*(1-.63*tread)
   const heave=work*.65+.32*say+.49*answer
   const walk=tread*S(travel),roll=left*(.042*S(beat+.227)+.036*(shift-work))+.038*walk
   const bow=.066*work+.14*nod+.037*S(beat*1.28)-.052*up-.035*answer
   const weight=(.012*C(beat*1.63)-.026*nod+.011*up)*temper
   bone(0,-1,cx,cy+.332*scale,cz,bow*(rig.head?.58:.77),.33*look-.058*walk,roll*(rig.head?.875:1.154),weight)
   const yawn=hold(time,2.37,2.875,3.205,3.94)*(n%7===0?1:.16)
   bone(1,0,cx,hinge,cz,.068*S(beat*1.55)+.128*nod-.121*up-.181*yawn+say*.067+.028*walk,look,.048*C(beat*.96)+.116*left*(listen-.67*shift)-.041*say)
   for(let l=0;l<2;l++){
     const s=l*2-1,side=s===left?1:.43
     let pitch=.136*S(beat*1.26+s)+s*.294*walk,turn=.042*C(beat+s),lean=.112*s*C(beat+s)
     if(mallet){
       const hit=.5+.5*S(beat*(id===18?3.65:4.55)+s*1.561)
       pitch=-(.061+(.157+.37*heave)*hit)
       lean=.067*s*(.672-work*.82)+.081*s*hit
     }else if(conductor){
       const rise=hello+.61*work
       pitch=-.106-.112*C(beat*2+s)-.187*rise
       lean=(id===0?-1:1)*s*(.118+.12*C(beat*2.19+s)+.31*rise*side+.074*walk)
     }else if(flipper){
       lean=s*(.19+.228*hello+.096*S(beat*3.06+s*.37)+.217*hello*side)
       pitch-=hello*.26
     }else if(id===15){
       const strum=.5+.5*S(beat*2.6)
       pitch=s>0?-.07*C(beat)-work*.114:-.128-.269*strum
       turn=s>0?-.066*(work+S(beat)):-.18*strum
       lean=s>0?.045*S(beat):-.084*hello
     }else if(id===3||id===9||id===17||id===19){
       lean=s*(.121*S(beat*3.13)-.237*hello*side)
       pitch=.192*C(beat*1.73+s)-.152*answer
     }
     bone(l+2,0,cx+s*sx,sy,cz+.05*scale,pitch,turn,lean)
     bone(l+6,rig.head,cx+s*.189*scale,faceY+.111*scale,cz,.082*C(beat+s)+.129*up,.045*S(beat*1.303+s),.091*s*C(beat*1.533+s*.72)-.166*s*nod)
   }
   if(drum)drum.beat(beat,work,answer)
   const play=beat*2.027
   const phrasing=.087*S(play)+.094*work+.063*say
   const watchFace=id===28||id===16||id===17
   bone(4,0,cx,watchFace?faceY:sy,cz+.103*scale,
      watchFace?.008:tune?-.077+.062*S(play)-.187*work:-.042*heave,
      watchFace?0:.081*C(play)*temper,
      id===28?-.121*S(t):watchFace?.036*S(beat):.111*S(play)+.042*hello,
      tune?.009*S(play*2)+.026*work:0)
   if(id===28){
    const tick=t*1.962+phase
    const steps=Math.floor(tick)+ease((tick%1)*4.88)
    bone(4,0,cx,cy+.79*scale,cz+.172*scale,0,0,-steps*PI/30)
    bone(8,0,cx,cy+.79*scale,cz+.183*scale,0,0,-steps*PI/1800)
   }
   if(id===22){
    for(let l=0;l<2;l++){
     const s=2*l-1,u=.5+.5*S(beat*4.271+l*PI)
     bone(2+l,0,cx+s*.27*scale,cy+.65*scale,cz+.08*scale,-.12-.34*u,-s*(.337+.113*S(beat*1.625+s)),.033*s)
    }
   }
   if(id===2||id===25){
    const s=C(beat*2.113),r=.907+.169*s
    k.makeScale(r,1,1).setPosition((1-r)*cx,0,0)
    const mid=q[4]
    for(let l=0;l<2;l++)q[2+l].copy(mid).multiply(aux.makeTranslation((l*2-1)*(r-1)*.219*scale,0,0))
    mid.multiply(k)
   }
   if(id===12){
    q[2].copy(q[4]).multiply(k.makeTranslation(.086*S(beat*2.163)*scale,-.033*S(beat*2.163)*scale,0))
   }
   bone(5,0,cx,id===15?faceY+.176*scale:sy,cz,.087*C(beat*1.462)-.08*walk,.106*S(beat*1.744)+.136*walk,(.1+.032*answer)*S(beat*2.114))
 }
 return {pose,watch,dispose(){things?.removeFromParent();m1?.dispose();m2?.dispose()}}
}

