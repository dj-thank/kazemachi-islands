// The ACE tracks already live in soundscape. Keep festival foley on its
// effects bus, driven by the same mute, focus and volume controls.
import {score} from './passport.mjs'
import {windPhrase} from './reed.mjs'
export const notes=['D','E','F♯','G','A','B','C♯','D⁺']
export const jpNotes=['レ','ミ','ファ♯','ソ','ラ','シ','ド♯','レ⁺']
const pitch=[293.6648,329.6276,369.9944,391.9954,440,493.8833,554.3653,587.3295]
const {abs,min,max,sin,PI}=Math
let seed=1858221
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function noise(c){
 const b=c.createBuffer(1,Math.floor(c.sampleRate*2.24),c.sampleRate),s=b.getChannelData(0)
 for(let i=0;i<s.length;i++)s[i]=2*random()-1
 return b
}
export function orchestraBus(sound){
 let white,bus=null,stream=null,tally=0
 const soundLog=[]
 function time(){return bus?.ctx.currentTime||0}
 function begin(){
   const info=sound.festivalMixer?.()
   if(!info||!sound.pref.enabled||sound.pref.effect===0||document.hidden)return false
   if(info.ctx!==bus?.ctx){
     bus=info;white=noise(bus.ctx)
     stream=bus.ctx.createDynamicsCompressor()
     stream.threshold.value=-14;stream.ratio.value=5.7;stream.attack.value=.006;stream.release.value=.325;stream.connect(bus.effects)
   }
   return true
 }
 const pan=(node,value=0)=>{
  if(!value||!bus.ctx.createStereoPanner){node.connect(stream);return}
  let p=bus.ctx.createStereoPanner();p.pan.value=max(-1,min(1,value));p.connect(stream);node.connect(p)
 }
 function envelope(at,peak,attack,length,p){
   const c=bus.ctx,o=c.createGain();pan(o,p)
   const gain=o.gain
   gain.setValueAtTime(.00001,at)
   gain.exponentialRampToValueAtTime(max(.00011,peak),at+max(.003,attack))
   gain.exponentialRampToValueAtTime(.00003,at+length)
   return o
 }
 function osc(at,f,amp,len=1.42,p=0,glide=1,attack=.006,type='sine'){
   const o=bus.ctx.createOscillator();o.type=type
   o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(max(17,f*glide),at+len*.83)
   const e=envelope(at,amp,attack,len,p);o.connect(e);o.start(at);o.stop(at+len+.032)
 }
 function breath(at,hz,amp,len,p=0,ratio=.3,attack=.021,type='lowpass',q=.53){
   const c=bus.ctx,src=c.createBufferSource();src.buffer=white
   const f=c.createBiquadFilter();f.type=type;f.Q.value=q
   f.frequency.setValueAtTime(hz,at);f.frequency.exponentialRampToValueAtTime(max(23,hz*ratio),at+len)
   src.connect(f);f.connect(envelope(at,amp,attack,len,p));src.start(at,.12*random(),len)
 }
 function bell(i,dt=0,v=1,s=1,pan=0){
   if(!Number.isInteger(i)||i<0||i>=8||!begin())return
   const at=time()+dt,f=pitch[i]*s
   osc(at,f,.149*v,1.48,pan,1.0007,.009)
   osc(at,f*2.007,.056*v,1.763,pan,.9999)
   osc(at,f*3.017,.031*v,.68,pan*.74)
   osc(at+.028,f*5.04,.009*v,.41,pan*.65,1,.004)
   osc(at+.184,f,.028*v,1.26,-pan*.9,.9998)
 }
 function phrase(song=score,speed=.314,amount=.76,high=1){
   if(!begin())return
   for(let i=0;i<song.length;i++)bell(song[i],.036+i*speed,amount,high,.38*sin(i*1.41))
 }
 // The older festival score uses scale degrees 0–7. The workshops and
 // the walking games instead pass semitones relative to middle C.
 function chromatic(song,speed=.245,amount=.67){
   if(!begin())return
   for(let i=0;i<song.length;i++){
    const n=song[i]
    if(!Number.isFinite(n)||n< -36||n>48)continue
    const frequency=440*2**((n-9)/12)
    bell(0,.036+i*speed,amount,frequency/pitch[0],.38*sin(i*1.41))
   }
 }
 function playCard(record){
   if(!begin())return null
   const c=bus.ctx,buffer=c.createBuffer(2,record.size,record.rate)
   for(let ch=0;ch<2;ch++)buffer.copyToChannel(record.channels[ch],ch)
   const source=c.createBufferSource(),gain=c.createGain()
   source.buffer=buffer;source.connect(gain);gain.gain.value=.645;gain.connect(stream)
   source.onended=()=>{source.disconnect();gain.disconnect()}
   source.start(c.currentTime+.008)
   return ()=>{gain.gain.setTargetAtTime(.00001,c.currentTime,.009);source.stop(c.currentTime+.058)}
 }
 function foley(id,amt=1,p=0){
   if(!begin())return
   const t=time()+.009,v=amt
   if(id==='wind'||id==='bird'){
     breath(t,686,.19*v,1.86,p,3.116,.417,'bandpass',1.33)
     breath(t+.16,2660,.11*v,1.57,-p,.256,.243,'highpass')
     osc(t,134,.057*v,1.27,p,2.18,.37)
   }else if(id==='reef'){
     for(let j=0;j<14;j++){
      let d=t+.019+j*.105,f=(.75+random())*524
      osc(d,f,.052*v,.146,2*random()-1,2.07,.018)
     }
     breath(t,620,.14*v,1.36,p,1.32,.177)
   }else if(id==='crowd'||id==='rally'){
    for(let j=0;j<20;j++){
      const z=t+random()*.74,pan=random()*2-1
      breath(z,1120+random()*943,.18*v,.127+random()*.083,pan,.314,.004)
      if(j%4===0)osc(z+.049,596+random()*185,.013*v,.522,pan,1.218,.128)
    }
    breath(t,1543,.24*v,1.73,p,.651,.204,'bandpass',1.47)
   }else if(id==='whale'){
    for(let j=0;j<3;j++){
     osc(t+.037*j,116*(1+j*.499),(.119-.025*j)*v,2.23,-.33,1.451,.543)
     osc(t+.942,171*(1+j*.499),(.107-.02*j)*v,1.76,.23,.73,.09)
    }
   }else if(id==='rail'){
     for(const a of [1,1.33484,2.011])osc(t,294*a,.069*v,1.217,p,1.034,.087)
     for(let i=0;i<8;i++)breath(t+.142*i,482+i*79,.18*v,.256,i*.123-.421,.438,.027)
   }else if(id==='gate'){
    for(let j=0;j<3;j++)osc(t+j*.168,1380+j*116,.071*v,.196,p,1.34,.033)
   }else if(id==='folio'||id==='mail'){
    breath(t,2871,.171*v,.762,p,.22,.082,'bandpass',1.12);breath(t+.2,1720,.107*v,.51,-p,2.64,.12,'highpass')
   }else if(id==='ice'){
    breath(t,5826,.136*v,.287,p,.421,.014,'highpass')
   }else if(id==='launch'){
     osc(t,492,.038*v,.748,p,2.34,.09);breath(t,1372,.093*v,.821,p,2.19,.023)
   }else if(id==='boom'){
     const bend=.9+random()*.18
     osc(t,112*bend,.224*v,.832,p*.7,.243,.012)
     osc(t+.042,67.5*bend,.178*v,1.136,-p*.32,.505)
     breath(t,1641,1.128*v,1.9,p,.068,.007)
     breath(t+.286,734,.442*v,1.682,-p,.12,.08)
     for(let j=0;j<14;j++)breath(t+.09+random()*.578,2441+random()*3351,.063*v,.116+random()*.16,p*.7+random()-.5,.39,.006,'highpass')
   }
   tally++
 }
 const hit=(a,i=0)=>{
   if(a==='advance')bell(2,.025,.67)
   else if(a==='key')bell(i,.009,1.08)
   else if(a==='lily')phrase([0,4,7],.354,1.07)
   else if(a==='wind'||a==='rail'||a==='whale'||a==='reef'||a==='rally'||a==='crowd')foley(a,.86)
   else if(a==='gate'||a==='folio'||a==='mail'||a==='bird'){foley(a,.59);phrase(({gate:[0,4],folio:[0,2,4],mail:[0,4,7],bird:[0,1,2,4,5,7]})[a],.197,.641)}
   else if(a==='garden')phrase([1,3,5,7],.284,.72)
   else if(a==='pen')phrase([7,5,4,2],.208,.682,2)
   else if(a==='good')phrase([4,7],.127,.72)
   else if(a==='miss')bell(1,.011,.587,.5)
   else if(a==='tap')bell(4,.004,.324,2)
 }
 let lastTune='',cached=null
 function flute(song){
   if(!begin())return null
   const c=bus.ctx,signature=song.join(',')
   if(signature!==lastTune||!cached){
      const pcm=windPhrase(song)
      cached=c.createBuffer(1,pcm.length,48000);cached.copyToChannel(pcm,0)
      lastTune=signature
   }
   const voice=c.createBufferSource(),room=c.createGain(),delay=c.createDelay(1),echo=c.createGain()
   voice.buffer=cached;room.gain.value=.574;voice.connect(room);pan(room,-.046)
   delay.delayTime.value=.127;echo.gain.value=.146
   room.connect(delay);delay.connect(echo);pan(echo,.209)
   const beginAt=c.currentTime+.018;voice.start(beginAt)
   return {age:()=>Math.max(0,c.currentTime-beginAt),stop(){
      const t=c.currentTime
      room.gain.cancelScheduledValues(t);room.gain.setTargetAtTime(.0001,t,.013)
      try{voice.stop(t+.115)}catch{}
   }}
 }
 // The escapement and crystal tines share the clock used by the watch
 // under the lens. An interrupted performance decays without a click.
 // Leave the user's volume, the narrator's duck and the transport bus
 // alone. A dedicated gain opens room in the score for a live solo. A
 // new performance replaces any scheduled recovery from a previous one.
 let solo=0
 function accompaniment(t0,end,level){
   const c=bus.ctx,g=bus.recital?.gain
   if(!g)return ()=>{}
   const id=++solo
   function hold(t){
     if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t)
     else{const was=g.value;g.cancelScheduledValues(t);g.setValueAtTime(was,t)}
   }
   hold(c.currentTime)
   g.setTargetAtTime(level,Math.max(c.currentTime,t0-.267),.072)
   g.setTargetAtTime(1,end,.417)
   return ()=>{
     if(id!==solo||c.currentTime>=end)return
     hold(c.currentTime);g.setTargetAtTime(1,c.currentTime,.207)
   }
 }
 function celesta(song,step=.329,lead=.12){
   if(!begin())return null
   const c=bus.ctx,start=c.currentTime+lead,room=c.createGain(),waves=[]
   const slow=step>.49
   const perform=song.some(k=>Number.isInteger(k)&&k>=0&&k<8)
   const release=perform?accompaniment(start,start+song.length*step+.193,slow?.263:.218):()=>{}
   room.gain.value=1.36
   pan(room,0)
   // The first reflection is on the brass rim, the second comes back
   // across the glass dome. Both fade with the performer on Stop.
   for(const [shift,amount,side] of [[.056,.186,-.57],[.098,.121,.46],[.201,.069,.23]]){
    const delay=c.createDelay(.24),echo=c.createGain()
    delay.delayTime.value=shift;echo.gain.value=amount
    room.connect(delay);delay.connect(echo);pan(echo,side)
   }
   for(let j=0;j<song.length;j++){
    const k=song[j]
    if(!Number.isInteger(k)||k<0||k>=8)continue
    const t=start+step*j,base=pitch[k],attack=j%4===0?1.13:j%2===0?1:.91
    const length=(slow?1.133:.941)*(1-.018*k)
    const position=(k-3.5)*.078
    const pipe=c.createGain()
    pipe.gain.value=attack
    if(c.createStereoPanner){
      const stereo=c.createStereoPanner()
      stereo.pan.value=position;pipe.connect(stereo);stereo.connect(room)
    }else pipe.connect(room)
    for(const [f,v,d,shift] of [[1,.133,1.63,0],[2.002,.083,1.128,.003],[3.971,.025,.437,.001],[6.028,.01,.151,0],[.5,.034,1.26,.019],[1.0017,.022,.937,.092]]){
      const tone=c.createOscillator(),env=c.createGain(),a=t+shift,toneEnd=a+d*length
      const peak=a+(f>2?.004:.009)
      tone.frequency.setValueAtTime(f*base,a);tone.type='sine'
      env.gain.setValueAtTime(.000001,a)
      env.gain.exponentialRampToValueAtTime(v,peak)
      env.gain.exponentialRampToValueAtTime(v*.109,peak+(toneEnd-peak)*.314)
      env.gain.exponentialRampToValueAtTime(.000001,toneEnd)
      tone.connect(env);env.connect(pipe)
      tone.start(a);tone.stop(toneEnd+.017);waves.push(tone)
    }
   }
   let stopped=false
   return {age:()=>c.currentTime-start,stop(){
     if(stopped)return
     stopped=true
     const now=c.currentTime
     release()
     room.gain.setTargetAtTime(.00001,now,.015)
     for(const o of waves)try{o.stop(now+.113)}catch{}
   }}
 }
 return {bell,phrase,chromatic,playCard,hit,foley,flute,celesta,begin,enable:()=>sound.unlock(),get live(){return bus?.ctx.state},get events(){return tally}}
}
