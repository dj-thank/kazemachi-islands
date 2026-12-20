// The flower projector from episode four. Two people share a twelve-stop
// pin wheel. The same stop selects one glass plate and opens the live petals.
import {T,PI,tau,S,C,V,Yard,draw,mat,glow,grp,tint} from './primitives.mjs'
import {theatre} from './paper-theatre.mjs'
import {flipwheel} from '../castbook/company.mjs'
import {towa} from '../castbook/towa.mjs'
import {owl,grip} from '../night/cast.mjs'
import {nightBloom} from '../night/garden.mjs'
import {tile,soft,disk,star} from '../night/art.mjs'
import {reel} from './memory-slides.mjs'
const sat=x=>Math.max(0,Math.min(1,x)),curve=x=>sat(x)**2*(3-2*sat(x))
const bronze=0xa86331,gold=0xf2b440,ivory=0xffe5ae,steel=0x19435b,marine=0x076874,wood=0x76371d
export const returnsAt=[5.99,.336,16.987,1.813,-.134]
function select(mat,index){
 const v=mat.map
 if(mat.userData.which!==index){
   mat.userData.which=index
   v.offset.set((index%4+.00375)/4,(2-Math.floor(index/4)+.00619)/3)
   v.repeat.set(.248125,.329206)
   v.updateMatrix()
 }
}
export function* blueWorkshop(house){
 const [x,y,z,k,angle]=returnsAt,base=grp(house,x,y,z,k),floor=new Yard(),metal=new Yard()
 base.rotation.y=angle
 const stage=theatre(base);yield
 const actor=grp(base),tw=towa(actor),he=owl(actor,'hare');yield
 soft(base,0x2b212a,-.664,.002,.122,.639,.506,.64)
 soft(base,0x38262a,.735,.002,.126,.723,.485,.61)
 const openers=[],stops=[]
 const plate=new T.TextureLoader().load(reel,()=>{
   for(const s of stops)s.needsUpdate=true
 })
 plate.colorSpace=T.SRGBColorSpace;plate.minFilter=T.LinearFilter;plate.magFilter=T.LinearFilter;plate.generateMipmaps=false;plate.anisotropy=4
 // Individual UVs reference a single shared source texture.
 function photograph(p,w,h,x,y,z,index){
  const uv=plate.clone();stops.push(uv)
  const face=tile(p,w,h,uv,x,y,z,{transparent:false,depthWrite:true})
  select(face.material,index);face.material.color.setScalar(1.23)
  return face.material
 }
 const rail=grp(base,0,.266,.204,.647),wheel=flipwheel(rail),emblem=new Yard()
 for(let i=0;i<12;i++){
   let s=grp(wheel.rotor);s.rotation.z=-tau*i/12
   emblem.in(0,0,0,0,()=>{
    emblem.box(bronze,0,.393,.05,.191,.177,.017)
    emblem.box(steel,0,.393,.06,.177,.158,.008)
    for(let j of [-1,1])emblem.ball(gold,0,.393+.064*j,.068,.0065,.0065,.0065,7)
   },-tau*i/12)
   photograph(s,.172,.07239,0,.393,.065,i)
 }
 draw(wheel.rotor,emblem,mat({roughness:.394,metalness:.24}),'十二枚の夜')
 floor.box(wood,0,.126,.204,.728,.249,.369)
 metal.box(bronze,0,.257,.204,.747,.016,.389)
 floor.box(marine,0,.14,.403,.656,.184,.02)
 for(let x of [-.297,.297])for(let y of [.08,.2])disk(metal,gold,x,y,.418,.009,.014,9)
 star(metal,gold,0,.146,.423,.073)
 for(let sign of [-1,1]){
  metal.box(bronze,sign*.199,.144,.418,.178,.015,.009)
  metal.rod(bronze,[sign*.276,.261,.265],[sign*.384,.641,.265],.018)
  disk(metal,steel,sign*.384,.641,.265,.069,.116)
  disk(metal,gold,sign*.384,.641,.326,.055,.019)
  const g=grp(base,sign*.384,.641,.344),h=new Yard()
  h.rod(gold,[0,0,-.014],[sign*.032,.077,0],.016,11)
  disk(h,wood,sign*.032,.077,.026,.029,.081,14)
  disk(h,ivory,sign*.032,.077,.068,.024,.016,13)
  draw(g,h,mat());openers.push(g)
 }
 yield
 const mid=.265+.647*1.044
 metal.box(steel,0,mid,.314,.39,.194,.028)
 metal.box(gold,0,mid,.329,.381,.182,.008)
 metal.box(0x172439,0,mid,.335,.367,.165,.007)
 for(let s of [-1,1]){
  metal.rod(bronze,[s*.181,mid-.079,.313],[s*.206,mid-.251,.217],.013)
  metal.ball(ivory,s*.18,mid+.084,.341,.009,.009,.007,10)
 }
 const screen=photograph(base,.354,.354*27/64,0,mid,.34,0)
 const gate=soft(base,0x74daff,0,mid,.357,.693,.314,.126)
 gate.rotation.x=0
 floor.box(steel,0,-.096,-.14,4.7,.19,2.257)
 floor.box(wood,0,-.047,-.14,4.797,.059,2.29)
 for(let i=0;i<21;i++)floor.box(i%3?0xad6241:0xa55836,(i-10)*.222,-.013,-.134,.219,.024,2.214)
 floor.box(bronze,0,-.112,1.011,4.811,.021,.021)
 for(let s of [-1,1]){
  const x=s*1.886
  metal.cyl(bronze,x,.416,-.447,.211,.271,.832,19)
  metal.cyl(marine,x,.856,-.447,.296,.219,.12,20)
  metal.tor(gold,x,.897,-.447,.298,.008,false,24,5)
  for(let j=0;j<4;j++){
    const x=s*(1.32+.239*j),a=j*.4
    floor.cyl(0xa75134,x,.127,.623,.13,.091,.254,12)
    floor.rod(marine,[x,.224,.623],[x,.411+.094*S(a),.616],.018)
    for(let k=0;k<6;k++){
      const t=k*PI/3
      floor.ball([0xd93467,0xfaa533,0xf7ddb5,0x23aaac][j],x+.056*S(t),.415+.094*S(a)+.056*C(t),.613,.045,.051,.043,8)
    }
    floor.ball(gold,x,.415+.094*S(a),.659,.039,.039,.038,9)
  }
 }
 yield
 const bloom=nightBloom(base,0x428dff,2.682);yield
 bloom.flower.position.set(1.886,1.65,-.447);bloom.flower.scale.setScalar(1.319)
 let emitter=nightBloom(base,0xfebf66,1.22)
 emitter.flower.position.set(-1.886,1.484,-.447);emitter.flower.scale.setScalar(1.047)
 const rosette=grp(base,1.886,1.65,-.447)
 // Light painted on the stage from the little shutter, tiny points of blue
 // pollen moving out between the petals in a shallow downward draft.
 const seed=new T.Mesh(new T.IcosahedronGeometry(.014,0),new T.MeshBasicMaterial({color:0x9ddbff,transparent:true,opacity:.927,toneMapped:false,depthWrite:false}))
 const points=new T.InstancedMesh(seed.geometry,seed.material,49),m=new T.Object3D()
 rosette.add(points);points.frustumCulled=false
 draw(base,floor,mat({roughness:.77}));draw(base,metal,mat({roughness:.41,metalness:.232}))
 tint(base,.143)
 let state=null
 const palm=V(),target=V()
 function wind(t,step){
  const progress=step/11
  stage(t,progress)
  const i=Math.min(11,Math.max(0,Math.round(step)))
  wheel.act(t,{phase:-step/12})
  const moving=S(PI*step)**8
  select(screen,i);screen.color.setScalar(1.646-.722*moving);gate.material.opacity=.142+.106*moving+.078*progress
  const cue=curve((progress-.56)/.26),last=curve((progress-.78)/.20)
  const aim=C(t*2.013)
  tw.act(t,{x:-.664,z:.121,yaw:.62,look:.41-.61*cue,bow:.129+.062*aim-.16*cue,tilt:-.144+.249*last,pan:.52-.312*cue,pitch:.156-.397*cue,hello:.066+.77*last,smile:last,say:0,count:i})
  he.act(t,{x:.735,z:.126,yaw:-.651,look:-.372+.861*cue,bow:.174+.052*C(t*1.69)-.236*cue,tilt:.074-.193*last,pan:-.431+.692*cue,pitch:.16-.413*cue,point:.1+.59*cue,smile:last*.918,say:0})
  let minLen=10,maxLen=0,mis=0
  for(let l=0;l<2;l++){
    const actor=l?he:tw,sg=l?1:-1
    const s=openers[l]
    s.rotation.z=sg*(.424-1.61*(.5-.5*C(step*PI/2)))
    const arm=actor.arms.find(o=>o.s===-sg).shoulder
    const reach=l?.354:.288
    target.set(sg*.032,.077,.043)
    s.localToWorld(target)
    const n=grip(arm,target,1,reach,[.71,1.441])/reach
    minLen=Math.min(n,minLen);maxLen=Math.max(n,maxLen)
    palm.set(0,-reach,0)
    mis=Math.max(mis,arm.localToWorld(palm).distanceTo(target))
  }
  let p=curve(progress*.946+.027)
  bloom.tick(t,p)
  emitter.tick(t,.63+.191*S(t*1.822+.48))
  const head=bloom.flower.children[0].children[0]
  head.rotation.x=.584+.801*p
  for(let j=0;j<49;j++){
    const f=(t*(.242+.043*S(j*3))+j*.2137)%1
    const r=(.255+.651*f)*(.731+.295*S(j*234.12))
    m.position.set(S(j*2.39+t)*r,(.25+f*.783-1.33*f*f)+C(j*2.61)*.294,r*C(j*2.39+t)+.194)
    m.scale.setScalar(Math.max(.00001,Math.sin(f*PI)*progress**2*(.654+.48*S(j*.479))))
    m.updateMatrix();points.setMatrixAt(j,m.matrix)
  }
  points.instanceMatrix.needsUpdate=true
  state={slide:i+1,progress,step,mis,minLen,maxLen}
 }
 return {wind,base,get state(){return state}}
}

