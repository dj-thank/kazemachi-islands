// The user-facing backup stays plain JSON. Local saves may contain all 50,000
// people, including the longest possible tickets, even on a 5 MiB origin.
const stages=['ask','hurt','agree','passed','complete']
const lengths=[3,2,2,5,3,4,3],cutoff=1050000
function bytesFor(book){
 const groups=[Object.entries(book.events),book.marks,book.listen,book.circles,book.trades,book.tickets,book.plates]
 const size=groups.reduce((s,r,i)=>s+2+r.length*lengths[i],0)
 const bytes=new Uint8Array(size+4)
 let i=0
 const put=v=>{bytes[i++]=v&255;bytes[i++]=v>>>8}
 for(let j=0;j<groups.length;j++){
  const rows=groups[j]
  if(rows.length>50000)throw Error('記録の長さを確認してください。')
  put(rows.length)
  for(const r of rows){
   if(j===1||j===2){put(r);continue}
   const [n,v,z]=r;put(+n)
   if(j===0){const a=stages.indexOf(v.stage);bytes[i++]=a+(v.healed?8:0)}
   else if(j===5){let k=1;for(let ch of v)k=k*2+(ch==='c'?1:0);put(k)}
   else{bytes[i++]=v;if(j===3)put(z)}
  }
 }
 if(i!==size)throw Error('記録が短すぎます。')
 let mark=hash(bytes,size);put(mark);put(mark>>>16)
 let str=''
 for(let a=0;a<i;a+=16384)str+=String.fromCharCode(...bytes.subarray(a,a+16384))
 return btoa(str)
}
function hash(data,end){
 let x=2166136261
 for(let k=0;k<end;k++)x=Math.imul(x^data[k],16777619)
 return x>>>0
}
function bookFor(key){
 if(typeof key!=='string'||key.length>1800000)throw Error('記録が長すぎます。')
 const bytes=Uint8Array.from(atob(key),s=>s.charCodeAt(0)),end=bytes.length-4
 if(end<14||hash(bytes,end)!==new DataView(bytes.buffer).getUint32(end,true))throw Error('記録が壊れています。')
 let i=0
 const get=()=>bytes[i++]|(bytes[i++]<<8)
 const book={version:1,events:{},marks:[],listen:[],circles:[],trades:[],tickets:[],plates:[]}
 const groups=['events','marks','listen','circles','trades','tickets','plates']
 for(let j=0;j<groups.length;j++){
  const r=book[groups[j]],l=get()
  if(l>50000||i+l*lengths[j]>end)throw Error('途中で切れた記録です。')
  for(let k=0;k<l;k++){
   const n=get()
   if(j===0){const v=bytes[i++];r[n]={stage:stages[v&7],healed:!!(v&8)}}
   else if(j===1||j===2)r.push(n)
   else if(j===3)r.push([n,bytes[i++],get()])
   else if(j===5)r.push([n,get().toString(2).slice(1).replaceAll('0','s').replaceAll('1','c')])
   else r.push([n,bytes[i++]])
  }
 }
 if(i!==end)throw Error('違う版の記録です。')
 return book
}
export function writeStreet(obj){
 const json=JSON.stringify(obj)
 if(json.length<cutoff)return json
 const {book,...small}=obj
 return JSON.stringify({...small,street1:bytesFor(book)})
}
export function readStreet(raw){
 const obj=JSON.parse(raw||'null')
 if(!obj?.street1||obj.book)return obj
 const {street1,...small}=obj
 return {...small,book:bookFor(street1)}
}

