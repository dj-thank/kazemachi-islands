// Only the festival edition adds a cart. Reuse the original resident clock,
// side of the street, diary and walk cycles in all its districts.
export function expressMarket(key,patch){
 if(key==='porch'){
   patch('function desired(){','function desired(){if(state.morning?.t===state.t)return state.morning.ids')
   patch('look:state.face,talking,speaking','look:options.morningShop?.id||state.face,talking,speaking,shop:options.morningShop')
 }
 if(key==='figures'){
   patch('const recorded=sound.mouth?.(a.n)??0','const recorded=sound.mouth?.(a.n)??0,service=F.shop?.id===a.n?F.shop:null')
   patch('const speak=sound.speaking?recorded:', 'const speak=service?(sound.speaking?recorded:.492*service.talk):sound.speaking?recorded:')
   patch('place(a,a.u,a.v,a.at.h,yaw,t,react,mood===','place(a,a.u,a.v,a.at.h,yaw,t,service?service.reply*.77:react,service?.reply>.1?.87:mood===')
   patch('greet:frame.talking===a.n?1:', 'serviceFill:!a.step&&frame.shop?frame.shop.fill:0,greet:frame.shop?.id===a.n?frame.shop.cue:frame.talking===a.n?1:')
 }
 if(key==='directory'){
   patch("let text=actor(n)+transport(n)+opts(b('plan/'+n,",`let text=actor(n)+'<button type="button" class="lit full" data-yo="snack-for-'+n+'">好きな一皿を届ける　·　仕事の時間へ　→</button>'+transport(n)+opts(b('plan/'+n,`)
 }
 if(key==='high-street'){
   patch('u=now.u;v=now.v;angle=now.direction;go=now.go','u=marketAisle(now.u,now.v,options.morningShop);v=now.v;angle=now.direction;go=now.go')
   return "import {aisle as marketAisle} from 'islands:milk-cart'\n"
 }
 return ''
}
