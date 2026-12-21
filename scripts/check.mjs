// SPDX-License-Identifier: MIT
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {resolve,relative,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const bytes=p=>readFileSync(resolve(root,p))
const data=p=>JSON.parse(bytes(p).toString('utf8'))
const sha=x=>createHash('sha256').update(x).digest('hex')
const failures=[]
const forbidden=/(?:[a-z]:[\\/]Users[\\/]|[a-z]:[\\/](?:models|ComfyUI)[\\/]|\/home\/|-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY-----|(?:sk-proj-|sk-ant-|github_pat_|hf_|gh[pousr]_)[A-Za-z0-9_-]{24,})/i
let files=0,sourceBytes=0
function scan(dir){
 for(const entry of readdirSync(dir,{withFileTypes:true})){
  if(['node_modules','dist','.git'].includes(entry.name))continue
  if(dir===resolve(root,'scripts')&&entry.name==='Kazemachi-Voice')continue
  const file=resolve(dir,entry.name),p=relative(root,file).replaceAll('\\','/')
  if(entry.isSymbolicLink())failures.push(p+' symlink')
  else if(entry.isDirectory())scan(file)
  else{
   files++
   const b=readFileSync(file)
   sourceBytes+=b.length
   if(/^audio\/[sabcqd][0-9]{3}\.mp3$/.test(p))continue
   if(/^world\/people\/[0-9]{3}\/(?:0[1-9]|1[0-4])\.webp$/.test(p)){
    if(b.length<1000||b.length>1400000||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||b.includes(Buffer.from('Exif\0\0'))||b.includes(Buffer.from('GPSLatitude')))failures.push(p+' portrait sheet')
    continue
   }
   if(/^docs\/[a-z0-9-]+\.(jpg|webp|png)$/.test(p)){
    if(b.length>1400000||b.includes(Buffer.from('Exif\0\0')))failures.push(p+' image metadata or size')
    continue
   }
   if(!/^drizzle\/[0-9]{4}_[a-z0-9_]+\.sql$/.test(p)&&!['.mjs','.js','.cjs','.html','.json','.css','.md','.txt'].includes(extname(file))&&!['LICENSE','.gitignore','.gitattributes'].includes(p))failures.push(p+' unreviewed asset')
   if(forbidden.test(b.toString('utf8')))failures.push(p+' private path or credential')
  }
 }
}
scan(root)
assert.deepEqual(failures,[])
const {letters,rituals,radio}=data('atelier/post.json'),bank=data('atelier/recordings.json')
const actors=new Set(),names=new Set(),ids=new Set(),tracks=new Set()
const number=n=>String(n).padStart(3,'0')
function accept(code,t){
 const key=code+number(t),name='audio/'+key+'.mp3'
 assert(!tracks.has(key))
 tracks.add(key)
 const b=bytes(name)
 assert(b.length>4096&&b.length<2400000,key+' size')
 assert.equal(sha(b),bank[key],name+' differs from the published recording')
}
function bilingual(a){
 assert(Array.isArray(a)&&a.length===2&&a.every(s=>typeof s==='string'&&s.trim().length>0),'missing dialogue or translation')
}
assert.equal(letters.length,501)
assert.equal(radio.length,12)
radio.forEach((r,i)=>{bilingual(r.line);accept('d',i)})
rituals.forEach(bilingual)
letters.forEach((r,i)=>{
 assert(Number.isInteger(r.dest)&&r.dest!==i&&letters[r.dest])
 assert(Number.isInteger(r.ritual)&&rituals[r.ritual]&&r.music&&r.by&&r.to)
 for(const key of ['n','friend']){assert(Number.isInteger(r[key])&&r[key]>=0&&r[key]<50000);actors.add(r[key])}
 assert(r.n!==r.friend&&r.at>=0&&r.at<1440&&r.then>=0&&r.then<1440)
 ids.add(r.n);names.add(r.music)
 for(const kind of 'sabcq'){
  if(kind!=='s')bilingual(r[kind])
  assert(r.seconds[kind]>0&&r.seconds[kind]<45)
  accept(kind,i)
 }
})
assert.equal(ids.size,501)
assert.equal(actors.size,1000)
assert.equal(names.size,501)
assert.equal(tracks.size,2517)
assert.equal(Object.keys(bank).length,tracks.size)
assert.equal(new Set(Object.values(bank)).size,tracks.size)
assert.deepEqual(readdirSync(resolve(root,'audio')).sort(),[...tracks].map(n=>n+'.mp3').sort())
const page=bytes('dist/風待ち群島_空に咲く夜.html')
const html=page.toString('utf8')
for(const id of ['yo-entry','yo-panel','kzRoster','yo-onair'])assert(html.includes('id="'+id+'"'),id)
assert(!/<script[^>]+src=|id="air-[ef]\d\d\d"|\/voice-info|["']\/voice["']/i.test(html))
assert(!forbidden.test(html))
assert(!/__geometryPairs|__street|__yoDebug|__yoRehearse|__yoTalk|__yoCinema|__fotoRay|__yoClock/.test(html))
const sha256=sha(page)
assert.equal(sha256,data('dist/build.json').sha)
if(process.argv.includes('--baseline'))assert.equal(sha256,'1a62114a6be4a041c1e1f6f7bfdb227e5e5b192aa4ddb202a4c262990e2c2123')
if(process.argv.includes('--offline')){
 const whole=bytes('dist/Kazemachi-Islands.html')
 const at=page.lastIndexOf('<script>')
 assert(whole.subarray(0,at).equals(page.subarray(0,at)))
 let from=at
 for(const key of Object.keys(bank)){
  const heading=Buffer.from('<script type="application/octet-stream" id="air-'+key+'">')
  assert(whole.subarray(from,from+heading.length).equals(heading))
  from+=heading.length
  const to=whole.indexOf('</script>\n',from)
  assert(to>from)
  assert.equal(sha(Buffer.from(whole.toString('ascii',from,to),'base64')),bank[key])
  from=to+10
 }
 assert(whole.subarray(from).equals(page.subarray(at)))
 console.log('Offline HTML',whole.length,'bytes',sha(whole))
}
for(const file of ['LICENSE','ASSETS.md','THIRD_PARTY/three-LICENSE.txt','THIRD_PARTY/esbuild-LICENSE.txt','THIRD_PARTY/ws-LICENSE.txt','THIRD_PARTY/CC0-1.0.txt'])assert(existsSync(resolve(root,file)))
console.log(JSON.stringify({ok:true,files,sourceBytes,actors:actors.size,titles:names.size,recordings:tracks.size,htmlBytes:page.length,sha256},null,2))
