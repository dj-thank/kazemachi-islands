// SPDX-License-Identifier: MIT
// The same checks run before the send button and at both network entrances.
export const cooldown=6000,echoWindow=45000
export function cleanNote(raw){
 if(typeof raw!=='string'||!raw||raw.length>288||/[\p{Cc}\p{Cf}<>]/u.test(raw))return null
 const text=raw.normalize('NFKC').trim().replace(/\s+/gu,' ')
 if(!text||Array.from(text).length>72||/[<>]/u.test(text))return null
 const flat=text.toLowerCase().replace(/[\s\uFE0F]/gu,'').replace(/[。｡]/g,'.')
 if(/https?:|www\.|[\w-]+\.[a-z]{2,}\b|@|(?:\d[().+-]*){8}/iu.test(flat))return null
 // Keep short greetings and single emoji. Match spaced or punctuated copies too.
 const key=flat.replace(/[\p{P}\p{Z}]/gu,'')||flat
 if(/(.)\1{8,}|(.{2,12})\2{4,}/u.test(flat)||/(.)\1{8,}|(.{2,12})\2{4,}/u.test(key))return null
 return {text,key}
}
