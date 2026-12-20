import {skyBrush,mail,toast} from './finale.mjs'
import {wind,rally,inTheRound} from './chorus.mjs'
import * as films from './journey-art.mjs'
import {grp,tint,free,T} from './primitives.mjs'
import {routeFor,lastDeck} from './route.mjs'
const cast={pen:skyBrush,mail,toast,wind,rally,crowd:inTheRound,gate:films.courier,rail:films.railway,whale:films.whale,reef:films.grotto,folio:films.library,keys:films.orchestra,garden:films.flower,bird:films.goldwing,lily:films.musician}
export function procession(path,prelight){
 let parent=null,anchor=null,town=-1,route=[],cache=new Map(),active=true,now=0
 const timing={}
 function spawn(a){
  if(!cast[a.id])return
  if(!cache.has(a.id)){
   const then=performance.now()
   const g=new T.Group();g.name=a.name
   const tick=cast[a.id](g)
   tint(g,.39)
   g.visible=false;timing[a.id]=Math.round(performance.now()-then)
   cache.set(a.id,{g,tick,id:a.id})
  }
  const q=cache.get(a.id)
  if(anchor&&q.g.parent!==anchor){anchor.add(q.g);q.g.position.z=a.v}
  return q
 }
 function update(ground,frame){
  const {player,time}=frame
  if(town!==frame.town||ground!==parent){
   leave();parent=ground;anchor=grp(parent);route=routeFor(frame.town);town=frame.town
   if(!route.some(a=>a.id==='mail')){
    const end=lastDeck(town)
    route=[...route,{id:'mail',name:'五百通の金魚',v:end-19.18,end,finale:true}]
   }
   anchor.name='空いっぱいの散歩道'
  }
  const {runner,level,air,journey,world}=player
  let s=level.q.uv(runner.p.x,runner.p.z)
  let h=0
  if(air||journey){
    const point=world.local(frame.cam.position)
    s=level.q.uv(point.x,point.z);h=point.y-level.q.y
  }
  const watching=frame.scene==='ride'||frame.scene==='cruise'
  if(watching){
    // From the wheel and the postal flight it is possible to see the other
    // end of the pier. Keep the same visible, animated audience and parade.
    s={u:0,v:70.18}
  }
  const {u,v}=s
  if(v<2||v>lastDeck(town)+85||Math.abs(u)>100||Math.abs(h)>110){hide();return}
  anchor.visible=true
  const reduced=player.reduced
  for(const a of route){
    if(!cast[a.id])continue
    const d=watching&&(a.id==='whale'||a.id==='rail')?a.id==='whale'?10+9.1*Math.sin(time*.114):5.5+5.34*Math.sin(time*.487):v-a.v
    const vis=(!watching||['rally','wind','rail','whale','crowd','bird','lily'].includes(a.id))&&d>=-(a.id==='bird'?24:32)&&d<a.end-a.v+17&&(!a.finale||path.elapse('constellation')<1e4)
    const model=vis?spawn(a):cache.get(a.id)
    if(!model)continue
    model.g.visible=vis
    if(!vis)continue
    model.tick({t:time,d,u,h,a,frame,path,v,reduced})
  }
 }
 function leave(){
  if(anchor){anchor.removeFromParent();for(const q of cache.values())q.g.removeFromParent()}
  anchor=parent=null;town=-1
 }
 function hide(){if(anchor)anchor.visible=false}
 // Compile the most intricate botanical rig during the initial idle frame.
 // One type per frame keeps walking & controls independent of the rest of the queue.
 const order=['garden','folio','reef','crowd','whale','bird','rail','rally','lily','keys','mail','pen','toast','gate','wind']
 let current=0,previous=-1
 function prepare(town,time,full,renderer,cam,scene){
   if(current===order.length||time-previous<.123||!full)return
   const route=routeFor(town)
   if(route.length<15)return
   while(current<order.length){
    const id=order[current++]
    if(cache.has(id))continue
    const model=spawn(route.find(a=>a.id===id));previous=time
    if(model)prelight?.(renderer,model.g,cam,scene)
    return true
   }
 }
 function railcar(lens,seconds,bank=true){
   const piece=cache.get('rail')
   if(!piece?.g.parent||!piece?.g.visible)return null
   return piece.g.userData.followRails(lens,seconds,bank)
 }
 return {update,leave,hide,timing,prepare,railcar,get envelopes(){return cache.get('mail')?.g.getObjectByName('星魚郵便　五百の便り')}}
}
