// The flautist plays the twelve marks the traveller saved at the Music Hall.
// The 30 Hz film and the Web Audio performance use this same fingering and timbre.
export const beat=1/3,upbeat=.1
const {sin,cos,PI,floor,exp,max,min}=Math,tau=2*PI
const frequency=[587.32954,659.25511,739.98885,783.99087,880,987.7666,1108.73052,1174.65907]
const ease=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
export function noteAt(seconds,song){
 const n=(seconds-upbeat)/beat,i=floor(n),key=song[i]??-1,b=n-i
 return {i,key,touch:key<0?0:ease((b+.01)/.165)*ease((.995-b)/.207)}
}
export function windPhrase(song,rate=48000){
 const out=new Float32Array(Math.round((song.length*beat+upbeat+.31)*rate))
 let seed=534278,swirl=0,lo=0,air=0
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
 for(const [i,key] of song.entries()){
  if(!frequency[key])continue
  const f=frequency[key],onset=Math.round((upbeat+i*beat)*rate)
  const joined=!!frequency[song[i-1]]
  const dur=beat*(frequency[song[i+1]]?.916:.846)
  const level=(.885+.091*cos(.818*i))*(586/f)**.371
  let phase=0
  const previous=frequency[song[i-1]]||f*.986
  for(let j=-Math.round(rate*.032);j<Math.ceil(rate*(dur+.063));j++){
   const t=j/rate,x=i*beat+t
   const edge=ease((t+.027)/.055)*ease((dur+.024-t)/.078)
   const env=ease((t+.001)/(joined?.032:.049))*ease((dur+.057-t)/.099)*(1-.14*ease(t/.173))
   const vib=sin(tau*(5.14*x+.049*sin(5*x)))*ease(t/.147)
   const hz=f*(1+.0028*vib-.0032*ease((t-dur+.15)/.16))+(previous-f)*exp(-max(0,t)*112)*.16
   phase+=tau*hz/rate
   const fresh=rnd()
   lo+=.636*(fresh-lo);air+=.143*(lo-air)
   swirl=swirl*.994+.006*fresh
   const phi=phase+swirl*.193
   const tone=sin(phi)+.102*sin(phi*2+.64)+.132*sin(phi*3+.36)+.026*sin(phi*4+1.29)+.023*sin(phi*5+.2)
   const hiss=(lo-air)*(.098+.17*exp(-((t-.012)**2)/.00062))
   out[onset+j]+=.189*level*(env*tone*(1+.03*vib)+edge*hiss)
  }
 }
 return out
}
