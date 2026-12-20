import {works} from './workshops.mjs'
import {hasGame,newTerrain} from './chapters.mjs'
import {addTokens,harbor} from './harbor.mjs'
import {promenade} from './itineraries.mjs'
import {opening,featured} from './places.mjs'
import {craftBook} from './craft.mjs'
import {township} from './townships.mjs'
import * as T from 'three'
import {outerWalk} from './outer-walk.mjs'
import {standOnDeck} from './footing.mjs'
import {pack,town,views} from './world.mjs'
import {C,group,box,cyl,ball,plate,rod,rim,place,curve,arc,tau,sin,cos,pi} from './structures.mjs'
const {nav,ink,white,teal,blue,red,coral,pink,gold,lemon,mint,plum,green,ice,orange}=C
export const themes=[
 ['風車港','風の回廊',0xff6041,0xffb42d],['天文台','星の軌道',0x6745dd,0x18bde6],['果樹園','空の果実',0x009979,0xe7cc00],['水灯台','潮の灯',0x0879cf,0x0cd2c3],['花市場','花の大時計',0xf43883,0xff9869],['音楽堂','大きな竪琴',0xdf5232,0xffc923],['図書の塔','空の書庫',0x2b54b9,0xf96553],['環状駅','空の列車',0x0b939e,0x76cb44],['水晶街','光の結晶',0x8651da,0xfa77bb],['帆船港','星渡りの船',0xf48619,0x2b96ea]]
const adjectives='陽だまり 夜明け 星降り 南風 若葉 雲間 初雪 朝凪 木漏れ日 夏至 銀河 日和 夕映え 凪待ち 青空 雨上がり 彗星 風見 玉響 夕月 春風 玲瓏 満月 青嵐 白波 潮騒 山吹 ひばり 流星 藤色 天の川 露草 森影 宵待ち そよ風 水鏡 ひまわり 遠雷 茜 日輪 澄空 七色 薄明 星屑 青葉 かげろう 波音 金糸 紅葉 彼方'.split(' ')
const v=(...x)=>new T.Vector3(...x),rot=v(0,1,0)
export const fmt=i=>String(i+1).padStart(3,'0')
export function rng(i){let a=(i+1)*8387;return ()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296}}
export const districts=Array.from({length:500},(_,id)=>{
 let n=rng(id),a=id*2.39996322973,r=142*Math.sqrt(id),kind=(id*7)%10,zone=Math.floor(id/10)
 let center=v(Math.cos(a)*r,id?(Math.sin(a*2.2)*103+(n()-.5)*94)*(1-Math.exp(-id*.16)):0,Math.sin(a)*r)
 return {id,kind,zone,center,yaw:id?n()*tau:0,scale:id?.91+n()*.185:1,name:id?adjectives[zone]+'の'+themes[kind][0]:'風待ち広場',accent:themes[kind][2],second:themes[kind][3],height:.86+n()*.52}
})
export function neighbors(d,n=5){return districts.filter(k=>k!==d).map(other=>({d:other,distance:other.center.distanceTo(d.center)})).sort((a,b)=>a.distance-b.distance).slice(0,n)}
export const point=(d,p)=>v(...p).multiplyScalar(d.scale).applyAxisAngle(rot,d.yaw).add(d.center)
export const station=(d,k=0)=>{
 if(d.id===0&&k===3)return ['合奏広場',[22.05,4.99,17.28],[24.15,3.11,8.31],56,'手前の風見を押すと右へ回ります。見本の向きにそろえよう。']
 if(opening[d.id]?.[k]){let [n,a,b,f,h]=opening[d.id][k];return [n,point(d,a).toArray(),point(d,b).toArray(),f,h]}
 if(newTerrain(d.id)){let [n,a,b,f,h]=promenade(d,k);return [n,point(d,a).toArray(),point(d,b).toArray(),f,h]}
 let [n,from,to,f,desc]=views[k]
 if(k===0&&d.kind!==0){from=[15,21,89];to=[0,10,-7];f=41}
 if(k===1){n=themes[d.kind][1];from=[13,16,27];to=[0,d.kind?4+11*d.height:14,-11];f=54;desc=d.name+'の目印。外側の小島へも飛んで行ける。'}
 if(!k)desc=themes[d.kind][1]+'から見渡す、'+d.name+'の街並み。'
 if(k===5)desc='門の先に見えるのは「'+themes[d.kind][1]+'」。W キーで前へ進めます。'
 if(k===10)desc='桟橋を渡って港の市へ。郵便局は五つの店の中にあります。'
 return [n,point(d,from).toArray(),point(d,to).toArray(),f,desc]}
export function monument(kind){
 const joint=(parent,name,i,x=0,y=0,z=0)=>{
  const j=place(parent,group(),x,y,z);j.userData.joint={name,i};return j
 }
 const g=group(),[,name,A,B]=themes[kind]
 function ring(r,y,c,w=.12){rim(g,c,0,y,0,r,w,false,56)}
 const round=(N,r,y,fn)=>{for(let i=0;i<N;i++){let a=tau*i/N;fn(place(g,group(),sin(a)*r,y,cos(a)*r,a),i)}}
 for(let k=0;k<3;k++){let r=9.4-.57*k;cyl(g,k===1?A:white,0,k*.61+.31,0,r-.31,r,.62,48);ring(r-.26,.61*k+.55,k===2?B:nav)}
 round(24,8.24,1.86,(q,i)=>{cyl(q,i%4?white:B,0,.69,0,.134,.19,1.37,8);ball(q,A,0,1.42,0,.22,.26,.22,8)})
 ring(8.28,3.18,nav,.065)
 if(kind===1){
 cyl(g,nav,0,6,0,1.75,4.22,9.1);for(let j=0;j<5;j++)ring(3.73-.47*j,3.44+1.73*j,j%2?B:white,.23)
 ball(g,B,0,14,0,4.72,4.72,4.72,36);for(let j=-3;j<=3;j++)ring(Math.sqrt(4.75**2-j**2),14+j,white,.049)
 for(let i=0;i<4;i++){let p=place(joint(g,'armillary',i,0,14,0),group(),0,0,0,.58*i,.32*i,.58+i*.54)
 rim(p,i%2?gold:A,0,0,0,7+i*.97,.144,true,80);ball(p,i%2?A:orange,0,7+i*.97,0,.81)}
 }else if(kind===2){
 cyl(g,0xb06c32,0,7,0,.81,2.04,12,14)
 for(let i=0;i<15;i++){let a=i*2.4,r=7-i*.36,h=10+i*.78,x=r*sin(a),z=r*cos(a)
 rod(g,0x8b5631,[0,4+i*.55,0],[x,h,z],.62,.39)
 const branch=joint(g,'branch',i,x,h,z)
 ball(branch,[teal,green,A,0x8ed343][i%4],0,0,0,3.55,2.91,3.55,22)
 for(let j=0;j<4;j++)ball(branch,j%2?orange:lemon,2.79*sin(j*pi/2),-1.19,2.79*cos(j*pi/2),.65,.74,.65,12)}
 ring(8.91,8,gold)
 }else if(kind===3){
 for(let k=0;k<7;k++){let r=4.63-k*.425;cyl(g,k%2?A:white,0,3.28+k*2.86,0,r-.425,r,2.86,36)}
 for(let h of [7.6,13.32,19.06,21.94])ring(5.5-h*.147,h,B,.19)
 cyl(g,nav,0,22,0,4,4,.46);cyl(g,lemon,0,23.92,0,2.39,2.39,3.46)
 round(10,2.62,22,q=>box(q,ink,0,1.94,0,.19,3.84,.19))
 const fresnel=joint(g,'lantern',0,0,23.92,0)
 ball(fresnel,white,0,0,2.47,1.15,1.15,.49,16)
 rim(fresnel,gold,0,0,2.49,1.15,.18,true,22)
 cyl(g,red,0,27.04,0,.4,3.81,3.32);ball(g,gold,0,28.84,0,.61)
 round(8,7.12,2,(q,i)=>{curve(q,B,[[0,0,0],[0,5.32,1.3],[0,9.7,0],[0,12.68,-4]],.117);ball(q,white,0,6,1.26,.42)})
 }else if(kind===4){
 for(let j=0;j<4;j++){
 let p=place(g,group(),j?7*sin(j*2.4):0,j?8.3:15,j?5*cos(j*2.4):0,(j-2)*.32)
 if(j)p.scale.setScalar(.55)
 cyl(p,teal,0,-6.3,0,.54,.95,13,12)
 const petals=joint(p,'petal',j)
 for(let k=0;k<12;k++){let a=pi*k/6
 let pet=ball(petals,k%2?A:B,5*sin(a),5*cos(a),0,1.53,3.82,.92,18);pet.rotation.z=-a}
 ball(p,lemon,0,0,0,3.91,3.91,1.22,24);rim(p,white,0,0,1.23,3.28,.27,true)
 for(let i=0;i<12;i++)ball(p,nav,2.82*sin(i*pi/6),2.82*cos(i*pi/6),1.31,.137)
 rod(joint(p,'minute',j),ink,[0,0,1.29],[1,2.31,1.29],.1);rod(joint(p,'hour',j),ink,[0,0,1.36],[-1.56,.51,1.36],.16)}
 }else if(kind===5){
 curve(g,A,[[-7,2,0],[-8,15,0],[-5,23,0],[1,19,0],[7,17,0]],1.28)
 rod(g,B,[7,2,0],[7,17,0],1.1);rod(g,nav,[-7,3,0],[7,3,0],1.18)
 for(let i=0;i<20;i++){let x=-6.4+.66*i;rod(g,i%3?gold:teal,[x,3.22,0],[x,18+4.6*(1-i/19)+1.32*sin(i*.25),0],.089);ball(joint(g,'harp',i,x,10+3.49*sin(i*.47),0),white,0,0,0,.295)}
 for(let j of [-1,1])for(let k=0;k<6;k++){let x=j*(7.55-k*.74);cyl(g,j>0?B:teal,x,3.63+.47*k,3.15,.32,.32,4+k*.85);rim(g,white,x,5.66+k*.895,3.15,.33,.063,false,16)}
 }else if(kind===6){
 for(let i=0;i<10;i++){let h=i*1.87+2.91,wide=8-i*.38,q=place(joint(g,'folio',i,0,h,0),group(),0,0,0,.412*i)
 box(q,white,0,0,0,wide*2,1.47,wide*1.25);for(let j of [-1,1])box(q,[A,B,teal,orange][i%4],0,.799*j,0,wide*2+.3,.199,wide*1.25+.31)
 box(q,[A,B,teal,orange][i%4],0,0,.626*wide,wide*2,1.63,.29)
 for(let j of [-1,1])box(q,gold,j*(wide-.48),0,.626*wide+.17,.19,1.55,.087);box(q,white,0,.01,.626*wide+.19,wide*.89,.22,.079)}
 cyl(g,gold,0,21.72,0,.13,.19,3.92);plate(g,B,[[0,23.5],[5,22.7],[0,21.7]],0)
 }else if(kind===7){
 cyl(g,white,0,7.12,0,3.39,5,11);round(12,4.15,2,q=>{box(q,nav,0,5,0,.67,10,.36)})
 for(let k=0;k<3;k++){let p=place(g,group(),0,5.45+k*5.25,0,k*.8,0,.31)
 rim(p,nav,0,0,0,9,.36);rim(p,B,0,.33,0,9,.23)
 const cars=joint(p,'rail',k)
 for(let i=0;i<9;i++){let q=place(cars,group(),9*sin(i*.255),1.23,9*cos(i*.255),i*.255)
 box(q,i===0?red:A,0,0,0,2.19,1.55,1.78);box(q,white,0,.76,0,2.2,.2,1.88);box(q,ice,0,.14,.91,1.85,.7,.09)}}
 cyl(g,A,0,17.8,0,.21,4,9,16);ball(g,orange,0,22.52,0,.81)
 }else if(kind===8){
 for(let i=0;i<13;i++){let q=place(g,group(),0,1.92,0,i*2.4,0,i===0?0:.11+i*.039),h=i===0?22:8+(i*7%11)
 cyl(q,[A,B,teal,blue][i%4],0,h*.51,0,1.8,1.39,h,6);cyl(q,i%2?mint:ice,0,h+2.1,0,0,1.8,4.13,6)
 rim(q,white,0,h,0,1.79,.092,false,6)}
 // Keep the moving crystal rings above the central terrace at full tilt.
 for(let i=0;i<3;i++)rim(joint(g,'prism',i,0,13+i*2.12,0),i%2?B:gold,0,0,0,11.5,.128).rotation.x=.41+i*.21
 }else if(kind===9){
 const hull=place(joint(g,'sails',0,0,5,0),group(),0,-5,0)
 ball(hull,A,0,5,0,11.48,3.24,4.8,28);box(hull,white,0,6.8,0,19.34,1.49,8.15)
 for(let j of [-1,1]){for(let k=0;k<8;k++)ball(hull,B,k*2.2-7.7,6.92,j*4.12,.48,.48,.19)
 let p=place(hull,group(),j*4,7.45,0)
 cyl(p,nav,0,8,0,.12,.26,16.3);plate(p,j<0?B:orange,[[.39,2.02],[.39,14.85],[7.71,2.02]],-.12,.18)
 plate(p,j<0?ice:lemon,[[-.41,1.21],[-.41,13],[-6.36,1.21]],.23,.19);plate(p,red,[[0,14.6],[0,16.4],[3.18,15.8]],0,.09)}
 }
 return g
}
export function prepare(lib){
 for(let i=1;i<10;i++){let id='landmark_'+i;lib[id]=pack({id,category:'地区の目印',name:themes[i][1],make:()=>monument(i)})}
 for(let item of [...craftBook,...works])lib[item.id]=pack(item)
 return town(lib)
}
const specials=new Set(['organ','rose','schooner'])
export function localCity(lib,base,d){return standOnDeck(outerWalk(buildTown(lib,base,d),lib,d),d.id)}
function buildTown(lib,base,d){
 if(featured(d))return township(lib,base,d,pack)
 if(newTerrain(d.id))return harbor(lib,base,d,pack)
 const city=group(),rand=rng(d.id+150)
 const copy=(m,id=m.name)=>{let obj=(m.userData.branch?m:lib[id]||m).clone()
 obj.position.copy(m.position);obj.rotation.copy(m.rotation);obj.scale.copy(m.scale)
 if(m.userData.motion)obj.userData.motion=m.userData.motion
 if(m.userData.outlying)obj.userData.outlying=true
 city.add(obj);return obj}
 for(let m of base.children){
 if(m.userData.legacySky||m.name==='meridian'||(d.kind&&specials.has(m.name)))continue
 if(d.kind&&m.name==='terrazzo'&&m.position.y===4.16)continue
 let o=copy(m,(m.name.startsWith('r_')&&d.id)?'r_'+String((Number(m.name.slice(2))-1+d.id*11)%30+1).padStart(2,'0'):m.name)
 if(!d.id)continue
 if(m.name==='aerostat'||m.name==='kite'||m.name==='glider'){
 o.position.y+=rand()*14-6;o.rotation.y+=rand()*tau;o.position.x+=rand()*6-3}
 if(m.name==='liner'&&m.userData.motion==='float'){o.position.y+=8*rand();o.rotation.y=rand()*pi}
 if(m.name==='ribbon'){o.rotation.z=(rand()-.5)*.22;o.scale.x=1+rand()*.15}
 if(m.name==='spire')o.scale.y*=.72+rand()*.71
 if(m.name==='seeds')o.rotation.z=(rand()-.5)*.45
 }
 if(d.kind){let core=lib['landmark_'+d.kind].clone();core.position.set(0,4.18,-12);core.scale.y=d.height;core.rotation.y=(rand()-.5)*.67;city.add(core)}
 if(d.id){
 // Change the order of the market fronts without moving sidewalks or benches.
 let stalls=city.children.filter(m=>['m_leafbook','m_citruscafe','m_tunestudio','m_ribbonwear','m_airpost'].includes(m.name)&&m.position.y<0)
 let slots=stalls.map(m=>[m.position.clone(),m.rotation.clone()])
 for(let m of stalls){let [p,r]=slots.splice(Math.floor(rand()*slots.length),1)[0];m.position.copy(p);m.rotation.copy(r)}

 }
 if(d.id===0)addTokens(lib,city,d,pack)
 city.name=d.name;city.updateMatrixWorld(true);return city
}
export function placeCity(city,d){
 city.position.copy(d.center);city.rotation.y=d.yaw;city.scale.setScalar(d.scale);city.updateMatrixWorld(true);return city
}
export function closest(p){let smallest=Infinity,choice
 for(let d of districts){let dist=p.distanceToSquared(d.center);if(dist<smallest){smallest=dist;choice=d}}
 return choice}
// Free flight only. Keep the current district near the border so that a visit
// to its own outer platforms does not move the visitor to another chat room.
export function flightDistrict(current,p){
 const candidate=closest(p)
 if(candidate===current)return current
 const distance=p.distanceTo(candidate.center)
 return distance<114&&distance+30<p.distanceTo(current.center)?candidate:current
}
