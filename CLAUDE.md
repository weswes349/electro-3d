# ELECTRO 3D

Tableau électrique 3D interactif + plan électrique d'un logement, ouvert en scannant un QR code.
Un dépôt GitHub = un client. Le dépôt `weswes349/electro-3d` est le **modèle** ; chaque client en est une
copie dans le dossier `Clients\<reference>`, à côté du modèle (procédure : `NOUVEAU-CLIENT.md`).

## Règles

- Répondre en français, simplement, étape par étape : l'utilisateur n'est pas développeur.
- Ne jamais déduire un raccordement réel de la position des modules ou des symboles du plan.
  Correspondance non vérifiée sur site → `mapping: 'demo'` ; inconnue → `'a-identifier'`.
- `references/` (photo du tableau, plan PDF) ne doit jamais être publié (exclu par `.gitignore`).
- Le site est public : pas de nom de client ni d'adresse réelle sans accord explicite.
- Choix validés par l'utilisateur : l'adresse du site ouvre directement le tableau 3D (pas de page
  d'accueil ni de simulation de scan) ; quand un disjoncteur s'ouvre, le plan reste en vue entière, sans
  zoom automatique : seuls les équipements du circuit s'allument.

## Repères

- Données du client : `src/data/client/` (`building.ts`, `panel.ts`, `plan.ts`, `circuits.ts`) ;
  modèle de données : `src/domain/types.ts`. Le reste du code ne contient rien de propre à un client.
- Vérifier : `npm run build`, puis l'aperçu `.claude/launch.json` (port 5173).
- Publier : `npm run deploy` (lit le compte et le dépôt dans la remote `origin`), puis commit et push.
- Outils : Node `C:\Program Files\nodejs`, Git `C:\Program Files\Git\cmd`,
  GitHub CLI `C:\Program Files\GitHub CLI\gh.exe`.
