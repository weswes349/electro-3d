import type { Panel, PanelDevice, PanelRow } from '@/domain/types'

/**
 * Tableau du logement A404 — reproduit d'après la photographie fournie.
 * Coffret 4 rangées × 13 modules. Appareillage Legrand DX³-ID / DNX³ 4500 6 kA.
 * Les repères (I1, D1…) et les textes d'étiquettes sont ceux lus sur la photo.
 * Les références « 4067 xx » sont lues sur la photo et restent à confirmer.
 */

const blank = (row: number, n: number): PanelDevice[] =>
  Array.from({ length: n }, (_, i) => ({ id: `R${row}-B${i + 1}`, kind: 'obturateur' as const, modules: 1 }))

const DNX = (
  id: string,
  rating: number,
  reference: string,
  boardLabel: string | undefined,
  boardIcon: PanelDevice['boardIcon'],
  parentId: string,
  extra: Partial<PanelDevice> = {},
): PanelDevice => ({
  id,
  kind: 'disjoncteur',
  modules: 1,
  brand: 'Legrand',
  range: 'DNX³ 4500',
  reference,
  rating,
  curve: 'C',
  breakingCapacity: '4 500 A / 6 kA',
  poles: '1P+N',
  boardLabel,
  boardIcon,
  boardTag: id,
  circuitId: `c-${id.toLowerCase()}`,
  parentId,
  ...extra,
})

const ID = (id: string, rcdType: 'A' | 'AC', reference: string): PanelDevice => ({
  id,
  kind: 'differentiel',
  modules: 2,
  brand: 'Legrand',
  range: 'DX³-ID',
  reference,
  rating: 63,
  sensitivityMa: 30,
  rcdType,
  poles: '2P',
  boardLabel: 'PROTECTION DIFFERENTIELLE',
  boardIcon: 'differentiel',
  boardTag: id,
})

const rows: PanelRow[] = [
  {
    index: 0,
    name: 'Rangée réserve',
    devices: blank(0, 13),
  },
  {
    index: 1,
    name: 'Rangée 1',
    devices: [
      ID('I1', 'A', '4116 51 (lecture photo)'),
      DNX('D1', 2, '4067 80', 'INDICATEUR DE CONSOMMATIONS', 'compteur', 'I1'),
      DNX('D2', 32, '4067 86', 'CUISSON', 'plaque', 'I1'),
      DNX('D3', 20, '4067 84', 'FOUR', 'four', 'I1'),
      DNX('D4', 20, '4067 84', 'LAVE VAISSELLE', 'lave-linge', 'I1', {
        notes: [
          'Étiquette « LAVE VAISSELLE » associée à un pictogramme de lave-linge.',
          'Doublon d’intitulé possible avec D6 : vérifier l’appareil réellement alimenté et corriger l’étiquette.',
        ],
      }),
      DNX('D5', 16, '4067 83', undefined, 'inconnu', 'I1', {
        boardTag: undefined,
        notes: [
          'Disjoncteur sans étiquette de repérage sur le tableau.',
          'Identifier le circuit (coupure + test de présence tension) puis compléter l’étiquette.',
        ],
      }),
      ...blank(1, 6),
    ],
  },
  {
    index: 2,
    name: 'Rangée 2',
    devices: [
      ID('I2', 'AC', '4116 50 (lecture photo)'),
      DNX('D6', 20, '4067 84', 'LAVE VAISSELLE', 'lave-vaisselle', 'I2'),
      DNX('D7', 16, '4067 83', 'PC GTL', 'prise', 'I2'),
      DNX('D8', 16, '4067 83', 'PC', 'prise', 'I2'),
      DNX('D9', 16, '4067 83', 'PC', 'prise', 'I2'),
      DNX('D10', 10, '4067 82', 'CHAUFFAGE SALON', 'radiateur', 'I2'),
      DNX('D11', 10, '4067 82', 'SECHE SERVIETTE', 'seche-serviettes', 'I2'),
      DNX('D12', 10, '4067 82', 'ECLAIRAGE SONNERIE', 'lampe', 'I2'),
      {
        id: 'SON',
        kind: 'sonnerie',
        modules: 1,
        brand: 'Legrand',
        range: 'Sonnerie modulaire',
        reference: '0 041 xx (lecture photo partielle)',
        boardLabel: 'SONNERIE',
        boardIcon: 'cloche',
        circuitId: 'c-son',
        parentId: 'I2',
        notes: ['Module sonnerie 230 V~ 50 Hz alimenté en aval de D12 (à confirmer).'],
      },
      ...blank(2, 3),
    ],
  },
  {
    index: 3,
    name: 'Rangée 3',
    devices: [
      ID('I3', 'A', '4116 50 (lecture photo)'),
      DNX('D13', 16, '4067 83', 'PC', 'prise', 'I3'),
      DNX('D14', 16, '4067 83', 'PC', 'prise', 'I3'),
      DNX('D15', 16, '4067 83', 'PC', 'prise', 'I3'),
      DNX('D16', 10, '4067 82', 'ECLAIRAGE', 'lampe', 'I3'),
      DNX('D17', 10, '4067 82', 'ECLAIRAGE', 'lampe', 'I3'),
      DNX('D18', 10, '4067 82', 'CHAUFFAGE CHAMBRES', 'radiateur', 'I3'),
      DNX('D19', 10, '4067 82', 'CHAUFFAGE CHAMBRES', 'radiateur', 'I3'),
      DNX('D20', 10, '4067 82', 'VOLET ROULANT', 'volet', 'I3'),
      ...blank(3, 3),
    ],
  },
]

export const panelA404: Panel = {
  id: 'td-a404',
  slug: 'residence-jonquille-bat-a',
  code: 'TD-A404',
  name: 'Tableau de répartition — Logement A404',
  buildingId: 'jonquille-bat-a',
  dwellingId: 'a404',
  enclosure: 'Coffret 4 rangées × 13 modules',
  modulesPerRow: 13,
  rows,
  status: 'attention',
  statusNote: 'En service — 1 départ non repéré (D5)',
  lastInspection: '— (démonstration)',
  modeled: true,
}

/** Tableau supplémentaire listé pour illustrer le multi-tableaux (non modélisé). */
export const panelServicesGeneraux: Panel = {
  id: 'tsg-bat-a',
  slug: 'residence-jonquille-bat-a-services-generaux',
  code: 'TSG-A',
  name: 'Tableau services généraux — Bâtiment A (démo)',
  buildingId: 'jonquille-bat-a',
  dwellingId: 'parties-communes',
  enclosure: 'Non modélisé',
  modulesPerRow: 13,
  rows: [],
  status: 'en-service',
  statusNote: 'Tableau de démonstration — non modélisé',
  lastInspection: '—',
  modeled: false,
}
