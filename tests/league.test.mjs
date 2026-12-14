import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PGlite} from '@electric-sql/pglite'
import {defaultLook} from '../supabase/functions/_shared/model.ts'

test('a liga két fiókkal, ütköző mentéssel és megismételt kéréssel',async t=>{
  const db=new PGlite()
  const owners=[crypto.randomUUID(),crypto.randomUUID()]
  let serve
  globalThis.Deno={env:{get:key=>key==='SUPABASE_URL'?'https://test.invalid':undefined},serve:fn=>{serve=fn}}
  t.after(async()=>{delete globalThis.Deno;await db.close()})
  await import('../supabase/functions/game/index.ts')
  await db.exec('create schema auth; create table auth.users(id uuid primary key); create role anon; create role authenticated; create role service_role bypassrls;')
  await db.exec(await readFile(new URL('../supabase/migrations/202612020001_game.sql',import.meta.url),'utf8'))
  await db.query('insert into auth.users values ($1),($2)',owners)
  await db.exec('set role service_role')
  t.mock.method(globalThis,'fetch',async(address,options)=>{
    const url=new URL(address), params=url.searchParams
    if(url.pathname==='/auth/v1/user')return Response.json({id:options.headers.Authorization.slice(7)})
    if(url.pathname.endsWith('/save_game_action')){
      const body=JSON.parse(options.body)
      const result=await db.query('select save_game_action($1,$2,$3,$4,$5) as ok',
        [body.p_owner,body.p_expected,body.p_action,body.p_state,body.p_replay])
      return Response.json(result.rows[0].ok)
    }
    if(params.has('owner'))return Response.json((await db.query('select * from game_saves where owner=$1',[params.get('owner').slice(3)])).rows)
    if(params.has('revision'))return Response.json((await db.query(
      "select state from game_saves where state->'league'->>'id'=$1 and revision=$2",
      [params.get('state->league->>id').slice(3),params.get('revision').slice(3)])).rows)
    return Response.json((await db.query("select state->'league'->>'guild' as guild, state->'league'->>'id' as id, state->'league'->'points' as points from game_saves order by points desc")).rows)
  })
  const request=async(owner,body)=>serve(new Request('https://test.invalid/game',{
    method:'POST',headers:{Authorization:'Bearer '+owner},body:JSON.stringify(body),
  }))
  const command=(owner,version,cmd)=>request(owner,{version,id:crypto.randomUUID(),command:cmd})
  for(const [i,owner] of owners.entries()){
    assert.equal((await command(owner,0,{type:'create',name:'Hős '+i,cls:'Mágus',look:defaultLook})).status,200)
    assert.equal((await command(owner,1,{type:'joinLeague'})).status,200)
  }
  const [a,b]=owners
  await db.query("update game_saves set state=jsonb_set(state,'{attrs,int}','9999') where owner=$1",[a])
  const read=async owner=>(await request(owner,{read:true})).json()
  const defender=await read(b)
  const duel={type:'pvp',id:defender.hero.league.id,revision:2}
  assert.equal((await command(a,2,{...duel,revision:1})).status,422)
  const body={version:2,id:crypto.randomUUID(),command:duel}
  const results=await Promise.all([request(a,body),command(a,2,duel)])
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
  const winner=(await results.find(r=>r.ok).json())
  assert.equal(winner.hero.league.points,3)
  assert.equal(winner.hero.league.seasonPoints,3)
  assert.deepEqual((await read(a)).hero.league.lastMatch,winner.replay)
  assert.equal(winner.replay.enemy.name,defender.hero.name)
  const stored=(await db.query('select last_action from game_saves where owner=$1',[a])).rows[0]
  const retry=await request(a,{...body,id:stored.last_action})
  assert.deepEqual((await retry.json()).replay,winner.replay)
  assert.equal((await read(a)).standings[0].points,3)
  assert.deepEqual((await read(b)).hero,defender.hero)
  assert.equal((await command(a,3,{type:'guild',name:'Ismeretlen'})).status,422)
  assert.equal((await command(a,3,{type:'guild',name:'Griffőrség'})).status,200)
  assert.equal((await read(b)).standings[0].guild,'Griffőrség')
  assert.equal((await command(a,4,{type:'guild',name:'Tintafutárok'})).status,422)
})
