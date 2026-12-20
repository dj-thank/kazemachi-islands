import {readImpressions} from './ticket-world.mjs'

import {resolve,basename} from 'node:path'
import {gzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {read,home,studio,temp,dest,write,sources,clips,sha,casting} from './library.mjs'
const prod=process.argv.includes('--release')
const patch=(src,a,b,multi=false)=>{
 if(src.indexOf(a)<0||!multi&&src.indexOf(a)!==src.lastIndexOf(a))throw Error('ambiguous source anchor '+a.slice(0,108))
 return src.replaceAll(a,()=>b)
}
function bridge(file,s){
 const code=basename(file)
 if(code==='settlements.mjs')return patch(s,'if(w>4.1&&v>11.85', 'if(w>4.906&&v>17.42&&v<21.92)return null\n  if(w>4.1&&v>11.85')
 if(code==='social.mjs'){
  s=patch(s,"'k500.fifty.'","'k500.neighbors.v1.'",true)
  s=patch(s,"const online=location.protocol.startsWith('http')","const online=false")
  return patch(s,"new BroadcastChannel('kazemachi-one-v2')","new BroadcastChannel('kazemachi-neighbors-edition')")
 }
 if(code==='sky-field.mjs')return patch(s,'return {grid,rail,viaducts,get,bind','return {pier,grid,rail,viaducts,get,bind')
 if(code==='viewer.mjs'){
  s=patch(s,"const feet=walkRoute(location.hash)","const feet=walking.intro(location.hash) || walkRoute(location.hash)")
  s=patch(s,"light:change=>master?.timeOfDay(change)","light:(change,instant)=>master?.timeOfDay(change,instant)")
  return s
 }
 if(code==='harbormaster.mjs')return patch(s,
 'function timeOfDay(change){if(change)weather((sunIndex+1)%3);return sunIndex}',
 'function timeOfDay(change,instant=false){if(Number.isInteger(change))weather(change,instant);else if(change)weather((sunIndex+1)%3);return sunIndex}')
 if(code==='soundscape.mjs'){
  s=patch(s,'function hushBell(){','function hushBell(){sound.stopImprints?.()')
  s=patch(s,'function speakBuffer(data,line,tag,status){','function speakBuffer(data,line,tag,status,clip=null){')
  s=patch(s,'caption(line,Math.max(1940,data.duration*1000+410))','if(!clip)caption(line,Math.max(1940,data.duration*1000+410))')
  s=patch(s,'node.start(ctx.currentTime+.052)',[
    'const begin=ctx.currentTime+.052;node.start(begin)',
    'if(clip)sound.residentPlaying=n=>channel===node&&clip.n===n',
    'if(clip)sound.mouth=(n)=>channel===node&&clip.n===n?(clip.f[Math.floor((ctx.currentTime-begin)*clip.hz)]||0)/255:0'
  ].join('\n'))
  s=patch(s,'Object.assign(sound,{update,mute',`
  // Short impressions use the island bell recording, levelled with the
  // existing effects bus. The two dies and the town determine the tint.
  let wheelsStamp=0,pressed=null
  function stopImprints(){
   wheelsStamp++
   if(!pressed)return
   const x=pressed;pressed=null
   ramp(x.out,0,.019)
   for(const node of x.sources)stop(node,.109)
  }
  sound.stopImprints=stopImprints
  sound.imprints=async rack=>{
   stopImprints()
   if(!rack.length||!active()||!pref.enabled||!pref.effect||!assets.cues?.bell||!graph())return false
   const num=wheelsStamp;unlock()
   const data=await buffer('cue:bell',assets.cues.bell)
   if(!data||wheelsStamp!==num||!pref.enabled||!pref.effect||!active())return false
   const copy=pressed={out:ctx.createGain(),sources:[]}
   copy.out.connect(effects);copy.out.gain.value=channel?.33:.69
   const origin=ctx.currentTime+.024
   let remain=rack.length
   for(let i=0;i<rack.length;i++){
    const step=rack[i],player=ctx.createBufferSource(),at=origin+.41*i
    const rate=2**(([-5,-3,0,2,4,7,9][(step.t*3+Math.floor(step.t/10)+Number(step.tone)*2)%7])/12)
    const envelope=ctx.createGain(),v=envelope.gain
    player.buffer=data;player.playbackRate.value=rate
    const length=Math.min(i===rack.length-1?1.24:.62,data.duration/rate)
    v.value=0;v.setValueAtTime(0,at);v.linearRampToValueAtTime(.83,at+.007)
    v.setValueAtTime(.83,at+length*.48);v.exponentialRampToValueAtTime(.0003,at+length)
    player.connect(envelope);envelope.connect(copy.out);copy.sources.push(player)
    player.onended=()=>{
     player.disconnect();envelope.disconnect()
     if(--remain===0){copy.out.disconnect();if(pressed===copy)pressed=null}
    }
    player.start(at);player.stop(at+length+.02)
   }
   return true
  }
  sound.generated=async(n,b)=>{
    if(!active()||!pref.enabled||!pref.speech||!graph())return false
    cancel();unlock();const tag=voice
    const data=await ctx.decodeAudioData(b)
    if(tag!==voice||!data)return false
    const wave=data.getChannelData(0),hz=60,hop=data.sampleRate/hz,rms=[],f=[]
    for(let t=0;t<wave.length;t+=hop){
     const a=Math.floor(t),limit=Math.min(Math.floor(t+hop),wave.length);let sum=0
     for(let j=a;j<limit;j++)sum+=wave[j]*wave[j]
     rms.push(Math.sqrt(sum/Math.max(1,limit-a)))
    }
    const peak=Math.max(.001,rms.slice().sort((a,b)=>a-b)[Math.floor(rms.length*.93)]||0)
    for(let j=0;j<rms.length;j++){
     const v=(.22*(rms[j-1]||0)+.54*rms[j]+.24*(rms[j+1]||0))/peak
     f.push(Math.round(255*Math.pow(Math.max(0,Math.min(1,v-.021)),.674)))
    }
    speakBuffer(data,'',tag,'このパソコンで作った声',{n,hz,f});return true
  }
  sound.clip=async c=>{
    if(!c||!active()||!pref.enabled||!pref.speech||!graph())return false
    cancel();unlock();const tag=voice
    const data=await buffer('people:'+c.n,c.b)
    if(tag!==voice||!data)return false
    speakBuffer(data,c.jp,tag,'ご近所の声',c)
    return true
  }
  Object.assign(sound,{update,mute`)
  return s
 }
 if(code==='high-street.mjs'){
  s=patch(s,'return {u:u+cos(angle)*p.side,v:v-sin(angle)*p.side,direction:angle,go:min(1,p.pace)}','const U=u+cos(angle)*p.side,V=v-sin(angle)*p.side;const close=abs(y)<2.26&&x*u>0?soften((abs(u)-1.19)/.59)*soften((abs(x)-.66)/.54)*(1-soften((abs(z-V)-1.62)/2.1)):0;const inner=Math.sign(x)*Math.max(.54,Math.min(1.74,abs(x)-1.35));const wanted=U+(inner-U)*close;const last=p.lateral??wanted;p.lateral=Math.max(-2.39,Math.min(2.39,last+Math.max(-3.17*dt,Math.min(3.17*dt,wanted-last))));return {u:p.lateral,v:V,direction:angle,go:min(1,p.pace)}')
  s=patch(s,'b.box(color,s*.315,.036,2.12+i*5.21,.147,.026,.777','b.box(color,s*.315,.0192,2.12+i*5.21,.147,.022,.777')
  s=patch(s,'b.box(tile,0,.028,8.11+j*1.942,9.975,.012,.062)','b.box(tile,0,.022,8.11+j*1.942,9.975,.01,.062)')
  s=patch(s,'return (t,phase)=>{','return (t,phase,local)=>{')
  s=patch(s,'const v=now+t','const v=Number.isFinite(local)?local:now+t')
  s=patch(s,'tickClock(t,phase)','tickClock(t,phase,options.kazSeconds)')
  s=patch(s,'avatar.step(t+i,go*(1-turn),turn)',`avatar.step(t+i,go*(1-turn),turn)
   if(i<7&&options.kazFeet?.id===site.id&&options.kazFeet.walker(i,t,u,v,h,avatar.root.rotation.y,avatar.root.visible,a,go)){
    a.visible=false;avatar.root.visible=false
   }`)
  return s
 }
 if(code!=='first-person.mjs')throw Error('unhandled '+code)
 s="import {neighborhood} from 'kazemachi:porch'\n"+s
 s=patch(s,'let radio=false',`let radio=false
 const people=neighborhood({
  state:()=>({active,level,runner,world,options,sky,camera,air,journey,hunt,trial,reduced:reduced.matches,input,locked,canvas,hud}),
  wait,wake,msg,light,sound,renderer,setSky:phase=>menu.light(phase),go,fly,train:fromStation,occupied:()=>menu.visible||life.visible||metro.visible||radio,clear,overlay:()=>overlay(),
  note:x=>{priorStep=x},announce:()=>hint()
 })
 `+(prod?'':`globalThis.__street={people,go,quit,fromStation,fly,perform,takeoff,here:()=>({active,level,runner,world,options,sky,camera,air,journey,renderer,sound})}`))
 s=patch(s,"const overlay=()=>menu.visible||life.visible||metro.visible||radio","const overlay=()=>menu.visible||life.visible||metro.visible||radio||people.open")
 s=patch(s,"poses.set(level.id,snap());active=false","people.leave();poses.set(level.id,snap());active=false")
 s=patch(s,"const receipt=life.visit(id,travelled)","people.arrive(id,current,travelled);const receipt=life.visit(id,travelled)")
 s=patch(s,'function actionInReach(p){\n  if(hunt)return null','function actionInReach(p){\n  if(hunt)return null\n  const citizen=people.aim(p);if(citizen)return citizen')
 s=patch(s,'if(act.metro)return metro.open','if(act.citizen)return people.hello(act.citizen)\n  if(act.metro)return metro.open')
 s=patch(s,'function keydown(e){','function keydown(e){\n  if(people.key(e))return')
 s=patch(s,'menu.light(light(true))','people.nextLight()',true)
 s=patch(s,'function groundMode(){','function groundMode(){\n  people.cancel()')
 s=patch(s,'options.lite=prefs.lite;options.phase=light(false)','people.tick(dt,overlay());options.lite=prefs.lite;options.phase=light(false)')
 s=patch(s,'runner.step(dt,walk,side,rush)','if(!people.walk(dt,walk,side,held))runner.step(dt,walk,side,rush)')
 s=patch(s,"camera.rotation.set(p.pitch,world.rot-p.yaw,0,'YXZ')\n  camera.updateMatrixWorld()","camera.rotation.set(p.pitch,world.rot-p.yaw,0,'YXZ')\n  camera.updateMatrixWorld();people.look()")
 s=patch(s,'camera,go,quit,toggle,tick,resize,options,closeRadio','camera,go,quit,toggle,tick,resize,options,intro:people.intro,closeRadio')
 return s
}
const touched=new Map()
export const augment={name:'street-cast',setup(b){
 b.onResolve({filter:/^kazemachi:porch$/},()=>({path:resolve(home,'porch.mjs')}))
 b.onLoad({filter:/[\\/](viewer|social|harbormaster|sky-field|soundscape|first-person|high-street|settlements)\.mjs$/},args=>{
  const src=read(args.path).replaceAll('\r\n','\n')
  touched.set(basename(args.path),sha(src));return {contents:bridge(args.path,src),loader:'js'}
 })
}}
export function finish(html,target){
 if(target!==(prod?dest:temp)||touched.size!==8)throw Error('hook set incomplete '+[...touched.keys()])
 const {A,P,L,V}=sources()
 const bag=gzipSync(Buffer.from(JSON.stringify([A,P,L,clips(V),readImpressions(read(resolve(home,'impressions.txt')))])),{level:7}).toString('base64')
 const css=read(resolve(home,'porch.css'))+'\n'+read(resolve(home,'ticket.css'))+'\n'+read(resolve(home,'table.css')),markup=read(resolve(home,'porch.html'))
 const start=html.indexOf('<script>',html.indexOf('window.onerror='))
 if(start<0||html.indexOf('</script>',start)!==html.lastIndexOf('</script>'))throw Error('unexpected script positions')
 const loader=`<script>
 ;(async()=>{let response=await fetchBytes()
 globalThis.KZ_NEIGHBORS=await new Response(response).json()
 function fetchBytes(){let a=atob(document.getElementById('kzRoster').textContent),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))}
 `
 const tail=`
 })().catch(err=>{console.error(err);document.getElementById('bootText').textContent='街を開けませんでした。現在の Chrome または Edge でお試しください。'+err.message})
 </script></body></html>`
 html=html.slice(0,start)+markup+'\n<script id="kzRoster" type="application/octet-stream">'+bag+'</script>'+loader+html.slice(start+8,html.lastIndexOf('</script>'))+tail
 html=patch(html,'<title>風待ち群島 ｜ そらいろ線</title>','<title>風待ち群島　｜　おはよう、ご近所さん</title>')
 html=patch(html,'</style><link rel="icon"',css+'</style><link rel="icon"')
 html=patch(html,'風待ち群島へ　　空の便を準備しています…','風待ち群島　　駅前通りの窓に灯りがともります…')
 html=patch(html,'<button id="footLight"',`<button id="kz-door" aria-haspopup="dialog" aria-label="街の人と待ち合わせ" aria-keyshortcuts="U" title="街の人と待ち合わせ（U）"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20v-1c0-8 16-8 16 0v1M18 5c3 0 4 4 1 6M21 14q2 1 2 4M6 5c-3 0-4 4-1 6M3 14q-2 1-2 4"/></svg><span>ご近所</span></button><button id="footLight"`)
 return html
}
