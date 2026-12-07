import { applyCommand, publicHero } from '../_shared/engine.ts'
import { refreshDay } from '../_shared/hero.ts'
import { seeded, type Command, type Hero, type Replay } from '../_shared/model.ts'

declare const Deno: { env: {get(name: string): string | undefined}; serve(fn: (req: Request) => Promise<Response>): void }
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Cache-Control': 'no-store' }
const json = (body: unknown, status = 200) => Response.json(body, {status, headers: cors})
type Save = {revision: number; state: Hero; last_action: string; last_replay?: Replay}
function key(env: string, legacy: string) {
  const keys = JSON.parse(Deno.env.get(env) || '{}') as Record<string, string>
  return keys.default || Object.values(keys)[0] || Deno.env.get(legacy) || ''
}
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, {headers: cors})
  if (req.method !== 'POST') return json({error: 'Érvénytelen kérés.'}, 405)
  try {
    const url = Deno.env.get('SUPABASE_URL')!
    const token = req.headers.get('authorization')
    if (!token?.startsWith('Bearer ')) return json({error: 'Jelentkezz be újra.'}, 401)
    const user = await fetch(url + '/auth/v1/user', {headers: {apikey: key('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY'), Authorization: token}})
    if (!user.ok) return json({error: 'A munkamenet lejárt.'}, 401)
    const {id: owner} = await user.json()
    const secret = key('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY')
    const headers: Record<string, string> = {apikey: secret, 'Content-Type': 'application/json'}
    if (!secret.startsWith('sb_secret_')) headers.Authorization = 'Bearer ' + secret
    async function read(): Promise<Save | undefined> {
      const res = await fetch(url + '/rest/v1/game_saves?owner=eq.' + encodeURIComponent(owner) + '&select=revision,state,last_action,last_replay', {headers})
      if (!res.ok) throw new Error('database')
      return (await res.json())[0]
    }
    const raw = await req.text()
    if (raw.length > 512000) return json({error: 'A mentés túl nagy.'}, 413)
    let body
    try { body = JSON.parse(raw) } catch { return json({error: 'Olvashatatlan kérés.'}, 400) }
    if (!body || typeof body !== 'object') return json({error: 'Hiányzó kérés.'}, 400)
    const saved = await read()
    const now = Date.now()
    const snapshot = (row?: Save, duplicate = false) => ({hero: row ? publicHero(refreshDay(row.state, now)) : null, version: row?.revision ?? 0, serverTime: now, ...(duplicate && row?.last_replay ? {replay: row.last_replay} : {})})
    if (body.read === true) return json(snapshot(saved))
    if (!Number.isSafeInteger(body.version) || body.version < 0 || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(body.id)) return json({error: 'Érvénytelen műveletazonosító.'}, 400)
    if (saved?.last_action === body.id) return json(snapshot(saved, true))
    if ((saved?.revision ?? 0) !== body.version) return json({error: 'A hősöd egy másik ablakban változott. Frissítettük az állapotot.', snapshot: snapshot(saved)}, 409)
    let result
    try { result = applyCommand(saved?.state ?? null, body.command as Command, now, seeded(crypto.getRandomValues(new Uint32Array(1))[0])) }
    catch (err) { return json({error: err instanceof Error ? err.message : 'Érvénytelen lépés.'}, 422) }
    const write = await fetch(url + '/rest/v1/rpc/save_game_action', {method: 'POST', headers, body: JSON.stringify({p_owner: owner, p_expected: body.version, p_action: body.id, p_state: result.hero, p_replay: result.replay ?? null})})
    if (!write.ok) throw new Error('database')
    if (!(await write.json())) {
      const current = await read()
      if (current?.last_action === body.id) return json(snapshot(current, true))
      return json({error: 'A hősöd időközben változott.', snapshot: snapshot(current)}, 409)
    }
    return json({hero: publicHero(result.hero), version: body.version + 1, serverTime: now, replay: result.replay})
  } catch { return json({error: 'A mentési szolgáltatás átmenetileg nem elérhető.'}, 503) }
})
