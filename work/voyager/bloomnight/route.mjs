// Public stop numbers. Night markets have short local walks, with a long
// open-air presentation at five stations whose rail and flight clearance was measured.
export const theatres=[23,0,6,467,500]
export const acts=[
 ['gate','夜市の入口','今夜の合図は、小鳥にまかせて。','小鳥を呼ぶ','The night market'],
 ['wind','風の門','ひと息で、門の向こうまで。','追い風を送る','Through the wind gate'],
 ['rally','七つの言葉','七つの声で、同じことを言ってる。','みんなに呼びかける','Seven ways to say go'],
 ['crowd','虹の観客席','ほら、手を振り返してくれる。','虹の波を起こす','A wave of colour'],
 ['rail','宙返りの急行','レールは、走りながら架けるもの。','列車をもう一周','The sky loop'],
 ['whale','泳ぐ港町','あの屋根の下に、誰かいる。','クジラと挨拶する','A town that swims'],
 ['reef','空の中の海','光るクラゲの間を、魚が抜けていく。','魚を集める','An ocean in the sky'],
 ['folio','楽譜の街','ページをひらくと、家にも明かりが。','絵本をひらき直す','A city between pages'],
 ['keys','鍵盤の湖','足の裏で、弾いてみよう。','水の合奏を始める','The singing lake'],
 ['garden','ひとしずくの庭','最後のしずくが、花を起こす。','花に水をあげる','A drop in the garden'],
 ['bird','光の鳥','小さな羽が集まって、大きな翼になる。','翼をひらく','A sky full of wings'],
 ['pen','星の筆','右へ、左へ。歩いた線が空に残る。','流れ星に触れる','A brush of light'],
 ['lily','リリベルの鈴','レ、ラ、高いレ。覚えてる？','三音を返す',"Lily’s bell"],
 ['mail','空いっぱいの返事','遠くの窓から、また一通。','五百の街に合図する','A sky full of replies'],
 ['toast','二人の桟橋','五百通の返事が、きみの金魚になる。','五百通の金魚を呼ぶ','A cup for each of us']
].map(([id,name,hint,verb,en],i)=>({id,name,hint,verb,en,i}))
const full=[40.4,60.8,68.8,75.2,86.2,101,115.6,133.6,149,167.1,182,196,207.3,217.8,230.6]
const programs=[
 [1,4],[10,11],[7,9],[5,6],[9,10],[8,12],[7,13],[3,4],[6,11],[5,13]
]
export const topicFor=t=>t>0?(t-1)*7%10:9
export const isMain=t=>theatres.includes(t)
export const lastDeck=t=>isMain(t)?239:105.4
export const middleKey=(route)=>route.find(x=>x.id==='keys')?.v
const byTown=new Map()
export function routeFor(t){
 if(byTown.has(t))return byTown.get(t)
 const fullWalk=isMain(t),k=topicFor(t)
 const ids=fullWalk?acts.map(a=>a.i):[0,...programs[k],14]
 const vs=fullWalk?full:[40.4,63.4,80.6,97.5]
 const route=ids.map((n,i)=>({...acts[n],ix:i,v:vs[i],end:vs[i+1]||lastDeck(t)}))
 byTown.set(t,route)
 return route
}
export function along(t,v){
 if(v<39.96)return null
 return routeFor(t).find(a=>a.end>v)||routeFor(t).at(-1)
}
export function pathName(t,v){return along(t,v)?.name||'星渡り遊歩道'}
export function widthAt(t,v){
 if(v<62.5||v>=lastDeck(t)-.31)return 0
 if(v>lastDeck(t)-10.65)return 5.87
 return 2.89
}
export const colors=[0xffb64f,0xdaafff,0xabdd78,0x87d9ff,0xf997b1,0xff9b56,0x83d8c5,0xff7049,0xbeaaed,0x6bdbde]
export const code=t=>t?String(t).padStart(3,'0'):'港'
export const asPoint=(a,h)=>({...a,height:h})
export const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
export const wave=(a,b,v)=>{const p=clamp((v-a)/(b-a));return p*p*(3-2*p)}
export const hump=(a,b,c,d,v)=>wave(a,b,v)*(1-wave(c,d,v))
export const mix=(a,b,k)=>a+(b-a)*k

