# ELECTRO 3D — prototype

Jumeau numérique interactif d'un tableau électrique pour la maintenance :
tableau 3D cliquable (React Three Fiber), plan électrique interactif (SVG),
transitions cinématiques (Framer Motion), interface Tailwind.

Références utilisées (dossier local `references/`, non publié dans le dépôt) :
- `tableau-photo.jpg` : photographie du tableau (4 rangées × 13 modules, Legrand DX³-ID / DNX³) ;
- `A404-plan-electrique.pdf` : plan A404, Résidence Jonquille Bât. A, indice A du 02/05/23.

## Lancer

```powershell
npm install
npm run dev
```

Ouvrir http://localhost:5173.

Pour tester depuis un smartphone sur le même Wi-Fi : `npm run dev:mobile`, puis
ouvrir l'adresse « Network » affichée par Vite.

## Mettre en ligne (GitHub Pages)

```powershell
npm run deploy
```

Compile le site et le publie sur la branche `gh-pages` :
https://weswes349.github.io/electro-3d/

## Parcours

Le QR code (à générer avec n'importe quel site de QR code) contient l'adresse du tableau :
on arrive directement sur le tableau 3D.

| URL | Contenu |
| --- | --- |
| `/` | Redirige vers le tableau par défaut |
| `/tableau/residence-jonquille-bat-a` | Tableau 3D interactif (adresse à mettre dans le QR code) |
| `…?disjoncteur=D16` | Ouvre directement un disjoncteur |
| `…?vue=plan` | Plan en vue d'ensemble des circuits |

Quand on touche un disjoncteur, le plan s'affiche en entier, sans zoom automatique :
seuls les équipements du circuit s'allument. Le zoom reste possible à la main (pincement, boutons + / −).

## Données

```
src/domain/types.ts                 modèle : Bâtiment → Logement → Tableau → Rangée → Appareil → Circuit → Pièces / Équipements
src/data/index.ts                   registre des bâtiments (plusieurs tableaux par bâtiment)
src/data/jonquille/building.ts      bâtiment, logements
src/data/jonquille/panel-a404.ts    tableau (d'après la photo) : rangées, appareils, étiquettes
src/data/jonquille/plan-a404.ts     plan (d'après le PDF) : pièces, murs, portes, équipements
src/data/jonquille/circuits-a404.ts CORRESPONDANCES disjoncteur → équipements
```

### Modifier une correspondance

Les étiquettes des disjoncteurs sont celles de la photo. Les raccordements aux équipements du plan
ne sont pas connus : ils sont tous marqués `mapping: 'demo'` (données de démonstration).

- **Dans le code** : éditer `equipmentIds` dans `circuits-a404.ts` (identifiants définis dans
  `plan-a404.ts`), puis passer `mapping` à `'verifie'` après contrôle sur site.
- **Dans l'application** : ouvrir un disjoncteur → « Modifier les correspondances » → toucher les
  symboles du plan. Les changements sont gardés dans le navigateur et exportables en JSON.

### Ajouter un tableau

Créer un `Panel` (avec un `slug` unique, qui devient l'adresse du QR code), l'ajouter à
`datasets[].panels` dans `src/data/index.ts` et le référencer dans `building.dwellings[].panelIds`.
