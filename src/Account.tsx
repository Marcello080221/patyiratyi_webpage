import { useState, type FormEvent } from 'react'
import { cloud } from './session'

export default function Account({recovery = false, onRecovered}: {recovery?: boolean; onRecovered?: () => void}) {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!cloud || busy) return
    setBusy(true); setMessage('')
    try {
      const emailRedirectTo = location.origin + import.meta.env.BASE_URL
      const result = recovery ? await cloud.auth.updateUser({password})
        : mode === 'login' ? await cloud.auth.signInWithPassword({email, password})
        : mode === 'register' ? await cloud.auth.signUp({email, password, options: {emailRedirectTo}})
        : await cloud.auth.resetPasswordForEmail(email, {redirectTo: emailRedirectTo})
      if (result.error) {
        const messages: Record<string, string> = {invalid_credentials:'Hibás e-mail-cím vagy jelszó.', email_not_confirmed:'Először erősítsd meg az e-mail-címedet.', over_email_send_rate_limit:'Túl sok levélkérés. Próbáld újra később.', weak_password:'Válassz erősebb jelszót.'}
        throw new Error(messages[result.error.code ?? ''] ?? result.error.message)
      }
      if (recovery) onRecovered?.()
      else if (mode !== 'login') setMessage('Nézd meg a postafiókodat a folytatáshoz.')
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Nem sikerült kapcsolódni.') }
    finally { setBusy(false) }
  }
  const title = recovery ? 'Új jelszó mentése' : mode === 'register' ? 'Fiók létrehozása' : mode === 'reset' ? 'Jelszó helyreállítása' : 'Belépés'
  return <form className="account-form" onSubmit={submit}>
    <h2>{title}</h2>
    {!recovery && <label>E-mail-cím<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)}/></label>}
    {(recovery || mode !== 'reset') && <label>Jelszó<input type="password" autoComplete={recovery || mode === 'register' ? 'new-password' : 'current-password'} minLength={mode === 'login' && !recovery ? 1 : 8} required value={password} onChange={e => setPassword(e.target.value)}/></label>}
    <button className="primary" disabled={busy}>{title}</button>
    {!recovery && <div className="row">{(['login','register','reset'] as const).filter(m => m !== mode).map(m => <button key={m} type="button" className="text-button" onClick={() => {setMode(m); setMessage('')}}>{m === 'login' ? 'Belépés' : m === 'register' ? 'Regisztráció' : 'Elfelejtett jelszó'}</button>)}</div>}
    {message && <p role="status">{message}</p>}
  </form>
}
