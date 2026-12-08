export type Place = 'town' | 'profile' | 'tavern' | 'arena' | 'dungeon' | 'smith' | 'magic' | 'mine' | 'casino' | 'district'
export const places = {
  town: ['Várostérkép','town'], profile: ['Karakterlap','town'], tavern: ['Fogadó','tavern'], arena: ['Aréna','arena'], dungeon: ['Pecsétpince','dungeon'],
  smith: ['Fegyverbolt','shop'], magic: ['Varázsbolt','magic'], mine: ['Bánya','mine'], casino: ['Kártyaszoba','casino'], district:['Városnegyed','district'],
} as const
