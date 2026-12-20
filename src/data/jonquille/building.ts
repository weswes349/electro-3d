import type { Building } from '@/domain/types'

export const buildingJonquilleA: Building = {
  id: 'jonquille-bat-a',
  name: 'Résidence Jonquille — Bâtiment A',
  residence: 'Résidence Jonquille',
  programme: 'Carré Renaissance',
  address: '14 allée des Jonquilles, 69000 Lyon',
  addressIsFictive: true,
  dwellings: [
    {
      id: 'a404',
      name: 'Logement A404',
      floorLabel: '4ᵉ étage',
      planId: 'plan-a404',
      panelIds: ['td-a404'],
    },
    {
      id: 'parties-communes',
      name: 'Parties communes',
      floorLabel: 'Rez-de-chaussée',
      planId: '',
      panelIds: ['tsg-bat-a'],
    },
  ],
}
