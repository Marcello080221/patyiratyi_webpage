import { createClient } from '@supabase/supabase-js'
import { applyCommand, publicHero } from '../supabase/functions/_shared/engine'
import { refreshDay } from '../supabase/functions/_shared/hero'
import { seeded, type Command, type Snapshot, type Hero } from '../supabase/functions/_shared/model'

const endpoint = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/$/, '')
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
export const cloud = endpoint && key ? createClient(endpoint, key) : null
export const previewKey = 'pecsetvaros-preview-v1'
export const legacyKey = 'sf-clone-save'
type RequestBody = {read: true} | {command: Command; version: number; id: string}
export class Changed extends Error {
  snapshot: Snapshot
  constructor(message: string, snapshot: Snapshot) { super(message); this.snapshot = snapshot }
}
export async function exchange(local: boolean, body: RequestBody): Promise<Snapshot> {
  if (!local) {
    if (!cloud) throw new Error('A fiókos játékhoz állítsd be a Supabase-projektet.')
    const { data: {session}, error } = await cloud.auth.getSession()
    if (error || !session) throw new Error('Jelentkezz be újra.')
    const send = () => fetch(endpoint + '/functions/v1/game', {method: 'POST', headers: {apikey: key, Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'application/json'}, body: JSON.stringify(body), signal: AbortSignal.timeout(15000)})
    let response: Response
    try { response = await send() } catch { response = await send() }
    const data = await response.json().catch(() => ({}))
    if (response.status === 409 && data.snapshot) throw new Changed(data.error, data.snapshot)
    if (!response.ok) throw new Error(data.error ?? 'A játékszerver nem érhető el. Ellenőrizd a kapcsolatot és a game függvény telepítését.')
    return data
  }
  const execute = (): Snapshot => {
    const raw = localStorage.getItem(previewKey)
    const old = raw ? JSON.parse(raw) as {hero: Hero; version: number; id: string} : null
    const now = Date.now()
    const state = {hero: old ? publicHero(refreshDay(old.hero, now)) : null, version: old?.version ?? 0, serverTime: now}
    if ('read' in body || old?.id === body.id) return state
    if (body.version !== state.version) throw new Changed('A helyi mentés egy másik ablakban változott.', state)
    const result = applyCommand(old?.hero ?? null, body.command, now, seeded(crypto.getRandomValues(new Uint32Array(1))[0]))
    localStorage.setItem(previewKey, JSON.stringify({hero: result.hero, version: state.version + 1, id: body.id}))
    return {hero: publicHero(result.hero), version: state.version + 1, serverTime: now, replay: result.replay}
  }
  return navigator.locks ? navigator.locks.request(previewKey, execute) : execute()
}
