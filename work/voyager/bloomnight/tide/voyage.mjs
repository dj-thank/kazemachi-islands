// One ship crosses the whole map. 137 and 501 are relatively prime, so
// each port is visited exactly once before any town gets a second stop.
import {DAY_MS} from '../almanac/core.mjs'
export const stopMs=DAY_MS/4
export const milestones=Object.freeze([1,3,8,20,50,100,250,500,1000])
const port=i=>((i%501)*137+524+501*137)%501
export function voyageAt(ms){
 if(!Number.isSafeInteger(ms))throw RangeError('Use epoch milliseconds')
 const no=Math.floor(ms/stopMs)
 return {no,town:port(no),next:port(no+1),since:no*stopMs,until:(no+1)*stopMs}
}
export function illumination(n){
 const ix=milestones.findIndex(k=>k>n),tier=ix<0?milestones.length:ix
 return {tier,next:milestones[tier]??null,level:n>0?Math.min(1,.20+.8*Math.log2(1+n)/Math.log2(1001)):0}
}
export function validCargo(m){
 return m&&Number.isSafeInteger(m.no)&&Number.isInteger(m.n)&&m.n>=0&&m.n<=1e8&&Number.isSafeInteger(m.at)
}
