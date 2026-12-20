// SPDX-License-Identifier: MIT
// Copied to the root of the portable distribution. No package install or cloud calls.
import {execFile} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {join} from 'node:path'
const [major,minor]=process.versions.node.split('.').map(Number)
if(major<22||major===22&&minor<13)throw Error('Please use Node.js 22.13 or later.')
if(process.argv.includes('--voice'))throw Error('Use the source edition for the optional voice workshop.')
const open=process.argv.includes('--open')
if(open){
 // The double-click launcher always starts a private, loopback-only server.
 process.env.KAZEMACHI_HOST='127.0.0.1'
 process.env.PORT='4173'
}
if(process.argv.includes('--memory'))process.env.KAZEMACHI_DB=':memory:'
if(!process.env.KAZEMACHI_DB){
 const folder=new URL('./state/',import.meta.url)
 mkdirSync(folder,{recursive:true})
 process.env.KAZEMACHI_DB=fileURLToPath(new URL('harbour.sqlite',folder))
}
const {server}=await import('./runtime/harbour.mjs')
try{
 if(!server.listening)await once(server,'listening')
 const {address,port}=server.address()
 console.log('Kazemachi Islands  /  Shared Sky  /  Ctrl + C to stop')
 if(open&&process.platform==='win32'&&address==='127.0.0.1'){
  execFile(join(process.env.SystemRoot,'explorer.exe'),['http://127.0.0.1:'+port+'/?visit=whale&lang=ja'],{windowsHide:true},()=>{})
 }
}catch(e){
 if(e.code==='EADDRINUSE')console.error('Port is already in use. Try node server.mjs --auto in a terminal.')
 else throw e
 process.exitCode=1
}
