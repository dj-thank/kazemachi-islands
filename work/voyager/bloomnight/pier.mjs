// Station frame in metres. These are the exact limits of the rails and stalls.
// Eye positions and route endpoints use the same source as the builders.
import {roomFloor,roomSolids,inStudio,CX,CZ} from './glass-front.mjs'
import {pathName,lastDeck,widthAt,along} from './route.mjs'
export const counterPoint={x:3.154,z:44.929}
export const stalls=[
 ['shell','花火工房','花火を仕立てる',1,47.3,0xed6049],
 ['fish','星魚すくい','星魚をすくう',-1,47.3,0x139693],
 ['music','風鈴楽団','風鈴を鳴らす',1,53.25,0x0e8d86],
 ['ice','蜜氷茶屋','かき氷を作る',-1,53.25,0xe27189],
 ['post','渡り便','灯を運ぶ',1,59.2,0x7155b9],
 ['lantern','灯籠屋','灯籠を流す',-1,59.2,0xe48328]
].map(([id,title,verb,side,z,color])=>({id,title,verb,side,z,color,x:side*9.91}))
export const seats=[...stalls.map(s=>({...s,u:5.75*s.side,v:s.z,yaw:Math.PI*.5*s.side,pitch:-.07})),
 {id:'show',title:'見晴らし桟橋',verb:'花火を眺める',u:5.15,v:60.36,yaw:Math.PI,pitch:.29,x:5.74,z:62.07},
 {id:'ride',title:'宵の観覧車',verb:'観覧車に乗る',u:-5.56,v:60.65,yaw:-2.9,pitch:.235,x:-6,z:62.28},
 {id:'glass',title:'星の温室',verb:'星の温室で作る',u:CX,v:CZ-3.87,yaw:Math.PI,pitch:-.008,x:CX,z:CZ},
 {id:'light',title:'星の踊り場',verb:'夜市の案内を開く',u:0,v:40.41,yaw:Math.PI,pitch:.156,x:0,z:43.18},
 {id:'gate',title:'そらいろ線',verb:'駅の案内を見る',u:0,v:36.8,yaw:0,pitch:-.14,x:0,z:35}]
export const standFor=k=>seats.find(s=>s.id===k)
export function point(q,id){
 const s=standFor(id)
 if(!s)return null
 return {...q.at(s.u,s.v,.0255),yaw:s.yaw-q.a,pitch:s.pitch}
}
export function marketFloor(q,u,v,prior){
 const x=Math.abs(u)
 if(prior!=null&&Math.abs(q.y-prior)>.65)return null
 if((u-counterPoint.x)**2+(v-counterPoint.z)**2<1.146)return null
 if(roomFloor(u,v))return q.y+.0255
 if(v<=38.82)return x<4.8?q.y+.0255:null
 if(v<44.18)return x<=2.09?q.y+.0255:null
 if(v>=62.5){
  let w=widthAt(q.id+1,v)
  if(!w||x>w)return null
  const z=lastDeck(q.id+1)-v
  if(z<1.86&&x>3.47||x>5.23&&z<5.76||(x-4.51)**2+(z-3.63)**2<1.42||(u-4.661)**2+(z-1.146)**2<2.17)return null
  return q.y+.0255
 }
 if(x>12.5||v>62.08&&x>2.89)return null
 if(x>7.13)return null
 if(v>61.42&&Math.abs(x-6)<1.37)return null
 if(v>61.48&&Math.abs(u-5.74)<.98)return null
 return q.y+.0255
}
export function marketSolids(box,q){
 roomSolids(box)
 box(counterPoint.x,counterPoint.z,0,1.79,1.79,2.26)
 box(0,41.9,-1.14,5.07,5.47,1.165)
 box(0,53.18,-2.87,26,19.51,2.895)
 for(let s of stalls){
  box(s.x,s.z,-.04,4.61,5.48,4.29)
  box(s.side*7.58,s.z,2.57,1.21,5.46,1.07)
 }
 for(let i of [-1,1]){
  box(2.39*i,43.41,0,.33,.33,4.35)
  box(4.85*i,39.17,0,4.87,.16,1.22)
 }
 box(0,43.42,3.28,5.84,.65,1.13)
 box(5.74,62.19,0,1.49,1.04,1.1)
 const end=lastDeck(q.id+1)
 box(0,(62.65+end)*.5,-1.39,6.64,end-62.65,1.415)
 box(0,end-5.6,-1.98,12.68,11.2,2.005)
 box(-6,62,0,1.48,.89,2.6)
 box(-18,66.26,-2.66,13.578,11.846,2.69)
 // Diagonal strips along the moving wheel, as narrow as a single cabin.
 for(let i=-5;i<=5;i++)box(-18-1.35*i,66.26-1.448*i,0,4.21,4.35,12.14+Math.sqrt(129-3.91*i*i))
}
export function stallAt(u,v,t){
 if(inStudio(u,v))return '星の温室'
 if(v>62.3)return pathName(t,v)
 if(v<44)return '宵待ち橋'
 if(v>60.6)return '見晴らし桟橋'
 if(Math.abs(u)>4.42){
  const k=stalls.find(s=>s.side*u>0&&Math.abs(v-s.z)<2.65)
  if(k)return k.title
 }
 return '空に咲く夜市'
}
export function localAim(q,p){
 if(Math.abs(q.y-p.floor)>.65)return
 const {u,v}=q.uv(p.x,p.z)
 if(v<38.95)return
 if(inStudio(u,v))return {label:u<17?'星の温室へ':'星の温室で作る',night:u<17?'glass-way':'glass'}
 if(v>=62.7){const a=along(q.id+1,v);return a?{label:a.verb,night:'act-'+a.id}:null}
 const a=q.a+p.yaw,c=Math.cos(a),s=Math.sin(a)
 for(let row of seats){
  if(row.id==='gate')continue
  const x=(row.side?row.side*7.48:row.x)-u,z=row.z-v,d=Math.hypot(x,z)
  if(d<(row.side?4.48:row.id==='light'?3.05:3.56)&&((x*s-z*c)/d>.37||d<1.45||row.id==='light'&&v<44.4))return {label:row.verb,night:row.id}
 }
 if(v>=44&&Math.abs(u)<=4.1&&v<59.6)return {label:'夜市の案内を開く',night:'light'}
}

