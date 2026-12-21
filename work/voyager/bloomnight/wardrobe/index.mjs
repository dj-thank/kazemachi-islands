import * as T from 'three';
import {useFixedSurface} from '../display-area.mjs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {PRESETS,cleanProfile,createPresetAvatar,wrapImported} from './avatars.mjs';
import {validateGLB,LIMITS} from './validate.mjs';
import {wardrobeStore} from './storage.mjs';
import {baseCoat,paintPilot,dyeCopy} from './coat.mjs';
export {PRESETS,createPresetAvatar,cleanProfile,validateGLB,LIMITS};
const words={ja:{title:'風待ち衣装室',caption:'次の島へ、あなたの姿で。',tag:'LOCAL WARDROBE · 01',close:'旅に戻る',preset:'旅のシルエット',color:'旅の色',local:'自分の3Dモデル',choose:'GLB / VRM を選ぶ',return:'保存したモデルを着る',forget:'端末からモデルを忘れる',turn:'正面を90°回す',privacy:'モデルのファイルはこの端末内だけに保存します。オンラインでは選んだプリセットの色とシルエットだけを共有します。',format:'GLB 2.0 / GLB互換のVRM・20 MBまで。画像は埋込みPNG/JPEG、最大2048px。外部参照・圧縮モデルは使用できません。',idle:'待機',walk:'歩行',fly:'飛行',wave:'手を振る',dance:'ダンス',drag:'なぞって回転 · 足元を揃えて試着',loading:'モデルを確認しています…',ready:'旅の準備ができました。',restored:'この端末のモデルを復元しました。',error:'このモデルは読み込めません。対応形式と上限を確認してください。',memory:'端末への保存ができません。今回の画面では使えます。',forgot:'モデルを端末から削除しました。',forgetError:'端末内の削除に失敗しました。もう一度「忘れる」を押してください。',localBadge:'端末内のモデルを着用中',presetBadge:'旅のプリセットを着用中',previewError:'3Dプレビューを開始できませんでした。旅の画面で確認できます。'},en:{title:'Kazemachi wardrobe',caption:'Your silhouette. Your next island.',tag:'LOCAL WARDROBE · 01',close:'Back to the islands',preset:'Travel silhouettes',color:'Travel colour',local:'Your own 3D model',choose:'Choose GLB / VRM',return:'Wear saved model',forget:'Forget model on this device',turn:'Turn front by 90°',privacy:'Your model file stays on this device. Online, only your selected preset colour and silhouette are shared.',format:'GLB 2.0 / GLB-compatible VRM, up to 20 MB. Embedded PNG/JPEG images, up to 2048px. No external references or compressed models.',idle:'Idle',walk:'Walk',fly:'Fly',wave:'Wave',dance:'Dance',drag:'Drag to rotate · soles aligned for fitting',loading:'Checking your model…',ready:'Ready for your next island.',restored:'Restored the model on this device.',error:'This model could not be loaded. Check the supported format and limits.',memory:'Device storage is unavailable. You can wear it for this visit.',forgot:'Model deleted from this device.',forgetError:'Deletion failed. Press Forget again to retry.',localBadge:'Wearing your device-local model',presetBadge:'Wearing a travel preset',previewError:'3D preview could not start. Check your avatar in the islands.'}};
const sample=typeof KZ_FUMI_GLB==='string'?KZ_FUMI_GLB:'';
Object.assign(words.ja,{sample:'郵便鳥フミを試す',download:'フミを保存 (.glb)',pilot:'測候士コハクを試す',coat:'コートの色',saveDye:'この色で保存 (.vrm)',vrmFile:'コハクを保存 (.vrm)',shortcut:'自分の GLB / VRM を選ぶ',use:'この姿で歩く',drag:'ドラッグで回転　·　動きを選んで試着'});
Object.assign(words.en,{sample:'Try Fumi',download:'Get Fumi (.glb)',pilot:'Try Kohaku',coat:'Coat colour',saveDye:'Save this look (.vrm)',vrmFile:'Get Kohaku (.vrm)',shortcut:'Choose your GLB / VRM',use:'Walk in this look',drag:'Drag to rotate  ·  Preview a move'});
const aviator=typeof KZ_KOHAKU==='string'&&typeof DecompressionStream==='function'?KZ_KOHAKU:''
async function pilotFile(hue=baseCoat){
 const zipped=new Blob([Uint8Array.from(atob(aviator),c=>c.charCodeAt(0))])
 const body=zipped.stream().pipeThrough(new DecompressionStream('gzip'))
 const raw=await new Response(body).arrayBuffer()
 const custom=hue!==baseCoat
 return new File([custom?dyeCopy(raw,hue):raw],custom?'Kohaku-'+hue.slice(1)+'.vrm':'Kohaku.vrm',{type:'model/gltf-binary'})
}
function fumiFile(){return new File([Uint8Array.from(atob(sample),c=>c.charCodeAt(0))],'Fumi.glb',{type:'model/gltf-binary'});}
const style=`:host{all:initial;pointer-events:auto;font-family:system-ui,-apple-system,"Noto Sans JP",sans-serif;color:#243d48}*{box-sizing:border-box}dialog{color:#243d48;background:#f8f3e8;border:1px solid #c5bba5;border-radius:22px;box-shadow:0 30px 100px #061b27aa;width:min(850px,calc(100vw - 24px));max-height:calc(100dvh - 24px);padding:0;overflow:auto}dialog::backdrop{background:#102f43b8;backdrop-filter:blur(7px)}header{padding:25px 28px 17px;border-bottom:1px solid #d9cfbd;background:linear-gradient(115deg,#f9f4e9,#e5efea)}small{font-size:10px;letter-spacing:.18em;color:#567577}h2{font-size:26px;letter-spacing:.025em;margin:8px 0;font-family:Georgia,serif}p{line-height:1.7;font-size:12px;margin:8px 0}header p{margin:0;color:#61787b}.layout{display:grid;grid-template-columns:minmax(220px,.9fr) minmax(280px,1.1fr);gap:22px;padding:22px 28px}.preview{background:radial-gradient(ellipse at 50% 40%,#eff2dc,#d5e3dc 72%);border:1px solid #bfd2ca;border-radius:100px 100px 14px 14px;position:relative;overflow:hidden;min-height:275px}canvas{display:block;width:100%;height:290px;touch-action:none}.stamp{position:absolute;top:15px;left:18px;letter-spacing:.15em;font:10px monospace;opacity:.6}.hint{text-align:center;color:#647c7a;font-size:10px;margin:9px}.actions{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px 0}button,label.file{border:1px solid #b9c9c3;background:#fffaf0;color:#304e56;border-radius:9px;padding:10px 12px;cursor:pointer;font:inherit;font-size:12px;min-height:42px;text-align:center}button:hover,label.file:hover{background:#e5ede7;border-color:#6c9492}button:focus-visible,label.file:focus-within,input:focus-visible{outline:3px solid #cb9959;outline-offset:3px}button[aria-pressed=true]{background:#315e64;color:#fff;border-color:#315e64}button:disabled{opacity:.5;cursor:wait}.cards{display:grid;gap:8px;grid-template-columns:repeat(3,1fr)}.card{display:flex;flex-direction:column;align-items:center;gap:9px;padding:12px 4px}.swatch{width:28px;height:32px;border-radius:40% 40% 28% 28%;border:3px solid #fff8;box-shadow:0 3px 0 #1c424522}h3{font-size:12px;letter-spacing:.06em;margin:0 0 10px}.section{margin-bottom:21px}.colour{display:flex;align-items:center;gap:10px;font-size:12px;margin:14px 0}input[type=color]{width:50px;height:36px;padding:3px;border:1px solid #b9c9c3;background:#fffaf0;border-radius:8px}.file{display:block;width:100%;background:#315e64!important;color:#fff!important}.file input{position:absolute;width:1px;height:1px;opacity:0}.muted{font-size:10px;color:#6a7b7a}.privacy{padding:11px 13px;border-left:3px solid #c99d63;background:#eee8d9}.status{min-height:34px;font-size:11px;color:#416c67}.badge{font-size:10px;letter-spacing:.03em;color:#6c8381;margin-top:11px}.subactions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.subactions button{font-size:10px;padding:7px 9px}.forget{color:#86544c}.footer{padding:0 28px 22px;display:flex;justify-content:flex-end}.footer button{background:#304f56;color:#fff;min-width:170px}.motion button{min-height:35px;font-size:10px;padding:6px 8px}[hidden]{display:none!important}@media(max-width:620px){dialog{border-radius:15px}.layout{grid-template-columns:1fr;padding:16px;gap:10px}header{padding:20px}h2{font-size:23px}.preview{min-height:190px;border-radius:65px 65px 12px 12px}canvas{height:210px}.preview-col{display:grid;grid-template-columns:1fr}.section{margin-bottom:17px}.footer{padding:0 16px 18px}.footer button{width:100%}}@media(prefers-reduced-motion:reduce){dialog::backdrop{backdrop-filter:none}}
dialog{font-size:16px;width:min(934px,calc(100vw - 24px));color:#20384a}
header{padding:19px 27px 17px;background:linear-gradient(110deg,#0c2e47,#205362);color:#fff4da}
header small{font-size:.82rem;color:#ffde96;letter-spacing:.18em}header h2{font:600 29px/1.2 "Yu Mincho",Georgia,serif;letter-spacing:.09em}header p{font-size:1rem;color:#c6ebe9}.section h3{font-weight:700;font-size:1rem;margin:0 0 8px}
p,.colour,.status,button,label.file{font-size:.965rem}button,label.file{font-weight:600;min-height:42px}
.preview{background:radial-gradient(ellipse at 50% 45%,#ecf5de,#c5e3de 73%);border-radius:28px;overflow:hidden}.actions.motion{margin:13px 0;gap:6px}.motion button,.subactions button{font-size:.88rem;padding:7px 11px;min-height:39px}
.subactions button:disabled{color:#546d71;opacity:.85}.section{margin-bottom:13px}
canvas{height:328px}.stamp,.badge,.muted,.hint{font-size:.86rem;letter-spacing:.015em;color:#416166}
.stamp{top:12px;left:16px;font:600 .79rem/1.1 Georgia,serif;letter-spacing:.1em;opacity:.78}
.privacy{line-height:1.5;margin:.4em 0}.footer{position:sticky;bottom:0;padding:13px 28px 16px;background:#fbf7ed;border-top:1px solid #1b45473b}.footer button{background:#16465c;border-radius:23px;width:200px}
.layout{padding:18px 26px 8px;gap:26px}.status{min-height:26px}.file{cursor:pointer}.file:focus-within{outline:3px solid #157f85;outline-offset:2px}
@media(max-width:740px){.layout{grid-template-columns:1fr;gap:8px;padding:14px 17px 0}header{padding:14px 16px}header h2{font-size:23px}header p{font-size:.91rem}canvas{height:200px}.preview{min-height:200px}.footer{padding:8px 16px 12px}.footer button{width:100%}.card{font-size:.86rem}.stamp{top:9px}.actions.motion{margin:8px 0}.motion button{padding:6px 8px;font-size:.845rem;min-height:37px}}
.quick{display:none}.extras{display:flex;gap:6px;margin-top:9px;align-items:center;flex-wrap:wrap}.extras button{font-size:.9rem;flex:1 1 auto;min-height:38px;padding:6px 9px}
.extras{display:grid;grid-template-columns:1fr 1fr;gap:6px}.extras button{font-size:clamp(12px,2.9vw,14px);padding:6px 4px;line-height:1.28}
.extras button[data-word=sample]{background:#f7d38a;color:#624326;border-color:#c89943}
.extras button[data-word=pilot]{background:#bce6df;color:#143f49;border-color:#71b5b4}
.extras button:is([data-word=sample],[data-word=pilot]):hover{filter:brightness(.94)}
.extras button[aria-pressed=true]{box-shadow:inset 0 0 0 2px #1a5e6c}
.coat-row{display:flex;align-items:center;flex-wrap:wrap;gap:5px}
.coat-row .colour{margin-right:auto}
.dyes{display:flex;gap:4px}.dyes button{display:block;padding:3px;min-height:32px;width:32px;height:32px;background:var(--dye);border:3px solid #fff9eb;box-shadow:0 0 0 1px #9caa9e;border-radius:50%}
.dyes button[aria-pressed=true]{box-shadow:0 0 0 2px #10474b, inset 0 0 0 2px #ffffff77}
.dyes button:hover{background:var(--dye);transform:translateY(-2px)}
@media(max-width:410px){.dyes{gap:5px}.dyes button{width:27px;min-height:27px;height:27px}.coat-row .colour{gap:4px;font-size:13px}}
.preview-col{align-self:start;position:sticky;top:13px}.preview .stamp{left:22px;top:17px;opacity:.78}
.status{min-height:22px}.badge{margin-top:4px}.colour{margin:8px 0}.footer button{color:#fff}
@media(max-width:740px){.quick{display:block;margin:4px 0 10px;width:100%;border-radius:18px;background:#16465c;color:#fff6dc}.preview-col{position:static}.preview .stamp{top:12px;font-size:10px}.hint{margin:4px 0 8px}.footer button{font-size:14px}}
.cards{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}.cards .card[data-public="1"]{outline:2px solid #287775;outline-offset:-2px;background:#def3e9}.cards .card{overflow:hidden;padding:5px 3px 7px;gap:5px;border-radius:14px}
.card .name{max-width:100%;font-size:12px;text-wrap:balance;line-height:1.35;overflow-wrap:anywhere}.card img{display:block;width:min(75px,96%);aspect-ratio:1;object-fit:contain;margin:auto;border-radius:10px;background:radial-gradient(circle at 55% 35%,#fff5d9,#d6e8dd 75%)}
@media(max-width:740px){.cards .card{padding:4px 3px 6px}.card .name{font-size:11px}.card img{width:min(62px,98%)}}
@media(max-width:370px){.cards{gap:3px}.card .name{font-size:10px}}
.footer{gap:10px}.footer button{min-width:130px}.footer button[data-word=close]{color:#385960;border:1px solid #92b0ac;background:transparent;width:auto;padding-inline:22px}.footer button[data-word=use]{color:#fff9e8;background:#124863}
.footer button[data-word=use]:hover{background:#226d79}.footer button[data-word=close]:hover{background:#e6efeb}
@media(max-width:740px){.footer button{min-width:84px;width:auto;flex:1;font-size:13px}.footer button[data-word=close]{padding-inline:7px;flex:.76}}
@media(max-width:740px) and (max-height:700px){header{padding:10px 16px}header h2{font-size:21px;margin:5px 0}header p,.hint{display:none}.layout{padding-top:10px}.preview{min-height:140px}.preview canvas{height:161px}.motion button{min-height:34px}.actions.motion{gap:4px}.quick{margin:3px 0}.footer{padding:7px 14px}.stamp{font-size:9px!important}}
/* On a phone keep both exits within the safe area. Only the fittings
   scroll, so the footer never covers a preset or colour control. */
@media(pointer:coarse),(max-width:600px),(max-height:540px){
 dialog{
  --l:max(10px,env(safe-area-inset-left));--r:max(10px,env(safe-area-inset-right));
  --t:max(8px,env(safe-area-inset-top));--b:max(8px,env(safe-area-inset-bottom));
  inset:var(--t) var(--r) var(--b) var(--l);margin:auto;
  width:min(850px,100vw - var(--l) - var(--r));max-width:none;
  max-height:calc(100dvh - var(--t) - var(--b));overflow:hidden
 }
 dialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
 .layout{min-height:0;overflow:auto;overscroll-behavior:contain;scroll-padding-block:10px}
 .footer{position:static;gap:8px;padding:9px 14px}
 .layout button,dialog .footer button,label.file,.colour input[type=color]{min-height:44px;touch-action:manipulation}
 .layout .dyes{flex-wrap:wrap;gap:6px}
 .layout .dyes button{width:44px;height:44px}
 .actions.motion{gap:5px;margin:9px 0}
 .actions.motion button{padding:6px;flex:auto;min-width:44px;font-size:13px}
 .layout .quick{margin:0 0 8px}
 header{padding:12px 16px}header h2{margin:5px 0;font-size:22px}
 header p{display:none}
 .footer button{white-space:normal;line-height:1.3}
 .preview-col{min-width:0}
}
@media(max-width:419px){
 .layout{padding-inline:12px}
 .layout .preview{min-height:0}
 .layout .preview canvas{height:clamp(144px,24dvh,204px)}
 .layout .hint{font-size:12px}
 .actions.motion{display:grid;grid-template-columns:repeat(3,minmax(44px,1fr)) 1.55fr 1.28fr;gap:4px}
 .actions.motion button{font-size:12px;padding-inline:1px}
 .footer button{padding-inline:5px}
}
@media(orientation:landscape) and (max-height:540px){
 header{padding:8px 16px;display:flex;align-items:center;gap:18px}
 header h2{font-size:17px;margin:0}
 header small,.preview .hint,.preview .stamp{display:none}
 .layout{grid-template-columns:minmax(0,1fr) minmax(0,1.19fr);align-items:start;gap:12px;padding:9px 12px 12px}
 .preview-col{position:sticky;top:0}
 .layout .preview{min-height:0;border-radius:16px}
 .layout .preview canvas{height:clamp(96px,100dvh - 205px,239px)}
 .layout .actions.motion{display:grid;grid-template-columns:repeat(5,minmax(44px,1fr));margin:6px 0;gap:4px}
 .layout .actions.motion button{font-size:12px;line-height:1.2;padding-inline:1px;white-space:normal}
 .layout .quick{display:none}
 .layout h3{margin:3px 0 7px}
 .footer{padding:6px 14px}
}
@media(orientation:landscape) and (max-height:540px) and (max-width:620px){
 .preview-col{position:static}
 .layout .actions.motion{grid-template-columns:repeat(3,minmax(44px,1fr))}
 .cards{grid-template-columns:repeat(3,minmax(44px,1fr))}
}
`;

export function createWardrobe({language=()=>document.documentElement.lang||'ja',onChange=()=>{},onStatus=()=>{},depart=null}={}){
 const group=new T.Group();group.name='local-traveller-avatar';let profile=cleanProfile(),avatar=createPresetAvatar(profile),source='preset',phase='ready',persistent=false,store=null,savedBuffer=null,sampleName='',forgetPending=false,turn=0,disposed=false,generation=0,host=null,ui=null,renderer=null,previewScene=null,previewRoot=null,previewCamera=null,frame=0,last=0,previewMode='idle',previewEmote=null,previewYaw=.4,previousFocus=null,writeQueue=Promise.resolve();group.add(avatar.group);
 const lang=()=>String(typeof language==='function'?language():language).startsWith('en')?'en':'ja',w=key=>words[lang()][key];
 const getState=()=>({phase,source,isOpen:!!ui?.dialog.open,hasLocalModel:!!savedBuffer||forgetPending,persistent});
 function status(next,key){phase=next;refresh();if(ui)ui.status.textContent=w(key);onStatus({...getState(),message:w(key)});}
 const isPilot=()=>sampleName==='kohaku'&&source==='local'
 function syncDye(){
  if(!ui)return
  const use=isPilot()
  ui.dyes.hidden=!use
  ui.root.querySelector('[data-word=color]').textContent=w(use?'coat':'color')
  ui.vrm.textContent=w(use&&profile.color!==baseCoat?'saveDye':'vrmFile')
  for(const item of ui.dyes.children){
   const [ja,en]=item.dataset.labels.split('|')
   item.setAttribute('aria-label',lang()==='en'?en:ja)
   item.title=lang()==='en'?en:ja
   item.setAttribute('aria-pressed',String(item.value===profile.color))
  }
 }
 function refresh(){if(!ui)return;ui.go.disabled=phase==='loading';ui.go.hidden=!depart;for(const el of ui.root.querySelectorAll('[data-word]'))el.textContent=w(el.dataset.word);for(const el of ui.root.querySelectorAll('[data-preset]')){el.setAttribute('aria-pressed',String(el.dataset.preset===profile.preset&&source==='preset'));el.dataset.public=source==='local'&&el.dataset.preset===profile.preset?'1':'0';el.querySelector('.name').textContent=PRESETS.find(p=>p.id===el.dataset.preset)[lang()];}const protect=(!!savedBuffer&&!sampleName)||forgetPending;
  ui.try.hidden=!sample||protect;ui.pilot.hidden=!aviator||protect
  ui.try.disabled=ui.pilot.disabled=ui.quick.disabled=phase==='loading'
  ui.try.setAttribute('aria-pressed',String(sampleName==='fumi'&&source==='local'))
  ui.pilot.setAttribute('aria-pressed',String(sampleName==='kohaku'&&source==='local'))
  ui.save.hidden=!sample;ui.vrm.hidden=!aviator;ui.color.value=profile.color;ui.badge.textContent=w(source==='local'?'localBadge':'presetBadge')+(source==='local'&&/^https?:$/.test(location.protocol)?(lang()==='en'?' · Shared look · ':'　/　相手には ')+PRESETS.find(p=>p.id===profile.preset)[lang()]:'');ui.restore.hidden=!savedBuffer||source==='local';ui.turn.hidden=source!=='local';ui.forget.hidden=!savedBuffer&&!forgetPending;ui.choose.disabled=phase==='loading';ui.fileLabel.setAttribute('aria-disabled',String(phase==='loading'));ui.dialog.setAttribute('aria-label',w('title'));syncDye();}
 function swap(next,kind){if(disposed){next.dispose();return;}dropPreview();group.remove(avatar.group);avatar.dispose();avatar=next;group.add(avatar.group);source=kind;if(isPilot()){profile.preset='kohaku';paintPilot(avatar.group,profile.color);}onChange({...getProfile(),source,isLocal:source==='local'});refresh();syncPreview();}
 function getProfile(){return cleanProfile(profile);}
 function persist(){const record={version:1,profile:getProfile(),active:source,turn,buffer:savedBuffer,sampleName};writeQueue=writeQueue.catch(()=>{}).then(async()=>{await ready;if(!store)throw new Error('storage-unavailable');await store.write(record);persistent=true;}).catch(()=>{persistent=false;if(!disposed)status('ready','memory');});return writeQueue;}
 async function decode(buffer,myGeneration){validateGLB(buffer);const manager=new T.LoadingManager();manager.setURLModifier(url=>{if(!url.startsWith('blob:'))throw new Error('external-reference');return url;});const gltf=await new GLTFLoader(manager).parseAsync(buffer,'');let next;try{next=wrapImported(gltf,{turn});}catch(error){throw error;}if(disposed||myGeneration!==generation){next.dispose();return null;}return next;}
 async function importFile(file,demo=''){if(disposed)return false;const myGeneration=++generation;status('loading','loading');try{if(!file||file.size>LIMITS.file||file.size<28||!/\.(glb|vrm)$/i.test(file.name||''))throw new Error('file-type');const buffer=await file.arrayBuffer();const next=await decode(buffer,myGeneration);if(!next)return false;turn=0;next.setTurn?.(turn);savedBuffer=buffer;sampleName=demo;if(demo)profile=demo==='fumi'?cleanProfile({preset:'fumi'}):cleanProfile({preset:'kohaku',color:baseCoat});swap(next,'local');status('ready','ready');await persist();return true;}catch{if(!disposed&&myGeneration===generation)status('error','error');return false;}}
 function setPreset(id,color){if(disposed)return;generation++;profile=cleanProfile({preset:id,color:color||PRESETS.find(p=>p.id===id)?.color});swap(createPresetAvatar(profile),'preset');status('ready','ready');void persist();}
 async function restoreLocal(){if(!savedBuffer||disposed)return false;const myGeneration=++generation;status('loading','loading');try{const next=await decode(savedBuffer,myGeneration);if(!next)return false;swap(next,'local');status('ready','ready');await persist();return true;}catch{if(!disposed&&myGeneration===generation)status('error','error');return false;}}
 async function forget(){const mine=++generation;forgetPending=true;savedBuffer=null;sampleName='';turn=0;swap(createPresetAvatar(profile),'preset');writeQueue=writeQueue.catch(()=>{}).then(async()=>{await ready;if(!store)throw new Error('storage-unavailable');await store.forget();forgetPending=false;persistent=true;});try{await writeQueue;if(!disposed&&mine===generation)status('ready','forgot');return true;}catch{persistent=false;if(!disposed&&mine===generation)status('error','forgetError');return false;}}
 function dropPreview(){if(!previewRoot)return;previewRoot.traverse(o=>o.skeleton?.dispose());previewScene?.remove(previewRoot);previewRoot=null;}
 function syncPreview(){if(!previewScene)return;dropPreview();previewRoot=cloneSkeleton(avatar.group);previewScene.add(previewRoot);previewRoot.rotation.y=previewYaw;}
 function animatePreview(t){if(disposed||!ui?.dialog.open)return;const dt=last?Math.min((t-last)/1000,.05):0;last=t;/* The display clone shares GPU assets, but never takes ownership of them. */
  avatar.update(dt,{mode:previewMode,speed:.65,emote:previewEmote});
  if(previewRoot){const dst=[],src=[];previewRoot.traverse(o=>dst.push(o));avatar.group.traverse(o=>src.push(o));for(let i=1;i<Math.min(dst.length,src.length);i++){dst[i].position.copy(src[i].position);dst[i].quaternion.copy(src[i].quaternion);dst[i].scale.copy(src[i].scale);if(src[i].morphTargetInfluences)dst[i].morphTargetInfluences=[...src[i].morphTargetInfluences];}previewRoot.rotation.y=previewYaw;}
  if(!fixedPreview){
   const rect=ui.canvas.getBoundingClientRect(),width=Math.max(1,Math.round(rect.width)),height=Math.max(1,Math.round(rect.height))
   const ratio=renderer.getPixelRatio()
   if(renderer.domElement.width!==Math.floor(width*ratio)||renderer.domElement.height!==Math.floor(height*ratio)){
    renderer.setSize(width,height,false);previewCamera.aspect=width/height;previewCamera.updateProjectionMatrix()
   }
  }
  renderer.render(previewScene,previewCamera);frame=requestAnimationFrame(animatePreview);
 }
 function portraits(){
  const stage=new T.Scene(),lens=new T.PerspectiveCamera(30,1,.05,9)
  stage.add(new T.HemisphereLight(0xfff5db,0x779b91,2.36))
  const key=new T.DirectionalLight(0xfff7e6,2.85);key.position.set(-2,3.2,4);stage.add(key)
  lens.position.set(.64,1.29,2.41);lens.lookAt(0,1.175,0)
  renderer.setSize(132,132,false)
  for(const p of PRESETS){
   const model=createPresetAvatar({preset:p.id,color:p.color})
   try{
    stage.add(model.group);model.update(.04,{mode:'idle'});renderer.render(stage,lens)
    const img=document.createElement('img');img.alt='';img.src=renderer.domElement.toDataURL('image/png')
    ui.root.querySelector('[data-preset="'+p.id+'"] .swatch')?.replaceWith(img)
   }finally{stage.remove(model.group);model.dispose()}
  }
 }
 let fixedPreview=false
 function startPreview(){if(!renderer)try{renderer=new T.WebGLRenderer({canvas:ui.canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;previewScene=new T.Scene();previewScene.add(new T.HemisphereLight(0xfff5db,0x4a6b79,2.6));const light=new T.DirectionalLight(0xffffff,3);light.position.set(2,4,4);previewScene.add(light);previewCamera=new T.PerspectiveCamera(35,1,.05,20);previewCamera.position.set(0,1.05,3.9);previewCamera.lookAt(0,.86,0);portraits()
   fixedPreview=useFixedSurface()
   if(fixedPreview){
    renderer.setSize(420,315,false)
    ui.canvas.style.objectFit='contain'
    previewCamera.aspect=4/3;previewCamera.updateProjectionMatrix()
   }
   syncPreview();}catch{ui.status.textContent=w('previewError');return;}last=0;globalThis.cancelAnimationFrame?.(frame);frame=requestAnimationFrame(animatePreview);}
 function resetScroll(){ui.dialog.scrollTop=0;ui.root.querySelector('.layout').scrollTop=0}
 function ensureUI(){if(ui)return;host=document.createElement('div');host.dataset.kazemachiWardrobe='';const root=host.attachShadow({mode:'open'});const css=document.createElement('style');css.textContent=style;root.append(css);const dialog=document.createElement('dialog');dialog.innerHTML=`<header><small data-word="tag"></small><h2 data-word="title"></h2><p data-word="caption"></p></header><div class="layout"><div class="preview-col"><div class="preview"><span class="stamp">KAZEMACHI / FITTING</span><canvas aria-label="3D avatar preview"></canvas><p class="hint" data-word="drag"></p></div><div class="actions motion"></div><button type="button" class="quick" data-word="shortcut"></button></div><div><section class="section"><h3 data-word="preset"></h3><div class="cards"></div><div class="coat-row"><label class="colour"><span data-word="color"></span><input type="color" aria-label="Avatar colour"></label><div class="dyes" hidden></div></div><div class="badge"></div></section><section class="section"><h3 data-word="local"></h3><label class="file"><span data-word="choose"></span><input type="file" accept=".glb,.vrm,model/gltf-binary"></label><div class="extras"><button type="button" data-word="sample"></button><button type="button" data-word="pilot"></button><button type="button" data-word="download"></button><button type="button" data-word="vrmFile"></button></div><p class="muted" data-word="format"></p><div class="subactions"><button type="button" data-word="return"></button><button type="button" data-word="turn"></button><button type="button" class="forget" data-word="forget"></button></div></section><p class="privacy" data-word="privacy"></p><div class="status" role="status" aria-live="polite"></div></div></div><div class="footer"><button type="button" data-word="close"></button><button type="button" data-word="use"></button></div>`;root.append(dialog);(document.getElementById?.('walking')||document.body).append(host);
  const find=s=>root.querySelector(s);ui={root,dialog,dyes:find('.dyes'),quick:find('.quick'),go:find('[data-word=use]'),try:find('[data-word=sample]'),pilot:find('[data-word=pilot]'),vrm:find('[data-word=vrmFile]'),save:find('[data-word=download]'),canvas:find('canvas'),status:find('.status'),badge:find('.badge'),color:find('input[type=color]'),choose:find('input[type=file]'),fileLabel:find('.file'),restore:find('[data-word=return]'),turn:find('[data-word=turn]'),forget:find('[data-word=forget]')};
  for(const p of PRESETS){const b=document.createElement('button');b.type='button';b.className='card';b.dataset.preset=p.id;const s=document.createElement('span');s.className='swatch';s.style.background=p.color;const n=document.createElement('span');n.className='name';b.append(s,n);b.onclick=()=>{setPreset(p.id);if(ui.dialog.clientWidth<740)resetScroll();};find('.cards').append(b);}
  for(const id of ['idle','walk','fly','wave','dance']){const b=document.createElement('button');b.type='button';b.dataset.word=id;b.setAttribute('aria-pressed',String(id==='idle'));b.onclick=()=>{previewMode=['idle','walk','fly'].includes(id)?id:'idle';previewEmote=['wave','dance'].includes(id)?id:null;for(const x of find('.motion').children)x.setAttribute('aria-pressed',String(x===b));};find('.motion').append(b);}
  ui.quick.onclick=()=>ui.choose.click();ui.go.onclick=()=>{close();depart?.();};
  async function chooseSample(name){
  await ready
  if(disposed||forgetPending||savedBuffer&&!sampleName||phase==='loading')return
  const rev=generation
  status('loading','loading')
  try{
   const sampleFile=name==='kohaku'?await pilotFile():fumiFile()
   if(rev!==generation||disposed||forgetPending)return
   if(await importFile(sampleFile,name))resetScroll()
  }catch{if(rev===generation&&!disposed)status('error','error')}
 }
 function saveSample(file){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file);a.download=file.name
  ui.root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 ui.try.onclick=()=>chooseSample('fumi')
 ui.pilot.onclick=()=>chooseSample('kohaku')
 ui.save.onclick=()=>{if(sample)saveSample(fumiFile())}
 ui.vrm.onclick=async()=>{try{if(aviator)saveSample(await pilotFile(isPilot()?profile.color:baseCoat))}catch{status('error','error')}}
 for(const [hex,labels] of [[baseCoat,'孔雀青|Teal'],['#b63552','木苺|Berry'],['#d48d24','山吹|Marigold'],['#5164b4','朝顔|Iris'],['#594075','夜空|Night sky']]){
  const b=document.createElement('button')
  b.type='button';b.value=hex;b.dataset.labels=labels;b.style.setProperty('--dye',hex)
  b.onclick=()=>{ui.color.value=hex;ui.color.oninput()}
  ui.dyes.append(b)
 }
 ui.color.oninput=()=>{
  profile.color=ui.color.value
  if(source==='preset')swap(createPresetAvatar(profile),'preset')
  else{
   if(isPilot()){paintPilot(avatar.group,profile.color);syncDye()}
   onChange({...getProfile(),source,isLocal:true})
  }
  void persist()
 };ui.choose.onchange=()=>{const f=ui.choose.files?.[0];ui.choose.value='';if(f)void importFile(f).then(ok=>{if(ok)resetScroll();});};ui.restore.onclick=()=>void restoreLocal();ui.forget.onclick=()=>void forget();ui.turn.onclick=()=>{turn=(turn+Math.PI/2)%(2*Math.PI);avatar.setTurn?.(turn);syncPreview();void persist();};find('[data-word=close]').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('close',()=>{globalThis.cancelAnimationFrame?.(frame);last=0;onStatus({...getState(),message:''});});
  let pointer=null,x=0;ui.canvas.addEventListener('pointerdown',e=>{pointer=e.pointerId;x=e.clientX;ui.canvas.setPointerCapture(pointer)});ui.canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;previewYaw+=(e.clientX-x)*.012;x=e.clientX;});ui.canvas.addEventListener('pointerup',()=>{pointer=null});ui.canvas.addEventListener('pointercancel',()=>{pointer=null});refresh();
 }
 function open(){if(disposed)return;ensureUI();refresh();if(!ui.dialog.open){previousFocus=document.activeElement;ui.dialog.showModal();ui.root.querySelector('[data-word=close]').focus({preventScroll:true});resetScroll();onStatus({...getState(),message:''});startPreview();}}
 function close(){if(!ui?.dialog.open)return;ui.dialog.close();globalThis.cancelAnimationFrame?.(frame);previousFocus?.focus?.();}
 const initialGeneration=generation;
 const ready=(async()=>{try{store=await wardrobeStore();if(disposed){store.close();return;}const record=await store.read();persistent=true;if(generation!==initialGeneration||disposed)return;if(record?.version===1){profile=cleanProfile(record.profile);turn=Number.isFinite(record.turn)?record.turn%(2*Math.PI):0;if(record.buffer instanceof ArrayBuffer&&record.buffer.byteLength<=LIMITS.file){savedBuffer=record.buffer;sampleName=['fumi','kohaku'].includes(record.sampleName)?record.sampleName:'';if(record.active==='local'){const next=await decode(savedBuffer,initialGeneration);if(next){swap(next,'local');status('ready','restored');return;}}}swap(createPresetAvatar(profile),'preset');}status('ready','ready');}catch{if(!disposed)status(store?'error':'ready',store?'error':'memory');}})();
 return {group,ready,open,close,get isOpen(){return !!ui?.dialog.open;},getState,getProfile,setPreset,importFile,forget,update(dt,state){if(!disposed&&!ui?.dialog.open)avatar.update(dt,state);},dispose(){if(disposed)return;generation++;disposed=true;savedBuffer=null;close();globalThis.cancelAnimationFrame?.(frame);dropPreview();renderer?.dispose();renderer?.forceContextLoss();avatar.dispose();group.removeFromParent();host?.remove();writeQueue.catch(()=>{}).then(()=>store?.close());}};
}
