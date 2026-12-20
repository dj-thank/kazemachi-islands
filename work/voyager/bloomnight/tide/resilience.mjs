// Only idempotent operations may use this helper. An HTTP reply carries
// an explicit meaning, so even 429 and 503 wait for the normal resync.
export function connectionLost(e){
 if(e?.status!=null)return false
 return /^(?:ECONNRESET|ECONNREFUSED|EPIPE|ETIMEDOUT|ERR_STREAM_PREMATURE_CLOSE)$/.test(e?.code||'')||
  e?.name==='AbortError'||e?.name==='TimeoutError'||(e instanceof TypeError&&/fetch|network|load failed/i.test(e.message))
}
export async function retryConnection(once,stillCurrent=()=>true,onRestore=()=>{},random=Math.random){
 let first
 const started=Date.now()
 for(let i=0;;i++){
  let result
  try{result=await once()}catch(error){
   if(!connectionLost(error)||i>=2||!stillCurrent()||Date.now()-started>8500||globalThis.navigator?.onLine===false)throw error
   if(!first)first=error
   // Broken keep-alives and a full reconnect queue affect entire cohorts.
   // Retry with jitter, once more after a separate and wider quiet interval.
   const wait=i?1280+random()*2110:185+random()*790
   await new Promise(resolve=>setTimeout(resolve,Math.floor(wait)))
   if(!stillCurrent()||Date.now()-started>11000)throw error
   continue
  }
  if(i)onRestore(first,i)
  return result
 }
}
