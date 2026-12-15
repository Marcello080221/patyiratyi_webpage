import { panorama } from './panorama.ts'
export const regionScenes = ['town', 'dungeon', 'mine', 'district'] as const
export const seasons = ['winter', 'spring', 'summer', 'autumn'] as const
export const seasonLabels = ['Tél','Tavasz','Nyár','Ősz']
export const credits = {
  equipment: 'art/equipment-credits.txt',
  cast: 'art/cast-credits.txt',
} as const

const panoramas=regionScenes.map((_,i)=>panorama(i))
export function regionScene(region: number) {
  return panoramas[region] ?? 'town'
}
