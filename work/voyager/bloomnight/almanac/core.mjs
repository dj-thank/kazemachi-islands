// Shared calendar. No browser, network, world-model or runtime dependencies.
export const DAY_MS=24*60*1000
export const JST_MS=9*60*60*1000
const mod=(n,m)=>(n%m+m)%m
const pair=(ja,en)=>({ja,en})
export const PHASES=[
 ['midnight',0,4,'真夜中','Midnight'],['dawn',4,7,'夜明け','Dawn'],
 ['morning',7,12,'朝','Morning'],['day',12,17,'昼','Daylight'],
 ['sunset',17,20,'夕暮れ','Sunset'],['night',20,24,'夜','Night']
].map(([id,start,end,ja,en],index)=>({id,start,end,index,label:pair(ja,en)}))
const millis=ms=>{if(!Number.isFinite(ms)||Math.abs(ms)>8e15)throw new RangeError('Invalid epoch milliseconds');return Math.floor(ms)}
export function clockAt(ms){
 ms=millis(ms)
 const cycle=Math.floor(ms/DAY_MS),fraction=mod(ms,DAY_MS)/DAY_MS,hour=fraction*24
 const phase=PHASES.find(p=>hour>=p.start&&hour<p.end)
 const dayKey=new Date(ms+JST_MS).toISOString().slice(0,10)
 return {epochMs:ms,cycle,fraction,hour,minute:Math.floor(hour*60),phase:phase.id,phaseIndex:phase.index,phaseLabel:phase.label,dayKey,
  phaseStart:cycle*DAY_MS+phase.start*60000,phaseEnd:cycle*DAY_MS+phase.end*60000,nextDayAt:(Math.floor((ms+JST_MS)/86400000)+1)*86400000-JST_MS}
}
// Stable integer mixing is used for scenery variety, never for authentication.
export function seedOf(value){let s=2166136261;for(const ch of String(value)){s^=ch.charCodeAt(0);s=Math.imul(s,16777619)}return s>>>0}
export function townIdentity(t){
 if(!Number.isInteger(t)||t<0||t>500)throw new RangeError('Town ID must be 0..500')
 return {townId:t,region:t===0?0:Math.ceil(t/10),kind:t===0?10:(t-1)%10,code:t===0?'PORT':String(t).padStart(3,'0')}
}
const zonesJA='大環港|陽だまり|夜明け|星降り|南風|若葉|雲間|初雪|朝凪|木漏れ日|夏至|銀河|日和|夕映え|凪待ち|青空|雨上がり|彗星|風見|玉響|夕月|春風|玲瓏|満月|青嵐|白波|潮騒|山吹|ひばり|流星|藤色|天の川|露草|森影|宵待ち|そよ風|水鏡|ひまわり|遠雷|茜|日輪|澄空|七色|薄明|星屑|青葉|かげろう|波音|金糸|紅葉|彼方'.split('|')
const zonesEN='Grand Ring|Sunlit|Dawn|Starfall|Southwind|First Leaf|Cloudbreak|First Snow|Still Morning|Dappled Light|Solstice|Galaxy|Fairweather|Afterglow|Stillwind|Blue Sky|After Rain|Comet|Windvane|Fleeting Light|Evening Moon|Springwind|Crystal Light|Full Moon|Summer Gale|Whitecap|Tidesong|Marigold|Skylark|Meteor|Wisteria|Milky Way|Dayflower|Woodshade|Nightfall|Zephyr|Mirrorwater|Sunflower|Distant Thunder|Madder|Sunwheel|Clear Sky|Rainbow|Twilight|Stardust|Greenleaf|Heat Haze|Surfside|Gold Thread|Autumn Leaf|Farwater'.split('|')
const customsJA='継ぎ合わせた帆|手のひら時計|朝の音の木札|交代の小さな窓|角を曲がる湯気|ほどけない若葉|洗濯日和の鐘|夏の雪型|ふたりで張る帆|曲がり角の木|続きを待つ独楽|二軒の星座|普段着の日|隣の赤い糸|預かり風車|うちの青い戸|小さな空の番|伸びていく尾|風の当番|一拍だけの店|欠けた月の相棒|開いた箱|瓶の中の晴れ|隣まで届く匙|ほどいた結び目|波ひとつぶん|返事の貝|初めての黄色|背伸びの屋根|明日のかなづち|長話の染め布|裏側のふたつの印|朝だけの青|旅をする椅子|夜番のひと口|縮んだお店|さかさ看板|最後のひまわり|ゆっくり数える玉|畳んだあとの夕日|曲がる車輪|向こうと同じ布|抜けた一本|朝と夜のはざま|ポケットの夜空|枝の下の入口|揺れる縫い目|二度目のことば|ほつれの勲章|葉裏のお茶会|空けておく一席'.split('|')
const customsEN='A patched sail|A palm sundial|A first-sound tablet|A shift-change window|Steam around the corner|An uncut green thread|The washing bell|A summer snowflake|A sail for two|The tree at the bend|An unfinished spinning top|Two-house constellations|An ordinary-day shirt|A neighbour’s red thread|A borrowed windmill|Our blue door|A little patch of sky|A growing comet tail|The wind keeper|A one-beat shop|A friend for the moon|An open moving box|Sunshine in a bottle|A very long spoon|An untied knot|One wave of time|A shell that answers|The first yellow|Rooftops on tiptoe|Tomorrow’s hammer|Long-conversation cloth|Two marks on the back|Morning-only blue|The travelling chair|A night-shift spoonful|A pocket-size shop|An upside-down sign|The last sunflower|Slow-counting beads|A folded sunset|A crooked wheel|The same distant cloth|One missing colour|Between morning and night|Pocketful of stars|A doorway of branches|A wavering seam|Words said twice|A medal for frayed cloth|A tea party under leaves|A seat kept empty'.split('|')
const kindsJA='風車港|環状駅|花市場|天文台|硝子街|音楽堂|果樹園|帆船港|図書塔|灯台|出発港'.split('|')
const kindsEN='Windmill Port|Loop Station|Flower Market|Observatory|Crystal Quarter|Music Hall|Orchard|Sail Harbor|Library Tower|Lighthouse|Departure Harbor'.split('|')
const peopleJA='風車の世話人|時計係|花の包み手|星図係|硝子の磨き手|楽譜の写し手|果実の籠編み|帆の縫い手|本の修理人|灯火の番人|港の案内人'.split('|')
const peopleEN='Wind keeper|Clock keeper|Flower wrapper|Star mapper|Glass polisher|Music copyist|Basket weaver|Sail mender|Book restorer|Light keeper|Harbor guide'.split('|')
export function townCulture(t){const a=townIdentity(t);return {...a,regionName:pair(zonesJA[a.region],zonesEN[a.region]),kindName:pair(kindsJA[a.kind],kindsEN[a.kind]),custom:pair(customsJA[a.region],customsEN[a.region]),host:pair(peopleJA[a.kind],peopleEN[a.kind])}}
export const WEATHER=['clear','cloud','rain','mist','wind']
export function weatherAt(t,ms){const c=clockAt(ms),a=townIdentity(t),seed=seedOf(`${c.dayKey}:${a.region}:${Math.floor(c.hour/4)}`),type=WEATHER[seed%WEATHER.length];return {type,region:a.region,intensity:.25+(seed%60)/100,windAngle:seed%360,windSpeed:type==='wind'?.8:.15+(seed%25)/100,seed,until:Math.min(c.nextDayAt,c.cycle*DAY_MS+(Math.floor(c.hour/4)+1)*4*60000)}}
const games=[
 {id:'stars',title:pair('屋根をつなぐ星図','A constellation of rooftops'),instruction:pair('光る見本の順に、星を４つ結ぼう。見本はいつでも見られるよ。','Join four stars in the order shown. The guide stays visible.'),reward:pair('窓辺の星図','Window constellation'),story:pair('夜番の人と早番の人が、別々の窓から同じ星図をつくる。あなたの線が最後の一軒につながる。','The night shift and early shift draw from different windows. Your line reaches the final house.')},
 {id:'garden',title:pair('ひとしずくの花時計','The one-drop flower clock'),instruction:pair('花を選び、しずくを分けよう。３輪をそれぞれ見本の水位まで。','Choose a flower and share the drops. Fill each of three flowers to its guide line.'),reward:pair('朝露の花びら','Dew petal'),story:pair('遅く起きた人にも花が残るよう、きょうの水やりは少しずつ。余ったしずくは、また分け直せる。','They water a little at a time, leaving flowers for late risers. Any extra drop can be shared again.')},
 {id:'weave',title:pair('風を渡す小さな帆','A small sail for the wind'),instruction:pair('３枚の風見を回して、矢印を風の通り道に合わせよう。','Turn the three vanes to match the wind arrows.'),reward:pair('風の縫い目','Wind seam'),story:pair('隣の家の屋根だった布が、今は誰かの帆になる。向きをそろえると、縫い目から光がこぼれる。','Cloth from a neighbour’s old roof becomes a sail. Align the vanes and light spills through its seams.')},
 {id:'bells',title:pair('帰り道の四つの音','Four notes on the way home'),instruction:pair('見本の４音を左から返そう。音を出さなくても遊べるよ。','Echo the four notes from left to right. Sound is optional.'),reward:pair('帰り道の音符','Homeward note'),story:pair('今日は演奏会に間に合わない人にも、帰り道の小さな合奏を。窓の明かりも、音と一緒に返事をする。','A tiny concert waits for those who missed the main performance. The windows answer each note with light.')},
 {id:'lantern',title:pair('色を分けあう灯り舟','Lantern boats of shared colour'),instruction:pair('３つの灯りを、岸辺の見本と同じ色にしよう。舟を押すと色が変わるよ。','Tap each of three boats to match the colours on the bank.'),reward:pair('灯り舟の切符','Lantern-boat ticket'),story:pair('向こう岸の人は、同じ色を窓に置いて待っている。言葉が届かなくても、ここにいるよと伝わる。','Across the water, someone waits with the same colour in a window. Even without words, they know you are here.')}
]
export const GAME_IDS=games.map(g=>g.id)
function eventForPhase(t,ms,phaseIndex){
 const c=clockAt(ms),culture=townCulture(t),phase=PHASES[phaseIndex],dailySeed=seedOf(`${c.dayKey}:${t}`),game=games[(dailySeed+(phaseIndex===5?2:phaseIndex))%games.length]
 const startsAt=Math.max(c.nextDayAt-86400000,c.cycle*DAY_MS+phase.start*60000),endsAt=Math.min(c.nextDayAt,c.cycle*DAY_MS+phase.end*60000)
 return {...culture,...game,game:game.id,id:`${c.dayKey}/${t}/${phase.id}`,collectionKey:`${c.dayKey}/${t}`,dayKey:c.dayKey,phase:phase.id,phaseLabel:phase.label,startsAt,endsAt,seed:seedOf(`${c.dayKey}:${t}:${phase.id}`),weather:weatherAt(t,startsAt),active:ms>=startsAt&&ms<endsAt,discovery:pair(`${zonesJA[culture.region]}に伝わる「${customsJA[culture.region]}」。${kindsJA[culture.kind]}の${peopleJA[culture.kind]}が、今日はあなたの一手を待っている。`,`${customsEN[culture.region]} is a custom of ${zonesEN[culture.region]}. Today, the ${peopleEN[culture.kind].toLowerCase()} at the ${kindsEN[culture.kind].toLowerCase()} is waiting for your touch.`)}
}
export const eventAt=(t,ms)=>eventForPhase(t,ms,clockAt(ms).phaseIndex)
export function eventsForTown(t,ms){const c=clockAt(ms),current=eventAt(t,ms),next=eventAt(t,current.endsAt);return {current,next,clock:c,weather:weatherAt(t,ms)}}
export function puzzleFor(event){const s=event.seed;return {sequence:Array.from({length:4},(_,i)=>(s>>>(i*5))%5),targets:Array.from({length:3},(_,i)=>1+(s>>>(i*7))%3),turns:Array.from({length:3},(_,i)=>(s>>>(i*6))%4),colours:Array.from({length:3},(_,i)=>(s>>>(i*5))%4)}}
export function judgePuzzle(event,solution){if(!Array.isArray(solution))return false;const p=puzzleFor(event),want=event.game==='garden'?p.targets:event.game==='weave'?p.turns:event.game==='lantern'?p.colours:p.sequence;return solution.length===want.length&&want.every((v,i)=>v===solution[i])}
// Validates a submitted play against the same calendar and puzzle as the client.
// This is consistency validation, not proof of a human play; authenticate and dedupe at the server.
export function validateCompletion(receipt,nowMs){
 try{
  const now=millis(nowMs),{townId,startedAt,completedAt,eventId,solution}=receipt||{}
  townIdentity(townId);millis(startedAt);millis(completedAt)
  if(completedAt<startedAt+1500||completedAt>startedAt+10*60000||completedAt>now+5000||now-completedAt>120000)return {ok:false,reason:'time'}
  const event=eventAt(townId,startedAt)
  if(event.id!==eventId||completedAt>event.endsAt+120000)return {ok:false,reason:'event'}
  if(!judgePuzzle(event,solution))return {ok:false,reason:'puzzle'}
  return {ok:true,eventId:event.id,townId,dayKey:event.dayKey,collectionKey:event.collectionKey,game:event.game,reward:event.reward}
 }catch{return {ok:false,reason:'invalid'}}
}
