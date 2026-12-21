// The original FPS and resident library remain inputs. Compose the two existing
// builders without changing their disks, output paths, or installed dependencies.
import {dirname,resolve,basename,relative} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync,existsSync} from 'node:fs'
import {read,write,sha,home,studio,publications,casting,json} from '../walkin/library.mjs'

import {amend} from './connect.mjs'
import {departure} from './departure.mjs'
const liveVoice=process.argv.includes('--voice')
const here=dirname(fileURLToPath(import.meta.url)),release=process.argv.includes('--release')
const staging=process.argv.includes('--staging'),temp=resolve(here,'tmp')
const target=resolve(publications,'dist')
const url=f=>pathToFileURL(f).href
const asModule=content=>'data:text/javascript;base64,'+Buffer.from(content).toString('base64')
const local=(f,dir)=>f.replaceAll(/'\.\/([\w-]+\.mjs)'/g,(_,s)=>JSON.stringify(url(resolve(dir,s))))
const walk=await import('../walkin/integrate.mjs'),deps={},plugins=[]
const runtime=new Set(['figures','world','footing','settlements','high-street','low-flight','first-person','social','viewer','soundscape','porch','sky-field','walk-map','fps-menu','metro-ui','sky-hud','sunclock','directory','sky-life','airchart','travel','rail-art','railway','rolling-stock','dockyard','sky-traffic'])
const joiner={name:'festival',setup(b){
 walk.augment.setup({onResolve:(...a)=>b.onResolve(...a),onLoad:(f,load)=>plugins.push([f,load])})
 b.onResolve({filter:/^islands:/},a=>({path:resolve(here,a.path.slice(8)+'.mjs')}))
 b.onLoad({filter:/\.mjs$/},async a=>{
   // The old cinema's mechanical pieces are mounted on the live city's clock.
   // Their original episode scripts and release files are left intact.
   if(a.path===resolve(here,'../night/satellites.mjs')){
     // The live projector has its own apron, with a line of sight from the quay.
     const code=read(a.path).replace('if(p.x>8&&abs(p.z)<5)return','if(i===1||p.x>8&&abs(p.z)<5)return')
       .replace('b.rod(gilt,[12.733,.008,s*.811],[37.331,.008,s*.811],.089)','b.rod(gilt,[14.399,.102,s*.811],[37.331,.102,s*.811],.089)')
     if(!code.includes('i===1||p.x>8'))throw Error('Check projection sightline')
     return {contents:code,loader:'js'}
   }
   if(a.path===resolve(here,'../night/observatory.mjs')){
     const code=read(a.path).replace('c.set(clockSec(t))','c.set(g.userData.localSecond??clockSec(t))')
       .replace('const open=ramp(73.71,76.763,t)','const skyHour=g.userData.observer??t,open=ramp(73.71,76.763,skyHour)')
       .replace(/  scope\.aim\(([^\n]+)\)/,(_,expr)=>'  scope.aim('+expr.replace(/,t\)/g,',skyHour)')+')')
     if(!code.includes('skyHour')||!code.includes('localSecond'))throw Error('Observatory changed')
     return {contents:code,loader:'js'}
   }
   if(a.path===resolve(here,'../night/town.mjs')){
     const code=read(a.path).replace('jet.align(t,express(t))','jet.align(t,58.6+t*9.743)')
     if(!code.includes('58.6+t*9.743'))throw Error('Starfall train changed')
     return {contents:code,loader:'js'}
   }
   if(a.path===resolve(here,'../castbook/islands.mjs')){
     const original=read(a.path).replaceAll('\r\n','\n')
     const code=original.replace('const r={featureRanges:',"const r={blocks:weights,bind:[group.position.x,group.position.y-minY,group.position.z,group.scale.x],featureRanges:")
       .replace(' function poseFace(t,say,blink,feel){',' const skeleton=expressive?silhouette(base,data,body,acc):null\n function poseFace(t,say,blink,feel){')
       .replace('breathe=1,say=0,blink,feel=0','breathe=1,say=0,blink,feel=0,task=null')
       .replace('  poseFace(t,say,blink,feel)','  poseFace(t,say,blink,feel);skeleton?.pose(t,breathe,reply,feel,say,task)')
       .replace('data,act,dispose(){geom.dispose()}', 'data,act,skeleton,dispose(){skeleton?.dispose();geom.dispose()}')
     if(!code.includes('blocks:weights')||!code.includes('skeleton?.dispose')||!code.includes('task=null'))throw Error('Check character poses')
     return {contents:"import {silhouette} from 'islands:gestures'\n"+code,loader:'js'}
   }
   if(a.path===resolve(here,'pocket.mjs'))return {contents:read(a.path).replace("'@POSTAGE_PRINT@'",()=>JSON.stringify(read(resolve(here,'pocket.css')))),loader:'js'}
   if(!release&&a.path===resolve(here,'sky-mail.mjs'))return {contents:read(a.path).replace('current().camera.aspect,false)','current().camera.aspect,!!globalThis.__yoCinema)'),loader:'js'}
   if(!release&&a.path===resolve(here,'farewell.mjs'))return {contents:read(a.path).replace('const speak=.014','const speak=globalThis.__yoTalk?.signoff??.014'),loader:'js'}
   if(!release&&a.path===resolve(here,'will-call.mjs'))return {contents:read(a.path)
     .replace('const say=respond?','const say=globalThis.__yoTalk?.counter??(respond?').replace('23.544)):0','23.544)):0)'),loader:'js'}
   if(!release&&a.path===resolve(here,'journey-art.mjs'))return {contents:read(a.path)
     .replace('star.perform({at:t,bars:',"star.perform({at:t,say:globalThis.__yoTalk?.lily||0,bars:"),loader:'js'}
   if(!release&&a.path===resolve(here,'opal.mjs'))return {contents:read(a.path)
      .replace('control.inspect({R,plate','control.inspect({T,R,plate')
     .replace('const studio=false','const studio=!!globalThis.__yoCinema')
     .replace('return {render,prelight}',"return {render,prelight,params,enable:v=>{disabled=!v},get bench(){return lab}}"),loader:'js'}
   if(!release&&a.path===resolve(here,'festival.mjs'))return {contents:read(a.path) .replace('let shot=editCam||',"if(scene==='cruise'&&editCam&&draw)draw.ship.animate(time,wave(1.19,0,time-lastCall));let shot=(typeof editCam==='function'?editCam():editCam)||").replace('sound:notes.flute(song)','sound:globalThis.__yoCinema?null:notes.flute(song)').replace('guide.tick(performance.now())','guide.tick(globalThis.__yoClock??performance.now())').replace('const environmentRehearsal=()=>false','const environmentRehearsal=()=>Boolean(globalThis.__yoBench)').replace('set lensPose(v){','timeSeek(t){time=t},set lensPose(v){'),loader:'js'}
   if(a.path===resolve(here,'../../reef/reef.mjs')){
     const input=read(a.path).replaceAll('\r\n','\n')
     const out=amend('shoals',input,release)
     deps.shoals=[sha(input),sha(out)];return {contents:out,loader:'js'}
   }
   if(a.path===resolve(studio,'../../bloom/flower.mjs')||a.path===resolve(here,'../../bloom/flower.mjs')){
     const input=read(a.path).replaceAll('\r\n','\n')
     const output=amend('petals',input,release)
     deps.petals=[sha(input),sha(output)];return {contents:output,loader:'js'}
   }
   const plugin=plugins.find(([o])=>o.filter.test(a.path))
   const key=basename(a.path,'.mjs')
   if(!plugin&&!runtime.has(key))return
   if(dirname(a.path)!==studio&&dirname(a.path)!==home)return
   const input=read(a.path).replaceAll('\r\n','\n')
   const merged=plugin?(await plugin[1](a)).contents:input
   let output=amend(key,merged,release)
   if(key==='footing'&&!release&&process.argv.includes('--inspect-deck'))output+='\nexport {paveFaces as originalFloor}\n'
   if(!release&&process.argv.includes('--compare-mesh'))output=measureMesh(key,merged,output)
   if(!release&&key==='figures')output=output.replace('far?0:say,blink:',"far?0:(globalThis.__yoTalk?.[a.n]??say),blink:")
   if(key==='footing'&&process.argv.includes('--compare-rays')&&process.argv.includes('--inspect-paths'))output=output.replace('}else deckRay(m,ray,hits)',()=>read(resolve(here,'verify-ray.txt')))
   deps[key]=[sha(input),sha(output)]
   return {contents:output,loader:'js'}
 })
}}
function save(html){
 const css=['night.css','shops.css','wayfinding.css','little-band.css','star-chart.css','rack.css','one-reply.css','glass.css','sky-mail.css','ticket.css','island-album.css','star-platform.css','milk-run.css','air-post.css','tide/folio.css','handheld.css','craft-visit.css','street-visit.css'].map(n=>read(resolve(here,n))).join('\n')
 let newPage=departure(walk.finish(html,target)
 .replace('<title>風待ち群島　｜　おはよう、ご近所さん</title>','<title>風待ち群島　空に咲く夜 ｜ Kazemachi Islands</title>')
 .replace('width=device-width,initial-scale=1"','width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"')
 .replace('</style><link rel="icon"',()=>css+'</style><link rel="icon"')
 .replace('風待ち群島　　駅前通りの窓に灯りがともります…','風待ち群島　　夜市の灯をともしています…')
 .replace('<div id="kz-compass"',()=>read(resolve(here,'festival.html'))+'\n<div id="kz-compass"'))
 if(!newPage.includes('id="yo-entry"')||!newPage.includes('id="yo-panel"'))throw Error('HTML composition')
 if(release&&(/__geometryPairs|__street|__yoDebug|__yoRehearse|__yoTalk|__yoCinema|__fotoRay|__yoClock|[a-z]:[\\/]Users[\\/]/i.test(newPage)))throw Error('development hooks or local paths present')
 if(liveVoice)newPage=newPage.replace('<head>','<head><meta name="kazemachi-voice" content="local-cpu">')
 const out=resolve(target,liveVoice?'Kazemachi-Voice.html':release?'風待ち群島_空に咲く夜.html':'night.html')
 write(out,newPage)
 if(release){
   write(resolve(target,'THREE-LICENSE.txt'),readFileSync(resolve(publications,'THIRD_PARTY/three-LICENSE.txt')))

 }
 const record={file:basename(out),length:Buffer.byteLength(newPage),sha:sha(newPage),inputs:deps}
 json(resolve(target,liveVoice?'voice-build.json':release?'build.json':'night-build.json'),record)
 console.log('ready',record.file,record.length,record.sha,Object.keys(deps).length,'hooks')
}

import {sources as voices} from '../walkin/library.mjs'

// Editable runtime modules use the original composition hooks. Only preprocessing
// of thumbnails, legacy media, and authored roster audio is replaced by baked inputs.
import {build as bundle} from 'esbuild'
import {letterBird} from '../../../atelier/letter-bird.mjs'
import {makeKohaku} from '../../../atelier/kohaku.mjs'
import {gzipSync} from 'node:zlib'
const definitions=JSON.parse(read(resolve(publications,'assets/defines.json')))
definitions.KZ_LOCAL_READING=liveVoice
const fumi=await letterBird()
write(resolve(target,'Fumi.glb'),fumi)
definitions.KZ_FUMI_GLB=fumi.toString('base64')
const {binary}=await makeKohaku()
write(resolve(target,'Kohaku.vrm'),Buffer.from(binary))
definitions.KZ_KOHAKU=gzipSync(Buffer.from(binary),{level:9}).toString('base64')
process.chdir(studio)
const {outputFiles,metafile}=await bundle({absWorkingDir:studio,plugins:[joiner],define:Object.fromEntries(Object.entries(definitions).map(([k,v])=>[k,JSON.stringify(v)])),entryPoints:['viewer.mjs'],bundle:true,minify:true,charset:'utf8',format:'iife',write:false,target:'es2022',legalComments:'inline',metafile:true})
const css=['panels','ports','fifty','voyage','pier','wind','plaza','on-foot','sky-hud','sky-life','metro'].map(n=>read(resolve(studio,n+'.css'))).join('\n')
const panels=['panels','ports','fifty','pier','on-foot'].map(n=>read(resolve(studio,n+'.html'))).join('\n')
const html=read(resolve(studio,'viewer.html')).replace('/*PANELS*/',css).replace('<!--PANELS-->',panels).replace('<!--BUNDLE-->',()=>'<script>'+outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
save(html)
json(resolve(target,liveVoice?'voice-inputs.json':release?'module-inputs.json':'night-inputs.json'),Object.keys(metafile.inputs).map(p=>relative(publications,resolve(studio,p)).replaceAll('\\','/')))
