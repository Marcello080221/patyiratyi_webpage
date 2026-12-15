import type { Attribute, Look } from '../supabase/functions/_shared/model'
export function pixelLayers({hair,face,coat}:NonNullable<Look['pixel']>){
  const layers=['face-'+face,'coat-'+coat,'hair-'+hair]
  if([1,3,4,6,8,10].includes(hair))layers.unshift('back-'+hair)
  return layers
}
export const img = (path: string) => import.meta.env.BASE_URL + 'img/' + path
export const art = (name: string) => name.startsWith("data:image/svg+xml,") ? name : import.meta.env.BASE_URL + 'art/' + name + '.webp'
export const gemNames: Record<Attribute | 'all', string> = {str: 'Erő rubin', dex: 'Ügyesség smaragd', int: 'Értelem zafír', con: 'Kitartás borostyán', lck: 'Szerencse topáz', all: 'Fekete gyémánt'}
