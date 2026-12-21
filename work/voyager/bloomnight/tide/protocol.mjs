// Only these small integers cross the water. Text is separate and requires an explicit send.
export const apiRoot='/api/tide/', limit=16, presets=['courier','cloud','star','fumi','kohaku']
export const motion={still:0,walk:1,jump:2,flight:3,rail:4}
export const signals=['','wave','dance','light','bow']
export const int=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi
export const isTown=t=>int(t,0,500)
export const validTicket=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
// [town, x cm, feet cm, z cm, yaw in hundredths, locomotion, costume, RGB, greeting]
export function validPose(a){
  return Array.isArray(a)&&a.length===9&&isTown(a[0])&&int(a[1],-256000,256000)&&int(a[2],-200000,200000)&&
   int(a[3],-256000,256000)&&int(a[4],-315,315)&&int(a[5],0,4)&&int(a[6],0,presets.length-1)&&int(a[7],0,0xffffff)&&int(a[8],0,signals.length-1)
}
export function packPose(t,p,mode,skin,signal=0){
 const cm=n=>Math.round(100*clamp(n,-2000,2000))
 return [t,cm(p.x),cm(p.floor+(p.jump||0)),cm(p.z),Math.round(100*Math.atan2(Math.sin(p.yaw),Math.cos(p.yaw))),mode,Math.max(0,presets.indexOf(skin.preset)),parseInt(skin.color.slice(1),16),signal]
}
// Optional motion samples, oldest first. Absolute local coordinates are quantized to centimetres.
// Times are offsets from the latest pose. No images, names or arbitrary JSON enter a snapshot.
export function validTrail(t){
 if(!Array.isArray(t)||t.length>17)return false
 let before=-13000
 for(const a of t){
  if(!Array.isArray(a)||a.length!==6||!int(a[0],-12000,-1)||a[0]<=before||!int(a[1],-256000,256000)||
    !int(a[2],-200000,200000)||!int(a[3],-256000,256000)||!int(a[4],-315,315)||!int(a[5],0,4))return false
  before=a[0]
 }
 return true
}
export const viewProfile=a=>({preset:presets[a[6]],color:'#'+a[7].toString(16).padStart(6,'0')})
export function cleanResume(q){
 if(!q||!isTown(q.t)||!int(q.at,1,9999999999999))return null
 const a=q.p
 const p=Array.isArray(a)&&a.length===5&&a.every(Number.isFinite)&&a.slice(0,3).every(n=>Math.abs(n)<=2500)&&Math.abs(a[3])<6.29&&Math.abs(a[4])<=1.49?a.map(n=>Math.round(n*1000)/1000):null
 return {t:q.t,p,at:q.at}
}
const ids=(list,max=501)=>Array.isArray(list)?[...new Set(list.filter(isTown))].slice(-max):[]
export function cleanJournal(input){
 if(!input||input.v!==1||typeof input!=='object'||Array.isArray(input))return null
 const last=cleanResume(input.last)
 const marks=Array.isArray(input.marks)?input.marks.filter(x=>Array.isArray(x)&&x.length===3&&isTown(x[0])&&/^\d{4}-\d\d-\d\d$/.test(x[1])&&typeof x[1]==='string'&&int(x[2],0,4)).slice(-1503):[]
 return {v:1,last,marks,seen:ids(input.seen),pinned:ids(input.pinned,24),post:ids(input.post),letters:ids(input.letters),stops:ids(input.stops,24),trail:ids(input.trail),sunrise:int(input.sunrise,0,999999)?input.sunrise:0}
}
export function randomTicket(){
 return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
}
