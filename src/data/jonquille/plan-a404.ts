import type { Equipment, FloorPlan } from '@/domain/types'

/**
 * Plan électrique A404 — Carré Renaissance, Résidence Jonquille, Bât. A
 * Indice A du 02/05/23. Reproduction schématique d'après le PDF fourni :
 * coordonnées exprimées dans le repère de la page du PDF (unités arbitraires).
 *
 * Les positions des symboles suivent le plan d'origine. Les équipements marqués
 * `onPlan: false` n'y figurent pas et sont placés à titre indicatif.
 */

const eq = (
  id: string,
  type: Equipment['type'],
  label: string,
  roomId: string,
  x: number,
  y: number,
  extra: Partial<Equipment> = {},
): Equipment => ({ id, type, label, roomId, x, y, onPlan: true, ...extra })

const equipments: Equipment[] = [
  /* Séjour */
  eq('L-SEJ-1', 'light', 'Point lumineux séjour', 'sejour', 410, 336),
  eq('L-SEJ-2', 'light', 'Point lumineux coin repas / cuisine', 'sejour', 410, 463),
  eq('S-SEJ-1', 'double', 'Double allumage séjour', 'sejour', 499, 404, { height: 'h120', commands: ['L-SEJ-1'] }),
  eq('S-SEJ-2', 'switch', 'Interrupteur coin repas', 'entree', 531, 492, { height: 'h120', commands: ['L-SEJ-2'] }),
  eq('PC-SEJ-1', 'pc16', 'Prise 16 A+T séjour (mur gauche)', 'sejour', 298, 305),
  eq('PC-SEJ-2', 'pc16', 'Prise 16 A+T séjour (mur gauche bas)', 'sejour', 298, 455),
  eq('PC-SEJ-3', 'pc16', 'Prise 16 A+T séjour (façade)', 'sejour', 463, 242),
  eq('PC-SEJ-4', 'pc16', 'Prise 16 A+T séjour (façade)', 'sejour', 478, 242),
  eq('PC-SEJ-5', 'pc16', 'Prise 16 A+T séjour (angle TV)', 'sejour', 499, 330),
  eq('RJ-SEJ-1', 'rj45', 'Prise RJ45 séjour', 'sejour', 499, 296),
  eq('RJ-SEJ-2', 'rj45', 'Prise RJ45 séjour', 'sejour', 499, 312),
  eq('VR-SEJ', 'vr', 'Alimentation volet roulant séjour + commande', 'sejour', 448, 250),
  eq('RAY-SEJ', 'rayonnant', 'Radiateur rayonnant séjour', 'sejour', 490, 268, { rotation: 90 }),

  /* Cuisine (zone du séjour) */
  eq('PC-CUI-1', 'pc16', 'Prise plan de travail', 'sejour', 326, 537),
  eq('PC-CUI-2', 'pc16', 'Prise plan de travail', 'sejour', 337, 537),
  eq('PC32-CUI', 'pc32', 'Prise 32 A plaque de cuisson', 'sejour', 352, 537),
  eq('PC20-FOUR', 'pc20', 'Prise 20 A four', 'sejour', 368, 537),
  eq('HOTTE', 'hotte', 'Alimentation hotte', 'sejour', 362, 494, { height: 'h180' }),
  eq('PC-CUI-3', 'pc16', 'Prise plan de travail', 'sejour', 401, 537),
  eq('PC-CUI-4', 'pc16', 'Prise plan de travail', 'sejour', 412, 537),
  eq('PC-MO', 'pc16', 'Prise micro-ondes', 'sejour', 425, 518, { height: 'h120' }),
  eq('PC20-LV', 'pc20', 'Prise 20 A lave-vaisselle', 'sejour', 433, 537),
  eq('PC20-LL', 'pc20', 'Prise 20 A lave-linge', 'sejour', 448, 537),
  eq('PC-CUI-5', 'pc16', 'Prise réfrigérateur', 'sejour', 463, 537),

  /* Balcon */
  eq('A-BAL', 'applique', 'Applique extérieure balcon', 'balcon', 525, 224),
  eq('S-BAL', 'switch-temoin', 'Interrupteur à voyant applique balcon', 'sejour', 476, 262, {
    height: 'h120',
    commands: ['A-BAL'],
  }),

  /* Entrée / dégagement */
  eq('TAB', 'tableau', 'Tableau électrique (GTL)', 'entree', 584, 500),
  eq('IC', 'ic', 'Afficheur indicateur de consommations', 'entree', 600, 514, {
    onPlan: false,
    note: 'Non figuré sur le plan A404 — position indicative à proximité du tableau.',
  }),
  eq('PC-GTL', 'pc16', 'Prise GTL (box opérateur)', 'entree', 552, 502),
  eq('S-ENT', 'switch', 'Interrupteur entrée', 'entree', 604, 482, { height: 'h120', commands: ['L-ENT'] }),
  eq('L-ENT', 'light', 'Point lumineux entrée', 'entree', 641, 452),
  eq('VV-DEG-1', 'va-et-vient', 'Va-et-vient dégagement (côté entrée)', 'entree', 662, 436, {
    height: 'h120',
    commands: ['L-DEG'],
  }),
  eq('L-DEG', 'light', 'Point lumineux dégagement', 'entree', 718, 427),
  eq('VV-DEG-2', 'va-et-vient', 'Va-et-vient dégagement (côté chambre 2)', 'entree', 766, 410, {
    height: 'h120',
    commands: ['L-DEG'],
  }),
  eq('DAAF', 'daaf', 'Détecteur autonome avertisseur de fumée', 'entree', 692, 428, {
    note: 'Appareil autonome à pile : non raccordé au tableau.',
  }),
  eq('PC-DEG', 'pc16', 'Prise 16 A+T dégagement', 'entree', 786, 445),
  eq('SONN-BTN', 'sonnerie', 'Bouton-poussoir de sonnette (palier)', 'entree', 641, 556, {
    onPlan: false,
    note: 'Non figuré sur le plan A404 — position indicative côté palier.',
  }),

  /* Chambre 1 */
  eq('L-CH1', 'light', 'Point lumineux chambre 1', 'chambre-1', 585, 316),
  eq('S-CH1', 'switch', 'Interrupteur chambre 1', 'chambre-1', 652, 378, { height: 'h120', commands: ['L-CH1'] }),
  eq('RAY-CH1', 'rayonnant', 'Radiateur rayonnant chambre 1', 'chambre-1', 556, 243),
  eq('PC-CH1-1', 'pc16', 'Prise 16 A+T chambre 1', 'chambre-1', 513, 268),
  eq('PC-CH1-2', 'pc16', 'Prise 16 A+T chambre 1', 'chambre-1', 513, 352),
  eq('PC-CH1-3', 'pc16', 'Prise 16 A+T chambre 1', 'chambre-1', 662, 300),
  eq('RJ-CH1', 'rj45', 'Prise RJ45 chambre 1', 'chambre-1', 513, 285),
  eq('VR-CH1', 'vr', 'Alimentation volet roulant chambre 1 + commande', 'chambre-1', 593, 246),

  /* Chambre 2 */
  eq('L-CH2', 'light', 'Point lumineux chambre 2', 'chambre-2', 776, 316),
  eq('S-CH2', 'switch', 'Interrupteur chambre 2', 'chambre-2', 730, 391, { height: 'h120', commands: ['L-CH2'] }),
  eq('RAY-CH2', 'rayonnant', 'Radiateur rayonnant chambre 2', 'chambre-2', 893, 270, { rotation: 90 }),
  eq('PC-CH2-1', 'pc16', 'Prise 16 A+T chambre 2', 'chambre-2', 676, 262),
  eq('PC-CH2-2', 'pc16', 'Prise 16 A+T chambre 2', 'chambre-2', 822, 242),
  eq('PC-CH2-3', 'pc16', 'Prise 16 A+T chambre 2', 'chambre-2', 806, 393),
  eq('RJ-CH2', 'rj45', 'Prise RJ45 chambre 2', 'chambre-2', 790, 393),
  eq('VR-CH2', 'vr', 'Alimentation volet roulant chambre 2 + commande', 'chambre-2', 806, 246),

  /* WC */
  eq('L-WC', 'light', 'Point lumineux WC', 'wc', 714, 494),
  eq('S-WC', 'switch-temoin', 'Interrupteur à voyant WC', 'entree', 735, 448, { height: 'h120', commands: ['L-WC'] }),

  /* Salle de bain */
  eq('L-SDB', 'light', 'Point lumineux salle de bain', 'sdb', 834, 450),
  eq('S-SDB', 'switch', 'Interrupteur salle de bain', 'entree', 786, 420, { height: 'h120', commands: ['L-SDB'] }),
  eq('SS-SDB', 'seche-serviettes', 'Sèche-serviettes', 'sdb', 868, 410),
  eq('PC-SDB', 'pc16', 'Prise 16 A+T salle de bain (hors volume)', 'sdb', 897, 470),
]

export const planA404: FloorPlan = {
  id: 'plan-a404',
  reference: 'A404',
  title: 'Plan ÉLECTRIQUE — Carré Renaissance, Résidence Jonquille, Bât A',
  revision: 'Indice A',
  date: '02/05/23',
  viewBox: [272, 100, 650, 472],
  origin: [584, 500],
  rooms: [
    { id: 'balcon', name: 'Balcon', polygon: [[293, 121], [665, 121], [665, 228], [293, 228]], label: [478, 172], exterior: true },
    {
      id: 'sejour',
      name: 'Séjour',
      polygon: [[296, 236], [503, 236], [503, 431], [509, 431], [509, 543], [296, 543]],
      label: [402, 398],
      sublabel: { text: 'Cuisine', at: [402, 484] },
    },
    {
      id: 'chambre-1',
      name: 'Chambre 1',
      polygon: [[509, 236], [666, 236], [666, 389], [610, 389], [610, 425], [509, 425]],
      label: [612, 268],
    },
    { id: 'chambre-2', name: 'Chambre 2', polygon: [[672, 236], [901, 236], [901, 398], [672, 398]], label: [858, 365] },
    {
      id: 'entree',
      name: 'Entrée · Dégagement',
      polygon: [
        [509, 431], [609, 431], [609, 394], [669, 394], [669, 403], [791, 403], [791, 454],
        [669, 454], [669, 543], [509, 543],
      ],
      label: [560, 462],
    },
    { id: 'wc', name: 'WC', polygon: [[674, 460], [791, 460], [791, 543], [674, 543]], label: [752, 482] },
    { id: 'sdb', name: 'Salle de bain', polygon: [[797, 403], [901, 403], [901, 543], [797, 543]], label: [818, 520] },
  ],
  walls: [
    /* façade (ouvertures : séjour 340-450, chambre 1 605-660, chambre 2 815-875) */
    { from: [290, 232], to: [340, 232], thickness: 7, exterior: true },
    { from: [450, 232], to: [605, 232], thickness: 7, exterior: true },
    { from: [660, 232], to: [815, 232], thickness: 7, exterior: true },
    { from: [875, 232], to: [905, 232], thickness: 7, exterior: true },
    /* pignons et façade arrière (porte palière 615-668) */
    { from: [905, 228.5], to: [905, 549.5], thickness: 7, exterior: true },
    { from: [292, 115], to: [292, 549.5], thickness: 7, exterior: true },
    { from: [288.5, 546], to: [615, 546], thickness: 7, exterior: true },
    { from: [668, 546], to: [908.5, 546], thickness: 7, exterior: true },
    /* garde-corps du balcon */
    { from: [292, 118], to: [668, 118], thickness: 3 },
    { from: [668, 116.5], to: [668, 228.5], thickness: 3 },
    /* refends et cloisons */
    { from: [506, 235], to: [506, 431], thickness: 5 },
    { from: [503.5, 428], to: [612, 428], thickness: 3 },
    { from: [612, 390], to: [612, 431], thickness: 3 },
    { from: [612, 490], to: [612, 543], thickness: 3 },
    { from: [610.5, 392], to: [617, 392], thickness: 3 },
    { from: [660, 392], to: [670.5, 392], thickness: 3 },
    { from: [669, 235], to: [669, 393.5], thickness: 5 },
    { from: [669, 398.5], to: [676, 400], thickness: 3 },
    { from: [722, 400], to: [902, 400], thickness: 3 },
    { from: [672, 455], to: [672, 543], thickness: 3 },
    { from: [670.5, 457], to: [740, 457], thickness: 3 },
    { from: [785, 457], to: [795.5, 457], thickness: 3 },
    { from: [794, 398.5], to: [794, 410], thickness: 3 },
    { from: [794, 452], to: [794, 543], thickness: 3 },
  ],
  windows: [
    { from: [340, 232], to: [450, 232] },
    { from: [605, 232], to: [660, 232] },
    { from: [815, 232], to: [875, 232] },
  ],
  doors: [
    { hinge: [340, 236], radius: 55, closedAngle: 0, openAngle: 90 },
    { hinge: [450, 236], radius: 55, closedAngle: 180, openAngle: 90 },
    { hinge: [660, 236], radius: 52, closedAngle: 180, openAngle: 90 },
    { hinge: [815, 236], radius: 58, closedAngle: 0, openAngle: 90 },
    { hinge: [660, 392], radius: 43, closedAngle: 180, openAngle: 270 },
    { hinge: [676, 400], radius: 46, closedAngle: 0, openAngle: -90 },
    { hinge: [785, 457], radius: 45, closedAngle: 180, openAngle: 90 },
    { hinge: [794, 452], radius: 42, closedAngle: -90, openAngle: 0 },
    { hinge: [668, 546], radius: 53, closedAngle: 180, openAngle: 270 },
  ],
  furniture: [
    /* chambres */
    { kind: 'bed', x: 516, y: 284, w: 92, h: 90, pillowsAt: 'top' },
    { kind: 'rect', x: 511, y: 395, w: 96, h: 30, dashed: true },
    { kind: 'bed', x: 738, y: 245, w: 94, h: 84, pillowsAt: 'top' },
    { kind: 'circle', x: 843, y: 336, r: 46 },
    /* cuisine */
    { kind: 'rect', x: 296, y: 510, w: 26, h: 33 },
    { kind: 'line', from: [296, 543], to: [322, 510] },
    { kind: 'rect', x: 322, y: 497, w: 158, h: 46 },
    { kind: 'hob', x: 349, y: 503, w: 26, h: 30 },
    { kind: 'sink', x: 386, y: 504, w: 30, h: 28 },
    /* entrée */
    { kind: 'rect', x: 560, y: 512, w: 48, h: 31 },
    { kind: 'line', from: [584, 512], to: [584, 543] },
    { kind: 'rect', x: 616, y: 508, w: 26, h: 35 },
    { kind: 'line', from: [616, 543], to: [642, 508] },
    /* WC */
    { kind: 'toilet', x: 714, y: 524, rotation: 0 },
    { kind: 'rect', x: 677, y: 463, w: 36, h: 18, r: 3 },
    { kind: 'shower', x: 755, y: 505, w: 36, h: 38 },
    /* salle de bain */
    { kind: 'shower', x: 857, y: 488, w: 44, h: 55 },
    { kind: 'circle', x: 834, y: 452, r: 36 },
    { kind: 'rect', x: 872, y: 440, w: 26, h: 30, r: 4 },
    /* balcon : jardinières */
    { kind: 'rect', x: 410, y: 121, w: 18, h: 5 },
    { kind: 'rect', x: 445, y: 121, w: 18, h: 5 },
    { kind: 'rect', x: 520, y: 121, w: 18, h: 5 },
    { kind: 'rect', x: 625, y: 121, w: 18, h: 5 },
  ],
  equipments,
}
