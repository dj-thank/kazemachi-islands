// SPDX-License-Identifier: MIT
// Optional on-device speaker conditioning. Only the game's original, released
// synthetic cast can be referenced. No client audio, file name or command line.
import {readFileSync,existsSync,mkdtempSync,writeFileSync,unlinkSync,rmdirSync,statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join,dirname,resolve,delimiter,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {createHash} from 'node:crypto'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const read=p=>JSON.parse(readFileSync(join(root,p),'utf8'))
const refs=new Map(),audio=read('atelier/recordings.json')
for(const [i,row]of read('atelier/post.json').letters.entries()){
 const s=String(i).padStart(3,'0')
 refs.set(100+row.n,'a'+s)
 if(!refs.has(100+row.friend))refs.set(100+row.friend,'q'+s)
}
if(refs.size!==1000)throw Error('The cast has changed. Recheck actor references.')
const ffmpeg=()=>{
 const p=process.env.KAZEMACHI_FFMPEG
 if(p)return isAbsolute(p)&&existsSync(p)&&statSync(p).isFile()?p:null
 const bin=process.platform==='win32'?'ffmpeg.exe':'ffmpeg'
 for(const dir of (process.env.PATH||'').split(delimiter)){
  if(!isAbsolute(dir)||resolve(dir)===resolve(process.cwd()))continue
  const file=join(dir,bin)
  if(existsSync(file)&&statSync(file).isFile())return file
 }
 return null
}
const decoder=ffmpeg()
export const roles=decoder?refs.size:0
export function theatrical(i){return !!decoder&&Number.isSafeInteger(i)&&refs.has(i)}
export function reference(i){
 if(!theatrical(i))throw Error('Not on the recorded call sheet')
 const name=refs.get(i)
 const source=readFileSync(join(root,'audio',name+'.mp3'))
 if(createHash('sha256').update(source).digest('hex')!==audio[name])throw Error('Invalid local cue')
 const data=execFileSync(decoder,['-nostdin','-v','error','-protocol_whitelist','pipe','-f','mp3','-i','pipe:0','-map_metadata','-1','-vn','-ac','1','-ar','48000','-c:a','pcm_s16le','-f','s16le','pipe:1'],{input:source,windowsHide:true,timeout:8000,maxBuffer:2304000})
 if(data.length<48000||data.length%2!==0)throw Error('Unusable performance')
 const b=Buffer.alloc(44)
 b.write('RIFF');b.writeUInt32LE(data.length+36,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16)
 b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(48000,24)
 b.writeUInt32LE(96000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(data.length,40)
 const folder=mkdtempSync(join(process.env.KAZEMACHI_AUDIO_TEMP||tmpdir(),'kz-actor-')),path=join(folder,'role.wav')
 writeFileSync(path,Buffer.concat([b,data]),{flag:'wx',mode:0o600})
 return {path,close(){try{unlinkSync(path);rmdirSync(folder)}catch{}}}
}
