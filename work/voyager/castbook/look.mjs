// Vol. 1. No Math.random, server or build order is part of identity.
export const familyNames='うさぎ ペリカン ねこ やどかり いか はりねずみ こくじら たぬき きつね かえる ウーパールーパー ふくろう ひまわり サボテン きのこ だいこん 雲 ティーポット ほたる 文鳥 かたつむり くらげ たこ らっこ ペンギン あざらし えび 凧 懐中時計 こいのぼり'.split(' ')
export const dyes='ffd7aa f5a050 dc643d ab6247 704055 af5072 f284a5 ffc5bd b390db 8170c9 5476ab 3a9ec4 87c9ec aee4dd 5bc4bc 29978c 72a85d b3ce65 fbd154 e7ad35 f9e2c5 88a5b5 fff2d8 66495f'.split(' ')
export const clothes='bd3144 e95136 f08a26 d8a524 578246 15776a 009c9b 1285b3 23578c 3c386d 7250a3 b04d88 d66c75 f4b787 c0ddab 74c2cb 385365 974e38 e2d7c2'.split(' ')
export const dyeNames='桃の実 杏 柿 栗 あずき 木苺 桜 珊瑚 藤 すみれ 宵青 浅葱 空 雫 若水 常磐 草木 若葉 蜜 麦 薄絹 朝霧 生成り 桑'.split(' ')
export const uniformNames='紅 橙 茜黄 真鍮 苔 緑青 青緑 湖 海 瑠璃 菖蒲 葡萄 苺 薄橙 萌黄 雨 藍 焦茶 亜麻'.split(' ')
export const pins='野ばら 三日月 青葉 風車 鈴 ちょう結び 流れ星 封筒'.split(' ')
export function mix32(x){x=Math.imul(x^x>>>16,0x7feb352d);x=Math.imul(x^x>>>15,0x846ca68b);return (x^x>>>16)>>>0}
export function numberOf(v){
 if(typeof v==='string'&&!/^KZ-[0-9]{5}$/.test(v))throw RangeError('Resident ID '+v)
 const n=typeof v==='number'?v:Number(v.slice(3))
 if(!Number.isInteger(n)||n<1||n>50000)throw RangeError('Resident ID '+v)
 return n
}
export const labelOf=n=>'KZ-'+String(numberOf(n)).padStart(5,'0')
export function look(v){
 const n=numberOf(v)
 // One-to-one assignment in 30 × 24 × 19 × 8. Two independent rotations prevent a
 // ward of consecutive residents from wearing the same badge or colour.
 const pick=(n*73129+36121)%109440
 const shape=pick%30,skin=(Math.floor(pick/30)+shape*17)%24
 const outfit=(Math.floor(pick/720)+shape*13+skin*5)%19
 const pin=(Math.floor(pick/13680)+outfit*3+skin*5+shape*7)%8
 const h=mix32(n+237),k=mix32(n+66513)
 const stature=(923+(h%196))*.001, width=(886+((h>>>9)%231))*.001
 const yaw=(((k>>>16)%47)-23)*.017
 return {id:labelOf(n),n,shape,skin,outfit,pin,stature,width,side:(k>>>4)&1?1:-1,
         eyewear:((k>>>10)%7)<2?1:0,yaw,phase:(h>>>26)/64*6.28318,stepHz:.803+((k>>>8)%72)*.005,
         tint:(h>>>7)%7,attitude:(h>>>13)%9}
}
export function describe(d){
 return [familyNames[d.shape],dyeNames[d.skin]+'色',uniformNames[d.outfit]+'の差し色',(d.side>0?'左':'右')+'の'+pins[d.pin]+(d.eyewear?'と丸眼鏡':'')]
}
