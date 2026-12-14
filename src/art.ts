import type { Attribute } from '../supabase/functions/_shared/model'
export const img = (path: string) => import.meta.env.BASE_URL + 'img/' + path
export const art = (name: string) => name.startsWith("data:image/svg+xml,") ? name : import.meta.env.BASE_URL + 'art/' + name + '.webp'
export const gemNames: Record<Attribute | 'all', string> = {str: 'Erő rubin', dex: 'Ügyesség smaragd', int: 'Értelem zafír', con: 'Kitartás borostyán', lck: 'Szerencse topáz', all: 'Fekete gyémánt'}
