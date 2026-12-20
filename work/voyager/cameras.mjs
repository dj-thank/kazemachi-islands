import {evening} from './evening.mjs'
import {afternoon} from './afternoon.mjs'
import {noon} from './noon.mjs'
import {morning} from './morning.mjs'
export function shoot(ctx,S){
 const out=morning(ctx,S)||noon(ctx,S)||afternoon(ctx,S)||evening(ctx,S)
 if(!out)throw Error(S.name)
 return out
}
