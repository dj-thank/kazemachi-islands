// Only these transient actions are exchanged. The same schema runs on both transports.
export const RAIL=1,MARKET=2,HALL=5
export function actionOf(d,part){
 if(!part||typeof part!=='object')return null
 const {to,leader,trip,flower,score,play,rev,author,run}=part
 if(Number.isInteger(d)&&d>=0&&d<50&&d!==RAIL&&d!==MARKET&&d!==HALL&&
    Number.isSafeInteger(rev)&&rev>=1&&rev<=2000000000&&
    [author,run].every(s=>typeof s==='string'&&/^[a-z0-9-]{5,48}$/i.test(s))&&
    typeof play==='string'&&/^[0-7]{0,160}$/.test(play))return {play,rev,author,run}
 if(d===RAIL&&(to===MARKET||to===HALL)&&[leader,trip].every(v=>typeof v==='string'&&/^[a-z0-9-]{6,48}$/i.test(v)))return {to,leader,trip}
 if(d===MARKET&&Number.isInteger(flower)&&flower>=0&&flower<3)return {flower}
 if(d===HALL&&typeof score==='string'&&/^[0-5]{8}$/.test(score)&&/[1-5]/.test(score))return {score}
 return null
}
export const sameTrip=(a,b)=>!!a?.trip&&a.trip===b?.trip&&a.to===b.to&&a.leader===b.leader
export const conductor=p=>p?.d===RAIL&&p?.part?.leader===p.id
export function blossomList(people){
 return [...new Set(people.filter(p=>p.d===MARKET&&p.part?.flower!=null).map(p=>p.part.flower))].sort((a,b)=>a-b)
}
export function chords(players,beat){
 return [...new Set(players.filter(p=>p.d===HALL&&p.part?.score).map(p=>Number(p.part.score[beat])-1).filter(n=>n>=0&&n<5))]
}
export const beatMs=300

