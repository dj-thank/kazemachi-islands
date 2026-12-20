// Prepare the 3D client once per server, not once per guest. Binary audio stays
// on disk. Serve small ranges for seeking and leave the API entirely uncached.
import {gzipSync,brotliCompressSync,constants as z} from 'node:zlib'
import {createReadStream,readFileSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
const base={'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'}
const etag=b=>'"'+createHash('sha256').update(b).digest('base64url')+'"'
function encodings(value=''){
 const q=new Map()
 for(const x of value.toLowerCase().split(',')){
  const [name,...items]=x.trim().split(';')
  const tag=items.find(y=>y.trim().startsWith('q='))
  const weight=tag==null?1:Number(tag.trim().slice(2))
  if(weight>=0&&weight<=1)q.set(name.trim(),weight)
 }
 const quality=key=>q.get(key)??q.get('*')??0
 const types=['br','gzip','identity']
 return types.filter(x=>x==='identity'||quality(x)>0).sort((a,b)=>quality(b)-quality(a))[0]
}
export function publicFiles(page){
 const variants={}
 for(const [coding,data] of Object.entries({
  identity:page,gzip:gzipSync(page,{level:6}),
  br:brotliCompressSync(page,{params:{[z.BROTLI_PARAM_QUALITY]:5}})
 }))variants[coding]={data,tag:etag(data)}
 const files=JSON.parse(readFileSync(new URL('../atelier/recordings.json',import.meta.url),'utf8'))
 return function send(req,res,pathname){
  const put=(s,headers,body)=>{res.writeHead(s,headers);res.end(req.method==='HEAD'?undefined:body)}
  const match=tag=>(req.headers['if-none-match']||'').split(',').some(s=>s.trim()===tag||s.trim()==='*')
  if(pathname==='/'||pathname==='/index.html'||pathname==='/風待ち群島_空に咲く夜.html'){
   const type=encodings(req.headers['accept-encoding']),{data,tag}=variants[type]
   const meta={...base,ETag:tag,Vary:'Accept-Encoding','Cache-Control':'public, max-age=0, must-revalidate'}
   if(match(tag))return put(304,meta)
   const head={...meta,'Content-Type':'text/html; charset=utf-8','Content-Length':data.length}
   if(type!=='identity')head['Content-Encoding']=type
   return put(200,head,data)
  }
  const id=pathname.match(/^\/audio\/([sabcqd][0-9]{3})\.mp3$/)?.[1]
  const record=id&&files[id]
  const ext={'/THREE-LICENSE.txt':'text/plain; charset=utf-8','/Fumi.glb':'model/gltf-binary'}
  if(!record&&!Object.hasOwn(ext,pathname))return put(404,base)
  const url=new URL((record?'..':'../dist')+pathname,import.meta.url)
  let size,tag
  try{
   size=statSync(url).size
   tag=record?'"'+record+'"':etag(readFileSync(url))
  }catch{return put(404,base)}
  const meta={...base,ETag:tag,'Accept-Ranges':'bytes','Cache-Control':'public, max-age=86400','Content-Type':record?'audio/mpeg':ext[pathname]}
  if(match(tag))return put(304,meta)
  let start=0,end=size-1,status=200
  const seek=req.headers.range
  if(seek&&(!req.headers['if-range']||req.headers['if-range']===tag)){
   const m=/^bytes=(\d*)-(\d*)$/.exec(seek)
   const invalid=()=>put(416,{...meta,'Content-Range':'bytes */'+size})
   if(!m||!m[1]&&!m[2])return invalid()
   start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]))
   if(m[1]&&m[2])end=Math.min(size-1,Number(m[2]))
   if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<start||start>=size)return invalid()
   status=206;meta['Content-Range']='bytes '+start+'-'+end+'/'+size
  }
  res.writeHead(status,{...meta,'Content-Length':end-start+1})
  if(req.method==='HEAD'){res.end();return}
  const stream=createReadStream(url,{start,end})
  res.once('close',()=>stream.destroy())
  stream.on('error',()=>res.destroy()).pipe(res)
 }
}
