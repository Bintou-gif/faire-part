/* ==========================================================================
   FP.defaults — SCHÉMA UNIQUE du faire-part : config de démo, 7 thèmes,
   bibliothèque de polices, blocs de texte, bibliothèque de médias par défaut.
   La page publique est une fonction pure de cette config ; l'admin l'édite.
   ========================================================================== */
(function (root) {
  'use strict';
  var FP = root.FP = root.FP || {};
  var U = FP.util;

  FP.SCHEMA = 1;

  /* Texte français du verset : NE JAMAIS MODIFIER sans demande explicite de l'utilisateur. */
  FP.VERSE_FR = "« Et parmi Ses signes, Il a créé de vous pour vous, des épouses afin que vous trouviez auprès d'elles tranquillité ; et Il a mis entre vous affection et miséricorde. »";
  FP.VERSE_REF = 'Sourate Ar-Rum, verset 21 — Coran 30:21';
  /* Basmala : formule fixe (ornement calligraphique, modifiable/supprimable). */
  FP.BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

  /* ------------------------------------------------------------------ polices */
  // w = graisses disponibles, i = italique disponible, gf = paramètre Google Fonts
  FP.fonts = [
    /* scripts / calligraphiques */
    { id: 'great-vibes', name: 'Great Vibes', cat: 'Script', w: [400], i: false, gf: 'Great+Vibes', stack: "'Great Vibes', 'Pinyon Script', cursive" },
    { id: 'pinyon-script', name: 'Pinyon Script', cat: 'Script', w: [400], i: false, gf: 'Pinyon+Script', stack: "'Pinyon Script', 'Great Vibes', cursive" },
    { id: 'allura', name: 'Allura', cat: 'Script', w: [400], i: false, gf: 'Allura', stack: "'Allura', cursive" },
    { id: 'parisienne', name: 'Parisienne', cat: 'Script', w: [400], i: false, gf: 'Parisienne', stack: "'Parisienne', cursive" },
    { id: 'alex-brush', name: 'Alex Brush', cat: 'Script', w: [400], i: false, gf: 'Alex+Brush', stack: "'Alex Brush', cursive" },
    { id: 'italianno', name: 'Italianno', cat: 'Script', w: [400], i: false, gf: 'Italianno', stack: "'Italianno', cursive" },
    { id: 'playball', name: 'Playball', cat: 'Script', w: [400], i: false, gf: 'Playball', stack: "'Playball', cursive" },
    { id: 'sacramento', name: 'Sacramento', cat: 'Script', w: [400], i: false, gf: 'Sacramento', stack: "'Sacramento', cursive" },
    { id: 'tangerine', name: 'Tangerine', cat: 'Script', w: [400, 700], i: false, gf: 'Tangerine:wght@400;700', stack: "'Tangerine', cursive" },
    { id: 'dancing-script', name: 'Dancing Script', cat: 'Script', w: [400, 500, 600, 700], i: false, gf: 'Dancing+Script:wght@400..700', stack: "'Dancing Script', cursive" },
    /* serif élégantes */
    { id: 'cormorant-garamond', name: 'Cormorant Garamond', cat: 'Serif', w: [300, 400, 500, 600, 700], i: true, gf: 'Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500', stack: "'Cormorant Garamond', Garamond, Lora, Georgia, serif" },
    { id: 'playfair-display', name: 'Playfair Display', cat: 'Serif', w: [400, 500, 600, 700], i: true, gf: 'Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500', stack: "'Playfair Display', Lora, Georgia, serif" },
    { id: 'eb-garamond', name: 'EB Garamond', cat: 'Serif', w: [400, 500, 600], i: true, gf: 'EB+Garamond:ital,wght@0,400;0,500;0,600;1,400', stack: "'EB Garamond', Garamond, Lora, Georgia, serif" },
    { id: 'lora', name: 'Lora', cat: 'Serif', w: [400, 500, 600, 700], i: true, gf: 'Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500', stack: "Lora, Georgia, serif" },
    { id: 'libre-baskerville', name: 'Libre Baskerville', cat: 'Serif', w: [400, 700], i: true, gf: 'Libre+Baskerville:ital,wght@0,400;0,700;1,400', stack: "'Libre Baskerville', Baskerville, Georgia, serif" },
    { id: 'bodoni-moda', name: 'Bodoni Moda', cat: 'Serif', w: [400, 500, 600], i: true, gf: 'Bodoni+Moda:ital,wght@0,400;0,500;0,600;1,400', stack: "'Bodoni Moda', 'Playfair Display', Georgia, serif" },
    { id: 'dm-serif-display', name: 'DM Serif Display', cat: 'Serif', w: [400], i: true, gf: 'DM+Serif+Display:ital@0;1', stack: "'DM Serif Display', Georgia, serif" },
    /* titres décoratifs */
    { id: 'cinzel', name: 'Cinzel', cat: 'Titres', w: [400, 500, 600, 700], i: false, gf: 'Cinzel:wght@400;500;600;700', stack: "Cinzel, 'Trajan Pro', Georgia, serif" },
    { id: 'marcellus', name: 'Marcellus', cat: 'Titres', w: [400], i: false, gf: 'Marcellus', stack: "Marcellus, Cinzel, Georgia, serif" },
    { id: 'italiana', name: 'Italiana', cat: 'Titres', w: [400], i: false, gf: 'Italiana', stack: "Italiana, Marcellus, Georgia, serif" },
    { id: 'abril-fatface', name: 'Abril Fatface', cat: 'Titres', w: [400], i: false, gf: 'Abril+Fatface', stack: "'Abril Fatface', 'Playfair Display', Georgia, serif" },
    /* sans-serif */
    { id: 'montserrat', name: 'Montserrat', cat: 'Sans', w: [300, 400, 500, 600], i: true, gf: 'Montserrat:ital,wght@0,300;0,400;0,500;0,600;1,400', stack: "Montserrat, Inter, 'Helvetica Neue', Arial, sans-serif" },
    { id: 'josefin-sans', name: 'Josefin Sans', cat: 'Sans', w: [300, 400, 600], i: true, gf: 'Josefin+Sans:ital,wght@0,300;0,400;0,600;1,400', stack: "'Josefin Sans', Inter, Arial, sans-serif" },
    { id: 'lato', name: 'Lato', cat: 'Sans', w: [300, 400, 700], i: true, gf: 'Lato:ital,wght@0,300;0,400;0,700;1,400', stack: "Lato, Inter, Arial, sans-serif" },
    { id: 'raleway', name: 'Raleway', cat: 'Sans', w: [300, 400, 500, 600], i: true, gf: 'Raleway:ital,wght@0,300;0,400;0,500;0,600;1,400', stack: "Raleway, Inter, Arial, sans-serif" },
    { id: 'jost', name: 'Jost', cat: 'Sans', w: [300, 400, 500, 600], i: true, gf: 'Jost:ital,wght@0,300;0,400;0,500;0,600;1,400', stack: "Jost, Inter, Arial, sans-serif" },
    /* arabe (aussi compatibles français selon la police) */
    { id: 'aref-ruqaa', name: 'Aref Ruqaa (calligraphie)', cat: 'Arabe', w: [400, 700], i: false, arabic: true, gf: 'Aref+Ruqaa:wght@400;700', stack: "'Aref Ruqaa', 'Amiri', 'Traditional Arabic', serif" },
    { id: 'amiri', name: 'Amiri (naskh)', cat: 'Arabe', w: [400, 700], i: true, arabic: true, gf: 'Amiri:ital,wght@0,400;0,700;1,400', stack: "Amiri, 'Traditional Arabic', 'Times New Roman', serif" },
    { id: 'amiri-quran', name: 'Amiri Quran', cat: 'Arabe', w: [400], i: false, arabic: true, gf: 'Amiri+Quran', stack: "'Amiri Quran', Amiri, 'Traditional Arabic', serif" },
    { id: 'scheherazade-new', name: 'Scheherazade New', cat: 'Arabe', w: [400, 500, 600, 700], i: false, arabic: true, gf: 'Scheherazade+New:wght@400;500;600;700', stack: "'Scheherazade New', Amiri, serif" },
    { id: 'reem-kufi', name: 'Reem Kufi (coufique)', cat: 'Arabe', w: [400, 500, 600, 700], i: false, arabic: true, gf: 'Reem+Kufi:wght@400;500;600;700', stack: "'Reem Kufi', Cairo, sans-serif" },
    { id: 'cairo', name: 'Cairo', cat: 'Arabe', w: [300, 400, 600, 700], i: false, arabic: true, gf: 'Cairo:wght@300;400;600;700', stack: "Cairo, Tajawal, Arial, sans-serif" }
  ];
  FP.fontById = function (id) { for (var i = 0; i < FP.fonts.length; i++) if (FP.fonts[i].id === id) return FP.fonts[i]; return null; };
  FP.fontStack = function (id) { var f = FP.fontById(id); return f ? f.stack : (id || 'serif'); };
  /** URL Google Fonts limitée aux polices réellement utilisées (page légère). */
  FP.googleFontsUrl = function (ids) {
    var seen = {}, parts = [];
    ids.forEach(function (id) { var f = FP.fontById(id); if (f && !seen[id]) { seen[id] = 1; parts.push('family=' + f.gf); } });
    return parts.length ? 'https://fonts.googleapis.com/css2?' + parts.join('&') + '&display=swap' : '';
  };
  /** Identifiants de polices utilisés par une config (thème + surcharges de blocs de texte). */
  FP.usedFontIds = function (cfg) {
    var th = FP.resolveTheme(cfg), ids = [th.fonts.display, th.fonts.heading, th.fonts.body, th.fonts.arabic];
    Object.keys(cfg.texts || {}).forEach(function (k) { var f = cfg.texts[k].font; if (f && FP.fontById(f)) ids.push(f); });
    return ids;
  };

  /* ------------------------------------------------------------------- thèmes */
  function th(o) { return o; }
  FP.themes = [
    th({
      id: 'emerald-gold', name: 'Islamique émeraude & or', desc: 'Vert émeraude profond, ivoire et dorures, motifs géométriques.',
      colors: {
        primary: { bg: '#04180f', bg2: '#0b3326', text: '#f3ead3', muted: '#cbc1a1', title: '#e8c673' },
        alt: { bg: '#f8f0dd', bg2: '#efe1c3', text: '#3a3120', muted: '#6b6049', title: '#8a6718' },
        accent: '#d4af5a', accent2: '#0f4a38', border: '#b8963f', button: '#d9b45b', buttonText: '#1a1407', ornament: '#d4af5a', glow: '#ffc766', seal: '#0e4a37',
        petals: ['#fffaf0', '#f6e7cf', '#ecd4b0']
      },
      fonts: { display: 'great-vibes', heading: 'cormorant-garamond', body: 'eb-garamond', arabic: 'aref-ruqaa' },
      shape: { btnRadius: 999, cardRadius: 14, borderW: 1 }, ornament: 'islamic', pattern: { kind: 'star8', opacity: 0.08 }
    }),
    th({
      id: 'black-gold', name: 'Luxe noir & or', desc: 'Noir profond, or brossé, élégance Art déco.',
      colors: {
        primary: { bg: '#070707', bg2: '#17130d', text: '#f0e6cf', muted: '#bdb298', title: '#dab75e' },
        alt: { bg: '#f3eee3', bg2: '#e6dcc6', text: '#2a2418', muted: '#6a604a', title: '#7a5a14' },
        accent: '#c9a24a', accent2: '#2a2a2a', border: '#b08d3c', button: '#c9a24a', buttonText: '#100c04', ornament: '#c9a24a', glow: '#ffd98a', seal: '#1c1c1c',
        petals: ['#f3e3b5', '#d9b45b', '#fff6dc']
      },
      fonts: { display: 'pinyon-script', heading: 'playfair-display', body: 'cormorant-garamond', arabic: 'amiri' },
      shape: { btnRadius: 2, cardRadius: 2, borderW: 1 }, ornament: 'artdeco', pattern: { kind: 'deco', opacity: 0.07 }
    }),
    th({
      id: 'ivory-gold', name: 'Blanc ivoire & dorures', desc: 'Lumineux, ivoire et or doux, très épuré.',
      colors: {
        primary: { bg: '#fbf6ea', bg2: '#f3e9d2', text: '#4a3f2a', muted: '#7d715a', title: '#85601b' },
        alt: { bg: '#ffffff', bg2: '#f8f1e1', text: '#4a3f2a', muted: '#7d715a', title: '#85601b' },
        accent: '#c9a24a', accent2: '#e6d3a3', border: '#d2b26a', button: '#c9a24a', buttonText: '#2a2008', ornament: '#c9a24a', glow: '#ffe3a0', seal: '#b8903a',
        petals: ['#ffffff', '#faf0dd', '#f0dcb8']
      },
      fonts: { display: 'allura', heading: 'cormorant-garamond', body: 'lora', arabic: 'amiri' },
      shape: { btnRadius: 999, cardRadius: 10, borderW: 1 }, ornament: 'minimal', pattern: { kind: 'dots', opacity: 0.06 }
    }),
    th({
      id: 'blush-rose', name: 'Rose poudré romantique', desc: 'Rose poudré, or rose et ivoire, très romantique.',
      colors: {
        primary: { bg: '#fdf0ef', bg2: '#f8dcdc', text: '#5a3a40', muted: '#85626a', title: '#a04a62' },
        alt: { bg: '#fffaf6', bg2: '#fbeae4', text: '#5a3a40', muted: '#85626a', title: '#a04a62' },
        accent: '#b76e79', accent2: '#e8b4b8', border: '#d9a3a8', button: '#a65a67', buttonText: '#ffffff', ornament: '#c98a93', glow: '#ffd6dc', seal: '#a65a67',
        petals: ['#ffe3e6', '#f9c9d0', '#f2aeb9']
      },
      fonts: { display: 'parisienne', heading: 'playfair-display', body: 'lora', arabic: 'amiri' },
      shape: { btnRadius: 999, cardRadius: 18, borderW: 1 }, ornament: 'floral', pattern: { kind: 'floral', opacity: 0.08 }
    }),
    th({
      id: 'midnight-silver', name: 'Bleu nuit & argent', desc: 'Bleu nuit profond, argent et étoiles.',
      colors: {
        primary: { bg: '#070d27', bg2: '#131c46', text: '#e7ebf6', muted: '#aeb7d2', title: '#d3dbef' },
        alt: { bg: '#eef1f9', bg2: '#dfe5f2', text: '#1b2447', muted: '#4f5a80', title: '#34416f' },
        accent: '#b8c2dc', accent2: '#2b3a78', border: '#9ba7c8', button: '#c4cde4', buttonText: '#0a1230', ornament: '#b8c2dc', glow: '#b9c8ff', seal: '#26346f',
        petals: ['#ffffff', '#dfe6f7', '#c4cfeb']
      },
      fonts: { display: 'alex-brush', heading: 'marcellus', body: 'lato', arabic: 'amiri' },
      shape: { btnRadius: 999, cardRadius: 12, borderW: 1 }, ornament: 'islamic', pattern: { kind: 'star8', opacity: 0.07 }
    }),
    th({
      id: 'floral', name: 'Floral', desc: 'Crème, vert sauge et rose ancien, jardin romantique.',
      colors: {
        primary: { bg: '#faf5ec', bg2: '#f1e8d8', text: '#3f4a3b', muted: '#6a7664', title: '#4f7254' },
        alt: { bg: '#2e4a3a', bg2: '#223a2c', text: '#f4efe3', muted: '#cdd6c3', title: '#f0d9c4' },
        accent: '#c78c8f', accent2: '#55775a', border: '#bfa27c', button: '#55775a', buttonText: '#ffffff', ornament: '#c78c8f', glow: '#ffe0d6', seal: '#55775a',
        petals: ['#ffe8ea', '#f7c7cf', '#e8a9b6']
      },
      fonts: { display: 'italianno', heading: 'playfair-display', body: 'lora', arabic: 'amiri' },
      shape: { btnRadius: 999, cardRadius: 20, borderW: 1 }, ornament: 'floral', pattern: { kind: 'floral', opacity: 0.09 }
    }),
    th({
      id: 'africa-contemporary', name: 'Africain contemporain', desc: 'Terre, ocre et vert profond, motifs géométriques wax.',
      colors: {
        primary: { bg: '#1d120b', bg2: '#35200f', text: '#f7e9d0', muted: '#d3c0a0', title: '#f2ab3c' },
        alt: { bg: '#f5e4c3', bg2: '#ebcf9b', text: '#3a2414', muted: '#6b4a2c', title: '#a83f14' },
        accent: '#e0a030', accent2: '#1f6f5c', border: '#e0a030', button: '#e0a030', buttonText: '#1d120b', ornament: '#e0a030', glow: '#ffb347', seal: '#a83f14',
        petals: ['#ffd27a', '#f2a93b', '#d9742b']
      },
      fonts: { display: 'abril-fatface', heading: 'dm-serif-display', body: 'josefin-sans', arabic: 'cairo' },
      shape: { btnRadius: 0, cardRadius: 0, borderW: 2 }, ornament: 'africain', pattern: { kind: 'kente', opacity: 0.1 }
    })
  ];
  FP.themeById = function (id) { for (var i = 0; i < FP.themes.length; i++) if (FP.themes[i].id === id) return FP.themes[i]; return FP.themes[0]; };

  /** Thème effectif = préréglage + surcharges manuelles de l'admin (cfg.theme.overrides). */
  FP.resolveTheme = function (cfg) {
    var t = (cfg && cfg.theme) || {};
    return U.merge(FP.themeById(t.id), t.overrides || {});
  };
  /** Variables CSS dérivées du thème effectif (appliquées sur :root de la page / de l'aperçu). */
  FP.cssVars = function (cfg) {
    var t = FP.resolveTheme(cfg), c = t.colors, v = {};
    ['primary', 'alt'].forEach(function (k, idx) {
      var p = k === 'primary' ? 'p' : 'a';
      ['bg', 'bg2', 'text', 'muted', 'title'].forEach(function (n) { v['--' + p + '-' + n] = c[k][n]; });
    });
    v['--accent'] = c.accent; v['--accent2'] = c.accent2; v['--border'] = c.border; v['--btn'] = c.button; v['--btn-text'] = c.buttonText;
    v['--ornament'] = c.ornament; v['--glow'] = c.glow; v['--seal'] = c.seal;
    v['--f-display'] = FP.fontStack(t.fonts.display); v['--f-heading'] = FP.fontStack(t.fonts.heading);
    v['--f-body'] = FP.fontStack(t.fonts.body); v['--f-arabic'] = FP.fontStack(t.fonts.arabic);
    v['--btn-radius'] = t.shape.btnRadius + 'px'; v['--card-radius'] = t.shape.cardRadius + 'px'; v['--border-w'] = t.shape.borderW + 'px';
    return v;
  };

  /* ------------------------------------------------------------ blocs de texte */
  // dyn = contenu dynamique (prénoms, date…) : seul le style est modifiable.
  FP.textBlocks = [
    { id: 'intro.title', g: 'Introduction (enveloppe)', label: 'Titre au-dessus de l’enveloppe', t: 'Notre Mariage', tp: 'Nos Mariages', font: 'display' },
    { id: 'intro.subtitle', g: 'Introduction (enveloppe)', label: 'Sous-titre', t: 'Une union bénie par Allah', tp: 'Des unions bénies par Allah', font: 'heading' },
    { id: 'intro.cta', g: 'Introduction (enveloppe)', label: 'Invitation à cliquer', t: 'Cliquez pour ouvrir l’invitation', font: 'heading' },
    { id: 'intro.cardTop', g: 'Introduction (enveloppe)', label: 'Texte au sommet de la carte', t: 'Vous êtes invités au mariage de', tp: 'Vous êtes invités aux mariages de', font: 'heading' },
    { id: 'intro.skip', g: 'Introduction (enveloppe)', label: 'Lien « passer l’introduction »', t: 'Passer l’introduction', font: 'body' },
    { id: 'hero.first', g: 'Présentation', label: 'Prénoms des mariés (style)', dyn: true, font: 'display' },
    { id: 'hero.last', g: 'Présentation', label: 'Noms de famille (style)', dyn: true, font: 'heading' },
    { id: 'hero.invitation', g: 'Présentation', label: 'Phrase d’invitation', t: 'Avec la bénédiction de nos familles, nous avons l’immense joie de vous convier à la célébration de notre mariage.', multi: true, tp: 'Avec la bénédiction de nos familles, nous avons l’immense joie de vous convier à la célébration de nos mariages.', font: 'body' },
    { id: 'hero.date', g: 'Présentation', label: 'Date et heure (style)', dyn: true, font: 'heading' },
    { id: 'hero.cta', g: 'Présentation', label: 'Bouton « faire défiler »', t: 'Découvrir les détails', font: 'body' },
    { id: 'verse.title', g: 'Verset', label: 'Titre', t: 'Le Saint Coran', font: 'display' },
    { id: 'verse.text', g: 'Verset', label: 'Verset (texte français fourni)', t: FP.VERSE_FR, multi: true, font: 'body', protectedText: true },
    { id: 'verse.reference', g: 'Verset', label: 'Référence', t: FP.VERSE_REF, font: 'body' },
    { id: 'verse.basmala', g: 'Verset', label: 'Basmala (ornement calligraphique)', t: FP.BASMALA, font: 'arabic', rtl: true },
    { id: 'verse.arabic', g: 'Verset', label: 'Texte arabe du verset (facultatif — à copier d’un Coran fiable)', t: '', multi: true, font: 'arabic', rtl: true },
    { id: 'verse.arabicBtn', g: 'Verset', label: 'Bouton « verset en arabe »', t: 'Verset en arabe', font: 'body' },
    { id: 'countdown.title', g: 'Compte à rebours', label: 'Titre', t: 'Il ne reste plus que…', font: 'display' },
    { id: 'countdown.done', g: 'Compte à rebours', label: 'Message après la date du mariage', t: 'Le grand jour est arrivé ! Merci pour vos prières et votre présence.', multi: true, font: 'heading' },
    { id: 'countdown.days', g: 'Compte à rebours', label: 'Libellé « Jours »', t: 'Jours', font: 'body' },
    { id: 'countdown.hours', g: 'Compte à rebours', label: 'Libellé « Heures »', t: 'Heures', font: 'body' },
    { id: 'countdown.minutes', g: 'Compte à rebours', label: 'Libellé « Minutes »', t: 'Minutes', font: 'body' },
    { id: 'countdown.seconds', g: 'Compte à rebours', label: 'Libellé « Secondes »', t: 'Secondes', font: 'body' },
    { id: 'place.title', g: 'Lieu', label: 'Titre', t: 'Informations pratiques', font: 'display' },
    { id: 'place.welcome', g: 'Lieu', label: 'Message d’accueil (encadré)', t: 'Votre présence sera un honneur et une grande joie pour nous.', multi: true, font: 'display' },
    { id: 'place.notes', g: 'Lieu', label: 'Indications complémentaires', t: 'Merci d’arriver quelques minutes avant le début de la cérémonie.', multi: true, font: 'body' },
    { id: 'place.lblDate', g: 'Lieu', label: 'Libellé « Date »', t: 'Date', font: 'heading' },
    { id: 'place.lblTime', g: 'Lieu', label: 'Libellé « Heure »', t: 'Heure', font: 'heading' },
    { id: 'place.lblPlace', g: 'Lieu', label: 'Libellé « Lieu »', t: 'Lieu', font: 'heading' },
    { id: 'place.btnRoute', g: 'Lieu', label: 'Bouton itinéraire', t: 'Voir l’itinéraire', font: 'body' },
    { id: 'place.btnGoogle', g: 'Lieu', label: 'Bouton Google Maps', t: 'Google Maps', font: 'body' },
    { id: 'place.btnOther', g: 'Lieu', label: 'Bouton autre application', t: 'Autre application', font: 'body' },
    { id: 'gallery.title', g: 'Souvenirs', label: 'Titre', t: 'Nos souvenirs', font: 'display' },
    { id: 'gallery.subtitle', g: 'Souvenirs', label: 'Sous-titre', t: 'Quelques instants de notre histoire…', tp: 'Quelques instants de nos histoires…', font: 'heading' },
    { id: 'music.label', g: 'Musique', label: 'Libellé du lecteur', t: 'Ma musique d’ambiance', font: 'body' },
    { id: 'rsvp.title', g: 'Confirmation de présence', label: 'Titre', t: 'Confirmez votre présence', font: 'display' },
    { id: 'rsvp.intro', g: 'Confirmation de présence', label: 'Introduction', t: 'Merci de nous indiquer si vous serez des nôtres.', multi: true, font: 'heading' },
    { id: 'rsvp.submit', g: 'Confirmation de présence', label: 'Bouton d’envoi', t: 'Envoyer ma réponse', font: 'body' },
    { id: 'rsvp.whatsapp', g: 'Confirmation de présence', label: 'Bouton WhatsApp', t: 'Répondre par WhatsApp', font: 'body' },
    { id: 'rsvp.closed', g: 'Confirmation de présence', label: 'Message si les réponses sont closes', t: 'Les réponses ne sont plus acceptées. Merci de votre compréhension.', multi: true, font: 'body' },
    { id: 'rsvp.thanks', g: 'Confirmation de présence', label: 'Remerciement après envoi', t: 'Merci ! Votre réponse a bien été enregistrée.', multi: true, font: 'heading' },
    { id: 'thanks.title', g: 'Message final', label: 'Titre', t: 'Merci', font: 'display' },
    { id: 'thanks.text', g: 'Message final', label: 'Phrase de remerciement', t: 'Merci d’avoir pris le temps de partager ce moment avec nous.', multi: true, font: 'heading' },
    { id: 'thanks.invocation', g: 'Message final', label: 'Invocation (facultative)', t: 'Qu’Allah accepte notre union et fasse de ce jour un début de bonheur éternel.', multi: true, tp: 'Qu’Allah accepte nos unions et fasse de ce jour un début de bonheur éternel.', font: 'heading' },
    { id: 'thanks.names', g: 'Message final', label: 'Prénoms des mariés (style)', dyn: true, font: 'display' },
    { id: 'thanks.date', g: 'Message final', label: 'Rappel de la date (style)', dyn: true, font: 'body' }
  ];
  FP.textBlockById = function (id) { for (var i = 0; i < FP.textBlocks.length; i++) if (FP.textBlocks[i].id === id) return FP.textBlocks[i]; return null; };
  // surcharge de style : { t, font:'', size:100, weight:0, italic:null, color:'', align:'', ls:null, lh:null, mt:0, mb:0, hidden:false }
  FP.textBlockById = function (id) { for (var i = 0; i < FP.textBlocks.length; i++) if (FP.textBlocks[i].id === id) return FP.textBlocks[i]; return { id: id, t: '' }; };
  FP.blankText = function (def) { return { t: def.dyn ? null : def.t, font: '', size: 100, weight: 0, italic: null, color: '', align: '', ls: null, lh: null, mt: 0, mb: 0, hidden: false }; };

  /* -------------------------------------------------------- médias par défaut */
  var IMG = 'assets/media/img/', DEC = 'assets/media/deco/', VID = 'assets/media/video/', AUD = 'assets/media/audio/';
  var galItems = [
    ['g1', 'image', 'gal-01-alliances', 'Deux alliances dorées sur du satin ivoire', 'Le début de notre histoire'],
    ['g2', 'image', 'gal-02-coucher-de-soleil', 'Silhouettes d’un couple au coucher du soleil', 'Un coucher de soleil inoubliable'],
    ['g3', 'image', 'gal-03-bouquet', 'Bouquet de roses blanches et de jasmin', 'Les fleurs de notre jour'],
    ['g4', 'video', 'vid-02-petales', 'Pétales de roses qui tombent doucement', 'Une pluie de pétales'],
    ['g5', 'image', 'gal-05-mosquee', 'Mosquée à l’heure dorée', 'Sous la bénédiction d’Allah'],
    ['g6', 'image', 'gal-04-promenade', 'Promenade d’un couple dans un jardin', 'Main dans la main'],
    ['g7', 'video', 'vid-01-lanternes', 'Lanternes allumées dans la nuit', 'Les lumières de la soirée'],
    ['g8', 'image', 'gal-06-lanternes', 'Rangée de lanternes orientales', 'Une atmosphère féerique'],
    ['g9', 'image', 'gal-07-roses-or', 'Roses crème et dorures', 'Élégance et douceur'],
    ['g10', 'image', 'gal-08-invitation', 'Enveloppe, rose et ruban doré', 'Notre invitation']
  ].map(function (a) {
    var o = { id: a[0], type: a[1], alt: a[3] + ' (image de démonstration)', caption: a[4], demo: true };
    if (a[1] === 'image') { o.src = IMG + a[2] + '.jpg'; o.srcSm = IMG + a[2] + '-sm.jpg'; }
    else { o.src = VID + a[2] + '.mp4'; o.poster = VID + a[2] + '.jpg'; }
    return o;
  });
  FP.defaultMedia = {
    images: [
      ['hero-couple', 'Couple dans l’arche'], ['intro-bg', 'Fond d’ouverture (portrait)'], ['intro-bg-wide', 'Fond d’ouverture (paysage)'], ['verse-mosque', 'Mosquée dans l’arche']
    ].map(function (a) { return { id: a[0], type: 'image', src: IMG + a[0] + '.jpg', srcSm: IMG + a[0] + '.jpg', label: a[1], demo: true }; })
      .concat(galItems.filter(function (g) { return g.type === 'image'; }).map(function (g) { return { id: g.id, type: 'image', src: g.src, srcSm: g.srcSm, label: g.caption, demo: true }; })),
    videos: galItems.filter(function (g) { return g.type === 'video'; }).map(function (g) { return { id: g.id, type: 'video', src: g.src, poster: g.poster, label: g.caption, demo: true }; }),
    audio: [
      { id: 'a1', type: 'audio', src: AUD + 'nuit-d-orient.mp3', label: 'Nuit d’Orient (introduction)', demo: true },
      { id: 'a2', type: 'audio', src: AUD + 'jardin-de-roses.mp3', label: 'Jardin de roses (principale)', demo: true },
      { id: 'a3', type: 'audio', src: AUD + 'douceur-d-ivoire.mp3', label: 'Douceur d’ivoire (sereine)', demo: true },
      { id: 'a4', type: 'audio', src: AUD + 'chime-ouverture.mp3', label: 'Carillon d’ouverture', demo: true }
    ],
    deco: [
      ['deco-roses-a', 'Roses (coin bas-gauche)'], ['deco-roses-b', 'Roses (coin haut-droit)'], ['deco-lantern', 'Lanterne dorée'], ['deco-rings', 'Alliances'], ['deco-quran', 'Livre sur pupitre']
    ].map(function (a) { return { id: a[0], type: 'image', src: DEC + a[0] + '.png', srcSm: DEC + a[0] + '.png', label: a[1], demo: true }; })
  };

  /* ---------------------------------------------------- configuration de démo */
  function bg() { return { kind: 'tone', color: '', color2: '', angle: 160, image: { src: '', x: 50, y: 50, zoom: 100, alt: '' }, overlay: 0.55, pattern: true }; }
  function section(extra) { return U.merge({ enabled: true, tone: 'primary', bg: bg(), padTop: 72, padBottom: 72 }, extra || {}); }

  FP.defaults = {};
  FP.defaults.site = function () {
    var texts = {};
    FP.textBlocks.forEach(function (d) { texts[d.id] = FP.blankText(d); });
    // légères valeurs par défaut de style (modifiables dans l'admin)
    texts['intro.subtitle'].italic = true;
    return {
      schema: FP.SCHEMA,
      meta: {
        slug: 'nouhoum-et-fatoumata', published: true, lang: 'fr', siteUrl: '',
        // vides = automatiques (construits à partir des prénoms, de la date et du lieu) ; un texte saisi les remplace
        pageTitle: '', shareTitle: '', shareDescription: '',
        shareImage: '',
        unpublishedTitle: 'Faire-part momentanément indisponible',
        unpublishedMessage: 'Ce faire-part n’est pas disponible pour le moment. Merci de revenir un peu plus tard.',
        adminLink: true, showDemoBadges: true
      },
      couple: {
        groom: { first: 'Nouhoum', last: 'Diakité' }, bride: { first: 'Fatoumata', last: 'Traoré' },
        separator: '&', layout: 'inline', brideFirst: false,
        // 2 emplacements pour d'autres couples (plusieurs mariages le même jour au même endroit). Un couple sans prénom n'est pas affiché.
        extra: [
          { enabled: true, groom: { first: 'Ibrahima', last: 'Coulibaly' }, bride: { first: 'Aminata', last: 'Sidibé' } },
          { enabled: true, groom: { first: 'Moussa', last: 'Keïta' }, bride: { first: 'Kadiatou', last: 'Camara' } }
        ]
      },
      event: { date: '2026-12-31', time: '16:00', timezone: 'Africa/Bamako', timeFormat: 'compact' },
      theme: { id: 'emerald-gold', overrides: {} },
      texts: texts,
      order: ['hero', 'verse', 'countdown', 'place', 'gallery', 'rsvp', 'thanks'],
      sections: {
        hero: section({
          layout: 'photo-left', showDate: true, showTime: true, showOrnament: true,
          photo: { src: IMG + 'hero-couple.jpg', srcSm: IMG + 'hero-couple-sm.jpg', alt: 'Illustration de démonstration : les mariés front contre front', x: 50, y: 35, zoom: 100, shape: 'arch', demo: true }
        }),
        verse: section({
          tone: 'alt', alwaysVisible: true, layout: 'image-left', showBasmala: true, showReference: true, showImage: true,
          image: { src: IMG + 'verse-mosque.jpg', alt: 'Illustration de démonstration : mosquée au crépuscule', x: 50, y: 50, zoom: 100, shape: 'arch', demo: true }
        }),
        countdown: section({ style: 'ornate', showTitle: true }),
        place: section({
          name: 'Missabougou', address: 'Missabougou, Bamako, Mali', lat: '', lng: '', mapLink: '',
          mapMode: 'auto', btnRoute: true, btnGoogle: true, btnOther: 'all', showNotes: true, showWelcome: true
        }),
        gallery: section({ layout: 'carousel', autoplay: 5, cover: 'g1', showCaptions: true, items: galItems }),
        rsvp: section({
          tone: 'alt', deadline: '2026-12-24', demoNotice: true,
          fields: {
            name: { enabled: true, required: true, label: 'Nom et prénom' },
            attendance: { enabled: true, required: true, label: 'Serez-vous présent(e) ?', yes: 'Oui, avec joie', no: 'Non, malheureusement' },
            guests: { enabled: true, required: false, label: 'Nombre de personnes (vous inclus)', max: 6 },
            companions: { enabled: false, required: false, label: 'Prénoms des accompagnants' },
            event: { enabled: false, required: false, label: 'Cérémonie' },
            message: { enabled: true, required: false, label: 'Un message pour les mariés', max: 500 }
          },
          events: [{ id: 'e1', label: 'Cérémonie de mariage' }, { id: 'e2', label: 'Réception' }],
          backend: { type: 'local', url: '' },
          whatsapp: { enabled: true, number: '', template: 'Bonjour, je confirme ma présence au mariage de {maries} le {date} à {lieu}.\nNom : {nom}\nNombre de personnes : {nombre}' },
          antispam: { minSeconds: 3, maxPerHour: 3 }
        }),
        thanks: section({ showDate: true, showHeart: true, showInvocation: true })
      },
      intro: {
        enabled: true, style: 'envelope', skipButton: true, simpleOption: true,
        bg: { image: IMG + 'intro-bg.jpg', imageWide: IMG + 'intro-bg-wide.jpg', overlay: 0.35, color: '' },
        envelope: { color: '#f4e8cb', color2: '#e5d2a6', inner: '#0f4a38', border: '#c9a24a', pattern: 'arabesque' },
        seal: { text: 'الله', color: '#0f4a38', ring: '#d4af5a', textColor: '#f0d58a' },
        card: { showPhoto: true, photo: '', color: '#fbf5e6' },
        gatefold: { color: '#f6ecd6', ribbon: '#c9a24a', ribbonStyle: 'satin' },
        decor: true, chime: true, petalsAfter: true
      },
      decor: {
        rosesA: { enabled: true, src: DEC + 'deco-roses-a.png' }, rosesB: { enabled: true, src: DEC + 'deco-roses-b.png' },
        lantern: { enabled: true, src: DEC + 'deco-lantern.png' }, rings: { enabled: true, src: DEC + 'deco-rings.png' },
        quran: { enabled: true, src: DEC + 'deco-quran.png' }
      },
      music: {
        enabled: true, volume: 0.5, loop: true, startOnOpen: true, topButton: true, strip: true,
        intro: { src: AUD + 'nuit-d-orient.mp3', title: 'Nuit d’Orient' },
        main: { src: AUD + 'jardin-de-roses.mp3', title: 'Jardin de roses' },
        chime: AUD + 'chime-ouverture.mp3'
      },
      anim: { petals: true, density: 28, speed: 1, size: 1, sparkles: true, reveal: true, autoLowEnd: true }
    };
  };

  /** Complète une config (ancienne ou partielle) avec les valeurs par défaut manquantes. */
  FP.normalize = function (cfg) {
    var base = FP.defaults.site(), out = U.merge(base, cfg || {});
    // les tableaux fournis remplacent ceux de la base (galerie, ordre…)
    if (cfg && cfg.order) out.order = cfg.order.slice();
    if (cfg && cfg.sections && cfg.sections.gallery && cfg.sections.gallery.items) out.sections.gallery.items = U.clone(cfg.sections.gallery.items);
    if (cfg && cfg.sections && cfg.sections.rsvp && cfg.sections.rsvp.events) out.sections.rsvp.events = U.clone(cfg.sections.rsvp.events);
    FP.textBlocks.forEach(function (d) { if (!out.texts[d.id]) out.texts[d.id] = FP.blankText(d); });
    // couples supplémentaires : toujours 2 emplacements complets
    var ex = (cfg && cfg.couple && Array.isArray(cfg.couple.extra)) ? cfg.couple.extra : null, bx = base.couple.extra;
    out.couple.extra = bx.map(function (b, i) { return U.merge(b, (ex && ex[i]) || (ex ? { enabled: false, groom: { first: '', last: '' }, bride: { first: '', last: '' } } : {})); });
    // anciens titres de partage « figés » (version de démonstration d'origine) → redevenus automatiques
    var OLD = { pageTitle: 'Nouhoum & Fatoumata — Notre mariage', shareTitle: 'Mariage de Nouhoum & Fatoumata', shareDescription: 'Nous avons la joie de vous inviter à notre mariage le jeudi 31 décembre 2026 à Missabougou, Bamako.' };
    Object.keys(OLD).forEach(function (k) { if (out.meta[k] === OLD[k]) out.meta[k] = ''; });
    FP.syncPlural(out);
    return out;
  };

  /* ------------------------------------------------------------------ couples */
  /** Couples affichés (le premier toujours ; les autres s'ils sont activés et ont au moins un prénom). Chaque couple : { ppl:[{f,l},{f,l}], idx } dans l'ordre d'affichage. */
  FP.couples = function (cfg) {
    var c = cfg.couple, list = [{ g: c.groom, b: c.bride, idx: 0 }];
    (c.extra || []).forEach(function (x, i) { if (x && x.enabled !== false && ((x.groom && x.groom.first || '').trim() || (x.bride && x.bride.first || '').trim())) list.push({ g: x.groom || {}, b: x.bride || {}, idx: i + 1 }); });
    return list.map(function (k) {
      var ppl = [{ f: k.g.first || '', l: k.g.last || '' }, { f: k.b.first || '', l: k.b.last || '' }]; if (c.brideFirst) ppl.reverse();
      return { ppl: ppl, idx: k.idx };
    });
  };
  FP.isMulti = function (cfg) { return FP.couples(cfg).length > 1; };
  /** « Nouhoum & Fatoumata » pour chaque couple (liste de textes) */
  FP.coupleLines = function (cfg) {
    return FP.couples(cfg).map(function (k) { return k.ppl.map(function (p) { return p.f; }).filter(Boolean).join(' ' + cfg.couple.separator + ' '); });
  };
  /** Tous les couples sur une ligne : « A & B · C & D · E & F » (titres, image de partage) */
  FP.namesText = function (cfg, joiner) { return FP.coupleLines(cfg).join(joiner == null ? ' · ' : joiner); };
  /** Phrase : « A & B, C & D et E & F » (messages) — un seul couple : « A et B » */
  FP.namesProse = function (cfg) {
    var l = FP.couples(cfg);
    if (l.length === 1) return l[0].ppl.map(function (p) { return p.f; }).filter(Boolean).join(' et ');
    var t = FP.coupleLines(cfg); return t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1];
  };
  /** Titre / partage effectifs : le texte saisi, sinon un texte automatique cohérent avec les noms, la date et le lieu. */
  FP.meta = function (cfg) {
    var m = cfg.meta, multi = FP.isMulti(cfg), pl = cfg.sections.place, where = (pl.address || pl.name || '').trim();
    var dt = cfg.event && cfg.event.date ? U.dateFr(cfg.event.date) : '';
    return {
      pageTitle: m.pageTitle || (FP.namesText(cfg) + ' — ' + (multi ? 'Nos mariages' : 'Notre mariage')),
      shareTitle: m.shareTitle || ((multi ? 'Mariages de ' : 'Mariage de ') + (multi ? FP.namesProse(cfg) : FP.namesText(cfg))),
      shareDescription: m.shareDescription || ('Nous avons la joie de vous inviter à ' + (multi ? 'nos mariages' : 'notre mariage') + (dt ? ' le ' + U.dateFr(cfg.event.date, 'plain') : '') + (where ? ' à ' + where : '') + '.')
    };
  };
  /** Les textes d'origine (non modifiés) passent au pluriel quand plusieurs couples sont affichés, et reviennent au singulier sinon. */
  FP.syncPlural = function (cfg) {
    var multi = FP.isMulti(cfg);
    FP.textBlocks.forEach(function (d) {
      if (!d.tp) return; var b = cfg.texts && cfg.texts[d.id]; if (!b || typeof b.t !== 'string') return;
      if (multi && b.t === d.t) b.t = d.tp; else if (!multi && b.t === d.tp) b.t = d.t;
    });
    return cfg;
  };

  /** Texte effectif d'un bloc (config → défaut). */
  FP.text = function (cfg, id) {
    var b = cfg.texts && cfg.texts[id], d = FP.textBlockById(id);
    if (b && typeof b.t === 'string') return b.t;
    return d && typeof d.t === 'string' ? d.t : '';
  };
  /** Noms affichés : « Nouhoum & Fatoumata » */
  FP.names = function (cfg) {
    var c = cfg.couple; return c.brideFirst ? [c.bride.first, c.groom.first] : [c.groom.first, c.bride.first];   // premier couple seulement (voir FP.couples)
  };
  FP.eventMs = function (cfg) { return U.zonedToUtcMs(cfg.event.date, cfg.event.time, cfg.event.timezone); };

  if (typeof module !== 'undefined' && module.exports) module.exports = FP;
})(typeof window !== 'undefined' ? window : globalThis);
