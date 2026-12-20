import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import World from '../castbook/world.cjs'
export const home=dirname(fileURLToPath(import.meta.url)),publications=resolve(home,'../../..'),temp=resolve(publications,'dist'),casting=resolve(publications,'assets'),dest=temp,studio=resolve(home,'../../footfall/studio')
export const read=f=>readFileSync(f,'utf8'),write=(f,d)=>{mkdirSync(dirname(f),{recursive:true});writeFileSync(f,d)},sha=b=>createHash('sha256').update(b).digest('hex'),json=(f,v)=>write(f,JSON.stringify(v,null,2)+'\n')
export function sources(){const {A,P,L}=JSON.parse(read(resolve(casting,'roster.json')));return {A,P,L,V:{},W:World(A,P,L)}}
export function clips(){return JSON.parse(read(resolve(casting,'roster.json'))).clips}
