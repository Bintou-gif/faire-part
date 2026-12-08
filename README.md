# Faire-part de mariage numérique interactif

Un faire-part de mariage **personnalisable sans écrire une ligne de code**, hébergeable **gratuitement** sur GitHub Pages :
une enveloppe animée qui s'ouvre, une longue page verticale (verset, compte à rebours, lieu, souvenirs, confirmation de présence, remerciements),
et un **espace d'administration caché** pour tout modifier, voir le résultat en direct, puis publier.

- Pur HTML / CSS / JavaScript : pas de serveur, pas de base de données, pas de service payant, aucune installation.
- Exemple fourni : **Nouhoum Diakité & Fatoumata Traoré — 31 décembre 2026 à 16 h 00 — Missabougou, Bamako, Mali** (à remplacer par vos informations).
- Images, vidéos et musiques de démonstration incluses (créations originales, voir `assets/media/README.md`).

---

## 1. Mettre le site en ligne (≈ 10 minutes, une seule fois)

1. **Créez un compte** sur <https://github.com/signup> (gratuit), puis un **nouveau dépôt public** (ex. `faire-part`).
2. **Envoyez les fichiers** : sur la page du dépôt, *Add file ▸ Upload files*, glissez-y **tout le contenu** de ce dossier
   (ou du ZIP décompressé — dossiers `admin`, `assets`, `data`, `mariage`, fichiers `index.html`, `404.html`, `.nojekyll`…), puis *Commit changes*.
   > Si le navigateur refuse l'envoi de nombreux fichiers d'un coup, envoyez les dossiers un par un, ou utilisez GitHub Desktop.
3. **Activez GitHub Pages** : *Settings ▸ Pages ▸ Build and deployment ▸ Deploy from a branch ▸ branche `main`, dossier `/ (root)` ▸ Save*.
   Après 1 à 2 minutes, le site est en ligne à l'adresse `https://VOTRE-COMPTE.github.io/faire-part/`.
4. **Ouvrez l'administration** : `https://VOTRE-COMPTE.github.io/faire-part/admin/` (cette adresse n'est liée depuis aucune page publique et porte `noindex`).
   À la première visite : choisissez un **mot de passe d'au moins 10 caractères** et **notez le code de récupération** affiché (il n'est montré qu'une fois).
5. **Autorisez la publication** (panneau 11 « Paramètres de publication ») :
   - Créez un **jeton à accès limité** : GitHub ▸ *Settings ▸ Developer settings ▸ Personal access tokens ▸ Fine-grained tokens ▸ Generate new token* ;
     *Repository access* = **Only select repositories** → votre dépôt ; *Permissions ▸ Repository permissions ▸ **Contents : Read and write*** (rien d'autre) ; durée au choix.
   - Collez-le dans le panneau (champ « Jeton GitHub »), indiquez votre compte et le nom du dépôt, puis **Enregistrer et tester**.
     Le jeton est conservé **chiffré** dans votre navigateur (jamais dans le dépôt).
6. Modifiez, vérifiez dans l'aperçu, puis cliquez sur **Publier les modifications**. Le lien à partager s'affiche (avec QR code, WhatsApp, copier).

**Sans jeton ?** Le bouton « Exporter le site complet (ZIP) » produit la version à jour ; vous la déposez vous-même dans le dépôt (*Upload files*).

**Mettre à jour le logiciel d'un site déjà en ligne** (nouveau ZIP reçu) : *avant*, dans l'admin, section 12 ▸ **Exporter les réglages** (sauvegarde `.json`) ;
déposez ensuite le nouveau contenu dans le dépôt (il remplace `data/site.json` par la démonstration), rouvrez l'admin, **Importer des réglages**, puis **Publier**.
Vos photos téléversées sont dans `assets/uploads/` : ne les supprimez pas du dépôt. Le numéro de version ajouté aux fichiers (`?v=…`) force les navigateurs à recharger le nouveau code.

---

## 2. L'espace d'administration

Les 12 sections du tableau de bord (menu de gauche ; sur téléphone, onglets « Modifier / Aperçu ») :

| # | Section | Ce que vous réglez |
|---|---|---|
| 1 | Informations générales | **jusqu'à 3 couples** (3 mariages le même jour au même endroit), symbole entre les prénoms, titre de la page (automatique) |
| 2 | Textes et typographies | tous les textes (verset verrouillé par défaut), police, taille, graisse, couleur, alignement, espacement de chaque bloc |
| 3 | Thème et couleurs | 7 thèmes, palette complète, 30+ polices, formes des photos, ordre / fonds / marges des sections |
| 4 | Images et vidéos | photos principales, décors, recadrage, texte alternatif, médiathèque (ajout, remplacement, suppression) |
| 5 | Musique et animations | musique de fond (jamais lancée sans clic), carillon, volume, pétales, animations réduites |
| 6 | Date et compte à rebours | date, heure, fuseau horaire, 4 styles, message après l'événement |
| 7 | Lieu et géolocalisation | nom, adresse, itinéraire, boutons Google Maps / Waze / Apple / OpenStreetMap, coordonnées facultatives |
| 8 | Galerie et souvenirs | photos **et vidéos**, glisser-déposer, légendes, ordre, carrousel / mosaïque / focus, lecteur plein écran |
| 9 | Enveloppe d'ouverture | style (enveloppe, portes à ruban, fondu), couleurs, cachet, texte, carte, photo |
| 10 | Confirmation de présence | champs, date limite, anti-spam, réponses reçues, export CSV, bouton WhatsApp |
| 11 | Paramètres de publication | lien permanent, QR code, aperçu de partage, GitHub, publier / dépublier, export ZIP |
| 12 | Aperçu et enregistrement | liste de contrôle avant publication, annuler / réinitialiser, export / import de sauvegarde (JSON) |

**Brouillon et publication** : tout ce que vous modifiez reste un **brouillon** gardé dans votre navigateur (rien n'est visible des invités).
*Enregistrer* fige une version de travail ; *Annuler les modifications* y revient ; *Annuler / Rétablir* (↶ ↷) défont pas à pas ;
seule l'action **Publier** met le site à jour. Le **lien public ne change jamais** : seul son contenu change.
Si vous changez le « nom du lien », l'ancienne adresse **continue de fonctionner**.

### Plusieurs mariages le même jour (3 couples)

Section 1 ▸ **Couple 1**, **Couple 2**, **Couple 3** : saisissez les prénoms (et noms) de chaque couple.
Un couple dont les prénoms sont vides n'est pas affiché ; l'interrupteur « Afficher ce couple » le masque aussi.
Les couples 2 et 3 contiennent au départ des **prénoms d'exemple** (une alerte jaune le rappelle, et la liste de contrôle de la section 12 aussi) : remplacez-les.
Avec plusieurs couples, la page, l'enveloppe, le message final, le titre de l'onglet, l'aperçu WhatsApp et l'image de partage les affichent tous ;
les textes d'origine passent tout seuls au pluriel (« Nos Mariages », « notre mariage » → « nos mariages »…). Un texte que vous avez modifié vous-même n'est jamais touché.
La date, l'heure et le lieu sont communs aux trois mariages.

### « J'ai modifié, mais ça ne change pas » : que vérifier ?

1. **Publier** : tout ce que vous modifiez reste un brouillon dans *votre* navigateur. Vos invités ne voient la nouvelle version qu'après **Publier** (une bannière verte le rappelle tant que ce n'est pas fait).
2. **Attendre 1 à 2 minutes** après la publication (GitHub Pages reconstruit le site), puis recharger la page publique (Ctrl + F5). Le panneau de publication indique « en ligne et à jour » quand c'est bon.
3. **Ouvrir le bon lien** : l'adresse `https://<compte>.github.io/<depot>/` (ou le lien `…/mariage/<nom>/`), **pas** le fichier `index.html` trouvé dans le ZIP sur votre ordinateur.
   Un fichier ouvert depuis un dossier fonctionne pour essayer (il lit `data/site.js`), mais il ne reflète que les fichiers de ce dossier : les modifications publiées sur GitHub n'y arrivent pas.
4. **Jeton GitHub** : sans jeton valide (section 11), « Publier » ne peut pas écrire sur GitHub ; il propose alors le **ZIP de mise à jour** à décompresser par-dessus vos fichiers.
5. Changer d'ordinateur ou de navigateur : le brouillon est **local** (voir « Changer d'ordinateur »).

**Changer d'ordinateur** : exportez la sauvegarde (section 12 ▸ « Exporter les réglages ») puis importez-la ailleurs (« Importer des réglages ») ; le jeton GitHub est à ressaisir.

---

## 3. Recevoir les confirmations de présence (gratuit, privé)

Un site statique ne peut pas stocker de réponses seul. Option recommandée : **Google Sheet + Google Apps Script** (gratuit). Panneau 10 ▸ « Où arrivent les réponses ? » ▸ *Google Sheets (recommandé)* :

1. Créez un Google Sheet vide sur <https://sheets.new>.
2. *Extensions ▸ Apps Script* ; supprimez le code, collez celui que fournit le bouton **Copier le code du script** (la clé privée y est déjà insérée) ; enregistrez.
3. *Déployer ▸ Nouveau déploiement ▸ Application Web* ; *Exécuter en tant que : Moi* ; *Accès : Tout le monde* ; autorisez ; copiez l'adresse `…/exec`.
4. Collez l'adresse dans le panneau, **Tester la connexion**, puis publiez.

Les réponses s'affichent **uniquement dans l'admin** (lecture protégée par votre clé privée), avec statistiques et **export CSV**. Elles ne sont ni dans le dépôt ni sur la page publique.
Le bouton « Répondre par WhatsApp » ouvre un message **prérempli** : il ne prétend jamais que la réponse est enregistrée.
Tant qu'aucun script n'est configuré, le formulaire fonctionne en **mode démonstration** (réponses gardées sur l'appareil de l'invité) et le dit clairement.

---

## 4. Sécurité — ce qu'il faut savoir

- Un site GitHub Pages est **statique** : il n'existe pas de « vrai » serveur d'authentification. La protection repose sur :
  1. le **mot de passe** (dérivé par PBKDF2-SHA256, 310 000 itérations) qui chiffre en AES-GCM un coffre contenant le jeton GitHub et la clé RSVP ;
  2. le fait que **publier exige le jeton GitHub** : sans lui, personne ne peut modifier le site en ligne, même en ouvrant `/admin/` ;
  3. une limitation des tentatives de connexion et un verrouillage après 30 minutes d'inactivité.
- Le jeton est **à accès limité à un seul dépôt** ; vous pouvez le révoquer à tout moment dans GitHub.
- Le mot de passe et le code de récupération ne sont **jamais** envoyés nulle part ni stockés en clair. **Si vous perdez les deux**, le coffre est irrécupérable : utilisez, sur l'écran de connexion, « Mot de passe oublié ? » (avec le code) ou, en dernier recours, « Je n'ai plus ni mot de passe ni code ▸ Effacer l'accès et recommencer », puis ressaisissez le jeton. Le brouillon n'est alors pas récupérable.
- Le fichier `data/site.json` est **public** (c'est le contenu du faire-part) : n'y mettez rien de confidentiel.
- Ne partagez pas le lien `/admin/` ; il n'est lié nulle part et n'est pas indexé.

---

## 5. Limites connues (honnêteté)

- **Polices** : les polices (30+) sont chargées depuis Google Fonts ; hors connexion, une police de secours élégante est utilisée.
- **Médias de démonstration** : illustrations et musiques générées par code pour ce projet (aucun droit de tiers). Les musiques n'ont été vérifiées que par mesures techniques (niveau, durée), pas écoutées par un humain : écoutez-les avant de les conserver, ou remplacez-les.
- **Texte arabe** : par défaut, le verset est affiché **en français** (Sourate Ar-Rûm, 30:21). Le champ « texte arabe » est vide : collez-y le texte d'une source fiable si vous le souhaitez. Seules la *Basmala* (en-tête) et le mot « الله » (cachet de l'enveloppe) sont préremplis ; tous deux sont modifiables et masquables.
- **Coordonnées GPS** : jamais inventées. Sans latitude/longitude, la carte et les boutons utilisent l'adresse saisie.
- **Publication testée sur une API simulée** : la chaîne complète (commit atomique, ZIP, QR, Apps Script) est validée par des tests automatiques sur des simulateurs ; elle n'a pas pu être essayée sur votre vrai dépôt GitHub depuis cet environnement. Le premier essai réel se fait avec un dépôt de test.
- **Partage WhatsApp / Facebook** : la miniature est une image 1 200 × 630 générée à la publication (ou votre image personnalisée). Ces applications mettent parfois la fiche en cache plusieurs heures.
- **Ouverture depuis un dossier (double-clic)** : la page publique et l'admin fonctionnent (lecture de `data/site.js`), mais la carte, les polices Google et la publication GitHub demandent internet, et le ZIP « complet » n'est alors qu'un **ZIP de mise à jour** (à décompresser par-dessus le site). Pour un vrai usage, utilisez le lien GitHub Pages.
- **Vidéos** : limitées à 40 Mo, images à 30 Mo (recompressées automatiquement), audio à 15 Mo ; pour une musique ajoutée, vous confirmez détenir les droits.

---

## 6. Structure du dossier

```
index.html                  page publique (enveloppe + faire-part) — lit data/site.json
mariage/<lien>/index.html   copie portant les balises de partage (WhatsApp, Facebook…)
data/site.json              contenu PUBLIÉ (aucun secret)
data/site.js                copie de site.json lisible sans serveur (ouverture depuis un dossier, repli hors ligne)
admin/index.html            espace d'administration
assets/css, assets/js       styles et scripts (public, admin, noyau commun)
assets/media                images, décors, vidéos, musiques de démonstration
assets/uploads              (créé à la première publication) vos médias
apps-script/rsvp.gs         script Google pour les réponses
tools/build-pages.js        régénère les pages à partir de la configuration par défaut
tools/media/                scripts qui fabriquent les médias de démonstration
tests/                      tests automatiques (Playwright)
avancement.md               journal de construction
```

## 7. Développement et tests (facultatif)

```bash
node tools/build-pages.js          # régénère data/site.json, index.html, mariage/…, 404.html
python3 -m http.server 8099        # ou tout autre serveur statique, puis ouvrir http://localhost:8099/
node tests/v22.js                  # valide les 22 critères du cahier des charges (Chromium via Playwright)
node tests/e2e_modifs.js           # modifier → publier (GitHub simulé) → le public voit le changement ; 3 couples ; ouverture depuis un dossier
node tests/texts_all.js            # chaque bloc de texte modifiable apparaît dans l'aperçu
node tests/audit_controls.js --only=general   # audit de tous les champs d'un panneau (config + aperçu)
```

### Résultat des tests automatiques (35 vérifications + 20 de bout en bout)

| Critère | Vérification |
|---|---|
| 1 | Un visiteur ouvre le lien public sans connexion |
| 2 | L'enveloppe s'ouvre après un clic (souris et toucher) |
| 3 | Une seule page verticale, aucun onglet public |
| 4 | Verset affiché (texte français exact), lisible sur téléphone |
| 5 | Connexion sécurisée (mot de passe faible refusé, faux refusé, aucun secret en clair) |
| 6–8 | Modification des noms, textes, polices, tailles, couleurs, thèmes (aperçu en direct) |
| 9, 22 | Ajout / remplacement / suppression d'images ; médias conservés après actualisation |
| 10, 11 | Vidéos dans la galerie ; défilement horizontal au bouton, à la souris et au doigt |
| 12 | Musique configurable, jamais lancée automatiquement |
| 13 | Compte à rebours (défilement des secondes, nouvelle date, date passée) |
| 14 | Carte et liens suivent l'adresse puis les coordonnées |
| 15 | Réponses enregistrées, visibles et exportables seulement dans l'admin ; anti-robot |
| 16 | Brouillons conservés après déconnexion / rechargement |
| 17, 18 | Rien n'est publié sans clic sur « Publier » ; ancien lien conservé |
| 19 | Le QR code décodé = lien affiché |
| 20 | Admin inaccessible sans connexion ; limitation des essais ; aucun secret dans `site.json` |
| 21 | Aucun débordement horizontal sur ordinateur et téléphone, admin utilisable sur téléphone |

Licence : projet fourni tel quel pour votre mariage ; médias de démonstration originaux, libres de réutilisation.
