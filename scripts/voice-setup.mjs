// Optional Windows x64 installer. Only the three pinned files are needed.
// It does not start the server or change any machine-wide setting.
import {existsSync,createWriteStream,mkdirSync,linkSync,unlinkSync,statSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {pipeline} from 'node:stream/promises'
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {leaf,hashes,engineFiles,hash} from './voice-engine.mjs'
const here=fileURLToPath(new URL('.',import.meta.url))
const dest=resolve(process.env.KAZEMACHI_VOICE_ROOT||join(here,'Kazemachi-Voice'))
const tag='v0.18.0',archive='speech-0.18.0-windows-x64-vulkan.zip'
const digest='b77068a7a03bad90e9d3f1727f064f3bdd1a379d28ad59f43ac4669f256f6d6c'
const distro='https://github.com/nyosegawa/speech.cpp/releases/download/'+tag+'/'+archive
const weights='https://huggingface.co/sakasegawa/Irodori-TTS-v4.1-Small-MF-GGUF/resolve/9db7da1bec3d1069ef8e29732e0497be60c7b047/'+leaf
async function needed(path,sum){
 if(!existsSync(path))return true
 if((await hash(path))===sum)return false
 throw Error('内容の異なる既存ファイルがあります。変更を中止しました。 '+path)
}
async function install(tmp,path,sum){
 if((await hash(tmp))!==sum)throw Error('ファイル照合に失敗しました。 '+tmp)
 // Atomically add a new name on NTFS. Use an exclusive copy on filesystems without links.
 try{linkSync(tmp,path)}catch(e){
  if(!['EPERM','ENOTSUP','EINVAL','ENOSYS','UNKNOWN'].includes(e.code))throw e
  const {copyFileSync,constants}=await import('node:fs')
  copyFileSync(tmp,path,constants.COPYFILE_EXCL)
 }
 if((await hash(path))!==sum)throw Error('追加したファイルを照合できませんでした。 '+path)
 unlinkSync(tmp)
}
async function download(url,path,sum,size){
 if(!await needed(path,sum))return
 const tmp=path+'.'+randomUUID()+'.part'
 console.log(url)
 const res=await fetch(url,{signal:AbortSignal.timeout(1800000)})
 if(!res.ok||!res.url.startsWith('https://'))throw Error('配布元から取得できません。 HTTP '+res.status)
 let written=0,report=0
 async function* checked(source){
  for await(const chunk of source){
   written+=chunk.length
   if(written>size)throw Error('ファイルサイズが一致しません。')
   const done=Math.floor(written/size*10)
   if(done>report){report=done;console.log(report*10+'%')}
   yield chunk
  }
 }
 await pipeline(res.body,checked,createWriteStream(tmp,{flags:'wx'}))
 if(statSync(tmp).size!==size)throw Error('取得が中断されました。 '+tmp)
 await install(tmp,path,sum)
}
export async function unpack(path,bin){
 if((await hash(path))!==digest)throw Error('アーカイブを照合できませんでした。')
 const tar=join(process.env.SystemRoot,'System32','tar.exe'),options={windowsHide:true,maxBuffer:52*1024*1024}
 const entries=execFileSync(tar,['-tf',path],options).toString('utf8').trim().split(/\r?\n/)
 for(const file of ['speech.exe','speech.dll']){
  const target=join(bin,file),sum=hashes[file.slice(7)]
  if(!await needed(target,sum))continue
  const hits=entries.filter(e=>e.split('/').pop()===file)
  if(hits.length!==1||!/^[a-zA-Z0-9][a-zA-Z0-9_.\/-]*$/.test(hits[0]))throw Error('配布ファイルの構成が変更されています。')
  const bytes=execFileSync(tar,['-xOf',path,hits[0]],options)
  const tmp=target+'.'+randomUUID()+'.part'
  const {writeFileSync}=await import('node:fs')
  writeFileSync(tmp,bytes,{flag:'wx'})
  await install(tmp,target,sum)
 }
}
async function setup(){
 console.log('Irodori TTS のファイルを照合しています。')
 try{
  const present=await engineFiles()
  console.log('このまま npm run voice で起動できます。 '+present.root)
  return
 }catch(e){if(process.argv.includes('--check'))throw e}
 if(process.platform!=='win32'||process.arch!=='x64')throw Error('Windows x64 で実行してください。')
 const bin=join(dest,'tools','speech'),models=join(dest,'models'),zip=join(dest,archive)
 console.log('speech.cpp と Irodori TTS v4.1 Small を取得します。保存先　'+dest)
 console.log('https://github.com/nyosegawa/speech.cpp/releases/tag/'+tag)
 console.log('https://huggingface.co/sakasegawa/Irodori-TTS-v4.1-Small-MF-GGUF')
 mkdirSync(bin,{recursive:true});mkdirSync(models,{recursive:true})
 if(await needed(join(bin,'speech.exe'),hashes.exe)||await needed(join(bin,'speech.dll'),hashes.dll)){
  await download(distro,zip,digest,30192722)
  await unpack(zip,bin)
 }
 await download(weights,join(models,leaf),hashes.model,863926048)
 await engineFiles()
 console.log('準備できました。npm run voice で起動し、ゲームで L を押してください。')
}
if(fileURLToPath(import.meta.url)===resolve(process.argv[1]||''))setup().catch(e=>{console.error(e.message);process.exitCode=1})

