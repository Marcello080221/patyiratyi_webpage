export type Place = 'town' | 'profile' | 'tavern' | 'arena' | 'dungeon' | 'smith' | 'magic' | 'mine' | 'casino' | 'district'
export const places = {
  town: ['Várostérkép','town'], profile: ['Karakterlap','town'], tavern: ['Fogadó','tavern'], arena: ['Aréna','arena'], dungeon: ['Pecsétpince','dungeon'],
  smith: ['Fegyverbolt','shop'], magic: ['Varázsbolt','shop'], mine: ['Bánya','dungeon'], casino: ['Kártyaszoba','tavern'], district:['Városnegyed','town'],
} as const
