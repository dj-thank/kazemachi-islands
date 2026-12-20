// The shared night flower and seal from the photoplay. The stand is stepped
// into the recessed pavement. The top stops short of the counter.
import {nightBloom,bouquet} from '../night/garden.mjs'
import {T,built,group,seal,gold,gilt,wood,teal,soft} from '../night/art.mjs'
export function dawnFlower(parent){
 const g=group(parent,-5.179,-.0005,19.761)
 g.name='細雨横丁の青い花'
 g.rotation.y=Math.PI/2
 const base=built(g,b=>{
  b.cyl(wood,0,.073,0,.133,.144,.146,26)
  b.cyl(wood,0,.207,0,.231,.142,.136,23)
  b.ring(gold,.195,.212,.016,32)
  b.in(0,.269,.003,0,()=>{
   b.cyl(teal,0,.118,0,.166,.1,.23,31);b.ring(gold,.165,.208,.012,32);b.ring(gilt,.114,.037,.014,27)
   b.cyl(0x492439,0,.236,0,.15,.15,.012,26);seal(b,0,.121,.142,.049)
  },0,0,1.21)
  for(let i=0;i<3;i++)for(const s of [-1,1]){
   const size=.64+.068*Math.cos(i*3.1415)
   bouquet(b,(i*.385+.529)*s,.002,.005,size,22+7*i+(s+1)*2,false)
  }
 },{},'共通の星の印と鉢台')
 soft(g,0x352234,0,.006,0,.165,.14,.47)
 const stem=nightBloom(g,0x5197e2,1.45)
 stem.flower.position.set(0,.803,.017);stem.flower.scale.setScalar(.732)
 const light=g.children.filter(o=>o.isSprite)
 function tick(t,seconds,mode,state,reduced){
  const a=seconds/60
  const natural=Math.min(1,Math.max(0,Math.abs(720-a)/44-8.7))
  const night=mode===0&&a>=299&&a<315
  const goal=state==='hurt'?.24:state==='complete'?.967:state==='agree'||state==='passed'?.869:.767
  const n=night?goal:.049+natural*.887
  const last=g.userData.last,nw=g.userData.last=t
  const f=g.userData.open??n
  const openness=g.userData.open=reduced||last==null?n:f+(n-f)*(1-Math.exp(-Math.min(.25,Math.max(0,nw-last))*1.548))
  stem.tick(reduced?0:t,openness)
 }
 return {g,base,tick,dispose(){
  g.traverse(o=>{if(o.isMesh)o.geometry.dispose();if(o.isMesh||o.isSprite)o.material.dispose()})
  g.removeFromParent()
 }}
}
