import {ports,shortName,gardenSpots,flowerNames,flowerColors,voiceNames,voiceColors} from './places.mjs'
import {HALL,MARKET,RAIL,conductor,sameTrip,blossomList} from './ensemble.mjs'
import {metronome} from './metronome.mjs'
const $=s=>document.getElementById(s)
const uid=()=>crypto.randomUUID?.()||Math.random().toString(36).slice(2).padEnd(8,'0')
const byLabel=(arr,i)=>arr[i]||'お休み'
const paint=['#00777c','#b92c5b','#6741a9']
export function activities({silent=()=>false,social,travel,move,notify,play,hit,light,setFlowers,excursion,riding,refreshMap,measure=()=>{}}){
 const me=social.myself,players=()=>social.players(),list=()=>players().filter(p=>p.d===me.d)
 let last=-1,brush=1,pattern='10203040',silenceKey='',mapKey='',folded=false,changing=false
 const performers=()=>players().filter(p=>p.d===HALL&&p.part?.score)
 const listening=()=>me.spot!==4&&$('listen').checked
 const voices=()=>performers().filter(p=>p.id===me.id||listening())
 const clock=metronome({silent,players:voices,fail(){
 notify('音声を使えないため、光の拍で演奏します')
 },paint(beat,notes){
 for(let [i,el] of [...$('score').children].entries())el.classList.toggle('beat',i===beat)
 $('score').dataset.beat=String(beat);$('score').dataset.voices=notes.join(',')
 for(let [i,el] of [...$('timbres').children].entries())el.classList.toggle('tone',notes.includes(i))
 measure(beat);if(notes.length)light(notes)
 }})
 const expand=want=>{folded=!want;document.body.classList.toggle('folded',folded);$('playArea').hidden=folded;$('fold').setAttribute('aria-expanded',String(want));$('fold').title=want?'操作をたたむ':'操作を開く';$('fold').textContent=want?'⌄':'⌃'}
 $('fold').onclick=()=>expand(folded)
 for(let el of $('express').children)el.onclick=()=>{expand(true);travel(+el.dataset.port)}
 function train(to){
 if(!social.connected)return notify('接続後に行き先を選べます')
 move(2);expand(true);social.setPart({to,leader:me.id,trip:uid()})
 play('select',.24);notify('一人でも出発できます。仲間を待つ場合は、このままお待ちください。')
 }
 $('trainMarket').onclick=()=>train(MARKET);$('trainHall').onclick=()=>train(HALL)
 $('board').onclick=()=>{
 const host=social.peers.get($('fromTrain').value)
 if(!conductor(host))return notify('この便はもう出ています')
 move(2);social.setPart(host.part);play('select',.24)
 notify(host.name+'さんの便に乗りました')
 }
 $('unseat').onclick=()=>{social.setPart(null);move(10);notify('ホームに戻りました')}
 $('depart').onclick=()=>social.depart()
 $('ride').onclick=()=>excursion()
 function station(){
 const offers=list().filter(p=>p.id!==me.id&&conductor(p))
 const ticket=me.part
 if(ticket&&!conductor(me)&&!offers.some(p=>sameTrip(p.part,ticket))){
 social.setPart(null);notify('乗っていた便の募集が終わりました');return station()
 }
 const waiting=ticket?list().filter(p=>sameTrip(p.part,ticket)).length:0
 $('activity').textContent=ticket?(conductor(me)?'出発の準備':'発車待ち'):riding()?'空の列車に乗車中':'列車の行き先を選ぶ'
 $('attendance').textContent=ticket?waiting+'人が乗車中':list().length+'人が駅にいます'
 $('routes').hidden=!!ticket;$('offers').hidden=!!ticket||!offers.length;$('seated').hidden=!ticket
 $('ride').textContent=riding()?'駅に戻る':'一周する'
 const select=$('fromTrain'),previous=select.value
 select.replaceChildren(...offers.map(p=>new Option(p.name+'　'+shortName[p.part.to]+'行き',p.id)))
 if(offers.some(p=>p.id===previous))select.value=previous
 if(ticket){
 const host=conductor(me)?'上階ホーム':social.peers.get(ticket.leader)?.name+'さんの便'
 $('ticket').textContent=shortName[ticket.to]+'行き ・ '+host;$('ticket').title=$('ticket').textContent
 $('depart').hidden=!conductor(me)
 }
 }
 function choose(k){
 if(me.d!==MARKET)return
 if(me.spot!==gardenSpots[k])move(gardenSpots[k])
 expand(true)
 if(me.part?.flower===k)return move(5)
 social.setPart({flower:k});play('discover',.32);notify(flowerNames[k]+'を門の花輪に飾りました')
 }
 flowerNames.forEach((name,i)=>{
 const b=document.createElement('button');b.id='garden'+i;b.textContent=name;b.style.setProperty('--ink',flowerColors[i]);b.onclick=()=>{move(gardenSpots[i]);play('select',.17)}
 $('gardens').append(b)
 })
 $('pluck').onclick=()=>{const k=gardenSpots.indexOf(me.spot);if(k>=0)choose(k)}
 $('putBack').onclick=()=>{social.setPart(null);play('step',.19)}
 $('visitGate').onclick=()=>move(me.spot===5?3:5)
 function market(){
 const colors=blossomList(list()),n=list().filter(p=>p.part).length,k=gardenSpots.indexOf(me.spot),choice=me.part?.flower
 setFlowers(colors)
 $('activity').textContent=k>=0?flowerNames[k]+'の庭':me.spot===5?'花輪の門':'花を探す小道を選ぶ'
 $('attendance').textContent=n?n+'人で'+colors.length+'色の花輪':list().length+'人が市場にいます'
 for(let [i,b] of [...$('gardens').children].entries()){
 b.setAttribute('aria-pressed',String(k===i));b.classList.toggle('picked',i===choice)
 }
 const canPick=k>=0&&k!==choice
 $('flowers').textContent=choice!=null?'自分の花　'+flowerNames[choice]:k>=0?'花の鉢を押しても摘めます':'ひとり一輪ずつ飾れます'
 $('putBack').hidden=choice==null||canPick
 $('pluck').hidden=!canPick;$('pluck').textContent=choice!=null?'摘み替える':'花を摘む'
 $('visitGate').textContent=me.spot===5?'噴水へ戻る':'花輪を見る'
 $('visitGate').classList.toggle('main',!canPick)
 }
 function instrument(i){
 if(me.d!==HALL)return
 brush=i+1
 for(let [j,b] of [...$('timbres').children].entries())b.setAttribute('aria-pressed',String(j===i))
 }
 voiceNames.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name;b.id='voice'+i;b.style.setProperty('--ink',voiceColors[i])
 b.onclick=()=>hit(i);$('timbres').append(b)
 })
 for(let i=0;i<8;i++){
 const b=document.createElement('button');b.id='step'+i
 b.onclick=()=>{
 const note=Number(pattern[i])===brush?0:brush
 pattern=pattern.slice(0,i)+note+pattern.slice(i+1)
 if(note&&!clock.running){play(['marimba','drum','piano','harp','chime'][note-1],.26);light([note-1])}
 if(me.part)social.setPart({score:pattern});else update()
 }
 $('score').append(b)
 }
 function hall(){
 const all=performers(),active=!!me.part
 $('activity').textContent=active?'8拍の合奏':'楽器を選んで拍に置く'
 $('attendance').textContent=all.length?all.length+'人が演奏中':'8拍 ・ 100 BPM'
 if(!active&&clock.running)clock.stop()
 if(active&&!clock.running)clock.start()
 instrument(brush-1)
 for(let [j,b] of [...$('score').children].entries()){
 const i=Number(pattern[j])-1
 const partners=[...new Set(voices().filter(p=>p.id!==me.id).map(p=>Number(p.part.score[j])-1).filter(n=>n>=0))]
 const name=byLabel(voiceNames,i)+(partners.length?'　仲間の音 '+partners.map(n=>voiceNames[n]).join('・'):'')
 b.setAttribute('aria-pressed',String(i>=0));b.setAttribute('aria-label',(j+1)+'拍目 '+name);b.title=b.ariaLabel
 b.textContent=String(j+1);b.style.setProperty('--ink',voiceColors[i]||'#dee9f2')
 const row=document.createElement('i')
 for(let partner of partners){const v=document.createElement('i');v.style.background=voiceColors[partner];row.append(v)}
 b.append(row)
 }
 $('score').dataset.pattern=pattern
 $('perform').textContent=active?'■ 止める':'▶ 合奏する';$('perform').setAttribute('aria-pressed',String(active))
 $('erase').textContent=Number(pattern)?'消す':'お手本'
 $('perform').disabled=!Number(pattern)
 $('howTo').textContent=!listening()?'自分の音だけ':!Number(pattern)?'拍を選んで開始':voices().some(p=>p.id!==me.id)?'丸は仲間の音':active?'演奏中も編集可':'同じ音で消す'
 $('quiet').textContent=me.spot===4?'舞台へ戻る':'静かな桟橋'
 const key=voices().map(p=>p.id+p.part.score).join(',')+listening()
 if(key!==silenceKey){silenceKey=key;if(active)clock.refresh()}
 }
 $('quiet').onclick=()=>move(me.spot===4?3:4)
 $('perform').onclick=()=>{
 if(me.part)return social.setPart(null)
 if(me.spot!==4&&me.spot!==3)move(3)
 social.setPart({score:pattern})
 }
 $('erase').onclick=()=>{pattern=Number(pattern)?'00000000':'10203040';social.setPart(null)}
 function busy(id){
 if(id===HALL&&performers().length)return '♪ '+performers().length+'人が演奏中'
 if(id===RAIL){
 const dest=[...new Set(players().filter(conductor).map(p=>p.part.to))]
 if(dest.length)return dest.length>1?'2方面 乗車受付中':shortName[dest[0]]+'行き 受付中'
 }
 if(id===MARKET&&blossomList(players()).length)return blossomList(players()).length+'色の花輪'
 if(id<50&&!ports.includes(id)){
 const n=players().filter(p=>p.d===id&&p.part?.play).length
 if(n)return n+'人が参加中'
 }
 return ''
 }
 function update(){
 if(changing)return
 changing=true
 try{
 const here=me.d
 $('venue').hidden=!ports.includes(here)||me.spot>=12
 document.body.classList.toggle('venue',!$('venue').hidden)
 document.body.classList.toggle('concert',here===HALL&&!$('venue').hidden)
 if(last!==here){expand(true);last=here;if(here!==HALL&&clock.running)clock.stop()}
 for(let [i,b] of [...$('express').children].entries()){
 const d=Number(b.dataset.port),marker=b.querySelector('b'),label=busy(d)
 b.setAttribute('aria-current',d===here?'location':'false');b.title=shortName[d]+(label?'　'+label:'')
 marker.hidden=!label;marker.textContent=label.replace('2方面 乗車受付中','2方面 受付中').replace('行き 受付中','行き').replace('人が演奏中','人演奏中');marker.ariaLabel=label
 if(d===here)$('venue').style.setProperty('--accent',paint[i])
 }
 const key=ports.map(busy).join('/')+players().filter(p=>p.part?.play).map(p=>p.d).sort().join(',')
 if(key!==mapKey){refreshMap();mapKey=key}
 $('railDesk').hidden=here!==RAIL;$('flowerDesk').hidden=here!==MARKET;$('musicDesk').hidden=here!==HALL
 if(here===RAIL)station();if(here===MARKET)market();if(here===HALL)hall()
 }finally{changing=false}
 }
 function interact(obj){
 const {action,flower,note}=obj.userData
 if(Number.isInteger(note)){hit(note);return true}
 if(action==='train'){
 if(me.part){expand(true);move(2);return true}
 train(obj.userData.line===0?MARKET:HALL);return true
 }
 if(action==='platform'){expand(true);move(me.part?2:10);return true}
 if(action==='pick'){choose(flower);return true}
 if(action==='wreath'&&me.spot!==5){move(5);return true}
 return false
 }
 return {update,interact,instrument,busy,focus:()=>expand(true),soundChanged(){clock.soundChanged();update()}}
}
