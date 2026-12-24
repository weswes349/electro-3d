# ELECTRO 3D

Tableau électrique 3D interactif et plan électrique d'un logement, pour la maintenance.
On scanne le QR code collé sur le tableau, on arrive sur le tableau en 3D ; on touche un disjoncteur :
il sort du tableau, tourne, et le plan du logement s'affiche avec les équipements du circuit allumés.

React, TypeScript, React Three Fiber (3D), Framer Motion (animations), Tailwind (interface).

**Un dépôt = un client.** Ce dépôt est le modèle, avec un exemple : tableau TD-A404, Résidence Jonquille,
en ligne sur https://weswes349.github.io/electro-3d/.
Pour un nouveau client : **[NOUVEAU-CLIENT.md](NOUVEAU-CLIENT.md)** (procédure et prompt à copier).

## Utilisation

| Adresse | Contenu |
| --- | --- |
| `https://<compte>.github.io/<dépôt>/` | Tableau 3D du client : l'adresse à mettre dans le QR code |
| `…/tableau/<slug>?disjoncteur=D16` | Ouvre directement un disjoncteur |
| `…/tableau/<slug>?vue=plan` | Plan en vue d'ensemble des circuits |

Quand un disjoncteur s'ouvre, le plan s'affiche en entier, sans zoom automatique : seuls les équipements
du circuit s'allument. Le zoom reste possible à la main (pincement, boutons + / −).

## Commandes

```powershell
npm install
```

```powershell
npm run dev
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Aperçu local sur http://localhost:5173 |
| `npm run dev:mobile` | Aperçu accessible depuis un téléphone sur le même Wi-Fi |
| `npm run build` | Vérifie le code et compile le site |
| `npm run deploy` | Compile et publie le site sur GitHub Pages (compte et dépôt lus dans la remote `origin`) |
| `npm run nouveau-client -- <reference>` | Crée le dossier d'un nouveau client à partir de ce modèle |

## Données d'un client

Tout ce qui est propre à un client est dans `src/data/client/` ; le reste du code est commun.

```
src/domain/types.ts            modèle : Bâtiment → Logement → Tableau → Rangée → Appareil → Circuit → Équipements
src/data/index.ts              registre (accepte plusieurs bâtiments et tableaux)
src/data/client/building.ts    bâtiment, logement (textes affichés)
src/data/client/panel.ts       tableau, d'après la photo : rangées, appareils, étiquettes
src/data/client/plan.ts        plan, d'après le PDF : pièces, murs, portes, fenêtres, équipements
src/data/client/circuits.ts    CORRESPONDANCES disjoncteur → équipements
```

La taille du coffret (rangées, modules par rangée) suit les données : n'importe quel tableau peut être
reproduit sans toucher au code 3D.

### Correspondances disjoncteur → équipements

Elles ne sont jamais déduites de la position des modules ou des symboles du plan :

- `mapping: 'verifie'` : contrôlée sur site ;
- `mapping: 'demo'` : donnée de démonstration, signalée comme telle dans l'application ;
- `mapping: 'a-identifier'` : circuit inconnu, aucun équipement associé.

Pour les modifier : éditer `equipmentIds` dans `circuits.ts` (identifiants définis dans `plan.ts`), ou,
dans l'application, ouvrir un disjoncteur → « Modifier les correspondances » → toucher les symboles du plan
(gardé dans le navigateur, exportable en JSON).

## Confidentialité

- `references/` (photo du tableau, plan PDF) reste sur l'ordinateur : exclu par `.gitignore`.
- Les sites GitHub Pages sont publics : pas de nom de client ni d'adresse réelle dans la référence ou les textes.
