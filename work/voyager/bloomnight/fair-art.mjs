import {streetDress} from './verandahs.mjs'
import {willCall} from './will-call.mjs'
import {glasshouse} from './keepsake.mjs'
import {rigWindship} from './air-mail.mjs'
import {summerVisitors} from './summer-visitors.mjs'
import {skyLetters} from './skyletters.mjs'
import {T,free,grp,tint,V} from './primitives.mjs'
import {summerWheel} from './wheel.mjs'
import {raiseStalls} from './arcade.mjs'
import {topicFor,colors} from './route.mjs'
// Make only the next market. A single detached group is safe to abandon
// on a change of destination. The live roster, minute and interactions
// are resolved by update() after arrival, never by the forecast.
function* assemble(parent,town,W,ctx){
 const ship=yield* rigWindship(parent,town)
 yield
 const q=grp(parent),townColor=colors[topicFor(town)]
 const garden=glasshouse(parent,town,ctx),counter=willCall(parent,town)
 yield
 const sashes=streetDress(q,town,W)
 yield
 const stalls=yield* raiseStalls(q,town)
 yield
 const wheel=summerWheel(q,townColor),sky=grp(parent),letters=skyLetters(sky,town),friends=summerVisitors(parent,town,ctx)
 tint(q,.41)
 function update(frame){
   const {level,runner,air,journey,world}=frame.player
   const p=air||journey?world.local(frame.cam.position):runner.p
   const {u,v}=level.q.uv(p.x,p.z)
   counter.update(frame,u,v);letters(frame,u,v);friends.update(frame,u,v);garden.update(frame,u,v)
   ship.root.visible=frame.scene==='cruise'||(!frame.scene||frame.scene==='ride'||frame.scene==='tour')&&v<160&&Math.abs(u)<196&&p.y-level.q.y<160
   if(ship.root.visible&&frame.scene!=='cruise')ship.animate(frame.time,frame.call)
   q.visible=!frame.scene||frame.scene!=='entry'
   if(frame.scene!=='ride'&&(v< -92||v>207||Math.abs(u)>165||p.y-level.q.y>176)){q.visible=false}
   if(q.visible){sashes(u,v,true);stalls(frame.time,u,v);wheel.tick(frame)}
 }
 return {update,wheel,ship,garden,friends,counter,get root(){return q},dispose(){counter.dispose();friends.dispose();garden.dispose();free(ship.root);free(q);free(sky)}}
}


export function trainMarket(W,ctx,prelight){
 let next=null
 function clear(){
   if(next){
     if(next.market)next.market.dispose()
     else{next.jobs.return();free(next.bay)}
     next=null
   }
 }
 function prepare(town){
   if(next?.town===town)return next
   clear()
   const bay=new T.Group()
   return next={town,bay,jobs:assemble(bay,town,W,ctx),market:null,lit:false}
 }
 function work(yard){
   const part=yard.jobs.next()
   if(part.done)yard.market=part.value
 }
 function preview(town,R,cam,scene){
   if(!Number.isInteger(town)||town<0||town>500){clear();return false}
   if(next?.lit&&next.town===town)return false
   const yard=prepare(town)
   if(!yard.market)work(yard)
   else{prelight(R,yard.bay,cam,scene);yard.lit=true}
   return true
 }
 function arrive(parent,town){
   const yard=prepare(town)
   while(!yard.market)work(yard)
   parent.add(...yard.bay.children)
   next=null
   return yard.market
 }
 return {preview,arrive,clear}
}