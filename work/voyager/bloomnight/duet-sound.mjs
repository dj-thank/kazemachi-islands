// SPDX-License-Identifier: MIT
// Render the notes once. Audition and WAV use the same samples, in stereo.
// One attack per footstep, one reply from the partner, plus a quiet bass
// on alternate beats. The town's trade selects the overtone balance.
const voices=[
 [.24,.08,.12,.18,1.12],[.37,.16,.05,.21,.73],[.16,.12,.14,.03,1.23],
 [.19,.03,.08,.13,1.62],[.29,.08,.13,.08,1.35],[.59,.21,.11,.04,.91],
 [.32,.18,.05,.04,.65],[.28,.13,.02,.22,1.13],[.55,.12,.06,.04,.87],[.29,.05,.11,.16,1.46]
]
const rate=24000,twoPi=Math.PI*2
export const frequency=m=>440*2**((m-69)/12)
export function compose(t,row){
 const [second,third,bright,air,length]=voices[(t-1)%10]
 const d=.284+((t*7+row[1])%5)*.013
 const beat=i=>d*(i+(i%2?.123:0))+.046
 const size=Math.ceil(rate*(beat(7)+length+.26))
 const channels=[new Float32Array(size),new Float32Array(size)]
 function strike(i,f,vol,pan,bass){
  const offset=Math.floor(beat(i)*rate)
  const duration=bass?d*2.89:length
  const attack=bass?.039:i%2?.013:.006,delta=f*twoPi/rate
  for(let j=0;j<duration*rate;j++){
   const s=j/rate,u=s/duration,x=j*delta
   const v=Math.min(1,s/attack)*(1-u)**2*Math.exp(-4.45*u)*vol
   const tone=bass?Math.sin(x)+.23*Math.sin(2*x):Math.sin(x)+
    (second+.16*(i%2))*Math.sin(x*2.001)+third*Math.sin(x*2.999)+
    Math.exp(-12*u)*(bright*Math.sin(x*4.02)+air*Math.sin(x*5.031))
   channels[0][offset+j]+=v*tone*(1-pan)
   channels[1][offset+j]+=v*tone*(1+pan)
  }
 }
 for(let i=0;i<8;i++){
  const f=frequency(row[3+i])
  strike(i,f,i%2?.324:.354,i%2?.256:-.256,false)
  if(i%2===0)strike(i,f*.5,.116,0,true)
 }
 let peak=.01
 for(const ch of channels)for(let i=0;i<size;i++){
   if(i>=Math.floor(rate*.183))ch[i]+=.148*ch[i-Math.floor(rate*.183)]
   if(i>size-1900)ch[i]*=(size-i)/1900
   peak=Math.max(peak,Math.abs(ch[i]))
 }
 if(peak>.89)for(const ch of channels)for(let i=0;i<size;i++)ch[i]*=.89/peak
 return {rate,channels,size}
}
export function wave({rate,channels,size}){
 const buffer=new ArrayBuffer(44+4*size),d=new DataView(buffer)
 const tag=(n,v)=>{for(let i=0;i<4;i++)d.setUint8(n+i,v.charCodeAt(i))}
 const u16=(n,v)=>d.setUint16(n,v,true),u32=(n,v)=>d.setUint32(n,v,true)
 tag(0,'RIFF');u32(4,buffer.byteLength-8);tag(8,'WAVE');tag(12,'fmt ');u32(16,16);u16(20,1);u16(22,2)
 u32(24,rate);u32(28,rate*4);u16(32,4);u16(34,16);tag(36,'data');u32(40,size*4)
 for(let i=0;i<size;i++)for(let ch=0;ch<2;ch++)d.setInt16(44+4*i+ch*2,Math.round(Math.max(-1,Math.min(1,channels[ch][i]))*32767),true)
 return buffer
}
