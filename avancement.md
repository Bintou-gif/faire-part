# Avancement — Faire-part de mariage numérique interactif

> **Règle de reprise** : si la session s'arrête (limite atteinte), relire ce fichier de haut en bas, puis
> reprendre **exactement à la ligne « ▶ PROCHAINE ACTION »** (section 4). Mettre ce fichier à jour après chaque étape.
> Dernière mise à jour : 2026-12-08 (heure Casablanca) — étapes 0 à 9 terminées + **étape 10 (correctifs « les modifications ne s'appliquent pas » + 3 couples) terminée**. Livrables : faire-part-mariage.zip (v2), captures. Rien à reprendre.

## 1. Le besoin (résumé du prompt `prompt_faire_part_mariage.docx` + 2 images)
- Un **seul** site de mariage (pas un SaaS), hébergeable **gratuitement sur GitHub Pages**, sans framework lourd, sans base de données, sans service payant.
- 3 espaces : **page publique** (une seule longue page verticale, aucun onglet), **accès admin caché** (mot de passe, déconnexion, changement de mot de passe, récupération), **tableau de bord** (12 sections, éditeur visuel + aperçu direct desktop/mobile, brouillon ≠ publié).
- Enveloppe animée d'ouverture (clic requis, rabat, carte, photo, prénoms, date, pétales continus) + option « passer / réduire animations ». Variante « portes à ruban » inspirée de l'image 1 (TikTok Sponsalia — on s'en inspire pour le mouvement, **sans copier la marque**).
- Sections publiques : Présentation, Verset (Coran 30:21, texte FR exact, arabe facultatif **non inventé**), Compte à rebours (fuseau horaire, message après la date), Lieu (carte, itinéraire, Google Maps, autre app, **jamais de coordonnées inventées**), Nos souvenirs (carrousel photos+vidéos, lightbox), Musique de fond (play/pause, pas d'autoplay), RSVP (privé, CSV, anti-spam, WhatsApp honnête), Message final.
- Personnalisation totale : textes, polices, couleurs, 7 thèmes, images (recadrage/zoom/alt), mise en page (ordre/activation des sections).
- Lien public permanent (slug personnalisable), OG/WhatsApp, QR code, publier / dépublier.
- Données démo : Nouhoum Diakité & Fatoumata Traoré — 31 déc. 2026 à 16 h 00 — Missabougou, Bamako, Mali.
- **Demande de l'utilisateur** : intégrer des **images, musiques et vidéos par défaut** comme dans l'image type (design cible = image 2 : bandeaux vert émeraude / or / ivoire, enveloppe à cachet, lanternes, roses, alliances, compteur ovale doré, carrousel, lecteur « Ma musique d'ambiance »).
- 22 critères de validation en fin de prompt → section 6.

## 2. Contraintes d'environnement découvertes (IMPORTANT)
- **Aucun accès réseau sortant** (npm, jsdelivr, cdnjs, raw.githubusercontent = 403/DNS). → pas de paquets npm, pas de polices téléchargeables.
- Conséquences : QR code, ZIP, client GitHub, crypto = **écrits à la main** (zéro dépendance). Polices = **lien Google Fonts** généré dynamiquement dans la page (fonctionne au déploiement ; en local de test, repli sur Lora/Liberation/DejaVu).
- Disponibles : Node 22, Python (numpy, PIL, scipy, cv2), Playwright/Chromium, ffmpeg (libx264, libmp3lame, libvpx), rsvg-convert, ImageMagick.
- Médias de démo = **originaux générés par code** (illustrations vectorielles, vidéos ffmpeg, musique synthétisée) → aucun droit d'auteur ; clairement marqués « démo ». Pas de vraies photos de personnes.

## 3. Architecture retenue (site statique + admin côté navigateur)
```
faire-part-mariage/
├─ index.html                      page publique (lit data/site.json) = lien permanent racine
├─ mariage/<slug>/index.html       copie générée à la publication (balises OG pour WhatsApp, <base href="../../">)
├─ data/site.json                  version PUBLIÉE (aucun secret)
├─ admin/index.html                accès admin (connexion → tableau de bord)
├─ assets/css/{public,admin}.css
├─ assets/js/core/                 defaults.js (config démo + 7 thèmes + polices), util.js, template.js (HTML public, UMD), qr.js, zip.js
├─ assets/js/public/               app.js (rendu), intro.js (enveloppe), sections, audio.js, petals.js, gallery.js, rsvp.js
├─ assets/js/admin/                vault.js (crypto), store.js (IndexedDB), ui.js, panels/*.js, publish.js (GitHub API), media.js, shell.js
├─ assets/media/{img,video,audio,deco}   médias par défaut (démo)
├─ apps-script/rsvp.gs             backend RSVP gratuit (Google Apps Script + Google Sheet privé)
├─ tools/ , tests/                 scripts de build/test (Playwright)
└─ README.md, avancement.md
```
**Principes**
1. **Un seul schéma JSON** (`FP.defaults.site`) décrit tout le faire-part ; la page publique = fonction pure `render(config)`. L'admin ne fait qu'éditer ce JSON (aucun code à toucher).
2. **Brouillon** = IndexedDB du navigateur de l'admin (autosave + « Enregistrer »). **Publié** = `data/site.json` dans le dépôt GitHub. Le lien public ne change jamais : seul le contenu de `site.json` change.
3. **Publication** = bouton « Publier » → commit atomique via l'API GitHub (jeton fine-grained limité à 1 dépôt, stocké **chiffré**), + export ZIP en repli manuel.
4. **Sécurité admin** : mot de passe → PBKDF2-SHA256 → clé AES-GCM qui chiffre un « coffre » (jeton GitHub, clé admin RSVP). Code de récupération (secours). Limitation de tentatives. Honnêteté : sur un site statique, la **vraie** protection en écriture = le jeton GitHub (inutilisable sans le mot de passe) ; le mot de passe protège l'éditeur et le coffre.
5. **RSVP** : Google Apps Script → Google Sheet **privé** (lecture via clé admin). Sans backend configuré : mode démo local, clairement annoncé (jamais « enregistré » à tort). WhatsApp = lien `wa.me` prérempli, message honnête.
6. **Médias uploadés** : compressés dans le navigateur (images ≤1920 px + miniature ; vidéos limitées en taille + affiche auto), publiés dans `assets/uploads/`.
7. Public : chargement différé, `prefers-reduced-motion`, option « animations réduites », pétales en canvas optimisé, aucun autoplay audio.

## 4. État des étapes
| # | Étape | État |
|---|-------|------|
| 0 | Lecture du prompt, outillage, squelette, avancement.md | ✅ fait |
| 1 | Socle : `util.js`, `defaults.js` (config démo, 7 thèmes, 33 polices, 45 blocs de texte, médias par défaut), `patterns.js`, `qr.js` (testé: décodé par OpenCV v4→v10), `zip.js` (testé unzip) | ✅ fait |
| 2 | Médias de démo (images / vidéos / musiques) | ✅ FAIT (2026-11-09) : 21 jpg + 5 png transparents + 2 mp4 (10 s, ~300 Ko) + 4 mp3 (chacun < 0,7 Mo, ≈ -16 LUFS) dans `assets/media/{img,deco,video,audio}` + `assets/media/README.md` (créations originales, aucune ressource tierce). Scripts de régénération : `tools/media/make_images.py all`, `make_videos.py`, `make_audio.py` (+ `scenes.py`, `fpm.py`). Pages reconstruites (`node tools/build-pages.js`), captures vérifiées, 0 erreur/404. |
| 3 | Page publique (enveloppe + 7 sections + audio + pétales) | ✅ FAIT et testé (Playwright desktop 1280 + mobile 390, 3 styles d'intro, 0 erreur JS). Fichiers : `index.html` (généré), `assets/js/core/template.js`, `tools/build-pages.js` (régénère index.html / mariage/<slug>/ / data/site.json / 404 / manifest), `assets/css/{public,intro}.css`, `assets/js/public/{core,sections,gallery,rsvp,audio,petals,intro}.js`, tests `tests/{lib,shot1,shot2}.js` (captures dans le scratchpad). À refaire quand les médias existent : captures finales. |
| 4 | Admin : coffre, connexion, shell, aperçu live, brouillon/undo | ✅ FAIT et testé (`node tests/admin1.js` : installation, code de récupération, connexion, mauvais mot de passe, récupération, déconnexion, aperçu en direct, annuler/rétablir/enregistrer, rechargement). Fichiers : `admin/index.html`, `assets/css/admin.css`, `assets/js/admin/{store,vault,state,media,ui,preview,shell}.js` |
| 5 | Admin : 12 panneaux d'édition | ✅ FAIT et testé : general, texts, theme, media, music, date, place, gallery, envelope, rsvp, publish, review (`tests/admin2.js` + `tests/s_*.js`) |
| 6 | Publication GitHub (Git Data API) + export ZIP + image OG | ✅ FAIT et testé avec API GitHub simulée (`tests/s_pub.js`) : commit atomique (site.json, index, mariage/<slug>/, 404, uploads, og.jpg, suppression des uploads orphelins), attente de mise en ligne, ZIP valide. Fichier : `assets/js/admin/publish.js` |
| 7 | RSVP backend + visionneuse | ✅ FAIT : `apps-script/rsvp.gs` (doPost ajout/ping/list/delete avec clé admin, anti-doublon, anti-formule), panneau rsvp (liste, stats, CSV, suppression, WhatsApp) testé avec script simulé |
| 8 | Tests des 22 critères | ✅ FAIT (2026-11-09) : `node tests/v22.js` (OUT=<dossier captures>) → 35/35 vérifications réussies (desktop + mobile, publication/QR/RSVP avec API GitHub et Apps Script SIMULÉES). Corrigé au passage : nom du lieu dupliqué dans les liens cartographiques. |
| 9 | README + ZIP final + livraison | ✅ FAIT (2026-11-10) : `README.md` (mise en ligne GitHub Pages, jeton fine-grained, Apps Script, sécurité, limites, 22 critères), ZIP `faire-part-mariage.zip` (126 entrées), captures `tests/fullshots.js`, relance finale `node tests/v22.js` = 35/35. |
| 10 | Correctifs + 3 couples (2026-12-08) | ✅ FAIT : (a) ouverture depuis un dossier (file://) : `data/site.js` (repli de `site.json`), messages d'aperçu admin ↔ page autorisés en `file://` ; (b) titre d'onglet / titre et description de partage devenus **automatiques** (vides = générés depuis prénoms/date/lieu, `FP.meta`) ; anciens textes figés de la démo migrés ; (c) aperçu : l'enveloppe reste affichée quand on modifie la section Enveloppe ; (d) bannière admin « pas encore chez vos invités » ; (e) cache : scripts/styles versionnés `?v=` (`FP.BUILD`), `site.json?v=<minute>` ; (f) ZIP de mise à jour si le site complet est illisible ; (g) **3 couples** : `couple.extra[2]`, `FP.couples/isMulti/namesText/namesProse/syncPlural`, variantes plurielles `tp` des textes, hero/enveloppe/portes/merci/OG/titres/WhatsApp, panneau Informations générales (Couple 1/2/3), contrôle dans la liste de vérification. Tests : `v22` 35/35, `e2e_modifs` 20/20, `texts_all` 37/40 (3 = états conditionnels), `audit_controls`. |

**▶ PROCHAINE ACTION : aucune — projet livré (2026-11-10), mis à jour le 2026-12-08 (étape 10). Évolutions possibles sur demande : vraies photos/musique de l'utilisatrice via l'admin, essai de publication sur un vrai dépôt GitHub (le jeton est à créer par l'utilisatrice), texte arabe du verset si souhaité.**

## 5. Journal des décisions / problèmes
- 22:25 — Réseau bloqué (npm/CDN) → tout en code maison, polices via Google Fonts au déploiement.
- 22:30 — Verset arabe : champ **vide par défaut** (consigne « ne pas inventer »). La Basmala (formule fixe) sert d'ornement calligraphique, modifiable/supprimable. Cachet d'enveloppe : texte arabe « الله » comme sur la maquette (modifiable).
- 22:32 — Carte : iframe `maps.google.com/maps?q=<adresse>&output=embed` (pas de coordonnées codées en dur) ; si coordonnées saisies → OSM embed ; sinon repli adresse + boutons.

- 04:00 — Limite d'usage atteinte pendant le lancement des 3 agents médias → aucun média produit. Décision : économiser le quota (pas d'agents en parallèle), produire d'abord le code, puis les médias avec `tools/media/*.py`.

- 04:30 — Contraste des titres de thèmes corrigé (≥ 4,6:1). Convention : les sections ont un `tone` = `primary` | `alt` (pas dark/light) ; texts[id] = {t,font,size(%),weight,italic,color,align,ls,lh,mt,mb,hidden} ; médias non publiés = `idb:<id>` (admin seulement).

- 00:05 (06/11) — Contrat DOM public : `#app > #intro-host + main#main + #ui-host` ; `P.tx(cfg,id,tag,cls,content)` rend un bloc de texte stylé ; sections enregistrées dans `FP.pub.sections[id]` / `FP.pub.inits[id]` ; modules dans `FP.pub.mods.{audio,petals,intro}` ; aperçu admin = `index.html?preview=1` + postMessage `{type:'fp-config',config,media,intro}` / `fp-scroll` / `fp-intro`, l'iframe répond `fp-ready`.

- 11:40 (07/11) — Constats test public : en sandbox (2 cœurs) la détection « appareil modeste » force le mode animations réduites → les tests mettent `localStorage.fp_anim='on'`. « Passer l'introduction » ne lance PAS la musique (seul le clic sur l'enveloppe le fait). Fix : P.mods manquait ; les `.rv` de l'intro reçoivent `.in` à l'affichage.

## 6. Critères de validation (suivi)
(cocher quand testé automatiquement ou manuellement — voir étape 8)
1. ☐ Visiteur ouvre le lien sans connexion · 2. ☐ Enveloppe s'ouvre au clic · 3. ☐ Page unique sans onglets · 4. ☐ Verset affiché
5. ☐ Connexion admin sécurisée · 6. ☐ Modifier noms/textes · 7. ☐ Polices/tailles/couleurs · 8. ☐ Thèmes · 9. ☐ Images ajout/remplacement/suppression
10. ☐ Vidéos galerie · 11. ☐ Défilement horizontal mobile+PC · 12. ☐ Musique de fond · 13. ☐ Date + compte à rebours · 14. ☐ Carte/lien = lieu
15. ☐ RSVP privé · 16. ☐ Brouillons persistants · 17. ☐ Publication explicite seulement · 18. ☐ Lien public stable après MAJ · 19. ☐ QR correct
20. ☐ Admin inaccessible aux non autorisés · 21. ☐ Mobile + PC · 22. ☐ Médias conservés après actualisation

## 7. Commandes utiles
- Serveur local : `cd /home/claude/faire-part-mariage && python3 -m http.server 8080`
- Tests : `node tests/run.js` (à créer, étape 8)
