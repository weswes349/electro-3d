import type { Circuit } from '@/domain/types'

/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║  CORRESPONDANCES DISJONCTEUR → ÉQUIPEMENTS  (fichier à éditer)       ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 *
 * Le nom figurant sur l'étiquette du tableau est réel (photo). En revanche,
 * le RACCORDEMENT de chaque circuit aux équipements du plan n'est pas connu :
 * toutes les correspondances ci-dessous sont des DONNÉES DE DÉMONSTRATION
 * (`mapping: 'demo'`). Après vérification sur site, passer `mapping` à
 * 'verifie' et ajuster `equipmentIds` (identifiants définis dans plan-a404.ts).
 *
 * Elles peuvent aussi être modifiées directement dans l'application :
 * plan → « Modifier les correspondances » (sauvegarde locale + export JSON).
 */
export const circuitsA404: Circuit[] = [
  /* ── Rangée 1 — I1 (type A) ─────────────────────────────── */
  {
    id: 'c-d1',
    deviceId: 'D1',
    name: 'Indicateur de consommations',
    kind: 'mesure',
    color: '#5eead4',
    mapping: 'demo',
    equipmentIds: ['IC'],
    description: 'Alimentation de l’afficheur des consommations (RE2020 / RT2012).',
  },
  {
    id: 'c-d2',
    deviceId: 'D2',
    name: 'Plaque de cuisson',
    kind: 'cuisson',
    color: '#f472b6',
    mapping: 'demo',
    equipmentIds: ['PC32-CUI'],
  },
  {
    id: 'c-d3',
    deviceId: 'D3',
    name: 'Four',
    kind: 'electromenager',
    color: '#e879f9',
    mapping: 'demo',
    equipmentIds: ['PC20-FOUR'],
  },
  {
    id: 'c-d4',
    deviceId: 'D4',
    name: 'Lave-linge (étiquette « lave vaisselle »)',
    kind: 'electromenager',
    color: '#c084fc',
    mapping: 'demo',
    equipmentIds: ['PC20-LL'],
  },
  {
    id: 'c-d5',
    deviceId: 'D5',
    name: 'Circuit non repéré',
    kind: 'inconnu',
    color: '#94a3b8',
    mapping: 'a-identifier',
    equipmentIds: [],
  },

  /* ── Rangée 2 — I2 (type AC) ────────────────────────────── */
  {
    id: 'c-d6',
    deviceId: 'D6',
    name: 'Lave-vaisselle',
    kind: 'electromenager',
    color: '#818cf8',
    mapping: 'demo',
    equipmentIds: ['PC20-LV'],
  },
  {
    id: 'c-d7',
    deviceId: 'D7',
    name: 'Prise GTL',
    kind: 'prises',
    color: '#22d3ee',
    mapping: 'demo',
    equipmentIds: ['PC-GTL'],
    description: 'Prise de la gaine technique logement (box opérateur).',
  },
  {
    id: 'c-d8',
    deviceId: 'D8',
    name: 'Prises cuisine',
    kind: 'prises',
    color: '#38bdf8',
    mapping: 'demo',
    equipmentIds: ['PC-CUI-1', 'PC-CUI-2', 'PC-CUI-3', 'PC-CUI-4', 'PC-CUI-5', 'PC-MO', 'HOTTE'],
  },
  {
    id: 'c-d9',
    deviceId: 'D9',
    name: 'Prises séjour',
    kind: 'prises',
    color: '#60a5fa',
    mapping: 'demo',
    equipmentIds: ['PC-SEJ-1', 'PC-SEJ-2', 'PC-SEJ-3', 'PC-SEJ-4', 'PC-SEJ-5'],
  },
  {
    id: 'c-d10',
    deviceId: 'D10',
    name: 'Chauffage séjour',
    kind: 'chauffage',
    color: '#fb923c',
    mapping: 'demo',
    equipmentIds: ['RAY-SEJ'],
  },
  {
    id: 'c-d11',
    deviceId: 'D11',
    name: 'Sèche-serviettes',
    kind: 'chauffage',
    color: '#f87171',
    mapping: 'demo',
    equipmentIds: ['SS-SDB'],
  },
  {
    id: 'c-d12',
    deviceId: 'D12',
    name: 'Éclairage entrée · dégagement',
    kind: 'eclairage',
    color: '#fff3a3',
    mapping: 'demo',
    equipmentIds: ['L-ENT', 'S-ENT', 'L-DEG', 'VV-DEG-1', 'VV-DEG-2'],
  },
  {
    id: 'c-son',
    deviceId: 'SON',
    name: 'Sonnerie',
    kind: 'sonnerie',
    color: '#a3e635',
    mapping: 'demo',
    equipmentIds: ['SONN-BTN'],
  },

  /* ── Rangée 3 — I3 (type A) ─────────────────────────────── */
  {
    id: 'c-d13',
    deviceId: 'D13',
    name: 'Prises chambre 1',
    kind: 'prises',
    color: '#2dd4bf',
    mapping: 'demo',
    equipmentIds: ['PC-CH1-1', 'PC-CH1-2', 'PC-CH1-3'],
  },
  {
    id: 'c-d14',
    deviceId: 'D14',
    name: 'Prises chambre 2',
    kind: 'prises',
    color: '#7dd3fc',
    mapping: 'demo',
    equipmentIds: ['PC-CH2-1', 'PC-CH2-2', 'PC-CH2-3'],
  },
  {
    id: 'c-d15',
    deviceId: 'D15',
    name: 'Prises salle de bain · dégagement',
    kind: 'prises',
    color: '#67e8f9',
    mapping: 'demo',
    equipmentIds: ['PC-SDB', 'PC-DEG'],
  },
  {
    id: 'c-d16',
    deviceId: 'D16',
    name: 'Éclairage séjour',
    kind: 'eclairage',
    color: '#ffd166',
    mapping: 'demo',
    equipmentIds: ['L-SEJ-1', 'L-SEJ-2', 'S-SEJ-1', 'S-SEJ-2', 'A-BAL', 'S-BAL'],
  },
  {
    id: 'c-d17',
    deviceId: 'D17',
    name: 'Éclairage chambres · pièces d’eau',
    kind: 'eclairage',
    color: '#ffb347',
    mapping: 'demo',
    equipmentIds: ['L-CH1', 'S-CH1', 'L-CH2', 'S-CH2', 'L-WC', 'S-WC', 'L-SDB', 'S-SDB'],
  },
  {
    id: 'c-d18',
    deviceId: 'D18',
    name: 'Chauffage chambre 1',
    kind: 'chauffage',
    color: '#fb7185',
    mapping: 'demo',
    equipmentIds: ['RAY-CH1'],
  },
  {
    id: 'c-d19',
    deviceId: 'D19',
    name: 'Chauffage chambre 2',
    kind: 'chauffage',
    color: '#f43f5e',
    mapping: 'demo',
    equipmentIds: ['RAY-CH2'],
  },
  {
    id: 'c-d20',
    deviceId: 'D20',
    name: 'Volets roulants',
    kind: 'volets',
    color: '#4ade80',
    mapping: 'demo',
    equipmentIds: ['VR-SEJ', 'VR-CH1', 'VR-CH2'],
  },
]
