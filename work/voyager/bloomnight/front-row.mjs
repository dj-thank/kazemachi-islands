// A location-specific second look. A guest can leave at any time with a
// direction, a tap, K or Escape. The walker never moves or teleports while the spectator camera runs.
import {V} from './primitives.mjs'
import {wave,clamp,mix} from './route.mjs'
import {say} from './language.mjs'
const {sin,cos,max,min,PI}=Math
const labels={
 gate:['小鳥と飛ぶ','Follow the bird'],wind:['風の門へ','Through the gate'],
 rally:['応援席へ','See the fans'],crowd:['虹を見渡す','Over the stands'],
 rail:['急行に乗る','Ride the loop'],whale:['港に近づく','Meet the crew'],
 reef:['海に潜る','Dive in'],folio:['絵本に入る','Into the book'],
 keys:['拍子鳥と連弾','Play with the bird'],garden:['花を見下ろす','Above the garden'],
 bird:['翼を追う','Follow the wings'],pen:['星の筆を追う','Trace the light'],
 lily:['鈴の合奏','Play the bells'],mail:['返事を追う','Sky letters'],toast:['手紙を読む','Pick a letter']
}
const duration={rail:5.088,whale:6.197,bird:4.311,gate:3.632,wind:4.481,rally:4.793,folio:5.933,garden:5.211,keys:5.773,mail:6.71}
export function specialSeat({api,path,pieces,hud,touch}){
 const bar=document.getElementById('yo-path')
 const key=document.createElement('button')
 key.type='button';key.id='yo-front-row';key.hidden=true;key.dataset.yo='nearby';key.setAttribute('aria-keyshortcuts','K')
 const text=document.createElement('span'),k=document.createElement('kbd');k.textContent='K';key.append(k,text);bar.appendChild(key)
 const world=api.people.ctx.env.state
 let active=null,idle='',following=false
 const busy=()=>!!active
 function close(){
   if(!active)return
   active=null
   hud.removeAttribute('data-yo-front')
   const r=world()
   if(r?.camera&&r.world){r.camera.near=.042*r.world.s;api.resize()}
   idle=''
 }
 function enter(){
    if(active){close();return}
    const here=path.at()
    if(!here||key.hidden||bar.hidden)return
    const id=here.id
    if(id==='lily'){path.play(id);return}
    if(id==='toast'){touch('letters');return}
    if(!labels[id])return
    const w=world()
    following=path.follow
    w.runner.stop()
    path.play(id,false)
    active={id,here,born:path.age,town:api.people.ctx.state.t,initial:path.active.v-here.v}
    hud.setAttribute('data-yo-front',id)
    refresh(false)
 }
 function refresh(blocked){
   const q=path.at(),id=q?.id
   if(active&&(blocked||q!==active.here||api.people.ctx.state.t!==active.town||path.age-active.born>=(duration[active.id]||5.477)||following!==path.follow))close()
   key.hidden=blocked||bar.hidden||hud.hasAttribute('data-yo-ending')||!labels[id]
   if(key.hidden)return
   const label=active?say('道へ戻る','Back to the path'):say(...labels[id])
   if(idle!==label||key.getAttribute('aria-pressed')!==String(busy())){idle=label;text.textContent=label;key.setAttribute('aria-pressed',String(busy()));key.title=label+'  K'}
 }
 function move(dt,w,s,held){
   if(!active)return false
   if(w||s||['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>held.has(k))){close();return false}
   return true
 }
 function lens(time,short,reduced){
   if(!active)return null
   const r=world(),q=r.level.q
   const {id,born,initial:d,here}=active,v=here.v
   const elapsed=path.age-born,p=reduced?.526:wave(0,duration[id]||5.477,elapsed),a=reduced?0:elapsed
   const pt=(x,z,y)=>{const p=q.at(x,z+v,y);return r.world.place(V(p.x,p.floor,p.z)).toArray()}
   const show=(x,z,y,j,k,h,fov=52)=>[pt(x,z,y),pt(j,k,h),short?min(93,fov+24.21):fov]
   if(id==='rail'){
     const k=path.elapse(id)
     // The first angle establishes the entire structure. The short
     // inverted point of view is only shown on explicit player input.
     if(reduced||k<1.171)return show(3.111-2.44*p,3.938,8.982,-.447,18.19,11.659,67.613)
     const shot=k<3.136?
       pieces.railcar([-7.99,11.3,3.771,.14,-1.1,2.312,short?78:55.34],k,true):
       pieces.railcar([8.115+5*p,7.284-13.937*p,4.366+2.798*p,.017,-.783,2.319,short?75:45.519],k,false)
     return shot||show(.61,.775,8.68,-.36,16.19,12.268,65)
   }
   if(id==='whale'){
     const since=path.elapse('whale')
     const impulse=wave(0,.634,since)*(1-wave(2.557,4.33,since))
     const x=-11.834*(-1.76+1.97*wave(-11,6,d)+1.9*wave(5,21,d))-.743*sin(time*.817)
     const y=10.2+5.8*wave(4,14,d)+.24*sin(time*.777)+.84*impulse
     const z=20.54-.44*sin(time*.357)
     const u=wave(.268,.754,p),l=wave(.788,1,p)
     return show(x-9.711+8.85*u+2.23*l,z-14.322+6.821*u+1.253*l,y+1.142+5.466*u-1.44*l,x-1.283+1.682*u,z-.31-1.477*u,y+1.536+2.766*u,66-23.16*u)
   }
   if(id==='gate'){
      const x=1.82*sin(time*1.341)+.36,y=2.25+.43*cos(time*2.131)+1.5*sin(PI*clamp(path.elapse('gate')/3.5))
      return show(-.442+.634*p,d+1.327,1.96+1.94*p,x,d+5.06+.75*sin(time*1.44),y,48.774)
   }
   if(id==='wind')return show(.43-.78*p,-3.47+8.46*p,2.696+.722*p,0,9.52,2.867,57.384)
   if(id==='rally')return show(-3.64+5.32*p,8.894,2.979-1.341*p,1.917+1.747*p,3.33,1.687,59)
   if(id==='crowd'){
     const f=wave(.19,.91,p)
     return show(.165+1.245*f,5.69+6.941*p,1.798+16*f,-6.561+6.468*f,10.637,2.621,52.6+10*p)
   }
   if(id==='reef')return show(.218*cos(3.81*p),1.823+13.116*p,1.68+.31*sin(2.27*p),.554-.38*p,5.451+16.413*p,2.24+1.618*p,59.118+12.631*p)
   if(id==='folio'){
      const enter=wave(.38,.97,p)
      return show(.246+7.189*enter,7.714+.116*p,7.442-3.618*enter,8.281+.849*enter,10.617+.196*p,1.937,52-8*enter)
   }
   if(id==='keys'){
     const r=path.elapse('keys')
     if(r<3.427&&!reduced){
       const f=clamp((r-.036)/.275,0,11)
       return show(.879-.327*sin(f*.52),-1.124+f,2.759+.367*cos(.561*f),4.19,.697+f,1.796,46.754+4.272*sin(.692*f))
     }
     return show(-.15-1.991*p,.43+4.38*p,2.94-1.28*p,-5.133,6.583+.711*sin(time*1.56),1.472,54-9*p)
   }
   if(id==='garden')return show(-5.116-5.673*p,1.713+8.1*p,5.111+11.099*p,-9.7,11.62,3.723-p,55.67)
   if(id==='bird')return show(-4.26+7.177*p,-.474+.649*p,5.133+3.19*p,-.439,19.44,6.744+.534*p,60.88)
   if(id==='pen')return show(1.68-2.822*p,.476+9.23*p,1.41+1.566*p,0,8.836+5.382*p,5.186,65.77)
   if(id==='mail')return show(-.731+1.38*p,.187+11.67*p,2.63+6.554*p,.224,22+21.944*p,7.371+4.06*p,64)
   return null
 }
 return {close,enter,refresh,busy,lens,move,available:()=>!key.hidden}
}
