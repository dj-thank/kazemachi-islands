// Shared between the standalone game and the optional loopback server.
// No chat transcript, addresses or moderation decisions are stored on disk.
export const QUAY=500
export const languages=Object.freeze(['ja','en','ko','zh','es','fr','de','pt'])
export const limits=Object.freeze({window:7000,burst:4,period:40000,quota:12,repeat:12000,max:200})
const invis=/[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu
const unsafe=/\p{Cf}|\p{M}|\s+/gu
const normal=s=>s.normalize('NFKC').toLowerCase()
const link=/\b(?:https?|ftp|file|data|javascript|mailto|discord|tel|intent):|(?:www\.|discord\.gg\/|t\.me\/)|(?:[a-z0-9-]+\.)+(?:com|net|org|dev|app|xyz|click|jp|io|ly|co|tv|me|info|ai|gg|top|biz|cc|ru|cn|br|link|site|online|club|de|uk|fr|es|kr|to)(?![a-z])|(?:\d{1,3}\.){3}\d{1,3}(?:[:/]|$)/i
export function cleanLine(raw,size=limits.max){
 if(typeof raw!=='string')return ''
 const text=raw.slice(0,size*3).replace(invis,' ').replace(/\s+/gu,' ').trim()
 return text.slice(0,size).replace(/[\ud800-\udbff]$/,'')
}
export function alias(raw){
 const name=cleanLine(raw,18)
 return !name.replace(unsafe,'')||link.test(normal(name).replace(unsafe,''))?'':name
}
export function fingerprint(raw){
 return normal(raw).normalize('NFD').replace(unsafe,'').replace(/[\p{P}\u200c\u200d]+/gu,'')||normal(raw).replace(unsafe,'')
}
export function inspectLine(raw){
 const text=cleanLine(raw)
 if(!text||!text.replace(unsafe,''))return {ok:false,reason:'empty'}
 if(raw.length>limits.max)return {ok:false,reason:'length'}
 const tight=normal(text).replace(unsafe,'').replace(/[。｡·]/gu,'.')
 if(link.test(tight))return {ok:false,reason:'link'}
 if(/(.)\1{9,}|(.{2,24})\2{6,}/u.test(tight))return {ok:false,reason:'noise'}
 return {ok:true,text,mark:fingerprint(text)}
}
export function gate(){
 const clocks=new Map()
 function take(author,raw,now=Date.now()){
  const item=inspectLine(raw)
  if(!item.ok)return item
  const recent=(clocks.get(author)||[]).filter(q=>now-q.at<limits.period)
  const dupe=recent.find(q=>q.mark===item.mark&&now-q.at<limits.repeat)
  if(dupe)return {ok:false,reason:'duplicate',wait:Math.ceil((limits.repeat-(now-dupe.at))/1000)}
  const short=recent.filter(q=>now-q.at<limits.window)
  if(short.length>=limits.burst||recent.length>=limits.quota){
   const wait=Math.max(short.length<limits.burst?0:short[0].at+limits.window-now,recent.length<limits.quota?0:recent[0].at+limits.period-now)
   return {ok:false,reason:'busy',wait:Math.max(1,Math.ceil(wait/1000))}
  }
  recent.push({at:now,mark:item.mark})
  clocks.set(author,recent)
  if(clocks.size>120)for(const [id,queue] of clocks)if(now-queue.at(-1).at>=limits.period)clocks.delete(id)
  return item
 }
 return {take,clear:()=>clocks.clear(),forget:id=>clocks.delete(id)}
}
