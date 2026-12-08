# Médias de démonstration

Tous les médias de ce dossier sont **des créations originales de démonstration**, produites par code pour ce projet
(scripts dans `tools/media/`). Ils n'utilisent aucune photo, aucun extrait sonore, aucune vidéo ni illustration de tiers,
et aucun personnage ou œuvre protégés.

| Dossier | Contenu | Comment c'est fabriqué |
|---|---|---|
| `img/` | couple dans l'arche, fonds d'enveloppe, mosquée du verset, 8 images de galerie (+ miniatures `-sm`) | illustrations vectorielles (SVG) dessinées par code, rendues par Chromium, puis retouchées (halo lumineux, vignette, grain) |
| `deco/` | roses, lanterne, alliances, livre sur pupitre (PNG transparents) | idem |
| `video/` | 2 boucles de 10 s (lanternes de nuit, pétales qui tombent) + affiches `.jpg` | images calculées avec numpy/OpenCV, encodées en H.264 (ffmpeg), sans son |
| `audio/` | 3 musiques d'ambiance + 1 carillon | synthèse sonore par code (numpy) : cordes pincées, pads, petit tambour ; motifs et accords composés pour ce projet |

**Ce ne sont que des exemples.** Remplacez-les depuis l'espace admin (panneaux « Images et vidéos », « Musique »,
« Galerie ») par vos vraies photos, vidéos et musique. Pour une musique que vous ajoutez, vous devez posséder les droits
(ou avoir une licence) : l'admin vous demande de le confirmer.

Régénérer les médias : `python3 tools/media/make_images.py all`, `python3 tools/media/make_videos.py`,
`python3 tools/media/make_audio.py` (nécessite Python, numpy, Pillow, OpenCV, scipy, Playwright/Chromium et ffmpeg).
