// Local adapter for the D1 operations used by service.mjs.
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
export function openBook(file=':memory:'){
 const store=new DatabaseSync(file)
 store.exec('PRAGMA busy_timeout=3500; PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;')
 const revision=store.prepare('PRAGMA user_version').get().user_version
 if(revision<2){
  store.exec('BEGIN IMMEDIATE;')
  try{
   const sql=readFileSync(new URL('../drizzle/0000_tide.sql',import.meta.url),'utf8').split('--> statement-breakpoint').map(s=>s.trim())
   if(revision===1){
    store.exec('ALTER TABLE harbour_seat ADD COLUMN ribbon TEXT;')
    store.exec(sql.find(s=>s.startsWith('CREATE INDEX harbour_meeting ')))
   }else store.exec(sql.join('\n'))
   store.exec('PRAGMA user_version=2; COMMIT;')
  }catch(e){store.exec('ROLLBACK');store.close();throw e}
 }
 if(revision<3){
  const migration=readFileSync(new URL('../drizzle/0001_short_notes.sql',import.meta.url),'utf8')
  store.exec('BEGIN IMMEDIATE;'+migration+'PRAGMA user_version=3; COMMIT;')
 }
 if(revision<4){
  const migration=readFileSync(new URL('../drizzle/0002_note_pacing.sql',import.meta.url),'utf8')
  store.exec('BEGIN IMMEDIATE;'+migration+'PRAGMA user_version=4; COMMIT;')
 }
 const cache=new Map()
 function prepare(sql){
  let s=cache.get(sql);if(!s){s=store.prepare(sql);cache.set(sql,s)}
  const bind=(...args)=>({
   bind, first:()=>s.get(...args)??null,
   run:()=>({results:[],meta:s.run(...args)}),
   all:()=>({results:s.all(...args),meta:{changes:0}}),
   read:/^\s*SELECT/i.test(sql)
  })
  return bind()
 }
 return {prepare,async batch(stmts){
  store.exec('BEGIN')
  try{const reply=stmts.map(s=>s.read?s.all():s.run());store.exec('COMMIT');return reply}
  catch(e){store.exec('ROLLBACK');throw e}
 },close:()=>store.close()}
}
