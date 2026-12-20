// A private test bench. It receives no chat channel or send function.
import {gate,languages} from './post-office.mjs'
import {labels,phrases,phraseText,sourceOf} from './phrasebook.mjs'
const $=id=>document.getElementById(id)
export function rehearsal({output,origin,models,explain}){
 const form=$('rehearsal'),input=$('testLine'),result=$('testResult'),repeat=$('testBurst')
 let seq=0
 function reset(clear=false){
  seq++;result.textContent='';result.hidden=true;result.removeAttribute('data-state')
  if(clear)input.value=''
 }
 function show(state,message){
  result.hidden=false;result.dataset.state=state;result.textContent=message
 }
 function example(){
  reset()
  input.value=phrases[30][origin.value]
 }
 input.addEventListener('input',()=>reset())
 $('loadPhrase').onclick=example
 $('testPane').addEventListener('toggle',()=>{if($('testPane').open&&!input.value)example()})
 form.onsubmit=async e=>{
  e.preventDefault()
  const token=++seq
  const check=gate().take('local',input.value)
  if(!check.ok){show('filtered',explain[check.reason]);return}
  const text=check.text,target=output.value
  if(!languages.includes(target)){show('raw','原文のみ　'+text);return}
  const phrase=phraseText(text,target)
  if(phrase){show('phrase','定型訳　'+phrase.text);return}
  const from=sourceOf(text,origin.value),pair=from+'-'+target,engine=models.get(pair)
  if(from===target){show('raw','原文　'+text);return}
  if(!engine){show('raw','原文で届きます。上で「'+labels[from]+' → '+labels[target]+'」を有効にすると、自由な文も試せます。');return}
  const valid=()=>token===seq&&models.get(pair)===engine
  show('waiting','端末で翻訳しています…')
  engine.chain=engine.chain.then(async()=>{
   if(!valid())return
   const reply=await engine.instance.translate(text)
   if(valid())show('local','端末訳　'+reply)
  }).catch(()=>{if(valid())show('raw','訳せなかったため、原文で届きます。')})
 }
 repeat.onclick=()=>{
  seq++
  const test=gate(),examples=[phrases[0].en,phrases[0].en,phrases[1].ja,phrases[2].ko,phrases[3].pt,phrases[4].fr]
  const attempts=examples.map((q,i)=>test.take('example',q,i*430))
  const counts=['duplicate','busy'].map(reason=>attempts.filter(q=>q.reason===reason).length)
  show('simulation','例文6件のうち、'+attempts.filter(q=>q.ok).length+'件が届きます。重複'+counts[0]+'件、短時間の連投'+counts[1]+'件を止めました。実際の投稿には影響しません。')
 }
 return {reset}
}
