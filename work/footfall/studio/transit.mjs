// Continuous rail curves. The same distance table drives the viaduct, cars and glTF sample tracks.
import {C,group,box,rod,cos,sin,tau} from './structures.mjs'
const {ice,white,nav,gold,red,blue,teal,green}=C
export const railIds=[11,21,31,41]
export const railKey=id=>'h_line'+id
const tables=[]
function route(id,a){
 if(id===11)return [22.57*sin(a),8.274+1.41*sin(2*a),-9+18.06*cos(a)]
 if(id===21)return [23.92*sin(a),9.53+3.16*cos(a),-29.2+10.92*sin(2*a)]
 if(id===31)return [23.44*sin(a)+1.77*cos(2*a),7.59+1.85*cos(a+.41),-9+17.15*cos(a)]
 let r=19.82+1.52*sin(4*a-.3)
 return [r*sin(a),6.86+1.72*cos(3*a),-9+r*cos(a)]
}
function table(id){
 const path=[],dist=[0],N=1024
 for(let i=0;i<=N;i++){
 let p=route(id,i*tau/N);path.push(p)
 if(i){let q=path[i-1];dist.push(dist[i-1]+Math.hypot(...p.map((v,j)=>v-q[j])))}
 }
 const length=dist[N]
 const point=(s)=>{
 s=(s%length+length)%length
 let a=0,b=N
 while(a+1<b){let mid=(a+b)>>1;if(dist[mid]>s)b=mid;else a=mid}
 let mix=(s-dist[a])/(dist[b]-dist[a])
 return path[a].map((v,j)=>v+(path[b][j]-v)*mix)
 }
 return {length,point}
}
export function linePoint(id,distance,frac=false){
 let {length,point}=tables[id]??=table(id),s=frac?length*distance:distance
 let p=point(s),a=point(s-1.01),b=point(s+1.01),[u,v,w]=a.map((x,i)=>b[i]-x)
 return [...p,Math.atan2(-w,u),Math.atan2(v,Math.hypot(u,w))]
}
export function localTrain(m,t){
 const {route:id,car,phase}=m.userData,{length}=tables[id]??=table(id)
 const [x,y,z,r,b]=linePoint(id,length*(t/24+phase)-([21,41].includes(id)?4.72:4.35)*car)
 return [x,y+.998,z,r+(car===2?Math.PI:0),b*(car===2?-1:1)]
}
export function rails(id){
 let g=group(),{length}=tables[id]??=table(id),N=Math.ceil(length/.95),tint=[red,blue,teal,green][railIds.indexOf(id)]
 for(let j=0;j<N;j++){
 const [x,y,z,r,b]=linePoint(id,j/N,true)
 const nod=(c,offset,h,w,l)=>box(g,c,x+sin(r)*offset,y+h,z+cos(r)*offset,length/N*1.095,w,l,r,b)
 nod(white,0,-.43,.39,2.57);nod(tint,0,-.78,.34,2.11)
 for(let s of [-1,1]){nod(nav,.58*s,-.067,.134,.127);nod(gold,1.28*s,-.281,.14,.098)}
 if(j%3===0)box(g,ice,x,y-.17,z,.27,.115,2.83,r,b)
 if(j%14===0){
 rod(g,ice,[x,y-2.01,z],[x,y-.91,z],.21,.91,7)
 rod(g,tint,[x,y-2.61,z],[x,y-2.01,z],.16,.23,7)
 }
 }
 return g
}
export const lineModels=railIds.map((id,k)=>({id:railKey(id),name:['郵便の周回線','流星の交差線','渚の快速線','蔦の巡回線'][k],category:'鉄道',make:()=>rails(id)}))

