import * as T from 'three'
import {group,sin,cos,tau,pi,box,cyl,rod,C} from './structures.mjs'
import {pierGeometry} from './air.mjs'
import {RAIL,MARKET,HALL,ringPlans,commuterPosition,parks,seatNotes,gardenSpots} from './places.mjs'

// A city stays flat at the mesh level so our visitor, picking, animation and GLB
// exporter all consume precisely the same set of instances.
export function township(lib,base,d,pack){
 const root=group(),shade=base.children.find(o=>o.name==='ground')
 function add(name,x,y,z,size=1,angle=0,motion='',lean=0,pitch=0){
 const m=lib[name].clone()
 m.position.set(x,y,z);m.rotation.set(pitch,angle,lean,'YXZ')
 if(Array.isArray(size))m.scale.set(...size);else m.scale.setScalar(size)
 if(motion)m.userData.motion=motion
 root.add(m);return m
 }
 function land(x,y,z,r){return add('atoll',x,y,z,[r,.76*r,r])}
 function stand(name,x,y,z,s=1,a=0,anim=''){
 const m=add(name,x,y,z,s,a,anim)
 const size=m.geometry.boundingBox.getSize(new T.Vector3()).multiply(m.scale)
 const sh=shade.clone();sh.position.set(x+.044,y+.009,z-.049);sh.rotation.y=a
 sh.scale.set(Math.min(size.x*.58,3.46),1,Math.min(size.z*.59+.038,2.88));root.add(sh)
 return m
 }
 function person(i,x,y,z,a=0,s=1){return stand('r_'+String(i%30+1).padStart(2,'0'),x,y,z,s,a,'hello')}
 function span(from,to,size=.93){
 const [x,y,z]=from,[u,v,w]=to,len=Math.hypot(u-x,v-y,w-z),n=Math.ceil(len/12)
 const run=Math.hypot(u-x,w-z)
 if(Math.abs(v-y)>.314*run){
  if(v<y)return span(to,from,size)
  const stairs=Math.ceil((v-y)/1.18)
  for(let j=0;j<stairs;j++){
   const t=(j+.5)/stairs
   add('h_stairs',x+(u-x)*t,y+(v-y)*t,z+(w-z)*t,[size,(v-y)/(1.2*stairs),run/(3*stairs)],Math.atan2(u-x,w-z))
  }
  return
 }
 for(let j=0;j<n;j++){
 let k=(j+.5)/n
 add('slip',x+(u-x)*k,y+(v-y)*k,z+(w-z)*k,[size,1,len/(n*10)],Math.atan2(u-x,w-z),'',0,-Math.asin((v-y)/len))
 }}
 function landing(x,y,z,r,id,a=0){
 land(x,y,z,r);stand(id,x,y,z,r/6.9,a)
 if(r>6)add('cascade',x,y-.51*r,z,r*.084)
 }
 function outliers(phase,r,top){
 for(let j=0;j<14;j++){
 const a=phase+tau*j/14,x=50*sin(a),z=52*cos(a)-7
 if(z<18)add(j%3?'aerostat':'kite',x,14+sin(j*3.7)*8,z,.81+.29*cos(j),a,'bob')
 add('stack',62*sin(a),-14+5*sin(a*3.1),55*cos(a)-11,1.14+.72*sin(j*3.7)**2)
 if(z<18)add('glider',x*.74,10+7.2*sin(j*2.4),z*.78,1.1,a+.35,'float',-.12,.09)
 }

 }
 if(d.id===RAIL){
 land(0,0,-5,13.6);add('landmark_7',0,.06,-5,1.13)
 add('p_face',0,13.64,5.48,1.02)
 add('ribbon',0,-6.45,-5,1.28,0,'ring',.036,.07)
 add('prism',0,-12.6,-5,1.8,.12,'bob')
 for(const [line,t] of ringPlans.entries()){
 add('p_track'+line,0,t.y,t.cz)
 for(let car=0;car<4;car++){
 let part=add('p_car'+line+(car===0||car===3?0:1),0,0,0)
 Object.assign(part.userData,{line,car,motion:'commuter',action:'train'})
 const [x,y,z,a]=commuterPosition(part,0)
 part.position.set(x,y,z);part.rotation.y=a
 }
 }
 land(0,.37,21.9,11.5)
 span([.716,.02,7.722],[.716,.373,11.65],.938)
 add('p_board',0,.431,25)
 add('p_board',0,7.45,16.75,1)
 // Carry the upper platform on two trestles. The bases stand on the
 // lower island, clear of the rails, staircase and central passage.
 for(const k of [-1,1]){
  const column=pack({id:'p_pier',category:'環状駅',name:'発着ホームの橋脚',make:()=>{
   const g=group()
   cyl(g,C.nav,0,.17,0,.57,.688,.352,12)
   cyl(g,C.teal,0,3.22,0,.283,.414,6.39,12)
   for(const y of [.424,.628,4.8,5.91])cyl(g,y===.628||y===5.91?C.gold:C.white,0,y,0,.431,.436,.108,12)
   for(const side of [-1,1]){
    rod(g,C.teal,[0,4.19,0],[side*2.366,6.32,.04],.19,.158,10)
    rod(g,C.white,[0,4.87,0],[.04,6.31,side*1.74],.136,.132,10)
   }
   box(g,C.nav,0,6.345,0,5.26,.335,3.88)
   box(g,C.gold,0,6.28,0,5.28,.078,3.9)
   return g
  }})
  column.position.set(k*4.55,.366,16.81)
  root.add(column)
 }
 add('p_hall',0,7.47,17,.98).userData.action='platform'
 for(let k of [-1,1]){
 stand('p_signal',k*6.28,.47,23.55,.91)
 stand('p_signal',k*5.51,7.47,14.83,.81)
 land(k*11.32,.366,13.65,4.745)
 // The two pads overlap. Leave this entrance open under the upper link.
 const spiral=add('p_lift',k*11.32,.366,13.65,1)
 spiral.userData.turn=-k
 if(k>0){
  // A mirrored staircase still needs outward-facing triangles for the
  // renderer, the walking surface index and GLB readers.
  const g=spiral.geometry.clone().scale(-1,1,1)
  const idx=g.index.array
  for(let j=0;j<idx.length;j+=3){const a=idx[j];idx[j]=idx[j+2];idx[j+2]=a}
  spiral.geometry=g
 }
 span([k*7.25,7.48,16.65],[k*11.68,7.31,16.69],.82)
 const exit=root.children.at(-1)
 exit.geometry=pack({id:'slip',category:'環状駅',name:'らせん階段の踊り場',make:()=>pierGeometry(group(),'spiral')}).geometry
 exit.userData.branch='spiral'
 stand('m_bench',k*3.6,7.47,16.63,.94)
 stand('p_foot',k*4.5,.446,26.72,1.24)
 for(let i=0;i<3;i++)add('buoy',k*(1.923+i*1.535),.45,26.59,.68)
 for(let i=0;i<4;i++)person(i+(k<0?0:12),k*(2.187+i*1.047),.49,24.39+.399*sin(i*1.8),k*-.47,1)
 for(let i=0;i<3;i++)person(i+(k<0?24:5),k*(2.3+i*1.6),7.52,15.51+.18*cos(i),-.71*k,.91)
 }
 // A short forecourt keeps the ticket desk and sign visible from the
 // lower platform, leaving a through passage at each end of the board.
 stand('kiosk',6.867,.394,20.987,1.027,-.282).userData.action='platform'
 stand('m_parcel',6.295,.394,21.912,1.13,.85)
 stand('totem',-7.24,.394,21.12,1.24,.68)
 stand('m_bench',-4,.47,26.51,.96,pi)
 add('gate',0,.37,29.92,1.03).userData.action='platform'
 for(let [x,z,y,r] of [[-33,8,.56,8.6],[38.4,-5,3,8.95],[-31,-26,5,7.68],[25,-33,2,8.1],[0,-42,3,7]])land(x,y,z,r)
 stand('m_tunestudio',-36,.61,5,.89,.54)
 for(let i=0;i<3;i++){stand(seatNotes[i],-36+2.81*i,.617,8.26,.87,.25-i*.3);person(i+10,-35+2.8*i,.61,9.57,-i*.3,.93)}
 stand('spire',-38,.59,4,.78);stand('p_signal',-38,.61,12)
 stand('m_citruscafe',40.8,3.05,-8,.96,-.53)
 stand('canopy',39.4,3.05,-4,.94);stand('m_cafeseat',39.4,3.05,-4,.85)
 stand('m_bench',37.4,3.05,-1.47,.96,-1.1);person(16,40.7,3.05,-3.67,-1.1)
 stand('spire',44,3.05,-5.97,.66)
 add('liner',-33,12,-26,1.34,.25,'float')
 stand('m_airpost',-32,5.03,-29,.99,.42);stand('p_signal',-28,5.04,-26,.9)
 person(1,-31,5.059,-26.4,.43);person(17,-32.5,5.059,-25.4,1.66)
 stand('terrazzo',27,2.06,-36,1.16);stand('spire',22,2.06,-34,1.22)
 stand('office',0,3.04,-43,.81);stand('terrazzo',-3.1,3.04,-41,.66)
 land(-18,.48,23.9,3.63);stand('p_foot',-18,.51,23.9,.98)
 span([-10.48,.389,24.29],[-14.69,.518,24.1],.91);span([-20.3,.51,21.59],[-27.36,.609,14],.91)
 span([-33,.63,.2],[-31,5.07,-19],.81)
 land(21.15,1.68,20.68,3.82)
 span([10.64,.397,22.684],[17.74,1.695,21.221],.95)
 span([23.252,1.693,17.925],[33.69,3.043,1.82],.95)
 stand('p_signal',22.65,1.68,22.45,.72)
 span([28.89,2.05,-26.93],[34.67,3.03,-12.87]);span([18.7,2.065,-37],[6,3.032,-40],.71)
 for(let i=0;i<8;i++){let a=(i-3.5)*.46;person(i+19,11.96*sin(a),.057,-5+11.96*cos(a),a,.89)}
 add('ray',34,17,-24,1.22,-.21,'float',.13)
 outliers(1.11,48,6)
 }else if(d.id===MARKET){
 land(0,0,7,10.49);add('p_fountain',0,.055,7).userData.action='wreath'
 add('ribbon',0,-7,4,.737,.3,'ring',.071)
 for(let j of [-1,1]){
 stand('m_bench',j*4.83,.054,11.17,.96,-j*1.02)
 stand('p_foot',j*3.19,.045,14.85,1.06)
 stand('p_bed'+(j>0?2:0),j*5.052,.061,9.5,.81)
 person(j>0?17:1,j*3.96,.065,10.96,-.62*j)
 person(j>0?13:4,j*2.71,.06,13.35,-.84*j,.96)
 person(j>0?8:20,j*6.61,.068,7,-.22*j)
 }
 land(0,-1,27,7.46);add('p_arch',0,-1.001,26,1).userData.action='wreath'
 for(let k of [-1,1]){
 stand('p_bed'+(k===1?2:0),4.16*k,-.947,27.21,1.02)
 stand('p_bed1',5.27*k,-.947,25,.81)
 person(8+k,3*k,-.937,29.57,-.87*k)
 }
 span([0,0,16.83],[0,-.974,20.43],1.17)
 land(0,5,-38,12.96);add('landmark_4',0,5.04,-38,1.13)
 add('cascade',0,-.9,-38,.99)
 for(let i=0;i<8;i++){let a=(i-3.5)*.296;stand('p_bed'+i%3,10.48*sin(a),5.05,-38+10.48*cos(a),.69,a)}
 for(const [k,[x,y,z]] of parks.entries()){
 land(x,y,z,9.28)
 const tag=m=>{m.userData.action='pick';m.userData.flower=k;return m}
 tag(stand('p_stall'+k,x,y+.056,z-3.73,1))
 for(let j of [-1,1]){
 tag(stand('p_bed'+k,x+j*3.16,y+.056,z-.34,1.09))
 tag(stand('p_bed'+k,x+j*4.6,y+.053,z+1.41,.86))
 tag(stand('p_bed'+k,x+j*5.43,y+.059,z+3.36,.67))
 stand('p_foot',x+j*3.13,y+.047,z+5.16,1)
 person(9*k+(j>0?2:0),x+j*2.36,y+.063,z+1.41,-j*.593,1.1)
 }
 tag(stand('p_bed'+k,x,y+.063,z,.99))
 stand('m_watercan',x+.716,y+.06,z+.443,.97,.75)
 stand('m_tote',x-1.316,y+.067,z+.64,.87,-.34)
 tag(add('p_bee',x-2,y+3.45,z+1.05,.61,.31,'float',.22))
 const dx=-x,dz=7-z,l=Math.hypot(dx,dz)
 span([x+8.97*dx/l,y+.03,z+8.97*dz/l],[-9.95*dx/l,.044,7-9.95*dz/l],.97)
 // Approach the flower crown from both side balconies. The front beds fill the old ramp.
 for(let side of [-1,1]){
 let u=x+side*(k===1?11.2:7.1),v=z-(k===1?9.58:12.69),h=y+(k===1?1.04:.952)+(side===1?.09:0)
 if(k===0&&side===-1||k===2&&side===1)continue
 land(u,h,v,4.1)
 if(k===1)span([u+side*2.156,h+.03,v-1.716],[side*11.319,5.03,-35.105],.8)
 let aa=Math.atan2(u-x,v-z)
 span([x+8.86*sin(aa),y+.03,z+8.86*cos(aa)],[u-3.57*sin(aa),h+.036,v-3.57*cos(aa)],.66)
 // Keep the flower beds clear of the two entrances on each balcony.
 for(let i=-1;i<=1;i++){
  const [dx,dz,scale]=k===1?([[-1.96,-.99,.87],[-.225,.13,1.13],[1.334,1.091,.785]])[i+1]:[i*1.72,-Math.cos(i)*.62,i?1:1.38]
  tag(stand('p_bed'+k,u+(k===1?side*dx:dx),h+.038,v+dz,scale))
 }
 }
 }
 land(-35.15,3.62,-17.82,6.66);stand('m_airpost',-35,3.636,-19,.96,.234)
 person(3,-35.77,3.64,-16,.69);stand('m_parcel',-33,3.638,-16)
 span([-28.55,2.02,-12.04],[-30.862,3.64,-13.341],.8)
 land(34,1,7,6.57);stand('canopy',36,1.032,4.83,1.1);stand('m_cafeseat',36,1.052,4.83,.98)
 stand('m_bench',32,1.049,6,.96,1.2);person(29,34,1.055,4,.35)
 span([28.12,1.04,.51],[29.77,1.06,3.06],.75)
 landing(36,7,-21,6.24,'terrazzo',-.43);landing(-21,7.64,-36,5.65,'spire')
 span([14.367,4.14,-26.719],[30.482,7,-23.312],.82)
 span([-17.27,3.058,-21.24],[-19.961,7.64,-30.831],.84)
 for(let j of [-1,1]){for(let i=0;i<4;i++){
 let x=j*(13+j*1.9+i*.99),z=11+4.68*i,h=2.81+2.4*sin(i*2.18)
 land(x,h,z,2.1).userData.outlying=true;stand('p_bed'+((i+1)%3),x,h+.047,z,1.54)
 }}
 add('liner',-31,18,-29,1.09,.341,'float');outliers(.56,52,6)
 }else if(d.id===HALL){
 land(0,1.03,4,12.42);add('stage',0,1.056,4,[2.195,1.099,2.195])
 add('p_bowl',0,0,4)
 land(0,3,-17,12.97);add('landmark_5',0,3.036,-17,1.112)
 add('p_pavilion',0,2.83,-17,1.09)
 add('ribbon',0,-3.66,4,1.04,0,'ring')
 add('prism',0,-10.9,4,1.58,.34,'float')
 for(let i=0;i<5;i++){
 const a=(i-2)*.643,x=5.65*sin(a),z=4-5.65*cos(a)
 // Put the musician behind the instrument on the flat soundboard.
 // The gilded perimeter is too narrow to support both shoes.
 const y=1.056+1.099*.455-.002
 let pad=add('p_disc'+i,x,y,z,1,-a);pad.userData.note=i
 stand(seatNotes[i],x-.245*sin(a),y+.33,z+.245*cos(a),1.175,-a)
 // Seat the instrument shadow on the soundboard, inside its bevel.
 root.children.at(-1).scale.multiply(new T.Vector3(.854,1,.82))
 person(4+i,x+.704*sin(a),y+.333,z-.704*cos(a),-a,.878)
 }
 for(let tier=0;tier<4;tier++){
 let r=13.06+2.91*tier,y=1.751+.758*tier
 for(let k of [-1,1])for(let j=0;j<16;j++){
 if((tier*5+j*3+(k+1)*2)%9===0||j===10)continue
 let a=(j+.5)*.1413+.147
 if(a>1.43&&a<1.73)continue
 // Leave room for the longest pair of shoes when a spectator turns
 // round to greet a passing visitor, including on the upper terrace.
 const t=a*k,rad=r-.332
 person((tier*11+j*7+(k+1)*2+1)%30,rad*sin(t),y,4+rad*cos(t),pi+t,.84+(j%3)*.052)
 }
 }
 for(let j of [-1,1]){
 landing(23*j,7,-26,5.1,'spire');landing(j*12.46,9,-34,5.82,'terrazzo')
 add('cascade',23*j,3.9,-26,.57)
 for(let i=0;i<4;i++)add('p_quaver',(13+i*3.97)*j,7+i*2.62,-2-i*4,1.24+j*.23,-j*.44,'float',j*(.08+i*.104))
 }
 land(0,2.5,34.1,7.4);add('p_keys',0,0,26.71,1);stand('p_foot',3.3,2.56,34.09,1.46);stand('p_foot',-3.3,2.56,34.09,1.46)
 for(let j=0;j<3;j++){let x=(j-1)*3;person(28-j,x,2.559,36.97,pi,.98)}
 land(35,2.5,5,8.01);stand('m_bench',34.06,2.538,4.226,1.1)
 stand('palm',37,2.56,2.28,.85);stand('palm',38.9,2.56,4,.66);stand('p_foot',31,2.56,3.2,1.06)
 stand('m_treepot',31.8,2.56,4.23,.95);person(25,36.4,2.56,5.48,-1.21)
 land(-34,3,4,8.56);stand('m_tunestudio',-34,3.05,.53,.99);stand('m_harp',-36.11,3.048,4.21,.94,.44)
 stand('m_marimba',-31.61,3.036,4.31,.98,-.78);person(8,-33,3.08,3.34,-.444)
 span([22.608,4.285,4],[27.779,2.54,4.538],1.11);span([-22.618,4.285,4],[-26.026,3.045,4],1.08)
 for(let s of [-1,1]){
  span([s*32.24,s>0?2.5:3,s>0?-1.866:-3.3],[s*24.65,7,-21.717],.91)
  span([s*18.748,7,-24.185],[s*11.196,3.04,-21.712],.94)
  span([s*19.64,7,-28.768],[s*16.809,9,-30.77],.88)
 }
 add('ray',-29,16.44,-21,1.51,.553,'float',-.209)
 outliers(.15,53,4)
 }
 root.name=d.name;root.updateMatrixWorld(true);return root
}

export function wreath(city,lib,colors){
 const key=colors.join('-')
 if(city.userData.wreath===key)return
 city.userData.wreath=key
 for(let m of [...city.children])if(m.userData.woven)city.remove(m)
 if(!colors.length)return
 const count=18
 for(let i=0;i<count;i++){
 let a=i*tau/count;if(cos(a)<-.36)continue;let k=colors[i%colors.length],petal=lib['p_bloom'+k].clone()
 petal.position.set(3.875*sin(a),3.289+3.875*cos(a),26.54+.041*cos(a*6))
 petal.scale.setScalar(i%2?.481:.632)
 petal.rotation.set(.053*cos(a),.126*sin(a),-a+.13*cos(i*4.9))
 petal.userData.woven=true;petal.userData.action='wreath'
 city.add(petal)
 }
 city.updateMatrixWorld(true)
}
