import {glassPier} from './glass-front.mjs'
import * as T from 'three'
import {Yard} from '../../footfall/studio/dockyard.mjs'
import {lastDeck,routeFor,topicFor,colors,middleKey,clamp} from './route.mjs'
const {sin,cos,PI,ceil}=Math
export const ink=0x12324c,brass=0xfcbb54,cream=0xffeacc,brown=0x743633,verm=0xd9473a,deep=0x063548
export function deckArt(parent,town,material){
 const q=new T.Group();parent.add(q)
 const b=new Yard(),l=new Yard(),edge=colors[topicFor(town)],end=lastDeck(town),len=end-62.66-11.04
 const route=routeFor(town),keys=middleKey(route)
 const deck=(x,z,w,d,h=.0255)=>{
  b.box(ink,x,h-.656,z,w,1.16,d)
  b.box(0x834640,x,h-.079,z,w,.156,d)
  b.box(edge,x,h-.51,z,w+.04,.11,d+.018)
  b.box(brass,x,h-.247,z,w+.043,.047,d+.022)
 }
 deck(0,41.65,5.07,4.68)
 deck(0,53.18,26,19.51)
 b.box(ink,0,-2.04,53.18,24.5,1.66,18.36)
 b.box(0xbb6141,0,-2.81,53.18,22.05,.34,16.92)
 // The walkway extends underneath both landings. Planking, trim, and all
 // interaction triggers are measured from the same local y=0.0255 surface.
 deck(0,62.71+len/2,6.64,len+.28)
 deck(0,end-5.60,12.68,11.2)
 b.box(0x5e3637,0,-1.16,(62.6+end)*.5,3.31,.46,end-62.6)
 const woods=[0xba6749,0xc07551,0xc97b56,0xb8694f,0xcc805d,0xb97556]
 function planks(z0,z1,w,p=.44){
  const n=ceil((z1-z0)/p),d=(z1-z0)/n
  for(let i=0;i<n;i++){
   const z=z0+(i+.5)*d,strip=woods[(i*7+town)%6]
   if(keys&&z>keys-.2&&z<keys+12.3)continue
   b.box(strip,0,.014,z,w,.023,d-.012)
   if(i%4==1&&w<10)for(let s of [-1,1])b.box(0x703921,s*(w*.5-.53),.026,z,.063,.004,.063)
  }
 }
 planks(39.47,43.64,5.03,.35);planks(43.64,62.92,25.94,.5)
 planks(62.92,end-11.15,6.624);planks(end-11.15,end,12.65)
 if(keys){
  b.box(ink,0,.016,keys+6,6.63,.019,12.9)
  for(let i=0;i<12;i++){
   const v=keys+i+.5
   b.box(i%2?0xfff5cf:0xffe8bd,0,.024,v,5.88,.02,.962)
   if([0,1,3,4,5].includes(i%7))b.box(ink,-1.953,.044,v+.5,1.926,.036,.334)
   l.box(colors[i%10],2.715,.042,v,.195,.009,.738)
  }
 }
 function edgeRail(a,z,u,v,n,c,h=.91){
  for(let i=0;i<=n;i++){
   let x=a+(u-a)*i/n,w=z+(v-z)*i/n
   b.cyl(c,x,.505,w,.083,.108,.96,6);b.cyl(brass,x,.196,w,.136,.142,.082,8)
   b.cyl(brass,x,h-.016,w,.108,.108,.062,7)
   b.ball(ink,x,h+.119,w,.129,.143,.129,6)
   l.cyl(0xffd688,x,h+.091,w,.135,.135,.054,8)
  }
  for(let y of [.32,h])b.rod(y===h?brass:c,[a,y,z],[u,y,v],y===h?.058:.039,6)
 }
 for(const s of [-1,1]){
  if(s<0)edgeRail(2.38*s,39.21,2.38*s,43.7,3,verm)
  else{
   edgeRail(2.38,39.21,2.38,40.02,1,verm)
   edgeRail(2.38,42.98,2.38,43.7,1,verm)
  }
  edgeRail(2.44*s,43.65,12.93*s,43.65,5,ink)
  edgeRail(12.92*s,43.65,12.92*s,62.75,6,ink)
  edgeRail(12.93*s,62.75,3.19*s,62.75,5,verm)
  edgeRail(3.19*s,62.76,3.19*s,end-11,ceil((end-73.76)/3.46),deep)
  edgeRail(3.19*s,end-11,6.18*s,end-11,1,ink)
  edgeRail(6.18*s,end-11,6.18*s,end-.154,5,verm)
  b.box(cream,1.823*s,.031,51.14,.052,.012,23.42)
  b.box(brass,1.932*s,.029,51.14,.06,.01,23.42)
  for(let j=0;j<3;j++)b.box(ink,5.66*s,.027,47.3+j*5.95,3.62,.007,4.5)
  b.box(brass,s*2.818,.028,(end+62.88)/2,.28,.005,end-62.88)
  l.box(edge,s*2.82,.032,(end+62.88)/2,.135,.006,end-62.88)
  for(let i=0;i<7;i++){
   let z=44.81+i*2.61
   b.box(0x773338,s*2.765,.03,z,1.304,.01,1.304,PI*.25)
   b.box(brass,s*2.765,.037,z,1.065,.005,1.065,PI*.25)
   b.box(i%2?0x1e6768:0x913934,s*2.765,.04,z,.951,.005,.951,PI*.25)
   l.cyl(0xffe0a0,s*2.765,.046,z,.166,.166,.008,8)
  }
 }
 edgeRail(-6.18,end-.154,6.18,end-.154,6,verm)
 for(let i=0;i<route.length;i++){
  const a=route[i],z=a.v+.385
  if(z<62.94)continue
  for(let s of [-1,1]){
   b.box(ink,s*2.591,.034,z+.08,.44,.01,2.8)
   for(let j=-1;j<=1;j++)l.box(colors[(i+town)%10],s*2.591,.042,z+.08+j*.69,.22,.004,.22,.785)
  }
 }
 for(let v=49.3;v<end-7;v+=4.12){
  if(keys&&v>keys-.48&&v<keys+12.38)continue
  for(let s of [-1,1])l.box(0xffd791,s*.132,.045,v,.091,.011,.399,-s*.861)
 }
 glassPier(b,l,edgeRail,edge)
 const composite=b.mesh(material,'桟橋・欄干・歩ける鍵盤'),radiant=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const lit=l.mesh(radiant,'誘導灯')
 q.add(composite,lit)
 return {dispose(){q.removeFromParent();composite.geometry.dispose();lit.geometry.dispose();radiant.dispose()}}
}

