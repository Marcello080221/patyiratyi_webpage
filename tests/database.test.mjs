import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PGlite} from '@electric-sql/pglite'

test('a PostgreSQL tranzakció egy írást fogad el verziónként, a játékos nem írhat közvetlenül',async()=>{
  const db=new PGlite()
  try{
    await db.exec('create schema auth; create table auth.users(id uuid primary key); create role anon; create role authenticated; create role service_role bypassrls;')
    await db.exec(await readFile(new URL('../supabase/migrations/202612020001_game.sql',import.meta.url),'utf8'))
    const owner=crypto.randomUUID()
    await db.query('insert into auth.users values($1)',[owner])
    await db.exec('set role service_role')
    const save=(version,action)=>db.query('select public.save_game_action($1,$2,$3,$4,null) as written',[owner,version,action,'{"gold":100}'])
    assert.equal((await save(0,crypto.randomUUID())).rows[0].written,true)
    assert.equal((await save(0,crypto.randomUUID())).rows[0].written,false)
    const concurrent=await Promise.all([save(1,crypto.randomUUID()),save(1,crypto.randomUUID())])
    assert.deepEqual(concurrent.map(r=>r.rows[0].written).sort(),[false,true])
    assert.equal(Number((await db.query('select revision from public.game_saves')).rows[0].revision),2)
    for(const role of ['anon','authenticated']){
      await db.exec('reset role; set role '+role)
      await assert.rejects(save(2,crypto.randomUUID()),/permission denied/i)
      await assert.rejects(db.query('select state from public.game_saves'),/permission denied/i)
    }
  }finally{await db.close()}
})
