# Nouveau client — procédure et prompt

Un client = un dossier sur l'ordinateur + un dépôt GitHub public + une adresse à mettre dans son QR code :
`https://<compte-github>.github.io/<reference>/`

Ce dossier est le **modèle** (copie de https://github.com/weswes349/electro-3d). On ne le modifie pas pour
un client : chaque client reçoit sa propre copie dans le dossier `Clients\<reference>`, placé à côté du modèle.

---

## Pour toi (à refaire pour chaque client)

1. Choisis une **référence** : minuscules, chiffres et tirets, par exemple `client-0042`.
   Elle apparaît dans l'adresse publique : n'y mets ni le nom du client ni son adresse.
2. Dans l'application Claude, onglet **Code**, ouvre une **nouvelle session** sur le dossier du modèle
   (le dossier `Tableau électrique` sur l'ordinateur où le modèle a été créé).
3. Colle le prompt ci-dessous, remplis les crochets et glisse dans le message **la photo du tableau** et
   **le plan PDF**.
4. À la fin, Claude te donne l'adresse : crée le QR code avec le site de ton choix et colle-le sur le tableau.

### Prompt à copier

```text
Nouveau client ELECTRO 3D.

- Référence : [client-0042]
- Logement à afficher : [ex. « Résidence Les Tilleuls, bât. B, logement B12, 2e étage », ou « fictif »]
- Photo du tableau et plan électrique PDF : joints à ce message
- Correspondances vérifiées sur site, disjoncteur → équipements : [ex. « D3 = four ; D7 = prises cuisine », ou « aucune »]

Suis exactement la procédure « Procédure pour Claude » de NOUVEAU-CLIENT.md, dans le modèle
(le dossier ouvert dans cette session), sans modifier le modèle lui-même.
Tu as mon accord pour créer le dépôt GitHub public « [client-0042] » sur mon compte et pour y publier le site.
À la fin, donne-moi l'adresse à mettre dans le QR code et la liste de ce qui reste à vérifier sur site.
```

### Sur un autre ordinateur (collègue autonome)

Le collègue a besoin d'un PC Windows, de l'application Claude (onglet **Code**) et de **son propre compte
GitHub**. Il crée un dossier `ELECTRO 3D` dans ses Documents, ouvre une nouvelle session Claude sur ce
dossier, colle le prompt ci-dessous (crochets remplis) et glisse la photo et le PDF dans le message.
La première fois, Claude installe les outils (avec son accord), lui fait se connecter à GitHub et crée **sa
propre copie du modèle**, sans lien avec le dépôt d'origine. Ensuite il est autonome : ses clients, son
compte, son modèle.

```text
ELECTRO 3D — nouveau client.

- Référence : [client-0042]
- Logement à afficher : [ex. « Résidence Les Tilleuls, bât. B, logement B12, 2e étage », ou « fictif »]
- Photo du tableau et plan électrique PDF : joints à ce message
- Correspondances vérifiées sur site, disjoncteur → équipements : [ex. « D3 = four ; D7 = prises cuisine », ou « aucune »]

1. Préparation (ne fais que ce qui manque) :
   - Node.js (version LTS), Git et GitHub CLI : s'il en manque, propose-moi de les installer avec winget et
     attends mon accord.
   - GitHub CLI connecté à mon compte (gh auth status) : sinon lance la connexion à GitHub, explique-moi
     simplement quoi faire (code à valider dans le navigateur) et attends que ce soit fait.
   - Mon modèle : si le dossier « modele » n'existe pas dans le dossier de cette session, crée-le une seule fois :
     a. « gh repo clone weswes349/electro-3d modele » ;
     b. supprime la remote « origin » : ce modèle devient le mien, sans lien avec le dépôt d'origine ;
     c. dans CLAUDE.md, NOUVEAU-CLIENT.md et README.md, remplace les mentions du dépôt weswes349/electro-3d
        et de son site par mon propre dépôt modèle ;
     d. règle l'identité git du modèle avec mon login GitHub et mon adresse noreply GitHub
        (<id>+<login>@users.noreply.github.com, valeurs de gh api user), puis crée sur mon compte le dépôt
        PRIVÉ « electro-3d-modele » et envoie-y le modèle (sans publier de site).
     Si le dossier « modele » existe déjà, ne le modifie pas.
2. Suis ensuite exactement la procédure « Procédure pour Claude » de modele\NOUVEAU-CLIENT.md, sans modifier
   le modèle lui-même.

Tu as mon accord pour créer sur mon compte le dépôt privé « electro-3d-modele » (la première fois seulement)
et le dépôt public « [client-0042] », et pour publier le site de ce client.
Réponds-moi en français, simplement. À la fin, donne-moi l'adresse à mettre dans le QR code et la liste de ce
qui reste à vérifier sur site.
```

### Modifier un client déjà en ligne

Ouvre une session sur le dossier `Clients\<reference>` du client et décris la modification
(par exemple « D7 alimente aussi la prise du balcon, c'est vérifié »). Claude modifie les données, republie
avec `npm run deploy` et enregistre sur GitHub.

### Supprimer un client

Sur github.com, ouvre le dépôt du client → **Settings** → tout en bas **Delete this repository**.
Son adresse cesse de fonctionner.

---

## Procédure pour Claude

Respecter `CLAUDE.md`. Répondre en français, simplement : l'utilisateur n'est pas développeur.
Outils (emplacements habituels sous Windows) : Node `C:\Program Files\nodejs`, Git `C:\Program Files\Git\cmd`,
GitHub CLI `C:\Program Files\GitHub CLI\gh.exe` ; les ajouter au PATH du shell si besoin. Le compte GitHub
utilisé est celui connecté dans GitHub CLI (`gh auth status`) ; l'utilisateur fait lui-même la connexion.

### 1. Préparer

1. Lire `CLAUDE.md`, `README.md`, `src/domain/types.ts` et les 4 fichiers d'exemple de `src/data/client/`
   (tableau TD-A404 de la Résidence Jonquille) : ils montrent le format attendu.
2. Depuis le modèle : `npm install` si `node_modules` est absent, puis `npm run nouveau-client -- <reference>`.
   Ensuite, travailler **uniquement** dans le dossier qu'il affiche (`Clients\<reference>`, à côté du modèle).
3. Copier la photo et le PDF dans `references/` du client. Ce dossier est exclu par `.gitignore` :
   ces documents ne doivent **jamais** être publiés.

### 2. Tableau : `src/data/client/panel.ts` (d'après la photo)

- Compter les rangées et les modules par rangée (`modulesPerRow`). Chaque rangée liste ses appareils de
  gauche à droite ; la somme des `modules` d'une rangée vaut `modulesPerRow` (compléter avec des `obturateur`).
- Pour chaque appareil : `kind` (`differentiel`, `disjoncteur`, `sonnerie`, `obturateur`), `modules`, `id` =
  repère inscrit sur le tableau (I1, D1…), calibre, courbe, pouvoir de coupure, marque, gamme et référence
  **seulement s'ils sont lisibles**, `boardLabel` = texte exact de l'étiquette, `boardIcon`, `parentId` =
  interrupteur différentiel qui le protège.
- Ne rien inventer. Étiquette absente, illisible ou incohérente → l'écrire dans `notes`.
- `slug` = la référence du client ; `code` = repère du tableau (ex. `TD-B12`) ; `status` et `statusNote`.

### 3. Plan : `src/data/client/plan.ts` (d'après le PDF)

- Lire le PDF avec l'outil Read (image de la page). Repère : les coordonnées de cette image.
  `viewBox` = le cadre du logement avec une petite marge.
- `rooms` (polygones et position du nom), `walls` (`exterior: true` pour les façades), `windows`, `doors`,
  `furniture` (facultatif, indicatif).
- `equipments` : un élément par symbole du plan, avec le type de la légende (`light`, `applique`, `pc16`,
  `pc20`, `pc32`, `rj45`, `switch`, `switch-temoin`, `va-et-vient`, `double`, `rayonnant`,
  `seche-serviettes`, `vr`, `hotte`, `daaf`, `tableau`, `ic`, `sonnerie`), la pièce, la position, la rotation,
  `commands` pour les interrupteurs (points lumineux commandés). Un équipement absent du plan mais utile
  (indicateur de consommation, sonnerie…) : `onPlan: false`.
- `origin` = position du tableau sur le plan (départ des flux lumineux).

### 4. Correspondances : `src/data/client/circuits.ts`

- Un circuit par disjoncteur et par module sonnerie : `name` d'après l'étiquette, `kind`, une `color`
  distincte, `equipmentIds`.
- Correspondance donnée dans le prompt comme vérifiée → `mapping: 'verifie'`.
- Sinon, proposition plausible d'après l'étiquette → `mapping: 'demo'` : c'est une démonstration,
  **jamais** présentée comme un raccordement réel (ne pas déduire le câblage de la position des modules ou
  des symboles).
- Étiquette absente ou circuit inconnu → `mapping: 'a-identifier'` et `equipmentIds: []`.

### 5. Bâtiment : `src/data/client/building.ts`

Textes d'après la ligne « Logement à afficher » du prompt. « fictif » → textes neutres et
`addressIsFictive: true`. Le site est public : ni nom du client ni adresse réelle sans accord explicite.

### 6. Vérifier avant de publier

1. `npm run build` : aucune erreur.
2. Aperçu (`.claude/launch.json`, port 5173) en format ordinateur et téléphone (375 × 812) :
   - le tableau 3D correspond à la photo (rangées, ordre, étiquettes, repères) ;
   - le plan correspond au PDF (pièces, murs, symboles) ;
   - ouvrir au moins 3 disjoncteurs, dont un différentiel : les bons équipements s'allument, le plan reste
     en vue entière ;
   - console sans erreur.
3. Corriger tout écart avant de continuer.

### 7. Publier

1. `git add -A`, puis `git status` : `references/` ne doit pas apparaître. Commit. Si git n'a pas d'identité,
   la régler dans ce dépôt avec le login GitHub et l'adresse `<id>+<login>@users.noreply.github.com`
   (valeurs de `gh api user`), pour ne pas exposer l'adresse e-mail de l'utilisateur.
2. `gh repo create <reference> --public --source . --remote origin --push`
   (nom déjà pris → `<reference>-2`, et le dire à l'utilisateur).
3. `npm run deploy` (construit le site, le publie sur la branche `gh-pages` et active GitHub Pages).
4. Attendre la fin de la publication, ouvrir l'adresse et vérifier que le tableau s'affiche.

### 8. Compte rendu

- L'adresse du QR code, affichée par `npm run deploy` : `https://<compte-github>.github.io/<reference>/`.
- Ce qui reste à vérifier sur site : circuits `demo` et `a-identifier`, notes relevées sur la photo.
