/* Mes tâches · interface (sans dépendance, sans serveur) */
(() => {
  'use strict';

  // L'app refuse de s'afficher dans le cadre d'un autre site (protection contre le détournement de clics).
  if (window.top !== window.self) { document.documentElement.replaceChildren(); return; }

  /* =========================================================
   * Constantes
   * ======================================================= */

  const COULEURS = {
    // 2.23 : chaque couleur pleine a un sens ; la même en pâle = « en pause ».
    'rouge':    { nom: 'Urgent',                 groupe: 'rouge' },
    'orange':   { nom: 'Important',              groupe: 'orange' },
    'jaune':    { nom: 'À prévoir',              groupe: 'jaune' },
    'vert':     { nom: 'À voir',                 groupe: 'vert' },
    'rouge-p':  { nom: 'Urgent · en pause',      groupe: 'pause' },
    'orange-p': { nom: 'Important · en pause',   groupe: 'pause' },
    'jaune-p':  { nom: 'À prévoir · en pause',   groupe: 'pause' },
    'vert-p':   { nom: 'À voir · en pause',      groupe: 'pause' },
    'blanc':    { nom: 'blanc',         groupe: 'defaut' },
    'gris':     { nom: 'gris',          groupe: 'complete' },
  };
  // Couleurs des projets (2.16) : pour reconnaître, pas pour la priorité.
  for (const c of Noyau.PALETTE_PROJET) COULEURS[c.id] = { nom: c.nom, groupe: 'projet' };
  const FILTRES_COULEUR = [
    { cle: 'toutes', libelle: 'Toutes les couleurs' },
    { cle: 'rouge', libelle: 'Urgent', points: ['rouge'] },
    { cle: 'orange', libelle: 'Important', points: ['orange'] },
    { cle: 'jaune', libelle: 'À prévoir', points: ['jaune'] },
    { cle: 'vert', libelle: 'À voir', points: ['vert'] },
    { cle: 'pause', libelle: 'En pause', points: ['rouge-p', 'orange-p', 'jaune-p', 'vert-p'] },
    { cle: 'defaut', libelle: 'Sans couleur', points: ['blanc'] },
  ];
  const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  const ICONES = {
    poignee: ['M9 6h.01', 'M15 6h.01', 'M9 12h.01', 'M15 12h.01', 'M9 18h.01', 'M15 18h.01'],
    menu: ['M6 12h.01', 'M12 12h.01', 'M18 12h.01'],
    plus: ['M12 5v14', 'M5 12h14'],
    imprimer: ['M6 9V3h12v6', 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2', 'M6 14h12v7H6z'],
    sauvegarde: ['M21 8v13H3V8', 'M1 3h22v5H1z', 'M10 12h4'],
    sortie: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
    calendrier: ['M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'M3 10h18', 'M8 3v4', 'M16 3v4'],
    bas: ['M6 9l6 6 6-6'],
    deplacer: ['M5 12h14', 'M13 6l6 6-6 6', 'M5 5v14'],
    copier: ['M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z', 'M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1'],
    enveloppe: ['M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', 'M3.5 6.5L12 13l8.5-6.5'],
    dossier: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
    document: ['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z', 'M14 3v5h5', 'M9 13h6', 'M9 17h4'],
    etiquette: ['M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z', 'M7 7h.01'],
    loupe: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4.2-4.2'],
    signet: ['M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z'],
    image: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M21 15l-5-5L5 21'],
    gauche: ['M15 18l-6-6 6-6'],
    droite: ['M9 18l6-6-6-6'],
    telecharger: ['M12 3v12', 'M7 10l5 5 5-5', 'M5 21h14'],
    lien: ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
    haut: ['M6 15l6-6 6 6'],
    crayon: ['M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z'],
    note: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z'],
    engrenage: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'],
    tri: ['M7 4v16', 'M3 16l4 4 4-4', 'M14 6h7', 'M14 11h5', 'M14 16h3'],
    gauche: ['M15 6l-6 6 6 6'],
    droite: ['M9 6l6 6-6 6'],
    recurrence: ['M17 2l4 4-4 4', 'M3 11V9a3 3 0 0 1 3-3h15', 'M7 22l-4-4 4-4', 'M21 13v2a3 3 0 0 1-3 3H3'],
    fermer: ['M6 6l12 12', 'M18 6L6 18'],
    annuler: ['M9 14L4 9l5-5', 'M4 9h10a6 6 0 0 1 0 12h-3'],
    coche: ['M5 12l5 5 9-11'],
    telecharger: ['M12 3v12', 'M7 10l5 5 5-5', 'M4 21h16'],
    televerser: ['M12 15V3', 'M7 8l5-5 5 5', 'M4 21h16'],
    oeil: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
    cadenas: ['M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z', 'M8 11V7a4 4 0 0 1 8 0v4'],
    archive: ['M21 8v13H3V8', 'M1 3h22v5H1z', 'M10 12h4'],
    corbeille: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6'],
    cle: ['M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3.1', 'M15 7h.01'],
    compte: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0'],
    nuage: ['M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18H7z'],
    horloge: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
    appareil: ['M4 5h16v11H4z', 'M2 20h20'],
    courriel: ['M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z', 'M3 7l9 6 9-6'],
  };

  /* =========================================================
   * État
   * ======================================================= */

  const S = {
    ouvert: false,
    groupements: Noyau.GROUPEMENTS,
    installation: null,
    distantEnAttente: false,
    compte: { info: null, copies: null, copiesErreur: null, toutesCopies: false },
    vue: 'encours',
    projets: [],
    taches: [],
    couleurs: [],
    compteArchives: 0,
    chargeLe: 0,
    filtre: { groupement: null, couleur: 'toutes', du: null, au: null, projet: null, texte: '' },
    arch: { type: 'finalise', du: null, au: null, groupement: '', couleur: 'toutes', donnees: null, chargement: false },
    sauv: { apercu: null, lu: null, erreur: null, mode: 'fusion', periode: null, envoi: false },
    completesOuverts: true,
    ajoutEnCours: null,
    editionTitre: null,
    edition: 0,
  };

  /* =========================================================
   * Outils DOM
   * ======================================================= */

  const $ = (sel, el = document) => el.querySelector(sel);

  function h(tag, props, ...enfants) {
    const el = document.createElement(tag);
    if (props) {
      for (const [cle, val] of Object.entries(props)) {
        if (val === null || val === undefined || val === false) continue;
        if (cle === 'class') el.className = val;
        else if (cle === 'text') el.textContent = val;
        else if (cle.startsWith('on') && typeof val === 'function') el.addEventListener(cle.slice(2), val);
        else if (cle === 'dataset') Object.assign(el.dataset, val);
        else if (cle in el && typeof val !== 'string') el[cle] = val;
        else el.setAttribute(cle, val === true ? '' : val);
      }
    }
    ajouter(el, enfants);
    return el;
  }

  function ajouter(el, enfants) {
    for (const e of enfants) {
      if (e === null || e === undefined || e === false) continue;
      if (Array.isArray(e)) ajouter(el, e);
      else el.append(e instanceof Node ? e : document.createTextNode(String(e)));
    }
  }

  function icone(nom, taille = 16, epaisseur = 2) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', taille);
    svg.setAttribute('height', taille);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', nom === 'poignee' || nom === 'menu' ? 3.4 : epaisseur);
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    for (const d of ICONES[nom] || []) {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      svg.append(p);
    }
    return svg;
  }

  function points(cles) {
    return h('span', { class: 'points', 'aria-hidden': 'true' },
      cles.map((c) => h('span', { class: 'point fond-couleur', 'data-couleur': c })));
  }

  /* =========================================================
   * Dates
   * ======================================================= */

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const isoComplet = (d) => `${iso(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

  function lireDate(s) {
    if (!s) return null;
    const [j, hr = '00:00:00'] = s.split(' ');
    const [a, m, d] = j.split('-').map(Number);
    const [hh, mm, ss] = hr.split(':').map(Number);
    return new Date(a, m - 1, d, hh || 0, mm || 0, ss || 0);
  }

  const aujourdhui = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const plusJours = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const lundiDe = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const joursEntre = (a, b) => Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);

  const fmtCourt = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'short' });
  const fmtCourtAn = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtLong = new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fmtJourMois = new Intl.DateTimeFormat('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' });

  function dateCourte(d) {
    if (!d) return '';
    return d.getFullYear() === new Date().getFullYear() ? fmtCourt.format(d) : fmtCourtAn.format(d);
  }
  const heure = (d) => `${d.getHours()} h ${pad(d.getMinutes())}`;
  const dateLongue = (d) => `${fmtLong.format(d)} à ${heure(d)}`;

  function plage(du, au) {
    if (!du && !au) return null;
    const a = lireDate(du), b = lireDate(au || du);
    if (iso(a) === iso(b)) return `Le ${fmtCourtAn.format(a)}`;
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
      return `Du ${a.getDate() === 1 ? '1er' : a.getDate()} au ${fmtCourtAn.format(b)}`;
    }
    if (a.getFullYear() === b.getFullYear()) return `Du ${fmtCourt.format(a)} au ${fmtCourtAn.format(b)}`;
    return `Du ${fmtCourtAn.format(a)} au ${fmtCourtAn.format(b)}`;
  }

  /* =========================================================
   * Texte des tâches : gras noté **ainsi**, \* pour une astérisque
   * ======================================================= */

  function decouper(s) {
    const segs = [];
    let gras = false, cur = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '\\' && i + 1 < s.length) { cur += s[++i]; continue; }
      if (c === '*' && s[i + 1] === '*') {
        if (cur) segs.push({ t: cur, b: gras });
        cur = ''; gras = !gras; i++;
        continue;
      }
      cur += c;
    }
    if (cur) segs.push({ t: cur, b: gras });
    return segs;
  }

  function texteBrut(s) { return decouper(s).map((x) => x.t).join(''); }

  function afficherTexte(el, s) {
    el.replaceChildren(...decouper(s).map((x) => (x.b ? h('strong', null, x.t) : document.createTextNode(x.t))));
  }

  function serialiser(el) {
    const segs = [];
    const pousser = (t, b) => {
      if (!t) return;
      const der = segs[segs.length - 1];
      if (der && der.b === b) der.t += t; else segs.push({ t, b });
    };
    const parcourir = (n, gras) => {
      if (n.nodeType === Node.TEXT_NODE) { pousser(n.data, gras); return; }
      if (n.nodeType !== Node.ELEMENT_NODE) return;
      const tag = n.tagName;
      if (tag === 'BR') { pousser(' ', gras); return; }
      const poids = parseInt(n.style && n.style.fontWeight, 10);
      const b = gras || tag === 'B' || tag === 'STRONG' || (poids >= 600) || n.style?.fontWeight === 'bold';
      if ((tag === 'DIV' || tag === 'P') && segs.length) pousser(' ', gras);
      for (const c of n.childNodes) parcourir(c, b);
    };
    for (const c of el.childNodes) parcourir(c, false);
    // Espaces : un seul, et pas d'espace en bordure de gras
    let sortie = '';
    for (const sg of segs) {
      let t = sg.t.replace(/\s+/g, ' ');
      if (!sg.b) { sortie += echapper(t); continue; }
      const debut = t.match(/^\s*/)[0], fin = t.match(/\s*$/)[0];
      const coeur = t.trim();
      sortie += debut + (coeur ? `**${echapper(coeur)}**` : '') + (coeur ? fin : '');
    }
    return sortie.replace(/\s+/g, ' ').trim();
  }
  const echapper = (t) => t.replace(/\\/g, '\\\\').replace(/\*/g, '\\*');

  /* =========================================================
   * API
   * ======================================================= */

  class ErreurReseau extends Error {}

  /** Même interface qu'avant, mais tout se passe dans le navigateur (aucun serveur). */
  async function api(action, { donnees, params } = {}) {
    try { return await Noyau.api(action, { donnees, params }); }
    catch (e) { throw new ErreurReseau(e.message); }
  }

  async function essayer(fn) {
    try { return await fn(); }
    catch (e) {
      if (e.message !== 'Session expirée.') toast(e.message || String(e), { erreur: true });
      return undefined;
    }
  }

  /* =========================================================
   * Messages, confirmations, fenêtres flottantes
   * ======================================================= */

  /* Les messages doivent rester cliquables même par-dessus une fenêtre modale (images, visionneuse) :
     on les place dans la fenêtre ouverte la plus haute, sinon dans la page. */
  let zoneToasts = null;
  function hoteToasts() {
    zoneToasts = zoneToasts || $('#toasts');
    if (!zoneToasts) return null;
    const d = [...document.querySelectorAll('dialog[open]')].pop();
    const hote = d || document.body;
    if (zoneToasts.parentElement !== hote) hote.append(zoneToasts);
    return zoneToasts;
  }
  new MutationObserver(() => {
    if (zoneToasts && (!zoneToasts.isConnected || (zoneToasts.parentElement?.tagName === 'DIALOG' && !zoneToasts.parentElement.open))) hoteToasts();
  }).observe(document.body, { childList: true });

  function toast(message, { annuler, action, erreur = false, duree } = {}) {
    const zone = hoteToasts();
    const bouton = annuler ? { libelle: 'Annuler', fn: annuler } : action;
    const el = h('div', { class: 'toast' + (erreur ? ' erreur' : '') + (bouton ? '' : ' sans-action'), role: erreur ? 'alert' : 'status' },
      h('span', null, message),
      bouton && h('button', { type: 'button', onclick: () => { retirer(); bouton.fn(); } }, bouton.libelle));
    zone.replaceChildren(el);
    const minuterie = setTimeout(retirer, duree || (bouton ? 7000 : 4000));
    function retirer() { clearTimeout(minuterie); el.remove(); }
  }

  function confirmer(titre, message, { ok = 'Confirmer', danger = false } = {}) {
    return new Promise((resoudre) => {
      const dlg = h('dialog', { class: 'confirmer', 'aria-labelledby': 'dlg-titre' },
        h('h2', { id: 'dlg-titre' }, titre),
        h('p', null, message),
        h('div', { class: 'pied-pop' },
          h('button', { type: 'button', class: 'bouton', onclick: () => fermer(false) }, 'Annuler'),
          h('button', { type: 'button', class: 'bouton ' + (danger ? 'bouton-danger' : 'bouton-principal'), onclick: () => fermer(true) }, ok)));
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); fermer(false); });
      document.body.append(dlg);
      dlg.showModal();
      function fermer(v) { dlg.close(); dlg.remove(); resoudre(v); }
    });
  }

  let pop = null;

  function ouvrirPopover(ancre, contenu, { classe = '', aligner = 'droite', titre } = {}) {
    fermerPopover();
    const el = h('div', { class: 'popover ' + classe, role: 'dialog', 'aria-label': titre || null }, contenu);
    document.body.append(el);
    pop = { el, ancre, aligner };
    ancre.setAttribute('aria-expanded', 'true');
    positionner();
    document.addEventListener('keydown', echapPop, true);
    setTimeout(() => {
      document.addEventListener('pointerdown', clicDehors, true);
      window.addEventListener('resize', positionner);
    });
    const premier = el.querySelector('[aria-pressed="true"], [aria-checked="true"], button, input, select');
    if (premier) premier.focus({ preventScroll: true });
    return el;
  }

  function positionner() {
    if (!pop) return;
    const { el, ancre } = pop;
    const r = ancre.getBoundingClientRect();
    const l = el.offsetWidth, ht = el.offsetHeight;
    let gauche = pop.aligner === 'gauche' ? r.left : r.right - l;
    if (el.classList.contains('a-gauche-ancre')) gauche = r.left;
    gauche = Math.max(8, Math.min(gauche, window.innerWidth - l - 8));
    let haut = r.bottom + 8;
    if (haut + ht > window.innerHeight - 8 && r.top - ht - 8 > 8) haut = r.top - ht - 8;
    el.style.left = `${gauche + window.scrollX}px`;
    el.style.top = `${haut + window.scrollY}px`;
  }

  function fermerPopover(rendreFocus = false) {
    if (!pop) return;
    const { el, ancre } = pop;
    pop = null;
    el.remove();
    ancre.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', clicDehors, true);
    document.removeEventListener('keydown', echapPop, true);
    window.removeEventListener('resize', positionner);
    if (rendreFocus && ancre.isConnected) ancre.focus();
  }

  function clicDehors(e) {
    if (pop && !pop.el.contains(e.target) && !pop.ancre.contains(e.target)) fermerPopover();
  }
  function echapPop(e) {
    if (e.key === 'Escape' && pop) { e.stopPropagation(); fermerPopover(true); }
  }

  /* =========================================================
   * Édition sur place (titre de projet, texte de tâche)
   * ======================================================= */

  let editionActive = null;

  function editer(el, { valeur, gras = true, toutSelectionner = false, surValider, surEchap, surVide }) {
    if (editionActive) editionActive.terminer(true);
    S.edition++;
    const origine = valeur;
    el.contentEditable = 'true';
    el.spellcheck = true;
    el.focus();
    const sel = window.getSelection();
    const r = document.createRange();
    r.selectNodeContents(el);
    if (!toutSelectionner) r.collapse(false);
    sel.removeAllRanges();
    sel.addRange(r);

    let fini = false;
    const etat = {
      terminer(valider, viaEntree = false) {
        if (fini) return;
        fini = true;
        editionActive = null;
        S.edition--;
        el.removeEventListener('keydown', touche);
        el.removeEventListener('blur', perte);
        el.removeEventListener('paste', coller);
        el.contentEditable = 'false';
        cacherBarreGras();
        const nouvelle = gras ? serialiser(el) : el.textContent.replace(/\s+/g, ' ').trim();
        if (!valider) {
          if (gras) afficherTexte(el, origine); else el.textContent = origine;
          if (surEchap) surEchap();
          return;
        }
        if (nouvelle === '') {
          if (surVide) { surVide(viaEntree); return; }
          if (gras) afficherTexte(el, origine); else el.textContent = origine;
          return;
        }
        if (gras) afficherTexte(el, nouvelle);
        if (surValider) surValider(nouvelle, nouvelle !== origine, viaEntree);
      },
    };
    editionActive = etat;

    function touche(e) {
      if (e.key === 'Enter') { e.preventDefault(); etat.terminer(true, true); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); etat.terminer(false); }
      else if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        if (gras) document.execCommand('bold');
      } else if ((e.ctrlKey || e.metaKey) && ['i', 'I', 'u', 'U'].includes(e.key)) {
        e.preventDefault();
      }
    }
    function perte() { setTimeout(() => { if (document.activeElement !== el) etat.terminer(true); }, 0); }
    function coller(e) {
      e.preventDefault();
      const texte = (e.clipboardData?.getData('text/plain') || '').replace(/\s+/g, ' ');
      document.execCommand('insertText', false, texte);
    }
    el.addEventListener('keydown', touche);
    el.addEventListener('blur', perte);
    el.addEventListener('paste', coller);
    el.dataset.gras = gras ? '1' : '';
    return etat;
  }

  /* Petit bouton « B » au-dessus d'une sélection (utile au doigt) */
  let barreGras = null;
  function cacherBarreGras() { if (barreGras) { barreGras.remove(); barreGras = null; } }
  document.addEventListener('selectionchange', () => {
    const sel = window.getSelection();
    const el = editionActive && document.activeElement;
    if (!el || el.contentEditable !== 'true' || el.dataset.gras !== '1' || !sel.rangeCount || sel.isCollapsed || !el.contains(sel.anchorNode)) {
      cacherBarreGras();
      return;
    }
    const r = sel.getRangeAt(0).getBoundingClientRect();
    if (!barreGras) {
      barreGras = h('div', { class: 'barre-gras' },
        h('button', { type: 'button', 'aria-label': 'Gras', onpointerdown: (e) => { e.preventDefault(); document.execCommand('bold'); } }, 'B'),
        h('span', null, navigator.platform?.includes('Mac') ? '⌘B' : 'Ctrl+B'));
      document.body.append(barreGras);
    }
    barreGras.style.left = `${Math.max(8, r.left + window.scrollX)}px`;
    barreGras.style.top = `${r.top + window.scrollY - 48}px`;
  });

  /* =========================================================
   * Données
   * ======================================================= */

  async function charger() {
    const d = await api('donnees');
    S.groupements = Noyau.groupements;
    S.onglets = Noyau.onglets;
    if (!S.onglets.includes(S.onglet)) S.onglet = S.onglets[0];
    S.projets = d.projets;
    S.taches = d.taches;
    S.couleurs = d.couleurs;
    S.compteArchives = d.compte_archives;
    S.chargeLe = Date.now();
  }

  const projetPar = (id) => S.projets.find((p) => p.id === id);

  /* ---------- Onglets (2.22) : comme dans Gmail, sous la barre de recherche ---------- */
  S.onglets = Noyau.onglets;
  S.onglet = lirePref('mes-taches-onglet') || S.onglets[0];
  function changerOngletCourant(o) {
    if (!S.onglets.includes(o) || o === S.onglet) return;
    S.onglet = o;
    ecrirePref('mes-taches-onglet', o);
    if (S.filtre.projet && projetPar(S.filtre.projet)?.onglet !== o) S.filtre.projet = null;
  }
  const tachesDe = (pid) => S.taches.filter((t) => t.projet_id === pid).sort((a, b) => a.ordre - b.ordre || (a.cree_le < b.cree_le ? -1 : a.cree_le > b.cree_le ? 1 : 0));

  /** Priorité d'une tâche (urgent, à prévoir, par défaut) : seulement sa propre pastille.
      Depuis 2.16, la couleur du projet sert à le reconnaître, pas à la priorité. */
  const groupeTache = (t) => COULEURS[t.couleur || 'blanc']?.groupe || 'defaut';

  function libelleRecurrence(r) {
    if (!r) return '';
    const n = r.intervalle || 1;
    switch (r.type) {
      case 'jour': return n === 1 ? 'chaque jour' : `tous les ${n} jours`;
      case 'semaine': return n === 1 ? `chaque ${JOURS[r.jour_semaine - 1]}` : `aux ${n} semaines (${JOURS[r.jour_semaine - 1]})`;
      case 'mois': {
        const j = r.jour_mois === 'dernier' ? 'dernier jour' : `le ${r.jour_mois}`;
        return n === 1 ? `chaque mois (${j})` : `tous les ${n} mois (${j})`;
      }
      case 'annee': {
        const j = `${r.jour}${r.jour === 1 ? 'er' : ''} ${MOIS[r.mois - 1]}`;
        return n === 1 ? `chaque année (${j})` : `tous les ${n} ans (${j})`;
      }
      case 'date': return `le ${fmtCourtAn.format(lireDate(r.date))}`;
    }
    return '';
  }

  /* =========================================================
   * Démarrage, coffre, verrouillage
   * ======================================================= */

  async function demarrer() {
    enregistrerServiceWorker();
    Noyau.surChangement(() => Sync.marquerChangement());
    Sync.surStatut(majPuceSync);
    Agenda.surChangement(majAgenda);
    Sync.surDistant(() => { if (S.ouvert) rafraichirDepuisDistant(true); });
    let info;
    try {
      info = await Sync.chargerEtat();
    } catch (e) {
      ecranSecurite(ecranMessage("L'app ne peut pas démarrer", `Le navigateur refuse le stockage local (${e.message}). Es-tu en navigation privée ?`));
      return;
    }
    if (!info.coffreLocal) { afficherAccueil(); return; }
    let repris = false;
    try { repris = await Sync.reprendre(); } catch { repris = false; }
    if (repris) await entrer();
    else afficherDeverrouillage();
  }

  async function entrer() {
    S.ouvert = true;
    $('#app').replaceChildren(h('p', { class: 'chargement' }, 'Chargement…'));
    await charger();
    S.vue = 'encours';
    rendre();
    demarrerVeille();
    // On retire les vieilles images seulement après avoir reçu les changements des autres appareils
    // (une image « conservée » ailleurs ne doit pas être retirée ici).
    Sync.synchroniser().then(() => expirerImages()).catch(() => {});
    Agenda.demarrer().catch(() => {});
  }

  function marque() {
    return h('div', { class: 'marque' },
      h('span', { class: 'barres', 'aria-hidden': 'true' },
        h('span', { class: 'fond-couleur', 'data-couleur': 'rouge' }),
        h('span', { class: 'fond-couleur', 'data-couleur': 'jaune' }),
        h('span', { class: 'fond-couleur', 'data-couleur': 'gris' })),
      'Mes tâches');
  }

  function ecranSecurite(carte) {
    fermerPopover();
    $('#app').replaceChildren(h('div', { class: 'ecran-connexion' }, marque(), carte,
      h('p', { class: 'pied-connexion' }, icone('cadenas', 14), `Chiffré sur ton appareil · version ${Noyau.VERSION_APP}`)));
  }

  function ecranMessage(titre, message) {
    return h('div', { class: 'formulaire' }, h('h1', null, titre), h('p', { class: 'alerte erreur', role: 'alert' }, message),
      h('button', { type: 'button', class: 'bouton', onclick: () => location.reload() }, 'Réessayer'));
  }

  function champMotDePasse(id, libelle, autocomplete) {
    const input = h('input', { id, type: 'password', autocomplete, required: true, spellcheck: 'false' });
    return h('div', { class: 'champ' }, h('label', { for: id }, libelle),
      h('div', { class: 'mdp' }, input,
        h('button', {
          type: 'button', 'aria-label': 'Afficher le mot de passe', 'aria-pressed': 'false',
          onclick: (e) => {
            const montre = input.type === 'password';
            input.type = montre ? 'text' : 'password';
            e.currentTarget.setAttribute('aria-pressed', String(montre));
          },
        }, icone('oeil', 18))));
  }

  /** Bouton qui affiche « … » pendant une opération et réactive ensuite. */
  async function occupe(bouton, texte, fn) {
    const avant = bouton.textContent;
    bouton.disabled = true;
    bouton.textContent = texte;
    try { return await fn(); } finally { if (bouton.isConnected) { bouton.disabled = false; bouton.textContent = avant; } }
  }

  /* ---------- Premier lancement sur cet appareil ---------- */

  function afficherAccueil() {
    const erreur = h('p', { class: 'alerte erreur', role: 'alert', hidden: true });
    const google = Sync.googleConfigure();
    const boutonDrive = h('button', { type: 'button', class: 'bouton bouton-principal' }, icone('nuage', 18), 'Continuer avec Google Drive');
    const boutonLocal = h('button', { type: 'button', class: google ? 'bouton' : 'bouton bouton-principal' }, google ? 'Commencer sans Google Drive' : 'Commencer');

    boutonDrive.addEventListener('click', () => occupe(boutonDrive, 'Connexion à Google…', async () => {
      erreur.hidden = true;
      try {
        await Sync.connecterGoogle();
        const trouve = await Sync.recupererDuDrive();
        if (trouve) afficherDeverrouillage({ nouvelAppareil: true });
        else afficherCreation({ drive: true });
      } catch (e) { erreur.textContent = e.message; erreur.hidden = false; }
    }));
    boutonLocal.addEventListener('click', () => afficherCreation({ drive: false }));

    ecranSecurite(h('div', { class: 'formulaire' },
      h('h1', null, 'Bienvenue'),
      h('p', { class: 'aide' }, 'Tes tâches sont chiffrées avec ton mot de passe avant de quitter cet appareil. Avec Google Drive, tu les retrouves sur ton téléphone, sur un autre ordinateur, et même si cet appareil est perdu.'),
      erreur,
      google && boutonDrive,
      google && h('p', { class: 'aide' }, 'Déjà utilisé ailleurs ? Choisis Google Drive : ton coffre sera retrouvé.'),
      boutonLocal,
      !google && h('p', { class: 'aide' }, 'La synchronisation Google Drive sera disponible dès qu’elle sera configurée. Tu pourras la brancher dans Compte.')));
  }

  function afficherCreation({ drive }) {
    const erreur = h('p', { class: 'alerte erreur', role: 'alert', hidden: true });
    const bouton = h('button', { type: 'submit', class: 'bouton bouton-principal' }, 'Créer mon coffre');
    const form = h('form', { class: 'formulaire', novalidate: true },
      h('h1', null, 'Choisis ton mot de passe'),
      h('p', { class: 'aide' }, "Il chiffre tes tâches. Il n'est envoyé nulle part : personne, pas même Google, ne peut le lire ni le récupérer."),
      erreur,
      champMotDePasse('mdp1', 'Mot de passe (12 caractères ou plus)', 'new-password'),
      champMotDePasse('mdp2', 'Confirmer le mot de passe', 'new-password'),
      h('p', { class: 'aide' }, 'Astuce : quelques mots reliés par des tirets, faciles à retenir pour toi, impossibles à deviner pour les autres.'),
      bouton,
      h('button', { type: 'button', class: 'lien', onclick: () => afficherAccueil() }, 'Retour'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const mdp = $('#mdp1', form).value;
      erreur.hidden = true;
      if (mdp !== $('#mdp2', form).value) { erreur.textContent = 'Les deux mots de passe ne sont pas identiques.'; erreur.hidden = false; return; }
      try { Coffre.verifierMotDePasse(mdp); } catch (err) { erreur.textContent = err.message; erreur.hidden = false; return; }
      occupe(bouton, 'Création du coffre…', async () => {
        try {
          const cle = await Sync.creer(mdp);
          afficherCleRecuperation(cle, () => entrer().then(() => {
            if (drive) toast('Coffre créé et enregistré dans ton Google Drive.');
          }));
        } catch (err) { erreur.textContent = err.message; erreur.hidden = false; }
      });
    });
    ecranSecurite(form);
    $('#mdp1', form).focus();
  }

  function blocCle(cle) {
    const copier = h('button', { type: 'button', class: 'bouton bouton-petit' }, 'Copier');
    copier.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(cle); copier.textContent = 'Copiée'; } catch { copier.textContent = 'Copie impossible'; }
    });
    const telecharger = h('button', { type: 'button', class: 'bouton bouton-petit' }, 'Télécharger (.txt)');
    telecharger.addEventListener('click', () => {
      const texte = `Mes tâches · clé de récupération\r\n\r\n${cle}\r\n\r\nCréée le ${fmtJourMois.format(new Date())}.\r\nElle remplace ton mot de passe en cas d'oubli. Garde-la en lieu sûr, à l'abri des regards.\r\n`;
      const url = URL.createObjectURL(new Blob([texte], { type: 'text/plain;charset=utf-8' }));
      const a = h('a', { href: url, download: 'mes-taches-cle-de-recuperation.txt' });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    });
    return h('div', { class: 'cle-recup' }, h('p', { class: 'cle-texte' }, cle), h('div', { class: 'rangee' }, copier, telecharger));
  }

  function afficherCleRecuperation(cle, suite) {
    const coche = h('input', { type: 'checkbox' });
    const bouton = h('button', { type: 'button', class: 'bouton bouton-principal', disabled: true, onclick: suite }, 'Continuer');
    coche.addEventListener('change', () => { bouton.disabled = !coche.checked; });
    ecranSecurite(h('div', { class: 'formulaire' },
      h('h1', null, 'Ta clé de récupération'),
      h('p', { class: 'aide' }, "Si tu oublies ton mot de passe, cette clé est le seul moyen de retrouver tes tâches. Personne d'autre ne peut t'aider : c'est le prix du chiffrement."),
      blocCle(cle),
      h('p', { class: 'aide' }, 'Range-la dans ton gestionnaire de mots de passe, ou imprime-la et garde-la en lieu sûr. Pas dans ton Drive à côté du coffre.'),
      h('label', { class: 'option' }, coche, "J'ai rangé ma clé de récupération en lieu sûr"),
      bouton));
  }

  function afficherDeverrouillage({ nouvelAppareil = false, raison } = {}) {
    S.ouvert = false;
    const erreur = h('p', { class: 'alerte erreur', role: 'alert', hidden: true });
    const bouton = h('button', { type: 'submit', class: 'bouton bouton-principal' }, 'Déverrouiller');
    const identifiant = h('input', { type: 'text', autocomplete: 'username', value: 'Mes tâches', hidden: true, readonly: true });
    const form = h('form', { class: 'formulaire', novalidate: true },
      h('h1', null, nouvelAppareil ? 'Coffre trouvé dans ton Drive' : 'Mes tâches est verrouillé'),
      nouvelAppareil
        ? h('p', { class: 'aide' }, 'Entre ton mot de passe pour ouvrir tes tâches sur cet appareil.')
        : raison === 'veille' && h('p', { class: 'aide' }, 'Verrouillé après une période sans activité.'),
      identifiant,
      erreur,
      champMotDePasse('mdp', 'Mot de passe', 'current-password'),
      h('button', { type: 'button', class: 'lien', onclick: () => afficherRecuperation() }, 'Mot de passe oublié ?'),
      bouton);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      erreur.hidden = true;
      const mdp = $('#mdp', form).value;
      if (!mdp) return;
      occupe(bouton, 'Ouverture…', async () => {
        try {
          const ok = await Sync.deverrouiller(mdp);
          if (!ok) {
            erreur.textContent = 'Mot de passe incorrect.';
            erreur.hidden = false;
            $('#mdp', form).select();
            return;
          }
          // Profite du clic pour reconnecter Google Drive, si le navigateur le permet encore.
          const etat = Sync.etat();
          if (etat.driveActif && !Sync.jetonValide() && navigator.userActivation?.isActive) {
            Sync.connecterGoogle().then(() => Sync.synchroniser()).catch(() => {});
          }
          await entrer();
        } catch (err) { erreur.textContent = err.message; erreur.hidden = false; }
      });
    });
    ecranSecurite(form);
    $('#mdp', form).focus();
  }

  function afficherRecuperation() {
    const erreur = h('p', { class: 'alerte erreur', role: 'alert', hidden: true });
    const bouton = h('button', { type: 'submit', class: 'bouton bouton-principal' }, 'Changer le mot de passe');
    const cle = h('input', { id: 'cle-recup', type: 'text', class: 'champ-cle', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX' });
    const form = h('form', { class: 'formulaire', novalidate: true },
      h('h1', null, 'Mot de passe oublié'),
      h('p', { class: 'aide' }, 'Entre ta clé de récupération (avec ou sans tirets), puis choisis un nouveau mot de passe.'),
      erreur,
      h('div', { class: 'champ' }, h('label', { for: 'cle-recup' }, 'Clé de récupération'), cle),
      champMotDePasse('nmdp1', 'Nouveau mot de passe (12 caractères ou plus)', 'new-password'),
      champMotDePasse('nmdp2', 'Confirmer le nouveau mot de passe', 'new-password'),
      bouton,
      h('button', { type: 'button', class: 'lien', onclick: () => afficherDeverrouillage() }, 'Retour'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      erreur.hidden = true;
      const mdp = $('#nmdp1', form).value;
      if (mdp !== $('#nmdp2', form).value) { erreur.textContent = 'Les deux mots de passe ne sont pas identiques.'; erreur.hidden = false; return; }
      if (Coffre.normaliserCle(cle.value).length !== 32) { erreur.textContent = 'La clé de récupération compte 32 caractères.'; erreur.hidden = false; return; }
      try { Coffre.verifierMotDePasse(mdp); } catch (err) { erreur.textContent = err.message; erreur.hidden = false; return; }
      occupe(bouton, 'Vérification…', async () => {
        try {
          await Sync.recuperer(cle.value, mdp);
          await entrer();
          toast('Nouveau mot de passe enregistré.');
        } catch (err) { erreur.textContent = err.message; erreur.hidden = false; }
      });
    });
    ecranSecurite(form);
    cle.focus();
  }

  /* ---------- Mise en veille ---------- */

  let derniereActivite = Date.now();
  let minuterieVeille = null;

  function demarrerVeille() {
    derniereActivite = Date.now();
    clearInterval(minuterieVeille);
    minuterieVeille = setInterval(verifierVeille, 10000);
  }

  function activite() {
    if (!S.ouvert) return;
    derniereActivite = Date.now();
    Sync.prolonger().catch(() => {});
  }
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) document.addEventListener(ev, activite, { passive: true, capture: true });

  function verifierVeille() {
    if (!S.ouvert) return;
    const minutes = Number(Noyau.reglages().veille_minutes) || 0;
    if (minutes > 0 && Date.now() - derniereActivite >= minutes * 60000) verrouillerMaintenant('veille');
  }

  async function verrouillerMaintenant(raison) {
    if (editionActive) editionActive.terminer(true);
    fermerPopover();
    document.querySelectorAll('dialog[open]').forEach((d) => { d.close(); d.remove(); });
    S.ouvert = false;
    clearInterval(minuterieVeille);
    S.projets = []; S.taches = []; S.couleurs = []; S.arch.donnees = null; S.compte.info = null;
    Agenda.vider();
    oublierUrlsImages();
    fermerBlocNotes({ silencieux: true }); // le contenu temporaire ne survit pas au verrouillage
    hoteToasts()?.replaceChildren();
    await Sync.verrouiller();
    afficherDeverrouillage({ raison });
  }

  /* ---------- Indicateur d'enregistrement ---------- */

  const TEXTES_SYNC = {
    local: ['Sur cet appareil', 'Google Drive n’est pas branché. Voir Compte.'],
    synchro: ['Enregistrement…', 'Envoi vers Google Drive'],
    attente: ['Enregistrement…', 'Les derniers changements partent vers Google Drive'],
    ok: ['Enregistré', 'Tout est enregistré dans Google Drive'],
    'hors-ligne': ['Hors ligne', 'Les changements sont gardés sur cet appareil et partiront au retour d’Internet.'],
    reconnexion: ['Reconnecter Drive', 'La connexion à Google a expiré. Clique pour la renouveler : tes changements sont gardés en attendant.'],
    erreur: ['Erreur Drive', ''],
  };

  function puceSync() {
    const b = h('button', { type: 'button', class: 'puce-sync', id: 'puce-sync', onclick: clicPuceSync });
    remplirPuce(b, Sync.etat());
    return b;
  }

  function remplirPuce(b, e) {
    const [texte, titre] = TEXTES_SYNC[e.statut] || TEXTES_SYNC.local;
    b.dataset.statut = e.statut;
    b.title = e.statut === 'erreur' ? e.message : e.statut === 'ok' && e.dernierEnvoi ? `${titre} (${heure(new Date(e.dernierEnvoi))})` : titre;
    b.replaceChildren(h('span', { class: 'puce-point', 'aria-hidden': 'true' }), texte);
  }

  function majPuceSync(e) {
    const b = $('#puce-sync');
    if (b) remplirPuce(b, e);
  }

  function clicPuceSync() {
    const e = Sync.etat();
    if (e.statut === 'reconnexion') reconnecterDrive();
    else if (e.statut === 'erreur') toast(e.message, { erreur: true, action: { libelle: 'Compte', fn: () => allerA('compte') } });
    else if (e.statut === 'hors-ligne') Sync.synchroniser().catch(() => {});
    else allerA('compte');
  }

  const reconnecterDrive = () => reconnecterGoogle();

  /** Changements arrivés d'un autre appareil. */
  async function rafraichirDepuisDistant(annoncer = false) {
    if (!S.ouvert) return;
    if (editionActive || pop || document.querySelector('dialog[open]')) { S.distantEnAttente = true; return; }
    S.distantEnAttente = false;
    await essayer(charger);
    if (S.vue === 'archives') await chargerArchives();
    else if (S.vue === 'compte') await chargerCompte();
    else rendre();
    if (annoncer) toast('Mis à jour avec les changements d’un autre appareil.');
  }

  /* ---------- Mises à jour de l'app (service worker) ---------- */

  function enregistrerServiceWorker() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    // Au tout premier chargement, le service worker prend la main sans qu'il faille recharger.
    const avaitUneVersion = Boolean(navigator.serviceWorker.controller);
    let rechargement = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (rechargement || !avaitUneVersion) return;
      rechargement = true;
      location.reload();
    });
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const surveiller = (w) => w && w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) proposerMiseAJour(w);
      });
      if (reg.waiting && navigator.serviceWorker.controller) proposerMiseAJour(reg.waiting);
      reg.addEventListener('updatefound', () => surveiller(reg.installing));
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
  }

  function proposerMiseAJour(travailleur) {
    let b = $('#bandeau-maj');
    if (b) return;
    b = h('div', { id: 'bandeau-maj', class: 'bandeau', role: 'status' },
      h('span', null, 'Une nouvelle version de l’app est prête.'),
      h('button', {
        type: 'button', class: 'bouton bouton-petit',
        onclick: async (e) => {
          e.currentTarget.disabled = true;
          try { await Sync.enregistrerMaintenant(); } catch { /* gardé sur l'appareil */ }
          travailleur.postMessage('activer');
        },
      }, 'Mettre à jour'));
    document.body.append(b);
  }

  /* =========================================================
   * Rendu général
   * ======================================================= */

  function rendre() {
    if (!S.ouvert) return;
    fermerPopover();
    appliquerImpression();
    let page;
    if (S.vue === 'archives') page = vueArchives();
    else if (S.vue === 'compte') page = vueCompte();
    else if (S.vue === 'images') page = vueImages();
    else page = vueEnCours();
    $('#app').replaceChildren(page);
    masquerProjetsNonChoisis(); // si un rendu arrive pendant l'impression, le choix tient (2.21.4)
    apresRendu();
  }

  const apresRenduFile = [];
  function apresRendu() {
    while (apresRenduFile.length) apresRenduFile.shift()();
  }

  function entete(sousLaDate = null) {
    const lundi = lundiDe(new Date());
    const nbEnCours = S.taches.length;
    return h('header', { class: 'entete' },
      h('div', { class: 'entete-haut' },
        h('div', null,
          h('h1', { class: 'titre-app' }, h('img', { class: 'logo', src: 'icone.svg', alt: '', width: '36', height: '36' }), 'Mes tâches'),
          h('p', { class: 'sous-titre' }, `Semaine du ${fmtJourMois.format(lundi)}`, puceSync())),
        sousLaDate,
        h('div', { class: 'actions-entete' },
          h('div', { class: 'groupe-icones', role: 'group', 'aria-label': 'Outils' },
            h('button', { type: 'button', class: 'bouton-outil', id: 'bouton-bloc-notes', 'aria-label': 'Bloc-notes', 'aria-pressed': String(Boolean(blocNotes.el)), title: 'Bloc-notes temporaire (touche N)', onclick: () => basculerBlocNotes() }, icone('note', 17)),
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': 'Imprimer', title: 'Imprimer : choisir les projets (réglages dans Compte)', 'aria-haspopup': 'dialog', onclick: choisirImpression }, icone('imprimer', 17)),
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': 'Compte et réglages', title: 'Compte et réglages', onclick: () => allerA('compte') }, icone('engrenage', 17)),
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': 'Verrouiller', title: 'Verrouiller (le mot de passe sera demandé)', onclick: () => verrouillerMaintenant('manuel') }, icone('cadenas', 17))),
          S.vue === 'encours' && h('button', { type: 'button', class: 'bouton bouton-principal bouton-nouveau', onclick: nouveauProjet }, icone('plus', 16, 2.4), h('span', null, 'Nouveau projet')))),
      h('nav', { class: 'onglets', 'aria-label': 'Vues' },
        h('button', { type: 'button', class: 'onglet', 'aria-current': S.vue === 'encours' ? 'page' : null, onclick: () => allerA('encours') },
          'En cours', h('span', { class: 'compte' }, nbEnCours)),
        h('button', { type: 'button', class: 'onglet', 'aria-current': S.vue === 'archives' ? 'page' : null, onclick: () => allerA('archives') },
          'Archives', h('span', { class: 'compte' }, S.compteArchives)),
        h('button', { type: 'button', class: 'onglet', 'aria-current': S.vue === 'images' ? 'page' : null, onclick: () => allerA('images') },
          icone('image', 15, 2), 'Images', h('span', { class: 'compte' }, nombreImages()))));
  }

  async function allerA(vue) {
    if (editionActive) editionActive.terminer(true);
    S.vue = vue;
    if (vue === 'archives') { rendre(); await chargerArchives(); return; }
    if (vue === 'images') { S.galerie.selection = null; rendre(); window.scrollTo(0, 0); return; }
    if (vue === 'compte') { S.sauv.apercu = null; S.sauv.lu = null; S.sauv.erreur = null; S.compte.info = null; S.compte.copies = null; rendre(); window.scrollTo(0, 0); await chargerCompte(); return; }
    if (Date.now() - S.chargeLe > 60000) await essayer(charger);
    rendre();
    window.scrollTo(0, 0);
  }

  /* =========================================================
   * Vue « En cours »
   * ======================================================= */

  const TRIS = [['manuel', 'Ordre des tuiles'], ['alpha', 'Ordre alphabétique'], ['modif', 'Dernière modification']];
  const triProjets = () => { const t = Noyau.reglages().tri_projets; return TRIS.some(([v]) => v === t) ? t : 'manuel'; };

  /** Dernière activité de chaque projet (lui-même ou ses tâches, cochées comprises), lue en direct dans le modèle. */
  function activiteProjets() {
    const m = Noyau.modele, act = new Map();
    for (const p of Object.values(m.projets)) act.set(p.id, p.maj || 0);
    for (const t of Object.values(m.taches)) act.set(t.projet_id, Math.max(act.get(t.projet_id) || 0, t.maj || 0));
    return act;
  }

  function trier(liste) {
    const tri = triProjets();
    if (tri === 'alpha') return liste.sort((a, b) => a.projet.titre.localeCompare(b.projet.titre, 'fr', { sensitivity: 'base', numeric: true }));
    if (tri === 'modif') {
      S.activite = activiteProjets();
      return liste.sort((a, b) => (S.activite.get(b.projet.id) || 0) - (S.activite.get(a.projet.id) || 0));
    }
    return liste;
  }

  const filtreVide = () => ({ groupement: null, couleur: 'toutes', du: null, au: null, projet: null, texte: '' });

  function filtreActif() {
    const f = S.filtre;
    return Boolean(f.groupement || f.couleur !== 'toutes' || f.du || f.projet || f.texte.trim());
  }

  /** Pour chercher sans tenir compte des accents ni des majuscules. */
  const sansAccents = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /** Projets et tâches visibles selon les filtres. */
  function selection(f = S.filtre, onglet = S.onglet) {
    const du = f.du ? `${f.du} 00:00:00` : null;
    const au = f.du ? `${f.au || f.du} 23:59:59` : null;
    const resultat = [];
    const cherche = sansAccents(f.texte.trim());
    if (f.projet && !S.projets.some((p) => p.id === f.projet)) f.projet = null;
    for (const p of S.projets) {
      if (onglet && p.onglet !== onglet) continue;
      if (f.groupement && p.groupement !== f.groupement) continue;
      if (f.projet && p.id !== f.projet) continue;
      let taches = tachesDe(p.id);
      if (du) taches = taches.filter((t) => t.cree_le >= du && t.cree_le <= au);
      if (f.couleur !== 'toutes') {
        taches = taches.filter((t) => groupeTache(t) === f.couleur);
        if (!taches.length) continue;
      }
      if (du && !taches.length) continue;
      // Recherche : un projet dont le nom correspond garde toutes ses tâches ; sinon, seulement les tâches qui correspondent.
      if (cherche && !sansAccents(p.titre).includes(cherche)) {
        taches = taches.filter((t) => sansAccents(texteBrut(t.texte)).includes(cherche));
        if (!taches.length) continue;
      }
      resultat.push({ projet: p, taches });
    }
    trier(resultat);
    return resultat;
  }

  function vueEnCours() {
    const sel = selection();
    const actifs = sel.filter((x) => x.projet.couleur !== 'gris');
    const completes = sel.filter((x) => x.projet.couleur === 'gris');

    let corps;
    if (!S.projets.some((p) => p.onglet === S.onglet) && !filtreActif()) {
      corps = h('div', { class: 'vide' },
        h('p', null, h('strong', null, S.projets.length ? `Aucun projet dans « ${S.onglet} ».` : 'Aucun projet pour l’instant.')),
        h('p', null, S.projets.length ? 'Crée un projet ici, ou glisse une tuile d’un autre onglet sur celui-ci.' : 'Crée ton premier projet, puis ajoute ses tâches en dessous.'),
        h('button', { type: 'button', class: 'bouton bouton-principal', onclick: nouveauProjet }, icone('plus'), 'Nouveau projet'));
    } else if (!S.projets.length) {
      corps = h('div', { class: 'vide' },
        h('p', null, h('strong', null, 'Aucun projet pour l’instant.')),
        h('p', null, 'Crée ton premier projet, puis ajoute ses tâches en dessous.'),
        h('button', { type: 'button', class: 'bouton bouton-principal', onclick: nouveauProjet }, icone('plus'), 'Nouveau projet'));
    } else if (!actifs.length && !completes.length) {
      corps = h('div', { class: 'vide' },
        h('p', null, 'Rien ne correspond à ces filtres.'),
        h('button', { type: 'button', class: 'bouton', onclick: () => { S.filtre = filtreVide(); rendre(); } }, 'Effacer les filtres'));
    }

    const large = ecranLarge.matches;
    const bloc = h('div', { class: 'blocs-jour' }, blocAujourdhui(large), blocAFaire(large), blocPaiements(large), blocPaye(large));
    const contenu = [
      entete(large ? null : bloc),
      filtresEnCours(),
      barreOnglets(),
      corps || null,
      actifs.length ? h('section', { class: 'tuiles', id: 'tuiles', 'aria-label': 'Projets' }, actifs.map(({ projet, taches }) => tuile(projet, taches))) : null,
      completes.length ? sectionCompletes(completes) : null,
    ];
    if (!large) return h('div', { class: 'page' }, ...contenu);
    return h('div', { class: 'page page-avec-cote' },
      h('aside', { class: 'cote sans-impression', 'aria-label': 'Aujourd’hui et paiements' }, bloc),
      h('div', { class: 'principal' }, ...contenu));
  }

  /* ---------- Bloc « Aujourd'hui » ---------- */

  // À gauche sur grand écran, sous la date sur téléphone et tablette.
  const ecranLarge = window.matchMedia('(min-width: 1100px)');
  ecranLarge.addEventListener?.('change', () => {
    if (S.imprime || window.matchMedia('print').matches) return; // aperçu d'impression : ne rien redessiner (2.21.4)
    if (S.ouvert && S.vue === 'encours' && !editionActive && !pop && !document.querySelector('dialog[open]')) rendre();
  });

  const fmtJourSemaine = new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' });
  const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  function lirePref(cle) { try { return localStorage.getItem(cle); } catch { return null; } }
  function ecrirePref(cle, v) { try { localStorage.setItem(cle, v); } catch { /* préférence non gardée */ } }
  S.ajReplie = lirePref('mes-taches-aujourdhui-replie') === '1';
  S.afReplie = lirePref('mes-taches-afaire-replie') === '1';

  /** Tâches revenues par récurrence aujourd'hui (ou avant, si elles ne sont pas encore cochées). */
  function tachesDuJour() {
    const fin = `${iso(new Date())} 23:59:59`;
    const ordreProjet = new Map(S.projets.map((p, i) => [p.id, i]));
    return S.taches
      .filter((t) => t.occurrence && t.cree_le <= fin && projetPar(t.projet_id) && projetPar(t.projet_id).couleur !== 'gris')
      .sort((a, b) => (a.cree_le < b.cree_le ? -1 : a.cree_le > b.cree_le ? 1 : 0) || ordreProjet.get(a.projet_id) - ordreProjet.get(b.projet_id) || a.ordre - b.ordre);
  }

  const tachesUrgentes = () => {
    const ordre = new Map(S.projets.map((p, i) => [p.id, i]));
    // Bloc Aujourd'hui : seulement les pastilles rouges pleines (2.19.2).
    // 2.22.2 : ordre choisi (glisser) ; une tâche qui devient rouge s'ajoute en haut.
    const choisi = Array.isArray(Noyau.modele.reglages.ordre_urgent) ? Noyau.modele.reglages.ordre_urgent : [];
    const rang = new Map(choisi.map((id, i) => [id, i]));
    return S.taches.filter((t) => t.couleur === 'rouge' && projetPar(t.projet_id) && projetPar(t.projet_id).couleur !== 'gris')
      .sort((a, b) => (rang.has(a.id) ? 1 : 0) - (rang.has(b.id) ? 1 : 0) || (rang.get(a.id) ?? 0) - (rang.get(b.id) ?? 0)
        || ordre.get(a.projet_id) - ordre.get(b.projet_id) || a.ordre - b.ordre);
  };

  function enregistrerOrdreUrgent(ids) {
    const avant = tachesUrgentes().map((t) => t.id);
    if (ids.join() === avant.join()) return;
    Noyau.changerReglages({ ordre_urgent: ids.slice(0, 200) });
    rendre();
  }

  /** Glisser une tâche urgente par sa poignée pour changer sa place dans la liste. */
  function glisserUrgent(e, li) {
    if (e.button !== 0) return;
    e.preventDefault();
    const liste = li.parentElement;
    const y0 = e.clientY;
    let actif = false;
    const bouger = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!actif) {
        if (Math.abs(ev.clientY - y0) < 4) return;
        actif = true;
        li.classList.add('aj-glisse');
        document.body.classList.add('glisse-en-cours');
      }
      ev.preventDefault();
      let avant = null;
      for (const a of liste.querySelectorAll(':scope > li:not(.aj-glisse)')) {
        const r = a.getBoundingClientRect();
        if (ev.clientY < r.top + r.height / 2) { avant = a; break; }
      }
      if (avant) { if (li.nextElementSibling !== avant) liste.insertBefore(li, avant); }
      else if (liste.lastElementChild !== li) liste.append(li);
    };
    const finir = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      document.removeEventListener('pointermove', bouger);
      document.removeEventListener('pointerup', finir);
      document.removeEventListener('pointercancel', finir);
      if (!actif) return;
      li.classList.remove('aj-glisse');
      document.body.classList.remove('glisse-en-cours');
      enregistrerOrdreUrgent([...liste.querySelectorAll(':scope > li[data-id]')].map((x) => x.dataset.id));
    };
    // Écoute sur le document : déplacer l'élément relâcherait la capture du pointeur.
    document.addEventListener('pointermove', bouger);
    document.addEventListener('pointerup', finir);
    document.addEventListener('pointercancel', finir);
  }

  function urgentAuClavier(e, t) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const ids = tachesUrgentes().map((x) => x.id);
    const i = ids.indexOf(t.id), j = e.key === 'ArrowUp' ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    enregistrerOrdreUrgent(ids);
    $(`.aj-liste li[data-id="${CSS.escape(t.id)}"] .aj-prise`)?.focus();
  }

  function resumeAujourdhui() {
    const ag = Agenda.etat();
    const n = { rdv: ag.statut === 'ok' || ag.statut === 'hors-ligne' ? ag.evenements.length : null, urgents: tachesUrgentes().length };
    const morceaux = [];
    if (n.rdv !== null) morceaux.push(`${n.rdv} rendez-vous`);
    morceaux.push(`${n.urgents} urgent${n.urgents > 1 ? 's' : ''}`);
    return morceaux.join(' · ');
  }

  function blocAujourdhui(large) {
    const replie = !large && S.ajReplie;
    const titre = h('div', { class: 'aj-titre' },
      h('h2', null, 'Aujourd’hui'),
      h('span', { class: 'aj-date' }, majuscule(fmtJourSemaine.format(new Date()))));
    const entete = large
      ? h('div', { class: 'aj-entete' }, titre)
      : h('button', {
        type: 'button', class: 'aj-entete aj-bascule', 'aria-expanded': String(!replie), 'aria-controls': 'aj-corps',
        onclick: () => { S.ajReplie = !S.ajReplie; ecrirePref('mes-taches-aujourdhui-replie', S.ajReplie ? '1' : '0'); rendre(); },
      }, titre, replie ? h('span', { class: 'aj-resume', id: 'aj-resume' }, resumeAujourdhui()) : null, icone('bas', 16, 2.2));

    return h('section', { class: 'aujourdhui sans-impression' + (replie ? ' replie' : ''), 'aria-label': 'Aujourd’hui' },
      entete,
      replie ? null : h('div', { class: 'aj-corps', id: 'aj-corps' },
        sectionAgenda(),
        sectionUrgents()));
  }

  function titreSection(nom, texte, ...apres) {
    return h('div', { class: 'aj-section-titre' }, icone(nom, 15, 2.2), h('h3', null, texte), ...apres);
  }

  const heureCourte = (d) => (d.getMinutes() ? heure(d) : `${d.getHours()} h`);

  /** Heure de début seulement (colonne étroite) ; la plage complète est dans l'infobulle. */
  function debutCourt(ev) {
    if (ev.journee) return 'Journée';
    if (ev.debut < aujourdhui()) return ev.fin > plusJours(aujourdhui(), 1) ? 'Journée' : `→ ${heureCourte(ev.fin)}`;
    return heureCourte(ev.debut);
  }

  function plageHoraire(ev) {
    if (ev.journee) return 'Journée';
    const debutJour = aujourdhui(), finJour = plusJours(debutJour, 1);
    if (ev.debut < debutJour && ev.fin > finJour) return 'Journée';
    if (ev.debut < debutJour) return `→ ${heureCourte(ev.fin)}`;
    if (ev.fin > finJour) return `${heureCourte(ev.debut)} →`;
    return `${heureCourte(ev.debut)} – ${heureCourte(ev.fin)}`;
  }

  function sectionAgenda() {
    const ag = Agenda.etat();
    const masquer = h('button', { type: 'button', class: 'aj-lien', title: 'Ne plus afficher Google Agenda sur cet appareil', onclick: () => essayer(() => Agenda.desactiver()) }, 'Masquer');
    const sec = (...enfants) => h('div', { class: 'aj-section', id: 'aj-agenda' }, ...enfants);

    if (ag.statut === 'inactif') {
      if (!Sync.googleConfigure()) return sec(titreSection('calendrier', 'Agenda'), h('p', { class: 'aj-vide' }, 'Google Agenda pourra s’afficher ici une fois Google configuré.'));
      return sec(titreSection('calendrier', 'Agenda'),
        h('p', { class: 'aj-vide' }, 'Affiche ici tes rendez-vous du jour, en lecture seule.'),
        h('button', { type: 'button', class: 'bouton bouton-petit', onclick: (e) => occupe(e.currentTarget, 'Connexion…', () => essayer(() => Agenda.activer())) }, icone('calendrier', 14), 'Afficher mon Google Agenda'));
    }
    if (ag.statut === 'autoriser') {
      return sec(titreSection('calendrier', 'Agenda', masquer),
        h('p', { class: 'aj-vide' }, 'L’accès à Google Agenda n’est pas encore autorisé. Dans la fenêtre Google, coche les deux accès à l’agenda.'),
        h('button', { type: 'button', class: 'bouton bouton-petit', onclick: (e) => occupe(e.currentTarget, 'Connexion…', () => essayer(() => Agenda.activer())) }, 'Autoriser l’accès'));
    }
    if (ag.statut === 'reconnexion') {
      return sec(titreSection('calendrier', 'Agenda', masquer),
        h('p', { class: 'aj-vide' }, 'La connexion à Google a expiré.'),
        h('button', { type: 'button', class: 'bouton bouton-petit', onclick: (e) => occupe(e.currentTarget, 'Connexion…', () => reconnecterGoogle()) }, 'Reconnecter Google'));
    }

    let liste;
    if (ag.statut === 'chargement' && !ag.evenements.length) liste = h('p', { class: 'aj-vide' }, 'Chargement…');
    else if (ag.statut === 'erreur') {
      liste = h('div', null, h('p', { class: 'aj-vide' }, ag.message),
        h('button', { type: 'button', class: 'bouton bouton-petit', onclick: () => Agenda.charger({ force: true }) }, 'Réessayer'));
    } else if (!ag.evenements.length) {
      liste = h('p', { class: 'aj-vide' }, ag.statut === 'hors-ligne' ? 'Hors ligne : l’agenda s’affichera au retour d’Internet.' : 'Aucun rendez-vous aujourd’hui.');
    } else {
      const maintenant = new Date();
      liste = h('ul', { class: 'aj-liste aj-evenements' }, ag.evenements.map((ev) => {
        const passe = !ev.journee && ev.fin <= maintenant;
        const enCours = !ev.journee && ev.debut <= maintenant && ev.fin > maintenant;
        const nom = ev.lien
          ? h('a', { href: ev.lien, target: '_blank', rel: 'noopener noreferrer', class: 'aj-ev-titre' }, ev.titre)
          : h('span', { class: 'aj-ev-titre' }, ev.titre);
        // Couleur de l'agenda posée par le CSSOM : la politique de sécurité refuse les attributs style.
        const barre = h('span', { class: 'aj-ev-barre', 'aria-hidden': 'true' });
        if (/^#[0-9a-f]{3,8}$/i.test(ev.couleur || '')) barre.style.background = ev.couleur;
        return h('li', { class: 'aj-ev' + (passe ? ' passe' : '') + (enCours ? ' en-cours' : '') },
          barre,
          h('span', { class: 'aj-ev-heure', title: plageHoraire(ev) }, debutCourt(ev), debutCourt(ev) !== plageHoraire(ev) ? h('span', { class: 'visuellement-cache' }, ` (${plageHoraire(ev)})`) : null),
          h('span', { class: 'aj-ev-texte' }, nom,
            (ev.lieu || ev.agenda) ? h('span', { class: 'aj-ev-detail' }, [ev.lieu, ev.agenda].filter(Boolean).join(' · ')) : null,
            enCours ? h('span', { class: 'visuellement-cache' }, ' (en cours)') : null));
      }));
    }
    return sec(titreSection('calendrier', 'Agenda',
      ag.statut === 'hors-ligne' && ag.evenements.length ? h('span', { class: 'aj-note' }, 'hors ligne') : null, masquer), liste);
  }

  /* ---------- Bloc « À faire » (tâches répétées), sous « Aujourd'hui » (2.20.0) ---------- */

  function blocAFaire(large) {
    const liste = tachesDuJour();
    const today = iso(new Date());
    const replie = !large && S.afReplie;
    const titre = h('div', { class: 'aj-titre' }, h('h2', null, 'À faire'),
      h('span', { class: 'aj-date' }, liste.length ? `${liste.length} tâche${liste.length > 1 ? 's' : ''} répétée${liste.length > 1 ? 's' : ''}` : 'Tâches répétées'));
    const entete = large
      ? h('div', { class: 'aj-entete' }, titre)
      : h('button', {
        type: 'button', class: 'aj-entete aj-bascule', 'aria-expanded': String(!replie),
        onclick: () => { S.afReplie = !S.afReplie; ecrirePref('mes-taches-afaire-replie', S.afReplie ? '1' : '0'); rendre(); },
      }, titre, icone('bas', 16, 2.2));
    const corps = h('div', { class: 'aj-section' },
      liste.length
        ? h('ul', { class: 'aj-liste' }, liste.map((t) => {
          const p = projetPar(t.projet_id);
          const texte = h('span', { class: 'aj-tache-texte' });
          afficherTexte(texte, t.texte);
          const jour = t.cree_le.slice(0, 10);
          const li = h('li', { class: 'tache aj-tache' },
            h('input', { type: 'checkbox', 'aria-label': `Archiver : ${texteBrut(t.texte)}`, onchange: (e) => finaliser(t, li, e.currentTarget) }),
            h('span', { class: 'aj-tache-corps' }, texte,
              h('button', { type: 'button', class: 'aj-tache-projet', onclick: () => allerAuProjet(p.id) },
                p.titre, jour < today ? ` · depuis le ${fmtCourt.format(lireDate(t.cree_le))}` : '')));
          return li;
        }))
        : h('p', { class: 'aj-vide' }, 'Aucune tâche répétée pour aujourd’hui.'));
    return h('section', { class: 'aujourdhui a-faire sans-impression' + (replie ? ' replie' : ''), 'aria-label': 'À faire' },
      entete,
      replie ? null : h('div', { class: 'aj-corps' }, corps));
  }

  function sectionUrgents() {
    const taches = tachesUrgentes();
    return h('div', { class: 'aj-section' },
      titreSection('horloge', 'Urgent'),
      taches.length
        ? h('ul', { class: 'aj-liste' }, taches.map((t) => {
          const p = projetPar(t.projet_id);
          const texte = h('span', { class: 'aj-urgent-titre aj-urgent-tache' });
          afficherTexte(texte, t.texte);
          const n = t.couleur_depuis ? joursEntre(lireDate(t.couleur_depuis), new Date()) : 0;
          const prise = h('button', {
            type: 'button', class: 'aj-prise', title: 'Glisser pour changer l’ordre (ou flèches ↑ ↓)',
            'aria-label': `Déplacer « ${texteBrut(t.texte).slice(0, 40)} » dans la liste (flèches haut et bas)`,
            onkeydown: (e) => urgentAuClavier(e, t),
          }, icone('poignee', 12));
          const li = h('li', { class: 'aj-urgent-ligne', 'data-id': t.id }, prise, h('button', { type: 'button', class: 'aj-urgent', onclick: () => allerAuProjet(p.id, t.id) },
            h('span', { class: 'aj-pastille aj-pastille-tache fond-couleur', 'data-couleur': t.couleur, 'aria-hidden': 'true' }),
            h('span', { class: 'aj-urgent-texte' }, texte, h('span', { class: 'aj-urgent-projet' }, p.titre)),
            h('span', { class: 'aj-urgent-detail' }, n <= 0 ? 'aujourd’hui' : `depuis ${n} j`)));
          prise.addEventListener('pointerdown', (e) => glisserUrgent(e, li));
          return li;
        }))
        : h('p', { class: 'aj-vide' }, 'Aucune tâche rouge.'));
  }

  /* ---------- Bloc « Paiements à venir » (taxes) ---------- */

  const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  S.payReplie = lirePref('mes-taches-paiements-replie') === '1';

  function libelleEcheance(ec) {
    const j = ec.jour === 'dernier' ? null : ec.jour === 1 ? '1er' : String(ec.jour);
    if (ec.mois.length === 12) return j ? `le ${j} de chaque mois` : 'le dernier jour de chaque mois';
    const mois = ec.mois.map((m) => MOIS_COURTS[m - 1]).join(', ');
    return j ? `le ${j} ${mois}` : `dernier jour : ${mois}`;
  }

  function echeancesAffichees() {
    const auj = iso(new Date());
    const toutes = Noyau.echeancesAVenir(auj);
    const retard = toutes.filter((x) => x.date < auj);
    const avenir = toutes.filter((x) => x.date >= auj);
    const proches = avenir.filter((x) => joursEntre(lireDate(auj), lireDate(x.date)) <= 45);
    return [...retard, ...(proches.length >= 3 ? proches : avenir.slice(0, 3))];
  }

  function blocPaiements(large) {
    const m = Noyau.modele;
    const nb = Object.keys(m.echeances || {}).length;
    const initialise = nb > 0 || m.reglages.echeances_init;
    const liste = initialise ? echeancesAffichees() : [];
    const auj = iso(new Date());
    const enRetard = liste.filter((x) => x.date < auj).length;
    const replie = !large && S.payReplie;
    const liens = LIENS_FINANCES.map((l) => ({ ...l, url: /^https:\/\//.test(m.reglages[l.cle] || '') ? m.reglages[l.cle] : null })).filter((l) => l.url);

    const titre = h('div', { class: 'aj-titre' }, h('h2', null, 'Paiements à venir'),
      h('span', { class: 'aj-date' }, enRetard ? `${enRetard} en retard` : liste.length ? `Prochain : ${fmtCourt.format(lireDate(liste[0].date))}` : 'Taxes et remises'));
    const entete = large
      ? h('div', { class: 'aj-entete' }, titre, h('button', { type: 'button', class: 'aj-lien', onclick: () => allerACarte('carte-paiements') }, 'Modifier'))
      : h('button', {
        type: 'button', class: 'aj-entete aj-bascule', 'aria-expanded': String(!replie),
        onclick: () => { S.payReplie = !S.payReplie; ecrirePref('mes-taches-paiements-replie', S.payReplie ? '1' : '0'); rendre(); },
      }, titre, icone('bas', 16, 2.2));

    let corps;
    if (!initialise) {
      corps = h('div', { class: 'aj-section' },
        h('p', { class: 'aj-vide' }, 'Garde l’œil sur tes remises : DAS, TPS/TVQ, CNESST, Registre des entreprises…'),
        h('div', { class: 'pay-actions' },
          h('button', { type: 'button', class: 'bouton bouton-petit', onclick: async () => { await essayer(() => api('echeances_defaut', { methode: 'POST' })); rendre(); } }, 'Utiliser le calendrier habituel'),
          h('button', { type: 'button', class: 'aj-lien', onclick: () => allerACarte('carte-paiements') }, 'Créer ma liste')));
    } else if (!liste.length) {
      corps = h('div', { class: 'aj-section' }, h('p', { class: 'aj-vide' }, 'Aucun paiement prévu.'));
    } else {
      corps = h('div', { class: 'aj-section' }, h('ul', { class: 'aj-liste' }, liste.map((x) => {
        const d = lireDate(x.date);
        const n = joursEntre(lireDate(auj), d);
        const quand = n < 0 ? `en retard de ${-n} j` : n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} j`;
        const li = h('li', { class: 'tache pay' + (n < 0 ? ' en-retard' : n <= 7 ? ' bientot' : '') },
          h('input', { type: 'checkbox', 'aria-label': `Payé : ${x.nom}, ${fmtCourt.format(d)}`, title: 'Cocher quand c’est payé', onchange: (e) => payer(x, li, e.currentTarget) }),
          h('span', { class: 'pay-date' }, h('strong', null, fmtCourt.format(d)), h('span', null, quand)),
          h('span', { class: 'pay-texte' }, x.nom, x.note ? h('span', { class: 'aj-tache-projet' }, x.note) : null));
        return li;
      })));
    }
    return h('section', { class: 'aujourdhui paiements sans-impression' + (replie ? ' replie' : ''), 'aria-label': 'Paiements à venir' },
      entete,
      replie ? null : h('div', { class: 'aj-corps' }, corps,
        (liens.length || !large) ? h('div', { class: 'aj-section pay-pied' },
          liens.length ? h('div', { class: 'pay-liens' }, liens.map((l) => h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer', class: 'aj-lien pay-lien' }, `${l.court} ↗`))) : null,
          !large ? h('button', { type: 'button', class: 'aj-lien', onclick: () => allerACarte('carte-paiements') }, 'Modifier la liste') : null) : null));
  }

  /** Liens vers tes fichiers, au bas du bloc « Paiements à venir » (gardés chiffrés dans les réglages). */
  const LIENS_FINANCES = [
    { cle: 'lien_comptes', court: 'État de comptes', libelle: 'Lien vers ton état de comptes' },
    { cle: 'lien_retard', court: 'Comptes en retard', libelle: 'Lien vers tes comptes en retard' },
    { cle: 'lien_travaux', court: 'Travaux en cours', libelle: 'Lien vers tes travaux en cours' },
  ];

  /* ---------- Bloc « Prochaine paye » ---------- */

  const fmtJourCourt = new Intl.DateTimeFormat('fr-CA', { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtJourSemaineSeul = new Intl.DateTimeFormat('fr-CA', { weekday: 'long' });
  const PAYE_HABITUELLE = { intervalle: 2, depart: '2026-11-19', fin_periode: 5 };
  S.payeReplie = lirePref('mes-taches-paye-replie') === '1';

  function reglagePaye() {
    const p = Noyau.reglages().paye;
    if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(p.depart || '')) return null;
    return { intervalle: Math.min(8, Math.max(1, Number(p.intervalle) || 2)), depart: p.depart, fin_periode: Math.min(30, Math.max(0, Number(p.fin_periode) || 0)) };
  }

  /** Prochaines dates de paye (aujourd'hui compris). */
  function prochainesPayes(reglage, n = 2, apartir = aujourdhui()) {
    const pas = 7 * reglage.intervalle;
    const depart = lireDate(reglage.depart);
    let k = Math.max(0, Math.ceil(joursEntre(depart, apartir) / pas));
    const res = [];
    while (res.length < n) { res.push(plusJours(depart, k * pas)); k++; }
    return res;
  }

  function periodePaye(reglage, d) {
    const fin = plusJours(d, -reglage.fin_periode);
    const debut = plusJours(fin, -(7 * reglage.intervalle - 1));
    const jr = (x) => (x.getDate() === 1 ? '1er' : String(x.getDate()));
    return debut.getMonth() === fin.getMonth()
      ? `du ${jr(debut)} au ${jr(fin)} ${MOIS_COURTS[fin.getMonth()]}`
      : `du ${jr(debut)} ${MOIS_COURTS[debut.getMonth()]} au ${jr(fin)} ${MOIS_COURTS[fin.getMonth()]}`;
  }

  const relatif = (d) => { const n = joursEntre(aujourdhui(), d); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} j`; };

  function blocPaye(large) {
    const reglage = reglagePaye();
    const replie = !large && S.payeReplie;
    const [prochaine, suivante] = reglage ? prochainesPayes(reglage) : [];
    const titre = h('div', { class: 'aj-titre' }, h('h2', null, 'Prochaine paye'),
      h('span', { class: 'aj-date' }, !reglage ? 'Non configurée'
        : (large || !replie) ? `${reglage.intervalle === 1 ? 'Chaque semaine' : `Aux ${reglage.intervalle} semaines`}, le ${fmtJourSemaineSeul.format(lireDate(reglage.depart))}`
          : `${majuscule(fmtJourCourt.format(prochaine))} · ${relatif(prochaine)}`));
    const entete = large
      ? h('div', { class: 'aj-entete' }, titre, h('button', { type: 'button', class: 'aj-lien', onclick: () => allerACarte('carte-paye') }, 'Modifier'))
      : h('button', {
        type: 'button', class: 'aj-entete aj-bascule', 'aria-expanded': String(!replie),
        onclick: () => { S.payeReplie = !S.payeReplie; ecrirePref('mes-taches-paye-replie', S.payeReplie ? '1' : '0'); rendre(); },
      }, titre, icone('bas', 16, 2.2));

    let corps;
    if (!reglage) {
      corps = h('div', { class: 'aj-section' },
        h('p', { class: 'aj-vide' }, 'D’après ton fichier : aux 2 semaines, le jeudi, 5 jours après la fin de la période.'),
        h('div', { class: 'pay-actions' },
          h('button', { type: 'button', class: 'bouton bouton-petit', onclick: () => { Noyau.changerReglages({ paye: { ...PAYE_HABITUELLE } }); rendre(); } }, 'Utiliser ce calendrier'),
          h('button', { type: 'button', class: 'aj-lien', onclick: () => allerACarte('carte-paye') }, 'Autre fréquence')));
    } else {
      const n = joursEntre(aujourdhui(), prochaine);
      corps = h('div', { class: 'aj-section paye-corps' },
        h('div', { class: 'paye-grande' + (n <= 2 ? ' bientot' : '') },
          h('strong', null, majuscule(fmtJourCourt.format(prochaine))),
          h('span', null, relatif(prochaine))),
        h('p', { class: 'paye-detail' }, `Période ${periodePaye(reglage, prochaine)}`),
        h('p', { class: 'paye-detail paye-suivante' }, `Suivante : ${fmtJourCourt.format(suivante)} (période ${periodePaye(reglage, suivante)})`),
        !large ? h('button', { type: 'button', class: 'aj-lien', onclick: () => allerACarte('carte-paye') }, 'Modifier') : null);
    }
    return h('section', { class: 'aujourdhui bloc-paye sans-impression' + (replie ? ' replie' : ''), 'aria-label': 'Prochaine paye' },
      entete, replie ? null : h('div', { class: 'aj-corps' }, corps));
  }

  function cartePaye() {
    const r = reglagePaye();
    const v = r || PAYE_HABITUELLE;
    const freq = h('select', { id: 'paye-freq', class: 'select' }, [[1, 'Chaque semaine'], [2, 'Aux 2 semaines'], [3, 'Aux 3 semaines'], [4, 'Aux 4 semaines']].map(([n, l]) => h('option', { value: String(n), selected: n === v.intervalle }, l)));
    const depart = h('input', { id: 'paye-date', type: 'date', value: v.depart });
    const fin = h('select', { id: 'paye-fin', class: 'select' }, Array.from({ length: 15 }, (_, i) => h('option', { value: String(i), selected: i === v.fin_periode }, i === 0 ? 'Le jour même' : `${i} jour${i > 1 ? 's' : ''} avant la paye`)));
    const enregistrer = () => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(depart.value)) { toast('Choisis une date de paye.', { erreur: true }); return; }
      Noyau.changerReglages({ paye: { intervalle: Number(freq.value), depart: depart.value, fin_periode: Number(fin.value) } });
      rendre();
      const [p1] = prochainesPayes(reglagePaye());
      toast(`Prochaine paye : ${fmtJourCourt.format(p1)}`);
    };
    const apercu = r ? prochainesPayes(r, 4).map((d) => fmtJourCourt.format(d)).join(' · ') : null;
    return h('section', { class: 'carte', id: 'carte-paye', 'aria-labelledby': 't-paye' },
      h('h2', { id: 't-paye' }, h('span', { class: 'pastille-icone' }, icone('horloge', 18)), 'Paye'),
      h('p', { class: 'aide' }, 'Une date de paye connue suffit : l’app calcule les suivantes. Le jour de la semaine est celui de cette date.'),
      h('div', { class: 'impression-grille' },
        h('div', { class: 'champ' }, h('label', { for: 'paye-freq' }, 'Fréquence'), freq),
        h('div', { class: 'champ' }, h('label', { for: 'paye-date' }, 'Une date de paye'), depart),
        h('div', { class: 'champ' }, h('label', { for: 'paye-fin' }, 'Fin de la période payée'), fin)),
      apercu ? h('p', { class: 'aide' }, h('strong', null, 'Prochaines : '), apercu) : null,
      h('div', { class: 'pay-actions' },
        h('button', { type: 'button', class: 'bouton bouton-principal', onclick: enregistrer }, 'Enregistrer'),
        r ? h('button', { type: 'button', class: 'bouton bouton-texte', onclick: () => { Noyau.changerReglages({ paye: null }); rendre(); } }, 'Retirer le bloc') : null));
  }

  async function payer(x, li, caseACocher) {
    li.classList.add('faite');
    caseACocher.disabled = true;
    const r = await essayer(() => api('echeance_payer', { methode: 'POST', donnees: { id: x.id, date: x.date } }));
    if (!r) { li.classList.remove('faite'); caseACocher.checked = false; caseACocher.disabled = false; return; }
    setTimeout(() => { if (!editionActive && !pop) rendre(); }, 450);
    toast(`Payé : ${x.nom} (${fmtCourt.format(lireDate(x.date))})`, {
      annuler: async () => { await essayer(() => api('echeance_payer', { methode: 'POST', donnees: { id: x.id, date: x.date, paye: false } })); rendre(); },
    });
  }

  async function allerACarte(id) {
    await allerA('compte');
    const el = document.getElementById(id);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  /* ---------- Compte : groupements (2.11) ---------- */

  S.grp = { renommer: null };

  async function actionGroupements(action, donnees, message) {
    const r = await essayer(() => api(action, { methode: 'POST', donnees }));
    if (!r) return false;
    S.groupements = Noyau.groupements;
    await essayer(charger);
    if (S.filtre.groupement && !S.groupements.includes(S.filtre.groupement)) S.filtre.groupement = null;
    rendre();
    if (message) toast(message);
    return true;
  }

  function carteGroupements() {
    const compte = new Map();
    for (const p of Object.values(Noyau.modele.projets)) compte.set(p.groupement, (compte.get(p.groupement) || 0) + 1);
    const noms = Noyau.groupements;
    const ajout = h('input', { id: 'grp-nouveau', type: 'text', class: 'champ-petit', placeholder: 'Nouveau groupement', maxlength: '40', autocomplete: 'off', 'aria-label': 'Nom du nouveau groupement' });
    const ajouterGrp = async () => { if (await actionGroupements('groupement_ajouter', { nom: ajout.value }, `Groupement « ${ajout.value.trim()} » ajouté`)) $('#grp-nouveau')?.focus(); };
    ajout.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ajouterGrp(); } });

    const deplacer = (i, d) => {
      const l = noms.slice();
      const [g] = l.splice(i, 1);
      l.splice(i + d, 0, g);
      actionGroupements('groupements_ordonner', { liste: l });
    };

    return h('section', { class: 'carte', id: 'carte-groupements', 'aria-labelledby': 't-groupements' },
      h('h2', { id: 't-groupements' }, h('span', { class: 'pastille-icone' }, icone('menu', 18)), 'Groupements'),
      h('p', { class: 'aide' }, 'L’ordre choisi ici est celui des menus. Renommer un groupement renomme celui de ses projets ; en retirer un demande où déplacer ses projets.'),
      h('ul', { class: 'liste-groupements' }, noms.map((g, i) => {
        const n = compte.get(g) || 0;
        if (S.grp.renommer === g) {
          const champ = h('input', { type: 'text', class: 'champ-petit', value: g, maxlength: '40', 'aria-label': `Nouveau nom pour ${g}` });
          const valider = () => { S.grp.renommer = null; if (champ.value.trim() && champ.value.trim() !== g) actionGroupements('groupement_renommer', { ancien: g, nouveau: champ.value }, 'Groupement renommé'); else rendre(); };
          champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); valider(); } if (e.key === 'Escape') { e.stopPropagation(); S.grp.renommer = null; rendre(); } });
          apresRenduFile.push(() => { champ.focus(); champ.select(); });
          return h('li', { class: 'groupement en-edition' }, champ,
            h('button', { type: 'button', class: 'bouton bouton-principal bouton-petit', onclick: valider }, 'OK'),
            h('button', { type: 'button', class: 'bouton bouton-texte bouton-petit', onclick: () => { S.grp.renommer = null; rendre(); } }, 'Annuler'));
        }
        return h('li', { class: 'groupement' },
          h('span', { class: 'groupement-nom' }, g),
          h('span', { class: 'menu-compte', title: `${n} projet${n > 1 ? 's' : ''}` }, `${n} projet${n > 1 ? 's' : ''}`),
          h('span', { class: 'groupement-actions' },
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': `Monter ${g}`, title: 'Monter', disabled: i === 0, onclick: () => deplacer(i, -1) }, icone('haut', 15, 2.2)),
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': `Descendre ${g}`, title: 'Descendre', disabled: i === noms.length - 1, onclick: () => deplacer(i, 1) }, icone('bas', 15, 2.2)),
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': `Renommer ${g}`, title: 'Renommer', onclick: () => { S.grp.renommer = g; rendre(); } }, icone('crayon', 15, 2)),
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': `Retirer ${g}`, title: 'Retirer', disabled: noms.length <= 1, onclick: () => retirerGroupement(g, n) }, icone('corbeille', 15, 2))));
      })),
      h('div', { class: 'pay-actions' }, ajout, h('button', { type: 'button', class: 'bouton bouton-petit', onclick: ajouterGrp }, icone('plus', 14, 2.4), 'Ajouter')));
  }

  async function retirerGroupement(g, n) {
    if (!n) {
      const ok = await confirmer(`Retirer « ${g} » ?`, 'Aucun projet n’utilise ce groupement.', { ok: 'Retirer', danger: true });
      if (ok) actionGroupements('groupement_supprimer', { nom: g }, `Groupement « ${g} » retiré`);
      return;
    }
    const autres = Noyau.groupements.filter((x) => x !== g);
    const vers = await choisir(`Retirer « ${g} » ?`, `${n} projet${n > 1 ? 's' : ''} (archivés compris) ${n > 1 ? 'utilisent' : 'utilise'} ce groupement. Où ${n > 1 ? 'les' : 'le'} déplacer ?`,
      autres.map((x) => ({ valeur: x, libelle: `Vers « ${x} »` })));
    if (vers) actionGroupements('groupement_supprimer', { nom: g, vers }, `« ${g} » retiré ; projets déplacés vers « ${vers} »`);
  }

  /* ---------- Compte : liste des paiements ---------- */

  S.ech = { edition: null };

  function carteEcheances() {
    const m = Noyau.modele;
    const liste = Object.values(m.echeances || {}).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
    const manquants = ['def-das-ca', 'def-das-qc', 'def-tps-tvq', 'def-registre', 'def-cnesst'].some((id) => !m.echeances?.[id]);
    const ed = S.ech.edition;

    const champsLiens = LIENS_FINANCES.map((l) => {
      const id = 'lien-' + l.cle.replace('lien_', '');
      const champ = h('input', { id, type: 'url', inputmode: 'url', placeholder: 'https://docs.google.com/spreadsheets/…', value: m.reglages[l.cle] || '', autocomplete: 'off', spellcheck: 'false' });
      champ.addEventListener('change', () => {
        const v = champ.value.trim();
        if (v && !/^https:\/\//.test(v)) { toast('Le lien doit commencer par https://', { erreur: true }); return; }
        Noyau.changerReglages({ [l.cle]: v });
        toast(v ? `${l.court} : lien enregistré.` : `${l.court} : lien retiré.`);
      });
      return h('div', { class: 'champ' }, h('label', { for: id }, `${l.libelle} (facultatif)`), champ);
    });

    return h('section', { class: 'carte', id: 'carte-paiements', 'aria-labelledby': 't-paiements' },
      h('h2', { id: 't-paiements' }, h('span', { class: 'pastille-icone' }, icone('calendrier', 18)), 'Paiements de taxes'),
      h('p', { class: 'aide' }, 'Ces échéances reviennent chaque année aux mois choisis. Le bloc « Paiements à venir » montre les prochaines ; coche-les quand c’est payé.'),
      liste.length
        ? h('ul', { class: 'liste-echeances' }, liste.map((ec) => ed === ec.id ? h('li', null, formulaireEcheance(ec)) : h('li', { class: 'echeance' },
          h('div', { class: 'echeance-texte' }, h('strong', null, ec.nom), h('span', null, libelleEcheance(ec) + (ec.note ? ` · ${ec.note}` : ''))),
          h('button', { type: 'button', class: 'bouton bouton-petit', onclick: () => { S.ech.edition = ec.id; rendre(); } }, 'Modifier'),
          h('button', { type: 'button', class: 'bouton bouton-petit bouton-texte', 'aria-label': `Supprimer ${ec.nom}`, title: 'Supprimer', onclick: () => supprimerEcheance(ec) }, icone('corbeille', 16)))))
        : h('p', { class: 'aj-vide' }, 'Aucun paiement pour l’instant.'),
      ed === 'nouveau' ? formulaireEcheance(null) : h('div', { class: 'pay-actions' },
        h('button', { type: 'button', class: 'bouton', onclick: () => { S.ech.edition = 'nouveau'; rendre(); } }, icone('plus', 16), 'Ajouter un paiement'),
        manquants && h('button', { type: 'button', class: 'bouton bouton-texte', onclick: async () => { await essayer(() => api('echeances_defaut', { methode: 'POST' })); rendre(); } }, 'Ajouter le calendrier habituel')),
      ...champsLiens,
      h('p', { class: 'aide' }, 'Ces liens s’affichent au bas du bloc « Paiements à venir » pour ouvrir tes fichiers d’un clic. Ils sont gardés chiffrés, comme tes tâches.'));
  }

  function formulaireEcheance(ec) {
    const choisis = new Set(ec ? ec.mois : []);
    const nom = h('input', { id: 'ech-nom', type: 'text', value: ec?.nom || '', placeholder: 'ex. Acompte d’impôt', maxlength: '120', autocomplete: 'off' });
    const note = h('input', { id: 'ech-note', type: 'text', value: ec?.note || '', placeholder: 'ex. via Revenu Québec', maxlength: '200', autocomplete: 'off' });
    const jour = h('select', { id: 'ech-jour', class: 'select' },
      Array.from({ length: 31 }, (_, i) => h('option', { value: String(i + 1), selected: ec ? ec.jour === i + 1 : i === 14 }, `${i + 1 === 1 ? '1er' : i + 1}`)),
      h('option', { value: 'dernier', selected: ec?.jour === 'dernier' }, 'Dernier jour du mois'));
    const puces = MOIS_COURTS.map((libelle, i) => h('button', {
      type: 'button', class: 'puce puce-petite', 'aria-pressed': String(choisis.has(i + 1)),
      onclick: (e) => { const b = e.currentTarget; if (choisis.has(i + 1)) choisis.delete(i + 1); else choisis.add(i + 1); b.setAttribute('aria-pressed', String(choisis.has(i + 1))); },
    }, libelle));
    const raccourcis = [['Chaque mois', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]], ['Janv. avr. juil. oct.', [1, 4, 7, 10]], ['Févr. mai août nov.', [2, 5, 8, 11]], ['Mars juin sept. déc.', [3, 6, 9, 12]]];
    const zonePuces = h('div', { class: 'puces-mois', role: 'group', 'aria-label': 'Mois' }, puces);
    const enregistrer = async () => {
      const donnees = { nom: nom.value, note: note.value, jour: jour.value === 'dernier' ? 'dernier' : Number(jour.value), mois: [...choisis] };
      const r = await essayer(() => (ec ? api('echeance_modifier', { methode: 'POST', donnees: { id: ec.id, ...donnees } }) : api('echeance_creer', { methode: 'POST', donnees })));
      if (!r) return;
      S.ech.edition = null;
      rendre();
      toast(ec ? 'Paiement modifié.' : 'Paiement ajouté.');
    };
    return h('div', { class: 'formulaire-echeance' },
      h('div', { class: 'champ' }, h('label', { for: 'ech-nom' }, 'Nom'), nom),
      h('div', { class: 'champ' }, h('span', { class: 'etiquette-champ' }, 'Mois'), zonePuces,
        h('div', { class: 'raccourcis-mois' }, raccourcis.map(([l, ms]) => h('button', { type: 'button', class: 'aj-lien', onclick: () => {
          choisis.clear(); ms.forEach((x) => choisis.add(x));
          zonePuces.querySelectorAll('.puce').forEach((b, i) => b.setAttribute('aria-pressed', String(choisis.has(i + 1))));
        } }, l)))),
      h('div', { class: 'champ' }, h('label', { for: 'ech-jour' }, 'Jour'), jour),
      h('div', { class: 'champ' }, h('label', { for: 'ech-note' }, 'Note (facultatif)'), note),
      h('div', { class: 'pay-actions' },
        h('button', { type: 'button', class: 'bouton bouton-principal', onclick: enregistrer }, 'Enregistrer'),
        h('button', { type: 'button', class: 'bouton bouton-texte', onclick: () => { S.ech.edition = null; rendre(); } }, 'Annuler')));
  }

  async function supprimerEcheance(ec) {
    const ok = await confirmer('Supprimer ce paiement ?', `« ${ec.nom} » ne sera plus rappelé.`, { ok: 'Supprimer', danger: true });
    if (!ok) return;
    await essayer(() => api('echeance_supprimer', { methode: 'POST', donnees: { id: ec.id } }));
    rendre();
  }

  /** Fait défiler jusqu'au projet (en retirant les filtres qui le cacheraient). */
  function allerAuProjet(id, tacheId = null) {
    const p = projetPar(id);
    if (p && p.onglet !== S.onglet) { changerOngletCourant(p.onglet); rendre(); }
    const cible = () => (tacheId ? $(`.tuile .tache[data-id="${CSS.escape(tacheId)}"]`) : $(`.tuile[data-id="${CSS.escape(id)}"]`));
    if (!cible()) { S.filtre = filtreVide(); rendre(); }
    const el = cible();
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('surligne'); void el.offsetWidth; el.classList.add('surligne');
    setTimeout(() => el.classList.remove('surligne'), 1600);
  }

  /** Met à jour l'agenda sans redessiner la page (rien n'est perdu en cours d'édition). */
  function majAgenda() {
    if (!S.ouvert || S.vue !== 'encours') return;
    const el = $('#aj-agenda');
    if (el) el.replaceWith(sectionAgenda());
    const r = $('#aj-resume');
    if (r) r.textContent = resumeAujourdhui();
  }

  async function reconnecterGoogle() {
    await essayer(async () => {
      await Sync.connecterGoogle();
      await Promise.all([Sync.synchroniser(), Agenda.charger({ force: true })]);
      if (S.vue === 'compte') await chargerCompte();
    });
  }

  /* ---------- Barre de filtres compacte (2.7) ----------
   * Une seule rangée : recherche, puis des menus qui affichent leur valeur et le nombre de tâches de chaque choix.
   * Une ligne de résumé n'apparaît que lorsqu'un filtre est actif. */

  /** Nombre de tâches (et de projets) si l'on appliquait ce changement de filtre. */
  function compter(changement) {
    const sel = selection({ ...S.filtre, ...changement }).filter((x) => x.projet.couleur !== 'gris');
    return { taches: sel.reduce((n, x) => n + x.taches.length, 0), projets: sel.length };
  }

  function boutonFiltre({ nom, valeur, actif, icone: ic, ouvrir, effacer }) {
    return h('div', { class: 'filtre' + (actif ? ' actif' : '') },
      h('button', { type: 'button', class: 'filtre-ouvrir', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', title: actif ? `${nom} : ${valeur}` : nom, onclick: (e) => ouvrir(e.currentTarget) },
        ic || null, h('span', { class: 'filtre-texte' }, actif ? valeur : nom), icone('bas', 13, 2.4)),
      actif ? h('button', { type: 'button', class: 'filtre-effacer', 'aria-label': `Retirer le filtre ${nom.toLowerCase()}`, title: 'Retirer ce filtre', onclick: effacer }, icone('fermer', 12, 2.6)) : null);
  }

  function menuChoix(ancre, titre, choix, actuel, appliquer, pied = null) {
    const items = choix.map((c) => h('button', {
      type: 'button', class: 'menu-item' + (c.n === 0 ? ' menu-vide' : ''), role: 'menuitemradio', 'aria-checked': String(c.v === actuel),
      onclick: () => { fermerPopover(true); appliquer(c.v); },
    }, h('span', { class: 'coche' }, c.v === actuel ? icone('coche', 16, 2.4) : null), c.avant || null, h('span', { class: 'menu-libelle' }, c.l),
    c.n !== undefined ? h('span', { class: 'menu-compte' }, String(c.n)) : null));
    ouvrirPopover(ancre, h('div', { class: 'menu-liste menu-filtre', role: 'menu' }, items,
      pied ? [h('div', { class: 'menu-separateur', role: 'separator' }), pied] : null), { classe: 'popover-menu', titre, aligner: 'gauche' });
  }


  function filtresEnCours() {
    const f = S.filtre;
    const tri = triProjets();

    const groupement = boutonFiltre({
      nom: 'Groupement', valeur: f.groupement, actif: Boolean(f.groupement),
      ouvrir: (a) => menuChoix(a, 'Groupement', [{ v: null, l: 'Tous les groupements', n: compter({ groupement: null }).taches },
        ...S.groupements.map((g) => ({ v: g, l: g, n: compter({ groupement: g, projet: null }).taches }))], f.groupement,
      (v) => { f.groupement = v; if (v && f.projet && projetPar(f.projet)?.groupement !== v) f.projet = null; rendre(); },
      h('button', { type: 'button', class: 'menu-item menu-gerer', role: 'menuitem', onclick: () => { fermerPopover(); allerACarte('carte-groupements'); } }, h('span', { class: 'coche' }, icone('engrenage', 14, 2)), h('span', { class: 'menu-libelle' }, 'Gérer les groupements…'))),
      effacer: () => { f.groupement = null; rendre(); },
    });

    const choixCouleur = FILTRES_COULEUR.find((c) => c.cle === f.couleur);
    const couleur = boutonFiltre({
      nom: 'Couleur', valeur: choixCouleur?.libelle, actif: f.couleur !== 'toutes',
      icone: points(f.couleur !== 'toutes' && choixCouleur.points ? choixCouleur.points : ['rouge', 'jaune-p', 'blanc']),
      ouvrir: (a) => menuChoix(a, 'Couleur', FILTRES_COULEUR.map((c) => ({ v: c.cle, l: c.cle === 'toutes' ? 'Toutes les couleurs' : c.libelle, avant: c.points ? points(c.points) : null, n: compter({ couleur: c.cle }).taches })),
        f.couleur, (v) => { f.couleur = v; rendre(); }),
      effacer: () => { f.couleur = 'toutes'; rendre(); },
    });

    const libellePeriode = plage(f.du, f.au);
    const dates = boutonFiltre({
      nom: 'Dates', valeur: libellePeriode ? `Créées : ${libellePeriode.charAt(0).toLowerCase()}${libellePeriode.slice(1)}` : '', actif: Boolean(f.du), icone: icone('calendrier', 14, 2.2),
      ouvrir: (a) => ouvrirCalendrier(a, f.du, f.au, (du, au) => { f.du = du; f.au = au; rendre(); }, 'Tâches créées'),
      effacer: () => { f.du = null; f.au = null; rendre(); },
    });

    const projet = boutonFiltre({
      nom: 'Projet', valeur: f.projet ? projetPar(f.projet)?.titre : '', actif: Boolean(f.projet),
      ouvrir: (a) => menuProjetsFiltre(a),
      effacer: () => { f.projet = null; rendre(); },
    });

    const libelleTri = { manuel: 'Ordre des tuiles', alpha: 'A → Z', modif: 'Récents' }[tri];
    const boutonTri = h('button', {
      type: 'button', class: 'filtre-tri' + (tri !== 'manuel' ? ' actif' : ''), 'aria-haspopup': 'dialog', 'aria-expanded': 'false', title: 'Trier les projets',
      onclick: (e) => menuChoix(e.currentTarget, 'Trier les projets', TRIS.map(([v, l]) => ({ v, l: v === 'modif' ? 'Dernière modification' : l })), tri,
        (v) => { Noyau.changerReglages({ tri_projets: v }); rendre(); }),
    }, icone('tri', 15, 2.2), h('span', { class: 'filtre-texte' }, libelleTri));

    const actif = filtreActif();
    let resume = null;
    if (actif) {
      const n = compter({});
      resume = h('div', { class: 'resume-filtres', role: 'status' },
        h('span', null, n.taches ? `${n.taches} tâche${n.taches > 1 ? 's' : ''} dans ${n.projets} projet${n.projets > 1 ? 's' : ''}` : 'Aucune tâche ne correspond'),
        h('button', { type: 'button', class: 'aj-lien', onclick: () => { S.filtre = filtreVide(); rendre(); } }, 'Tout effacer'));
    }

    return h('div', { class: 'filtres sans-impression' },
      h('div', { class: 'barre-filtres' },
        champRecherche(),
        h('div', { class: 'menus-filtres', role: 'group', 'aria-label': 'Filtres' }, groupement, couleur, dates, projet, boutonTri)),
      resume);
  }

  function menuProjetsFiltre(ancre) {
    const f = S.filtre;
    const champ = h('input', { type: 'search', class: 'champ-petit menu-recherche', placeholder: 'Trouver un projet', 'aria-label': 'Trouver un projet', autocomplete: 'off' });
    const zone = h('div', { class: 'menu-defile' });
    const remplir = () => {
      const q = sansAccents(champ.value.trim());
      const projets = S.projets.filter((p) => (!f.groupement || p.groupement === f.groupement) && (!q || sansAccents(p.titre).includes(q)));
      const items = [];
      if (!q) items.push(h('button', { type: 'button', class: 'menu-item', role: 'menuitemradio', 'aria-checked': String(!f.projet), onclick: () => { fermerPopover(true); f.projet = null; rendre(); } },
        h('span', { class: 'coche' }, !f.projet ? icone('coche', 16, 2.4) : null), h('span', { class: 'menu-libelle' }, 'Tous les projets')));
      for (const g of S.groupements) {
        const liste = projets.filter((p) => p.groupement === g).sort((a, b) => a.titre.localeCompare(b.titre, 'fr', { numeric: true }));
        if (!liste.length) continue;
        items.push(h('div', { class: 'menu-groupe' }, g));
        for (const p of liste) {
          const n = tachesDe(p.id).length;
          items.push(h('button', { type: 'button', class: 'menu-item', role: 'menuitemradio', 'aria-checked': String(f.projet === p.id), onclick: () => { fermerPopover(true); f.projet = p.id; rendre(); } },
            h('span', { class: 'coche' }, f.projet === p.id ? icone('coche', 16, 2.4) : null),
            p.couleur !== 'blanc' ? h('span', { class: 'point fond-couleur', 'data-couleur': p.couleur, 'aria-hidden': 'true' }) : h('span', { class: 'point point-vide', 'aria-hidden': 'true' }),
            h('span', { class: 'menu-libelle' }, p.titre + (p.couleur === 'gris' ? ' (complété)' : '')), h('span', { class: 'menu-compte' }, String(n))));
        }
      }
      if (!items.length) items.push(h('p', { class: 'aj-vide menu-aucun' }, 'Aucun projet.'));
      zone.replaceChildren(...items);
    };
    champ.addEventListener('input', remplir);
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = zone.querySelector('.menu-item:not([aria-checked="true"])') || zone.querySelector('.menu-item'); if (b) { e.preventDefault(); b.click(); } } });
    remplir();
    ouvrirPopover(ancre, h('div', { class: 'menu-liste menu-filtre menu-projets', role: 'menu' }, S.projets.length > 6 ? champ : null, zone), { classe: 'popover-menu', titre: 'Projet', aligner: 'gauche' });
    if (S.projets.length > 6) champ.focus();
  }


  /** Nombre de tâches visibles (filtres compris) dans un onglet, hors projets complétés. */
  function compterOnglet(o) {
    return selection(S.filtre, o).filter((x) => x.projet.couleur !== 'gris').reduce((n, x) => n + x.taches.length, 0);
  }

  function barreOnglets() {
    const onglets = S.onglets;
    const boutons = onglets.map((o, i) => {
      const actif = o === S.onglet;
      const n = compterOnglet(o);
      return h('button', {
        type: 'button', class: 'espace', role: 'tab', 'data-onglet': o, 'aria-selected': String(actif), tabindex: actif ? '0' : '-1',
        title: `${actif ? o : `${o} : ${n} tâche${n > 1 ? 's' : ''}`} — glisser pour changer l’ordre`, 'aria-keyshortcuts': 'Alt+Shift+ArrowLeft Alt+Shift+ArrowRight',
        onclick: () => {
          if (ongletGlisse.vientDeGlisser) { ongletGlisse.vientDeGlisser = false; return; }
          if (!actif) { changerOngletCourant(o); rendre(); $(`.espace[data-onglet="${CSS.escape(o)}"]`)?.focus({ preventScroll: true }); }
        },
        onpointerdown: (e) => glisserOnglet(e),
        onkeydown: (e) => {
          // Alt + Maj + ← / → : déplacer l'onglet (2.22.1).
          if (e.altKey && e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            e.preventDefault();
            const j = i + (e.key === 'ArrowLeft' ? -1 : 1);
            if (j < 0 || j >= onglets.length) return;
            const l = onglets.slice(); [l[i], l[j]] = [l[j], l[i]];
            ordonnerOnglets(l, o);
            return;
          }
          const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: onglets.length - 1 }[e.key];
          if (j === undefined) return;
          e.preventDefault();
          const cible = onglets[(j + onglets.length) % onglets.length];
          changerOngletCourant(cible); rendre(); $(`.espace[data-onglet="${CSS.escape(cible)}"]`)?.focus();
        },
      }, h('span', { class: 'espace-prise', 'aria-hidden': 'true' }, icone('poignee', 12)), h('span', { class: 'espace-nom' }, o), n ? h('span', { class: 'compte' }, String(n)) : null);
    });
    const liste = h('div', { class: 'espaces-liste', role: 'tablist', 'aria-label': 'Onglets' }, boutons);
    // Téléphone : l'onglet choisi reste visible, et un fondu à droite montre qu'il y en a d'autres.
    const majBord = () => {
      liste.classList.toggle('deborde', liste.scrollWidth > liste.clientWidth + 2);
      liste.classList.toggle('au-bout', liste.scrollLeft + liste.clientWidth >= liste.scrollWidth - 2);
    };
    liste.addEventListener('scroll', majBord, { passive: true });
    apresRenduFile.push(() => {
      const actif = liste.querySelector('[aria-selected="true"]');
      if (actif && liste.scrollWidth > liste.clientWidth) {
        const g = actif.offsetLeft - liste.offsetLeft, d = g + actif.offsetWidth;
        if (g < liste.scrollLeft) liste.scrollLeft = g - 8;
        else if (d > liste.scrollLeft + liste.clientWidth) liste.scrollLeft = d - liste.clientWidth + 24;
      }
      majBord();
    });
    return h('div', { class: 'espaces sans-impression' },
      liste,
      h('button', { type: 'button', class: 'espaces-gerer', 'aria-label': 'Ajouter ou gérer les onglets', title: 'Ajouter ou gérer les onglets', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: (e) => menuGererOnglets(e.currentTarget) }, icone('plus', 15, 2.4)));
  }

  /* Déplacer les onglets (2.22.1) : à la souris, on glisse l'onglet lui-même ; au doigt, par sa poignée ⠿. */
  const ongletGlisse = { vientDeGlisser: false };

  async function ordonnerOnglets(liste, focus = null) {
    if (liste.join('\u0000') === S.onglets.join('\u0000')) { rendre(); return; }
    const r = await essayer(() => api('onglets_ordonner', { methode: 'POST', donnees: { liste } }));
    if (r) S.onglets = Noyau.onglets;
    rendre();
    if (focus) $(`.espace[data-onglet="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
  }

  function glisserOnglet(e) {
    const bouton = e.currentTarget;
    const parPoignee = Boolean(e.target.closest('.espace-prise'));
    if (e.button !== 0 || (e.pointerType !== 'mouse' && !parPoignee) || S.onglets.length < 2) return;
    const liste = bouton.parentElement;
    const x0 = e.clientX, y0 = e.clientY;
    let actif = false;
    const demarrer = () => {
      actif = true;
      fermerPopover();
      bouton.classList.add('onglet-glisse');
      liste.classList.add('onglets-en-glisse');
      document.body.classList.add('glisse-en-cours');
    };
    const bouger = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!actif) {
        if (Math.abs(ev.clientX - x0) < 6 && Math.abs(ev.clientY - y0) < 6) return;
        demarrer();
      }
      ev.preventDefault();
      const autres = [...liste.querySelectorAll('.espace:not(.onglet-glisse)')];
      let avant = null;
      for (const a of autres) {
        const r = a.getBoundingClientRect();
        if (ev.clientX < r.left + r.width / 2) { avant = a; break; }
      }
      if (avant) { if (bouton.nextElementSibling !== avant) liste.insertBefore(bouton, avant); }
      else if (liste.lastElementChild !== bouton) liste.append(bouton);
      // Rangée qui déborde (téléphone) : défiler près des bords.
      const rl = liste.getBoundingClientRect();
      if (ev.clientX < rl.left + 30) liste.scrollLeft -= 12; else if (ev.clientX > rl.right - 30) liste.scrollLeft += 12;
    };
    // Écoute sur le document : déplacer le bouton dans la rangée relâche la capture du pointeur.
    const finir = (ev) => {
      if (ev && ev.pointerId !== e.pointerId) return;
      document.removeEventListener('pointermove', bouger);
      document.removeEventListener('pointerup', finir);
      document.removeEventListener('pointercancel', finir);
      if (!actif) return;
      ongletGlisse.vientDeGlisser = true;
      setTimeout(() => { ongletGlisse.vientDeGlisser = false; }, 400);
      bouton.classList.remove('onglet-glisse');
      liste.classList.remove('onglets-en-glisse');
      document.body.classList.remove('glisse-en-cours');
      const l = [...liste.querySelectorAll('.espace')].map((x) => x.dataset.onglet);
      ordonnerOnglets(l);
    };
    if (parPoignee) e.preventDefault();
    document.addEventListener('pointermove', bouger);
    document.addEventListener('pointerup', finir);
    document.addEventListener('pointercancel', finir);
  }

  function menuGererOnglets(ancre) {
    const champ = h('input', { type: 'text', class: 'champ-petit', placeholder: 'Nom du nouvel onglet', maxlength: '30', autocomplete: 'off', 'aria-label': 'Nom du nouvel onglet' });
    const ajouterO = async () => {
      const nom = champ.value.trim();
      if (!nom) { champ.focus(); return; }
      fermerPopover();
      if (await actionOnglets('onglet_ajouter', { nom }, `Onglet « ${nom} » ajouté`)) { changerOngletCourant(Noyau.onglets.find((o) => o.toLowerCase() === nom.toLowerCase()) || nom); rendre(); }
    };
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ajouterO(); } });
    ouvrirPopover(ancre, [
      h('div', { class: 'popover-titre' }, 'Nouvel onglet'),
      h('div', { class: 'liens-ajout' }, champ, h('button', { type: 'button', class: 'bouton bouton-principal', onclick: ajouterO }, 'Ajouter')),
      h('button', { type: 'button', class: 'menu-item menu-gerer', onclick: () => { fermerPopover(); allerACarte('carte-onglets'); } }, h('span', { class: 'coche' }, icone('engrenage', 14, 2)), h('span', { class: 'menu-libelle' }, 'Renommer, ordonner ou retirer des onglets…')),
    ], { titre: 'Onglets', classe: 'pop-onglets' });
    champ.focus();
  }

  /** Change l'onglet d'un projet, avec « Annuler » et « Voir ». */
  async function changerOnglet(p, o) {
    const avant = p.onglet;
    if (o === avant) return;
    const r = await modifierProjet(p, { onglet: o });
    if (!r) return;
    p.onglet = o;
    rendre();
    toast(`« ${p.titre} » → onglet ${o}`, { annuler: async () => { await modifierProjet(p, { onglet: avant }); p.onglet = avant; rendre(); } });
  }

  function menuOnglet(ancre, p) {
    ouvrirPopover(ancre, h('div', { class: 'menu-liste', role: 'menu' }, S.onglets.map((o) => h('button', {
      type: 'button', class: 'menu-item', role: 'menuitemradio', 'aria-checked': String(p.onglet === o),
      onclick: () => { fermerPopover(); changerOnglet(p, o); },
    }, h('span', { class: 'coche' }, p.onglet === o ? icone('coche', 16, 2.4) : null), h('span', { class: 'menu-libelle' }, o))),
    h('div', { class: 'menu-separateur', role: 'separator' }),
    h('button', { type: 'button', class: 'menu-item menu-gerer', role: 'menuitem', onclick: () => { fermerPopover(); allerACarte('carte-onglets'); } }, h('span', { class: 'coche' }, icone('engrenage', 14, 2)), 'Gérer les onglets…')),
    { classe: 'popover-menu', titre: 'Onglet' });
  }

  /** Onglet sous le pointeur pendant un glisser (tuile ou tâche). */
  function ongletSous(x, y) {
    return document.elementFromPoint(x, y)?.closest('.espace[data-onglet]') || null;
  }

  async function actionOnglets(action, donnees, message) {
    const r = await essayer(() => api(action, { methode: 'POST', donnees }));
    if (!r) return false;
    await essayer(charger);
    rendre();
    if (message) toast(message);
    return true;
  }

  S.ong = { renommer: null };
  function carteOnglets() {
    const compte = new Map();
    for (const p of S.projets) compte.set(p.onglet, (compte.get(p.onglet) || 0) + 1);
    const noms = Noyau.onglets;
    const ajout = h('input', { id: 'ong-nouveau', type: 'text', class: 'champ-petit', placeholder: 'Nouvel onglet', maxlength: '30', autocomplete: 'off', 'aria-label': 'Nom du nouvel onglet' });
    const ajouterO = async () => { if (await actionOnglets('onglet_ajouter', { nom: ajout.value }, `Onglet « ${ajout.value.trim()} » ajouté`)) $('#ong-nouveau')?.focus(); };
    ajout.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ajouterO(); } });
    const deplacer = (i, d) => {
      const l = noms.slice();
      const [g] = l.splice(i, 1);
      l.splice(i + d, 0, g);
      actionOnglets('onglets_ordonner', { liste: l });
    };
    return h('section', { class: 'carte', id: 'carte-onglets', 'aria-labelledby': 't-onglets' },
      h('h2', { id: 't-onglets' }, h('span', { class: 'pastille-icone' }, icone('menu', 18)), 'Onglets'),
      h('p', { class: 'aide' }, 'Les onglets séparent tes projets (sous la barre de recherche). Chaque projet est dans un seul onglet ; ses groupements restent les mêmes. Retirer un onglet demande où déplacer ses projets.'),
      h('ul', { class: 'liste-groupements' }, noms.map((g, i) => {
        const n = compte.get(g) || 0;
        if (S.ong.renommer === g) {
          const champ = h('input', { type: 'text', class: 'champ-petit', value: g, maxlength: '30', 'aria-label': `Nouveau nom pour ${g}` });
          const valider = async () => {
            S.ong.renommer = null;
            const nv = champ.value.trim();
            if (nv && nv !== g) { const courant = S.onglet === g; if (await actionOnglets('onglet_renommer', { ancien: g, nouveau: nv }, 'Onglet renommé') && courant) { changerOngletCourant(nv); } }
            else rendre();
          };
          champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); valider(); } if (e.key === 'Escape') { e.stopPropagation(); S.ong.renommer = null; rendre(); } });
          apresRenduFile.push(() => { champ.focus(); champ.select(); });
          return h('li', { class: 'groupement en-edition' }, champ,
            h('button', { type: 'button', class: 'bouton bouton-principal bouton-petit', onclick: valider }, 'OK'),
            h('button', { type: 'button', class: 'bouton bouton-texte bouton-petit', onclick: () => { S.ong.renommer = null; rendre(); } }, 'Annuler'));
        }
        return h('li', { class: 'groupement' },
          h('span', { class: 'groupement-nom' }, g),
          h('span', { class: 'menu-compte' }, `${n} projet${n > 1 ? 's' : ''}`),
          h('span', { class: 'groupement-actions' },
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': `Monter ${g}`, title: 'Vers la gauche', disabled: i === 0, onclick: () => deplacer(i, -1) }, icone('haut', 15, 2.2)),
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': `Descendre ${g}`, title: 'Vers la droite', disabled: i === noms.length - 1, onclick: () => deplacer(i, 1) }, icone('bas', 15, 2.2)),
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': `Renommer ${g}`, title: 'Renommer', onclick: () => { S.ong.renommer = g; rendre(); } }, icone('crayon', 15, 2)),
            h('button', { type: 'button', class: 'bouton-outil', 'aria-label': `Retirer ${g}`, title: 'Retirer', disabled: noms.length <= 1, onclick: () => retirerOnglet(g, n) }, icone('corbeille', 15, 2))));
      })),
      h('div', { class: 'pay-actions' }, ajout, h('button', { type: 'button', class: 'bouton bouton-petit', onclick: ajouterO }, icone('plus', 14, 2.4), 'Ajouter')));
  }

  async function retirerOnglet(g, n) {
    if (!n) {
      const ok = await confirmer(`Retirer l’onglet « ${g} » ?`, 'Aucun projet n’est dans cet onglet.', { ok: 'Retirer', danger: true });
      if (ok) actionOnglets('onglet_supprimer', { nom: g }, `Onglet « ${g} » retiré`);
      return;
    }
    const autres = Noyau.onglets.filter((x) => x !== g);
    const vers = await choisir(`Retirer l’onglet « ${g} » ?`, `${n} projet${n > 1 ? 's' : ''} ${n > 1 ? 'sont' : 'est'} dans cet onglet (archivés compris). Où ${n > 1 ? 'les' : 'le'} déplacer ?`,
      autres.map((x) => ({ valeur: x, libelle: `Vers « ${x} »` })));
    if (vers) actionOnglets('onglet_supprimer', { nom: g, vers }, `« ${g} » retiré ; projets déplacés vers « ${vers} »`);
  }

  let minuterieRecherche = null;

  function champRecherche() {
    const f = S.filtre;
    const champ = h('input', {
      type: 'search', id: 'recherche', class: 'champ-recherche', placeholder: 'Rechercher', enterkeyhint: 'search',
      'aria-label': 'Rechercher un projet ou une tâche', title: 'Rechercher un projet ou une tâche (touche /)', autocomplete: 'off', spellcheck: 'false', value: f.texte,
    });
    champ.addEventListener('input', () => {
      clearTimeout(minuterieRecherche);
      minuterieRecherche = setTimeout(() => {
        const debut = champ.selectionStart, fin = champ.selectionEnd;
        f.texte = champ.value;
        rendre();
        // La page est redessinée : on remet le curseur dans la zone de recherche.
        const nouveau = $('#recherche');
        if (nouveau) { nouveau.focus({ preventScroll: true }); try { nouveau.setSelectionRange(debut, fin); } catch { /* rien */ } }
      }, 150);
    });
    champ.addEventListener('keydown', (e) => { if (e.key === 'Escape' && champ.value) { e.preventDefault(); e.stopPropagation(); f.texte = ''; rendre(); $('#recherche')?.focus(); } });
    return h('div', { class: 'boite-recherche' + (f.texte ? ' remplie' : '') },
      icone('loupe', 15, 2.2), champ,
      f.texte ? h('button', { type: 'button', class: 'effacer-recherche', 'aria-label': 'Effacer la recherche', onclick: () => { f.texte = ''; rendre(); $('#recherche')?.focus(); } }, icone('fermer', 13))
        : h('kbd', { class: 'raccourci', 'aria-hidden': 'true' }, '/'));
  }

  // « / » met le curseur dans la recherche (sauf pendant une saisie).
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || !S.ouvert || S.vue !== 'encours') return;
    const cible = e.target;
    if (cible.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    const champ = $('#recherche');
    if (champ) { e.preventDefault(); champ.focus(); champ.select(); }
  });


  function tuile(p, taches) {
    const el = h('article', { class: 'tuile' + (taches.length ? '' : ' tuile-vide'), 'data-id': p.id });
    const titre = h('h2', { class: 'tuile-titre', title: 'Cliquer pour renommer' }, p.titre);
    titre.addEventListener('click', () => { if (titre.contentEditable !== 'true') editerTitre(p, titre); });

    const info = COULEURS[p.couleur] || COULEURS.blanc;

    const manuel = triProjets() === 'manuel';
    // Le carré de couleur du projet sert aussi de poignée pour déplacer la tuile (2.16.2).
    const poignee = manuel
      ? h('button', { type: 'button', class: 'poignee carre-projet fond-couleur', 'data-couleur': p.couleur, 'aria-label': `Déplacer « ${p.titre} » (flèches haut et bas)`, title: 'Glisser pour déplacer' }, icone('poignee', 18))
      : h('span', { class: 'poignee poignee-inactive carre-projet fond-couleur', 'data-couleur': p.couleur, title: 'Pour déplacer les tuiles, choisis « Tri : ordre des tuiles »', 'aria-hidden': 'true' }, icone('poignee', 18));
    if (manuel) {
      poignee.addEventListener('pointerdown', (e) => demarrerGlisser(e, el, poignee));
      poignee.addEventListener('keydown', (e) => deplacerAuClavier(e, p.id));
    }
    let modif = null;
    const quand = triProjets() === 'modif' ? (S.activite?.get(p.id) || p.modifie_le) : 0;
    if (quand) {
      const d = new Date(quand);
      const n = joursEntre(d, new Date());
      modif = h('span', { class: 'age', title: `Dernière modification : ${dateLongue(d)}` }, n <= 0 ? `modifié à ${heure(d)}` : n === 1 ? 'modifié hier' : `modifié le ${dateCourte(d)}`);
    }

    el.append(
      h('div', { class: 'tuile-entete' },
        poignee,
        titre,
        lienProjet(p),
        h('span', { class: 'tuile-meta' },
          h('button', { type: 'button', class: 'etiquette', 'aria-haspopup': 'menu', 'aria-expanded': 'false', title: 'Changer le groupement', 'aria-label': `Groupement : ${p.groupement}. Changer le groupement`, onclick: (e) => menuGroupement(e.currentTarget, p) }, p.groupement, h('span', { class: 'etiquette-chevron', 'aria-hidden': 'true' }, icone('bas', 12, 2.4))),
          libelleCouleurImpression(p.couleur),
          modif),
        h('button', { type: 'button', class: 'bouton-couleur', 'aria-label': `Couleur : ${info.nom}. Changer la couleur`, title: 'Couleur du projet', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'data-couleur': p.couleur, onclick: (e) => menuCouleur(e.currentTarget, p) },
          h('span', { class: 'rond' })),
        h('button', { type: 'button', class: 'bouton-menu', 'aria-label': 'Autres actions', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: (e) => menuProjet(e.currentTarget, p) }, icone('menu', 18))),
      h('ul', { class: 'taches' }, taches.map((t) => ligneTache(t))),
      h('div', { class: 'imp-notes', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(() => h('span'))),
      h('button', { type: 'button', class: 'ajouter', onclick: () => ouvrirAjout(p.id) }, icone('plus', 14), 'Ajouter une tâche'));

    if (S.ajoutEnCours === p.id) apresRenduFile.push(() => ouvrirAjout(p.id));
    if (S.editionTitre === p.id) { S.editionTitre = null; apresRenduFile.push(() => editerTitre(p, titre, true)); }
    return el;
  }

  function ligneTache(t) {
    const cree = lireDate(t.cree_le);
    const texte = h('span', { class: 'tache-texte', title: 'Double-clic pour modifier (ou menu ⋯)' });
    afficherTexte(texte, t.texte);
    // Pas de modification sur un simple clic : double-clic voulu, ou menu ⋯ (au doigt).
    texte.addEventListener('dblclick', (e) => { if (texte.contentEditable !== 'true') { e.preventDefault(); window.getSelection()?.removeAllRanges(); editerTache(t, texte); } });

    const rec = t.recurrence
      ? h('button', { type: 'button', class: 'rec', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', title: 'Modifier la récurrence', onclick: (e) => menuRecurrence(e.currentTarget, t) },
        icone('recurrence', 12, 2.2), libelleRecurrence(t.recurrence))
      : h('button', { type: 'button', class: 'rec-bouton', 'aria-label': 'Répéter cette tâche', title: 'Répéter cette tâche', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: (e) => menuRecurrence(e.currentTarget, t) },
        icone('recurrence', 14, 2.2));

    const prise = h('button', { type: 'button', class: 'prise-tache', 'aria-label': `Déplacer « ${texteBrut(t.texte).slice(0, 60)} » (flèches haut et bas)`, title: 'Glisser pour changer l’ordre ou de projet' }, icone('poignee', 14));
    const li = h('li', { class: 'tache', 'data-id': t.id },
      prise,
      h('input', { type: 'checkbox', 'aria-label': `Archiver : ${texteBrut(t.texte)}`, onchange: (e) => finaliser(t, li, e.currentTarget) }),
      pastilleTache(t),
      texte, boutonImagesTache(t), lienTache(t), dateTache(t), rec,
      h('span', { class: 'tache-date', title: `Créée le ${dateLongue(cree)}` }, dateCourte(cree)),
      h('button', { type: 'button', class: 'menu-tache', 'aria-label': `Autres actions : ${texteBrut(t.texte).slice(0, 60)}`, title: 'Modifier ou supprimer', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: (e) => menuTache(e.currentTarget, t, texte) }, icone('menu', 16)));
    prise.addEventListener('pointerdown', (e) => glisserTache(e, li, prise, t.projet_id));
    prise.addEventListener('keydown', (e) => tacheAuClavier(e, t));
    return li;
  }

  /* ---------- Date d'une tâche (2.23) : échéance, livrable, dû, en attente de ---------- */

  const SORTES_DATE = [
    { v: 'echeance', l: 'Échéance', court: '' },
    { v: 'livrable', l: 'Livrable', court: 'Livrable' },
    { v: 'du', l: 'Dû', court: 'Dû' },
    { v: 'attente', l: 'EAD', court: 'EAD', long: 'En attente de' },
    { v: 'rdv', l: 'RDV', court: 'RDV' },
  ];
  const sorteDate = (v) => SORTES_DATE.find((x) => x.v === v) || SORTES_DATE[0];

  /** Où en est une date : retard, aujourd'hui, bientôt (3 jours), plus tard. */
  function etatDate(isoJour) {
    const n = joursEntre(aujourdhui(), lireDate(isoJour));
    return { n, etat: n < 0 ? 'retard' : n === 0 ? 'aujourdhui' : n <= 3 ? 'bientot' : 'plus-tard' };
  }
  function relatifJours(n) {
    if (n === 0) return 'aujourd’hui';
    if (n === 1) return 'demain';
    if (n === -1) return 'hier';
    return n > 0 ? `dans ${n} jours` : `il y a ${-n} jours`;
  }

  function dateTache(t) {
    if (!t.date) {
      return h('button', { type: 'button', class: 'rec-bouton date-bouton', 'aria-label': 'Ajouter une date à cette tâche', title: 'Ajouter une date (échéance, livrable, dû, EAD, RDV)', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: (e) => editerDateTache(t, e.currentTarget) }, icone('calendrier', 14, 2.1));
    }
    const s = sorteDate(t.date_sorte);
    const d = lireDate(t.date);
    const { n, etat } = etatDate(t.date);
    const quand = n === 0 ? (s.court ? 'aujourd’hui' : 'Aujourd’hui') : n === 1 ? (s.court ? 'demain' : 'Demain') : dateCourte(d);
    return h('button', {
      type: 'button', class: 'date-tache', 'data-etat': etat, 'aria-haspopup': 'dialog', 'aria-expanded': 'false',
      title: `${s.long || s.l} : ${fmtLong.format(d)} (${relatifJours(n)}) — cliquer pour modifier`, onclick: (e) => editerDateTache(t, e.currentTarget),
    }, icone('calendrier', 12, 2.2), s.court ? h('span', { class: 'date-sorte' }, s.court) : null, h('span', null, quand));
  }

  function editerDateTache(t, ancre) {
    let sorte = t.date ? sorteDate(t.date_sorte).v : 'echeance';
    const champ = h('input', { type: 'date', class: 'champ-petit champ-date', value: t.date || '', 'aria-label': 'Date' });
    const apercu = h('p', { class: 'lien-apercu' });
    const majApercu = () => {
      if (!champ.value) { apercu.textContent = 'Choisis une date.'; return; }
      const { n } = etatDate(champ.value);
      apercu.textContent = `${fmtLong.format(lireDate(champ.value))} — ${relatifJours(n)}`;
    };
    const sortes = h('div', { class: 'puces-sorte', role: 'radiogroup', 'aria-label': 'Sorte de date' });
    const majSortes = () => sortes.replaceChildren(...SORTES_DATE.map((x) => h('button', {
      type: 'button', class: 'puce', role: 'radio', 'aria-checked': String(sorte === x.v), title: x.long || null, 'aria-label': x.long || null, onclick: () => { sorte = x.v; majSortes(); },
    }, x.l)));
    majSortes();
    const raccourci = (libelle, jours) => h('button', { type: 'button', class: 'puce puce-legere', onclick: () => { champ.value = iso(jours()); majApercu(); } }, libelle);
    const vendredi = () => { const a = aujourdhui(); const x = (5 - a.getDay() + 7) % 7; return plusJours(a, x === 0 ? 7 : x); };
    const enregistrer = async (valeur = champ.value) => {
      if (valeur && !/^\d{4}-\d{2}-\d{2}$/.test(valeur)) { champ.focus(); return; }
      fermerPopover(true);
      const donnees = { id: t.id, date: valeur || null };
      if (valeur) donnees.date_sorte = sorte;
      if ((t.date || null) === donnees.date && (!valeur || sorteDate(t.date_sorte).v === sorte)) return;
      const r = await essayer(() => api('tache_modifier', { methode: 'POST', donnees }));
      if (!r) return;
      Object.assign(t, r.tache);
      if (!editionActive) rendre();
    };
    champ.addEventListener('input', majApercu);
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enregistrer(); } });
    majApercu();
    ouvrirPopover(ancre, [
      h('div', { class: 'popover-titre' }, t.date ? 'Date de la tâche' : 'Ajouter une date'),
      sortes,
      champ,
      h('div', { class: 'puces-sorte' }, raccourci('Aujourd’hui', aujourdhui), raccourci('Demain', () => plusJours(aujourdhui(), 1)), raccourci('Vendredi', vendredi), raccourci('Dans 1 semaine', () => plusJours(aujourdhui(), 7))),
      apercu,
      h('div', { class: 'pied-pop' },
        t.date ? h('button', { type: 'button', class: 'bouton bouton-texte a-gauche date-retirer', onclick: () => enregistrer('') }, 'Retirer la date') : null,
        h('button', { type: 'button', class: 'bouton bouton-texte', onclick: () => fermerPopover(true) }, 'Annuler'),
        h('button', { type: 'button', class: 'bouton bouton-principal', onclick: () => enregistrer() }, 'Enregistrer')),
    ], { titre: 'Date de la tâche', classe: 'pop-date', aligner: 'droite' });
    champ.focus();
  }

  /* ---------- Modifier / supprimer une tâche (2.13) : jamais sur un simple clic ---------- */

  function menuTache(ancre, t, texteEl) {
    ouvrirPopover(ancre, h('div', { class: 'menu-liste', role: 'menu' },
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); editerTache(t, texteEl); } }, icone('crayon'), 'Modifier le texte'),
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); ouvrirImagesTache(t); } }, icone('image'), t.images ? `Images (${t.images})…` : 'Ajouter une image…'),
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); editerLiensTache(t, ancre); } }, icone('lien'), (t.liens || []).length ? `Liens (${t.liens.length})…` : 'Ajouter un lien…'),
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); menuRecurrence(ancre, t); } }, icone('recurrence'), t.recurrence ? 'Modifier la répétition…' : 'Répéter…'),
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); menuCouleurTache(ancre, t); } }, h('span', { class: 'coche' }, h('span', { class: 'point fond-couleur', 'data-couleur': t.couleur || 'blanc' })), 'Couleur…'),
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); editerDateTache(t, ancre); } }, icone('calendrier'), h('span', { class: 'menu-libelle' }, t.date ? 'Date…' : 'Ajouter une date…'), t.date ? h('span', { class: 'menu-compte menu-valeur' }, dateCourte(lireDate(t.date))) : null),
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); menuDeplacerTache(ancre, t); } }, icone('deplacer'), 'Déplacer vers un autre projet…'),
      h('div', { class: 'menu-separateur', role: 'separator' }),
      h('button', { type: 'button', class: 'menu-item danger', role: 'menuitem', onclick: () => { fermerPopover(); supprimerTache(t); } }, icone('corbeille'), 'Supprimer la tâche')),
    { titre: 'Actions de la tâche', classe: 'popover-menu' });
  }

  /** Suppression définitive (pas d'archive), avec 10 secondes pour annuler. */
  async function supprimerTache(t) {
    const copieTache = JSON.parse(JSON.stringify(Noyau.modele.taches[t.id] || null));
    const r = await essayer(() => api('tache_supprimer', { methode: 'POST', donnees: { id: t.id } }));
    if (!r) return;
    S.taches = S.taches.filter((x) => x.id !== t.id);
    rendre();
    toast(`Tâche supprimée : « ${texteBrut(t.texte).slice(0, 40)}${texteBrut(t.texte).length > 40 ? '…' : ''} »`, {
      duree: 10000,
      annuler: async () => {
        if (!copieTache) return;
        const rr = await essayer(() => api('tache_reinserer', { methode: 'POST', donnees: { tache: copieTache } }));
        if (rr) { S.taches.push(rr.tache); rendre(); toast('Tâche remise'); }
      },
    });
  }

  /* ---------- Ordre des tâches dans un projet (2.12) ---------- */

  /** Enregistre l'ordre des tâches visibles ; les tâches cachées par un filtre gardent leur place. */
  function ordonnerTaches(projetId, idsVisibles) {
    const tous = tachesDe(projetId).map((t) => t.id);
    const visibles = new Set(idsVisibles);
    const file = [...idsVisibles];
    const ordre = tous.map((id) => (visibles.has(id) ? file.shift() : id));
    ordre.forEach((id, i) => { const t = S.taches.find((x) => x.id === id); if (t) t.ordre = i; });
    return essayer(() => api('taches_ordonner', { methode: 'POST', donnees: { projet_id: projetId, ids: ordre } }));
  }

  function glisserTache(e, li, prise, projetId) {
    if (e.button !== 0 || editionActive) return;
    e.preventDefault();
    fermerPopover();
    const origine = li.parentElement;
    let liste = origine;
    let tuileCible = null;
    let dernierX = e.clientX, dernierY = e.clientY, defile = 0;
    const r = li.getBoundingClientRect();
    const decalage = e.clientY - r.top;
    const place = h('li', { class: 'tache-place', 'aria-hidden': 'true' });
    place.style.height = `${r.height}px`;
    liste.insertBefore(place, li);
    const avant = [...liste.querySelectorAll(':scope > .tache[data-id]')].map((x) => x.dataset.id);
    li.classList.add('en-glisse');
    Object.assign(li.style, { width: `${r.width}px`, left: `${r.left}px`, top: `${r.top}px` });
    document.body.classList.add('glisse-en-cours');
    prise.setPointerCapture(e.pointerId);
    let ongletCible = null;
    const survolOnglet = (x, y) => {
      const el = ongletSous(x, y);
      const o = el && el.dataset.onglet !== S.onglet ? el : null;
      if (o === ongletCible) return Boolean(o);
      ongletCible?.classList.remove('cible-depot');
      ongletCible = o;
      ongletCible?.classList.add('cible-depot');
      return Boolean(o);
    };
    // 2.17 : la tâche peut changer de projet en passant au-dessus d'une autre tuile.
    const changerListe = (x, y) => {
      const sous = document.elementFromPoint(x, y)?.closest('.tuile[data-id]:not(.tuile-repliee)');
      const ul = sous?.querySelector(':scope > .taches');
      if (!ul || ul === liste) return;
      liste = ul;
      tuileCible?.classList.remove('cible-depot');
      tuileCible = sous.dataset.id !== projetId ? sous : null;
      tuileCible?.classList.add('cible-depot');
    };
    const placer = (y) => {
      let cible = null;
      for (const a of liste.querySelectorAll(':scope > .tache[data-id]:not(.en-glisse)')) {
        const ra = a.getBoundingClientRect();
        if (y < ra.top + ra.height / 2) { cible = a; break; }
      }
      if (cible) { if (place.nextElementSibling !== cible) liste.insertBefore(place, cible); }
      else {
        const derniere = [...liste.querySelectorAll(':scope > .tache[data-id]:not(.en-glisse)')].pop();
        if (derniere) { if (derniere.nextElementSibling !== place) derniere.after(place); }
        else if (place.parentElement !== liste) liste.append(place);
      }
    };
    const suivre = () => { if (survolOnglet(dernierX, dernierY)) return; changerListe(dernierX, dernierY); placer(dernierY); };
    // Défilement automatique près du haut ou du bas de l'écran (pour atteindre une tuile éloignée).
    const boucle = () => {
      const marge = 70, v = dernierY < marge ? -(marge - dernierY) / 4 : dernierY > innerHeight - marge ? (dernierY - innerHeight + marge) / 4 : 0;
      if (v) { scrollBy(0, Math.max(-22, Math.min(22, v))); suivre(); }
      defile = requestAnimationFrame(boucle);
    };
    defile = requestAnimationFrame(boucle);
    const bouger = (ev) => {
      dernierX = ev.clientX; dernierY = ev.clientY;
      li.style.top = `${ev.clientY - decalage}px`;
      suivre();
    };
    const finir = () => {
      cancelAnimationFrame(defile);
      prise.removeEventListener('pointermove', bouger);
      document.body.classList.remove('glisse-en-cours');
      tuileCible?.classList.remove('cible-depot');
      if (ongletCible) {
        // Lâchée sur un onglet : la tâche reprend sa place, puis on choisit le projet dans cet onglet.
        const o = ongletCible.dataset.onglet;
        place.remove();
        li.classList.remove('en-glisse');
        li.style.width = li.style.left = li.style.top = '';
        rendre(); // la tâche reprend sa place
        const t = S.taches.find((x) => x.id === li.dataset.id);
        if (!t) return;
        const dans = S.projets.filter((p) => p.onglet === o && p.couleur !== 'gris');
        // 2.22.4 : toujours le choix — un projet de l'onglet, un nouveau projet, ou une copie du projet d'origine.
        const el = $(`.espace[data-onglet="${CSS.escape(o)}"]`);
        if (el) menuDeplacerTache(el, t, o);
        return;
      }
      liste.insertBefore(li, place);
      place.remove();
      li.classList.remove('en-glisse');
      li.style.width = li.style.left = li.style.top = '';
      const apres = [...liste.querySelectorAll(':scope > .tache[data-id]')].map((x) => x.dataset.id);
      const cibleId = liste.closest('.tuile[data-id]')?.dataset.id;
      if (cibleId && cibleId !== projetId) {
        const t = S.taches.find((x) => x.id === li.dataset.id);
        if (t) deplacerTache(t, cibleId, apres);
        return;
      }
      if (apres.join() !== avant.join()) ordonnerTaches(projetId, apres);
    };
    prise.addEventListener('pointermove', bouger);
    prise.addEventListener('pointerup', finir, { once: true });
    prise.addEventListener('pointercancel', finir, { once: true });
  }

  /** Déplace une tâche vers un autre projet (2.17), avec « Annuler ».
      `idsVisibles` : ordre voulu des tâches visibles du projet cible (glisser) ; sinon la tâche va à la fin. */
  async function deplacerTache(t, cibleId, idsVisibles = null) {
    const origineId = t.projet_id;
    const cible = projetPar(cibleId);
    if (!cible || cibleId === origineId) return;
    const ordreOrigine = tachesDe(origineId).map((x) => x.id);
    let ids = null;
    if (idsVisibles) {
      const tous = [...tachesDe(cibleId).map((x) => x.id).filter((id) => id !== t.id), t.id];
      const visibles = new Set(idsVisibles);
      const file = [...idsVisibles];
      ids = tous.map((id) => (visibles.has(id) ? file.shift() : id));
    }
    const r = await essayer(() => api('tache_deplacer', { methode: 'POST', donnees: { id: t.id, projet_id: cibleId, ids } }));
    if (!r) { rendre(); return; }
    const local = S.taches.find((x) => x.id === t.id);
    if (local) { local.projet_id = cibleId; local.ordre = r.tache.ordre; }
    if (ids) ids.forEach((id, i) => { const x = S.taches.find((y) => y.id === id); if (x) x.ordre = i; });
    rendre();
    const visible = Boolean($(`.tache[data-id="${CSS.escape(t.id)}"]`));
    const court = texteBrut(t.texte).slice(0, 32) + (texteBrut(t.texte).length > 32 ? '…' : '');
    const autreOnglet = cible.onglet !== S.onglet;
    toast(`« ${court} » → ${cible.titre}${autreOnglet ? ` (onglet ${cible.onglet})` : visible ? '' : ' (masqué par le filtre)'}`, {
      annuler: async () => {
        const rr = await essayer(() => api('tache_deplacer', { methode: 'POST', donnees: { id: t.id, projet_id: origineId, ids: ordreOrigine } }));
        if (!rr) return;
        const x = S.taches.find((y) => y.id === t.id);
        if (x) x.projet_id = origineId;
        ordreOrigine.forEach((id, i) => { const y = S.taches.find((z) => z.id === id); if (y) y.ordre = i; });
        rendre();
      },
    });
  }

  /** `seulOnglet` : la tâche a été lâchée sur un onglet → seulement les projets de cet onglet. */
  function menuDeplacerTache(ancre, t, seulOnglet = null) {
    const champ = h('input', { type: 'search', class: 'champ-petit menu-recherche', placeholder: 'Trouver un projet', 'aria-label': 'Trouver un projet', autocomplete: 'off' });
    const zone = h('div', { class: 'menu-defile' });
    const possibles = S.projets.filter((p) => p.id !== t.projet_id && p.couleur !== 'gris' && !p.archive_le && (!seulOnglet || p.onglet === seulOnglet));
    const ordreGrp = (p) => { const i = S.groupements.indexOf(p.groupement); return i < 0 ? 999 : i; };
    const ordreOnglets = seulOnglet ? [seulOnglet] : [S.onglet, ...S.onglets.filter((o) => o !== S.onglet)];
    const remplir = () => {
      const q = sansAccents(champ.value.trim());
      const projets = possibles.filter((p) => !q || sansAccents(p.titre).includes(q) || sansAccents(p.groupement).includes(q) || sansAccents(p.onglet).includes(q));
      const items = [];
      for (const o of ordreOnglets) {
        const liste = projets.filter((p) => p.onglet === o).sort((a, b) => ordreGrp(a) - ordreGrp(b) || a.titre.localeCompare(b.titre, 'fr', { numeric: true }));
        if (!liste.length) continue;
        if (!seulOnglet && S.onglets.length > 1) items.push(h('div', { class: 'menu-groupe menu-onglet' }, o === S.onglet ? `${o} (onglet actuel)` : o));
        for (const p of liste) {
          items.push(h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); deplacerTache(t, p.id); } },
            h('span', { class: 'coche' }, p.couleur !== 'blanc' ? h('span', { class: 'point fond-couleur', 'data-couleur': p.couleur, 'aria-hidden': 'true' }) : h('span', { class: 'point point-vide', 'aria-hidden': 'true' })),
            h('span', { class: 'menu-libelle' }, p.titre, h('span', { class: 'menu-sous' }, p.groupement)), h('span', { class: 'menu-compte' }, String(tachesDe(p.id).length))));
        }
      }
      if (!items.length) items.push(h('p', { class: 'aj-vide menu-aucun' }, possibles.length ? 'Aucun projet.' : seulOnglet ? `Aucun projet en cours dans « ${seulOnglet} ».` : 'Aucun autre projet en cours.'));
      zone.replaceChildren(...items);
    };
    champ.addEventListener('input', remplir);
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = zone.querySelector('.menu-item'); if (b) { e.preventDefault(); b.click(); } } });
    remplir();
    // Lâchée sur un onglet : aussi « Nouveau projet » et « Copier le projet » (sans ses autres tâches).
    let pied = null;
    if (seulOnglet) {
      const source = projetPar(t.projet_id);
      pied = h('div', { class: 'deplacer-pied' });
      const options = () => pied.replaceChildren(
        h('div', { class: 'menu-separateur', role: 'separator' }),
        h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: nommer },
          h('span', { class: 'coche' }, icone('plus', 15, 2.4)), h('span', { class: 'menu-libelle' }, 'Nouveau projet…', h('span', { class: 'menu-sous' }, 'La tâche y sera seule'))),
        source ? h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); deplacerVersNouveau(t, seulOnglet, { titre: source.titre, copie: source }); } },
          h('span', { class: 'coche' }, icone('copier', 15, 2)), h('span', { class: 'menu-libelle' }, `Copier le projet « ${source.titre} »`, h('span', { class: 'menu-sous' }, 'Même nom, groupement, couleur et lien ; sans les autres tâches'))) : null);
      const nommer = () => {
        const nom = h('input', { type: 'text', class: 'champ-petit', placeholder: 'Nom du nouveau projet', maxlength: '120', autocomplete: 'off', 'aria-label': 'Nom du nouveau projet' });
        const creer = () => { const v = nom.value.trim(); if (!v) { nom.focus(); return; } fermerPopover(); deplacerVersNouveau(t, seulOnglet, { titre: v, groupement: source?.groupement }); };
        nom.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); creer(); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); options(); } });
        pied.replaceChildren(h('div', { class: 'menu-separateur', role: 'separator' }),
          h('div', { class: 'liens-ajout deplacer-nouveau' }, nom, h('button', { type: 'button', class: 'bouton bouton-principal bouton-petit', onclick: creer }, 'Créer')));
        nom.focus();
      };
      options();
    }
    ouvrirPopover(ancre, h('div', { class: 'menu-liste menu-filtre menu-projets', role: 'menu' },
      seulOnglet ? h('div', { class: 'popover-titre menu-titre-deplacer' }, `Déplacer dans « ${seulOnglet} »`) : null,
      possibles.length > 6 ? champ : null, zone, pied), { classe: 'popover-menu', titre: 'Déplacer vers' });
    if (possibles.length > 6) champ.focus();
  }

  /** Crée un projet dans l'onglet `onglet` (copie de `copie` au besoin), puis y déplace la tâche. */
  async function deplacerVersNouveau(t, onglet, { titre, groupement = null, copie = null }) {
    const g = (copie || {}).groupement || groupement;
    const r = await essayer(() => api('projet_creer', { methode: 'POST', donnees: { titre, onglet, groupement: S.groupements.includes(g) ? g : S.groupements[0] } }));
    if (!r) return;
    const id = r.projet.id;
    if (copie && ((copie.couleur && copie.couleur !== 'blanc' && copie.couleur !== 'gris') || copie.lien)) {
      const maj = {};
      if (copie.couleur && copie.couleur !== 'blanc' && copie.couleur !== 'gris') maj.couleur = copie.couleur;
      if (copie.lien) maj.lien = copie.lien;
      await essayer(() => api('projet_modifier', { methode: 'POST', donnees: { id, ...maj } }));
    }
    await essayer(charger);
    await deplacerTache(S.taches.find((x) => x.id === t.id) || t, id);
  }

  function tacheAuClavier(e, t) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const tuileEl = $(`.tuile[data-id="${CSS.escape(t.projet_id)}"]`);
    if (!tuileEl) return;
    const ids = [...tuileEl.querySelectorAll('.taches > .tache[data-id]')].map((x) => x.dataset.id);
    const i = ids.indexOf(t.id), j = e.key === 'ArrowUp' ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    ordonnerTaches(t.projet_id, ids).then(() => {
      rendre();
      $(`.tache[data-id="${CSS.escape(t.id)}"] .prise-tache`)?.focus();
    });
  }

  /** Tri ponctuel des tâches d'un projet : devient le nouvel ordre (on peut ensuite glisser), avec « Annuler ». */
  function trierTachesProjet(p, mode) {
    const taches = tachesDe(p.id);
    const avant = taches.map((t) => t.id);
    const rang = (t) => ({ rouge: 0, orange: 1, jaune: 2, vert: 3, pause: 4 }[groupeTache(t)] ?? 5);
    const cmp = {
      alpha: (a, b) => texteBrut(a.texte).localeCompare(texteBrut(b.texte), 'fr', { sensitivity: 'base', numeric: true }),
      anciennes: (a, b) => (a.cree_le < b.cree_le ? -1 : a.cree_le > b.cree_le ? 1 : 0),
      recentes: (a, b) => (a.cree_le > b.cree_le ? -1 : a.cree_le < b.cree_le ? 1 : 0),
      couleur: (a, b) => rang(a) - rang(b) || a.ordre - b.ordre,
    }[mode];
    const apres = [...taches].sort(cmp).map((t) => t.id);
    if (apres.join() === avant.join()) { toast('Les tâches étaient déjà dans cet ordre.'); return; }
    ordonnerTaches(p.id, apres).then(() => {
      rendre();
      toast('Tâches triées', { annuler: () => ordonnerTaches(p.id, avant).then(rendre) });
    });
  }

  function menuTriTaches(ancre, p) {
    menuChoix(ancre, 'Trier les tâches', [
      { v: 'couleur', l: 'Urgentes d’abord (pastille)' },
      { v: 'alpha', l: 'Ordre alphabétique' },
      { v: 'anciennes', l: 'Plus anciennes d’abord' },
      { v: 'recentes', l: 'Plus récentes d’abord' },
    ], null, (v) => trierTachesProjet(p, v));
  }

  /* ---------- Lien d'un projet (2.9) : un maillon de chaîne, jamais l'adresse entière ---------- */

  function decrireLien(url) {
    let u;
    try { u = new URL(url); } catch { return { nom: 'Lien', hote: '' }; }
    const hote = u.hostname.replace(/^www\./, '');
    if (hote === 'mail.google.com') return { nom: /#[^/]+\/.+/.test(u.hash) ? 'Courriel Gmail' : 'Gmail', hote };
    if (hote === 'drive.google.com') return { nom: /\/folders\//.test(u.pathname) ? 'Dossier Google Drive' : 'Fichier Google Drive', hote };
    if (hote === 'docs.google.com') {
      const type = u.pathname.split('/')[1];
      return { nom: { spreadsheets: 'Google Sheets', document: 'Google Docs', presentation: 'Google Slides', forms: 'Google Forms' }[type] || 'Document Google', hote };
    }
    return { nom: hote, hote };
  }

  function lienProjet(p) {
    if (!p.lien || !/^https?:\/\//i.test(p.lien)) return null;
    const { nom } = decrireLien(p.lien);
    return h('a', {
      class: 'lien-projet', href: p.lien, target: '_blank', rel: 'noopener noreferrer',
      title: `Ouvrir : ${nom}`, 'aria-label': `Ouvrir le lien du projet ${p.titre} (${nom})`,
    }, icone('lien', 15, 2.2));
  }

  /** Petite fenêtre pour ajouter, modifier ou retirer un lien (projet ou tâche). */
  function editerLien(ancre, { titre, actuel, enregistrer, aide }) {
    const champ = h('input', { type: 'url', class: 'champ-petit champ-lien', inputmode: 'url', placeholder: 'Coller un lien : courriel Gmail, dossier Drive, site web…', value: actuel || '', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Adresse du lien' });
    const apercu = h('p', { class: 'lien-apercu' });
    const majApercu = () => {
      const v = champ.value.trim();
      if (!v) { apercu.textContent = aide; return; }
      const url = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
      const d = decrireLien(url);
      apercu.textContent = d.hote ? `→ ${d.nom}` : 'Adresse à vérifier';
    };
    champ.addEventListener('input', majApercu);
    majApercu();
    const valider = async () => {
      const v = champ.value.trim();
      fermerPopover(true);
      const lien = await enregistrer(v || null);
      if (lien) toast(`Lien ajouté : ${decrireLien(lien).nom}`);
    };
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); valider(); } });
    ouvrirPopover(ancre, [
      h('div', { class: 'popover-titre' }, actuel ? `Modifier le lien ${titre}` : `Ajouter un lien ${titre === 'de la tâche' ? 'à la tâche' : 'au projet'}`),
      champ, apercu,
      h('div', { class: 'pied-pop' },
        actuel ? h('button', { type: 'button', class: 'bouton bouton-texte a-gauche', onclick: async () => { fermerPopover(true); await enregistrer(null); toast('Lien retiré'); } }, 'Retirer') : null,
        h('button', { type: 'button', class: 'bouton bouton-texte', onclick: () => fermerPopover(true) }, 'Annuler'),
        h('button', { type: 'button', class: 'bouton bouton-principal', onclick: valider }, 'Enregistrer')),
    ], { titre: 'Lien', classe: 'pop-lien', aligner: 'gauche' });
    champ.focus(); champ.select();
  }

  function editerLienProjet(p, ancre) {
    editerLien(ancre, {
      titre: 'du projet', actuel: p.lien, aide: 'Une icône 🔗 apparaîtra à côté du nom du projet.',
      enregistrer: async (v) => { const ok = await modifierProjet(p, { lien: v }); return ok && v ? p.lien : null; },
    });
  }

  /* ---------- Liens d'une tâche (2.18) : plusieurs, chacun avec son icône ---------- */

  /** Sorte de lien → icône : courriel Gmail, dossier Drive, document Google, autre. */
  function sorteLien(url) {
    let u;
    try { u = new URL(url); } catch { return 'lien'; }
    const hote = u.hostname.replace(/^www\./, '');
    if (hote === 'mail.google.com') return 'enveloppe';
    if (hote === 'drive.google.com') return /\/folders\//.test(u.pathname) ? 'dossier' : 'document';
    if (hote === 'docs.google.com') return 'document';
    return 'lien';
  }
  const nomLien = (l) => l.nom || decrireLien(l.url).nom;
  const liensOk = (t) => (t.liens || []).filter((l) => /^https?:\/\//i.test(l.url));

  /** Icônes cliquables des liens (au plus `max`, puis « +n »). */
  function iconesLiens(t, max, surPlus) {
    const liens = liensOk(t);
    const montres = liens.length > max ? liens.slice(0, max - 1) : liens;
    const reste = liens.length - montres.length;
    return [
      ...montres.map((l) => h('a', {
        class: 'lien-tache', href: l.url, target: '_blank', rel: 'noopener noreferrer', 'data-sorte': sorteLien(l.url),
        title: `Ouvrir : ${nomLien(l)}`, 'aria-label': `Ouvrir le lien : ${nomLien(l)}`,
      }, icone(sorteLien(l.url), 14, 2.1))),
      reste > 0 ? h('button', { type: 'button', class: 'liens-plus', title: `${reste} autre${reste > 1 ? 's' : ''} lien${reste > 1 ? 's' : ''}`, 'aria-label': `Voir les ${liens.length} liens`, onclick: surPlus }, `+${reste}`) : null,
    ];
  }

  function lienTache(t) {
    if (liensOk(t).length) {
      const zone = h('span', { class: 'lien-tache-zone' });
      const ouvrir = (e) => editerLiensTache(t, e.currentTarget);
      ajouter(zone, [
        ...iconesLiens(t, 4, ouvrir),
        h('button', { type: 'button', class: 'lien-modifier', 'aria-label': 'Gérer les liens de la tâche', title: 'Ajouter ou modifier des liens', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: ouvrir }, icone('bas', 12, 2.4)),
      ]);
      return zone;
    }
    return h('button', { type: 'button', class: 'rec-bouton lien-bouton', 'aria-label': 'Ajouter un lien à cette tâche', title: 'Ajouter un lien', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: (e) => editerLiensTache(t, e.currentTarget) }, icone('lien', 14, 2.2));
  }

  /** Fenêtre « Liens de la tâche » : la liste (nom facultatif, retirer), et un champ pour en ajouter. */
  function editerLiensTache(t, ancre) {
    const liste = liensOk(t).map((l) => ({ ...l }));
    const zone = h('ul', { class: 'liens-liste' });
    const champ = h('input', { type: 'url', class: 'champ-petit champ-lien', inputmode: 'url', placeholder: 'Coller un lien : courriel Gmail, dossier Drive, site web…', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Adresse du lien à ajouter' });
    const apercu = h('p', { class: 'lien-apercu' });
    const aide = 'Pour un courriel : ouvre-le dans Gmail et copie l’adresse de la page.';
    const majApercu = () => {
      const v = champ.value.trim();
      if (!v) { apercu.textContent = liste.length >= Noyau.MAX_LIENS ? `Maximum atteint (${Noyau.MAX_LIENS} liens).` : aide; return; }
      const d = decrireLien(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`);
      apercu.textContent = d.hote ? `→ ${d.nom} — Entrée pour l’ajouter` : 'Adresse à vérifier';
    };
    const remplir = (focusNom = -1) => {
      zone.replaceChildren(...liste.map((l, i) => {
        const nom = h('input', { type: 'text', class: 'champ-petit lien-nom', value: l.nom, maxlength: '80', placeholder: decrireLien(l.url).nom, 'aria-label': `Nom du lien ${i + 1} (facultatif)`, title: 'Nom facultatif, ex. « Courriel de Julie, 1er déc. »' });
        nom.addEventListener('input', () => { l.nom = nom.value; });
        nom.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); champ.focus(); } });
        if (i === focusNom) setTimeout(() => nom.focus());
        return h('li', { class: 'lien-ligne', 'data-sorte': sorteLien(l.url) },
          h('a', { class: 'lien-tache', 'data-sorte': sorteLien(l.url), href: l.url, target: '_blank', rel: 'noopener noreferrer', title: `Ouvrir : ${decrireLien(l.url).nom}`, 'aria-label': `Ouvrir : ${nomLien(l)}` }, icone(sorteLien(l.url), 15, 2.1)),
          nom,
          h('button', { type: 'button', class: 'bouton-icone lien-retirer', 'aria-label': `Retirer le lien ${nomLien(l)}`, title: 'Retirer ce lien', onclick: () => { liste.splice(i, 1); remplir(); majApercu(); } }, icone('fermer', 14, 2.2)));
      }));
      if (!liste.length) zone.append(h('li', { class: 'liens-vide' }, 'Aucun lien pour l’instant.'));
    };
    const ajouterChamp = () => {
      const v = champ.value.trim();
      if (!v) return true;
      if (liste.length >= Noyau.MAX_LIENS) { toast(`Au plus ${Noyau.MAX_LIENS} liens par tâche.`, { erreur: true }); return false; }
      let url;
      try { url = Noyau.lienValide(v); } catch (e) { toast(e.message || 'Ce lien n’est pas une adresse web valide.', { erreur: true }); return false; }
      if (liste.some((l) => l.url === url)) { toast('Ce lien est déjà dans la liste.'); champ.value = ''; majApercu(); return true; }
      liste.push({ url, nom: '' });
      champ.value = '';
      remplir(liste.length - 1);
      majApercu();
      return true;
    };
    champ.addEventListener('input', majApercu);
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ajouterChamp(); } });
    champ.addEventListener('paste', () => setTimeout(() => { if (/^\S+$/.test(champ.value.trim()) && /^https?:\/\//i.test(champ.value.trim())) ajouterChamp(); }, 0));
    const enregistrer = async () => {
      if (!ajouterChamp()) return;
      const avant = JSON.stringify(liensOk(t).map((l) => [l.url, l.nom || '']));
      const apres = liste.map((l) => ({ url: l.url, nom: l.nom.trim() }));
      fermerPopover(true);
      if (JSON.stringify(apres.map((l) => [l.url, l.nom])) === avant) return;
      const r = await essayer(() => api('tache_modifier', { methode: 'POST', donnees: { id: t.id, liens: apres } }));
      if (!r) return;
      Object.assign(t, r.tache);
      if (!editionActive) rendre();
      toast(apres.length ? `${apres.length} lien${apres.length > 1 ? 's' : ''} sur la tâche` : 'Liens retirés');
    };
    remplir();
    majApercu();
    ouvrirPopover(ancre, [
      h('div', { class: 'popover-titre' }, 'Liens de la tâche'),
      zone,
      h('div', { class: 'liens-ajout' }, champ, h('button', { type: 'button', class: 'bouton', onclick: () => { ajouterChamp(); champ.focus(); } }, icone('plus', 14), 'Ajouter')),
      apercu,
      h('div', { class: 'pied-pop' },
        h('button', { type: 'button', class: 'bouton bouton-texte', onclick: () => fermerPopover(true) }, 'Annuler'),
        h('button', { type: 'button', class: 'bouton bouton-principal', onclick: enregistrer }, 'Enregistrer')),
    ], { titre: 'Liens de la tâche', classe: 'pop-lien pop-liens' });
    champ.focus();
  }


  /** Couleur écrite en toutes lettres, visible seulement à l'impression noir et blanc. */
  function libelleCouleurImpression(c) {
    const info = COULEURS[c];
    if (!info || c === 'blanc') return null;
    return h('span', { class: 'imp-libelle', 'aria-hidden': 'true' }, c === 'gris' ? 'Complété' : info.nom);
  }

  function pastilleTache(t) {
    const c = t.couleur || 'blanc';
    const nom = COULEURS[c]?.nom || 'blanc';
    const depuis = c !== 'blanc' && t.couleur_depuis ? ` depuis le ${fmtCourt.format(lireDate(t.couleur_depuis))}` : '';
    return h('button', {
      type: 'button', class: 'pastille-tache', 'data-couleur': c, 'aria-haspopup': 'dialog', 'aria-expanded': 'false',
      'aria-label': c === 'blanc' ? 'Donner une couleur à cette tâche' : `Couleur : ${nom}${depuis}${depuis.endsWith('.') ? '' : '.'} Changer la couleur`,
      title: c === 'blanc' ? 'Couleur de la tâche' : `${nom.charAt(0).toUpperCase() + nom.slice(1)}${depuis}`,
      onclick: (e) => menuCouleurTache(e.currentTarget, t),
    }, h('span', { class: 'rond' }));
  }

  function menuCouleurTache(ancre, t) {
    const actuelle = t.couleur || 'blanc';
    // 2.23 : une ligne par sens ; à gauche la couleur pleine, à droite la même « en pause ».
    const choix = (c, libelle) => h('button', {
      type: 'button', class: 'choix-couleur', 'data-couleur': c, 'aria-label': c === 'blanc' ? 'Sans couleur' : COULEURS[c].nom,
      'aria-pressed': String(actuelle === c), onclick: () => { fermerPopover(true); if (c !== actuelle) changerCouleurTache(t, c); },
    }, h('span', { class: 'rond fond-couleur', 'aria-hidden': 'true' }), h('span', null, libelle));
    ouvrirPopover(ancre, [
      h('div', { class: 'choix-couleurs' },
        ['rouge', 'orange', 'jaune', 'vert'].flatMap((c) => [choix(c, COULEURS[c].nom), choix(`${c}-p`, 'En pause')]),
        choix('blanc', 'Sans couleur')),
    ], { titre: 'Couleur de la tâche', aligner: 'gauche', classe: 'pop-couleur-tache' });
    $('.pop-couleur-tache [aria-pressed="true"]')?.focus();
  }

  async function changerCouleurTache(t, c) {
    const r = await essayer(() => api('tache_modifier', { methode: 'POST', donnees: { id: t.id, couleur: c } }));
    if (!r) return;
    Object.assign(t, r.tache);
    if (!editionActive) rendre();
  }

  function sectionCompletes(liste) {
    const ouvert = S.completesOuverts;
    return h('section', { class: 'completes', 'aria-label': 'Projets complétés' },
      h('button', { type: 'button', class: 'completes-bascule', 'aria-expanded': String(ouvert), onclick: () => { S.completesOuverts = !ouvert; rendre(); } },
        icone('bas', 16, 2.2), `Complétés · ${liste.length}`),
      ouvert && h('div', { class: 'tuiles' }, liste.map(({ projet: p, taches }) => h('article', { class: 'tuile tuile-repliee', 'data-id': p.id },
        h('div', { class: 'tuile-entete' },
          h('span', { class: 'carre-projet carre-fixe fond-couleur', 'data-couleur': 'gris', 'aria-hidden': 'true' }),
          h('h2', { class: 'tuile-titre' }, p.titre),
          h('span', { class: 'age' }, `complété le ${dateCourte(lireDate(p.complete_le || p.couleur_depuis))}${taches.length ? ` · ${taches.length} tâche${taches.length > 1 ? 's' : ''} ouverte${taches.length > 1 ? 's' : ''}` : ''}`),
          h('button', { type: 'button', class: 'bouton bouton-petit', onclick: () => retablirProjet(p) }, 'Rétablir'),
          h('button', { type: 'button', class: 'bouton bouton-petit bouton-principal', onclick: () => archiverProjet(p) }, 'Archiver'))))));
  }

  /* ---------- Actions sur les projets ---------- */

  async function nouveauProjet() {
    await essayer(async () => {
      const r = await api('projet_creer', { methode: 'POST', donnees: { titre: 'Nouveau projet', groupement: S.filtre.groupement || S.groupements[0], onglet: S.onglet } });
      S.projets.unshift(r.projet);
      S.couleurs.push({ projet_id: r.projet.id, couleur: 'blanc', le: r.projet.cree_le });
      S.filtre.du = null; S.filtre.au = null; S.filtre.couleur = 'toutes';
      S.editionTitre = r.projet.id;
      rendre();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function editerTitre(p, el, nouveau = false) {
    editer(el, {
      valeur: p.titre, gras: false, toutSelectionner: nouveau,
      surValider: async (val, change, viaEntree) => {
        if (change) {
          const r = await essayer(() => api('projet_modifier', { methode: 'POST', donnees: { id: p.id, titre: val } }));
          if (r) Object.assign(p, r.projet);
          el.textContent = p.titre;
        }
        if (viaEntree && !tachesDe(p.id).length) { S.ajoutEnCours = p.id; ouvrirAjout(p.id); }
      },
    });
  }

  async function modifierProjet(p, champs) {
    const r = await essayer(() => api('projet_modifier', { methode: 'POST', donnees: { id: p.id, ...champs } }));
    if (!r) return null;
    Object.assign(p, r.projet);
    S.couleurs = S.couleurs.filter((c) => c.projet_id !== p.id).concat(r.couleurs);
    rendre();
    return r;
  }

  async function retablirProjet(p) {
    const r = await essayer(() => api('projet_retablir', { methode: 'POST', donnees: { id: p.id } }));
    if (!r) return;
    Object.assign(p, r.projet);
    S.couleurs = S.couleurs.filter((c) => c.projet_id !== p.id).concat(r.couleurs);
    rendre();
  }

  async function archiverProjet(p) {
    const n = tachesDe(p.id).length;
    if (n && !(await confirmer('Archiver le projet ?', `« ${p.titre} » et ses ${n} tâche${n > 1 ? 's' : ''} ouverte${n > 1 ? 's' : ''} iront dans les Archives. Rien n'est effacé.`, { ok: 'Archiver' }))) return;
    const r = await essayer(() => api('projet_archiver', { methode: 'POST', donnees: { id: p.id } }));
    if (!r) return;
    await essayer(charger);
    rendre();
    toast(`« ${p.titre} » est archivé.`);
  }

  async function supprimerProjet(p) {
    const n = tachesDe(p.id).length;
    const ok = await confirmer('Supprimer le projet ?',
      `« ${p.titre} »${n ? ` et ses ${n} tâche${n > 1 ? 's' : ''}` : ''} seront supprimés, ainsi que ses tâches archivées. Cette action est définitive. (Pour garder une trace, utilise plutôt « Archiver ».)`,
      { ok: 'Supprimer', danger: true });
    if (!ok) return;
    const r = await essayer(() => api('projet_supprimer', { methode: 'POST', donnees: { id: p.id } }));
    if (!r) return;
    await essayer(charger);
    rendre();
    toast(`« ${p.titre} » est supprimé.`);
  }

  /** Couleur du projet (2.16) : 60 petites cases, une colonne par famille (pâle en haut, foncé en bas). */
  function menuCouleur(ancre, p) {
    const choisir = (c) => { fermerPopover(); if (c !== p.couleur) modifierProjet(p, { couleur: c }); };
    const familles = Noyau.FAMILLES_PROJET.length;
    const parNuance = [];
    for (let n = 1; n <= 6; n++) for (const c of Noyau.PALETTE_PROJET) if (c.nuance === n) parNuance.push(c);
    const nomActuel = () => (COULEURS[p.couleur]?.groupe === 'projet' ? COULEURS[p.couleur].nom : '\u00a0');
    const nom = h('span', { class: 'case-nom', 'aria-hidden': 'true' }, nomActuel());
    const montrer = (c) => { nom.textContent = c ? COULEURS[c].nom : nomActuel(); };
    const cases = parNuance.map((c) => {
      const b = h('button', {
        type: 'button', class: 'case-couleur fond-couleur', 'data-couleur': c.id, 'aria-label': c.nom, title: c.nom,
        'aria-pressed': String(p.couleur === c.id), onclick: () => choisir(c.id),
      });
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') montrer(c.id); });
      b.addEventListener('focus', () => montrer(c.id));
      return b;
    });
    const grille = h('div', { class: 'cases-couleurs', role: 'group', 'aria-label': 'Couleurs : une colonne par famille, de pâle à foncé' }, cases);
    grille.addEventListener('pointerleave', () => montrer(null));
    // Flèches : gauche/droite = famille, haut/bas = nuance.
    grille.addEventListener('keydown', (e) => {
      const i = cases.indexOf(document.activeElement);
      if (i < 0) return;
      const pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -familles, ArrowDown: familles }[e.key];
      if (pas === undefined) return;
      e.preventDefault();
      const j = i + pas;
      if (j >= 0 && j < cases.length) cases[j].focus();
    });
    const option = (c, libelle) => h('button', {
      type: 'button', class: 'option-couleur', 'data-couleur': c, 'aria-pressed': String(p.couleur === c), onclick: () => choisir(c),
    }, h('span', { class: 'case-mini fond-couleur', 'aria-hidden': 'true' }), libelle);
    const ancienne = p.couleur !== 'blanc' && p.couleur !== 'gris' && COULEURS[p.couleur]?.groupe !== 'projet';
    ouvrirPopover(ancre, [
      grille,
      h('div', { class: 'cases-pied' },
        nom,
        h('span', { class: 'cases-options' }, option('blanc', 'Aucune'), option('gris', 'Complété'))),
      ancienne ? h('p', { class: 'cases-aide' }, 'Ancienne couleur de priorité : choisis-en une nouvelle au besoin. La priorité se donne maintenant aux tâches (pastille).') : null,
    ], { titre: 'Couleur du projet', classe: 'popover-cases' });
    const choisie = cases.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (choisie) choisie.focus({ preventScroll: true });
  }

  /** Change le groupement d'un projet, avec « Annuler » (utile si un filtre le fait disparaître de la vue). */
  async function changerGroupement(p, g) {
    const avant = p.groupement;
    const r = await modifierProjet(p, { groupement: g });
    if (!r) return;
    const cache = S.filtre.groupement && S.filtre.groupement !== g;
    toast(`« ${p.titre} » → ${g}${cache ? ' (masqué par le filtre)' : ''}`, { annuler: () => modifierProjet(p, { groupement: avant }) });
  }

  function menuGroupement(ancre, p) {
    ouvrirPopover(ancre, h('div', { class: 'menu-liste', role: 'menu' }, S.groupements.map((g) => h('button', {
      type: 'button', class: 'menu-item', role: 'menuitemradio', 'aria-checked': String(p.groupement === g),
      onclick: () => { fermerPopover(); if (g !== p.groupement) changerGroupement(p, g); },
    }, h('span', { class: 'coche' }, p.groupement === g ? icone('coche', 16, 2.4) : null), g)),
    h('div', { class: 'menu-separateur', role: 'separator' }),
    h('button', { type: 'button', class: 'menu-item menu-gerer', role: 'menuitem', onclick: () => { fermerPopover(); allerACarte('carte-groupements'); } }, h('span', { class: 'coche' }, icone('engrenage', 14, 2)), 'Gérer les groupements…')),
    { classe: 'popover-menu', titre: 'Groupement' });
  }

  function menuProjet(ancre, p) {
    ouvrirPopover(ancre, h('div', { class: 'menu-liste', role: 'menu' },
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); editerLienProjet(p, ancre); } }, icone('lien'), p.lien ? 'Modifier le lien…' : 'Ajouter un lien…'),
      p.lien && h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); modifierProjet(p, { lien: null }); toast('Lien retiré'); } }, icone('fermer'), 'Retirer le lien'),
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); menuGroupement(ancre, p); } }, icone('etiquette'), h('span', { class: 'menu-libelle' }, 'Changer le groupement…'), h('span', { class: 'menu-compte menu-valeur' }, p.groupement)),
      S.onglets.length > 1 && h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); menuOnglet(ancre, p); } }, icone('deplacer'), h('span', { class: 'menu-libelle' }, 'Changer d’onglet…'), h('span', { class: 'menu-compte menu-valeur' }, p.onglet)),
      tachesDe(p.id).length > 1 && h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); menuTriTaches(ancre, p); } }, icone('tri'), 'Trier les tâches…'),
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); modifierProjet(p, { couleur: 'gris' }); } }, icone('coche'), 'Marquer comme complété'),
      h('button', { type: 'button', class: 'menu-item', role: 'menuitem', onclick: () => { fermerPopover(); archiverProjet(p); } }, icone('archive'), 'Archiver le projet'),
      h('button', { type: 'button', class: 'menu-item danger', role: 'menuitem', onclick: () => { fermerPopover(); supprimerProjet(p); } }, icone('corbeille'), 'Supprimer le projet')),
    { titre: 'Actions du projet' });
  }

  /* ---------- Déplacer les tuiles ---------- */

  function enregistrerOrdre(idsVisibles) {
    // Les projets filtrés gardent leur place ; on réordonne seulement les visibles entre eux.
    const tous = [...S.projets].sort((a, b) => a.ordre - b.ordre || a.id - b.id);
    const visibles = new Set(idsVisibles);
    const file = [...idsVisibles];
    const nouvelOrdre = tous.map((p) => (visibles.has(p.id) ? file.shift() : p.id));
    nouvelOrdre.forEach((id, i) => { const p = projetPar(id); if (p) p.ordre = i; });
    S.projets.sort((a, b) => a.ordre - b.ordre);
    essayer(() => api('projets_ordonner', { methode: 'POST', donnees: { ids: nouvelOrdre } }));
  }

  function demarrerGlisser(e, tuileEl, poignee) {
    if (e.button !== 0 || editionActive) return;
    e.preventDefault();
    fermerPopover();
    const liste = tuileEl.parentElement;
    const r = tuileEl.getBoundingClientRect();
    const decalage = e.clientY - r.top;
    const place = h('div', { class: 'tuile-place', 'aria-hidden': 'true' });
    place.style.height = `${r.height}px`;
    liste.insertBefore(place, tuileEl);
    tuileEl.classList.add('en-glisse');
    tuileEl.style.width = `${r.width}px`;
    tuileEl.style.left = `${r.left}px`;
    tuileEl.style.top = `${r.top}px`;
    document.body.classList.add('glisse-en-cours');
    poignee.setPointerCapture(e.pointerId);
    let dernierY = e.clientY, defile = null, ongletCible = null;

    const deplacer = (ev) => {
      dernierY = ev.clientY;
      tuileEl.style.top = `${ev.clientY - decalage}px`;
      // 2.22 : une tuile lâchée sur un onglet change d'onglet.
      const el = ongletSous(ev.clientX, ev.clientY);
      const o = el && el.dataset.onglet !== S.onglet ? el : null;
      if (o !== ongletCible) { ongletCible?.classList.remove('cible-depot'); ongletCible = o; ongletCible?.classList.add('cible-depot'); }
      if (ongletCible) return;
      placer(ev.clientY);
      const marge = 70;
      const vitesse = ev.clientY < marge ? -14 : ev.clientY > window.innerHeight - marge ? 14 : 0;
      if (vitesse && !defile) {
        defile = setInterval(() => { window.scrollBy(0, vitesse); placer(dernierY); }, 16);
      } else if (!vitesse && defile) { clearInterval(defile); defile = null; }
    };
    const placer = (y) => {
      const autres = [...liste.querySelectorAll(':scope > .tuile:not(.en-glisse)')];
      let avant = null;
      for (const a of autres) {
        const ra = a.getBoundingClientRect();
        if (y < ra.top + ra.height / 2) { avant = a; break; }
      }
      if (avant) { if (place.nextElementSibling !== avant) liste.insertBefore(place, avant); }
      else if (liste.lastElementChild !== place) liste.append(place);
    };
    const finir = () => {
      clearInterval(defile);
      poignee.removeEventListener('pointermove', deplacer);
      poignee.removeEventListener('pointerup', finir);
      poignee.removeEventListener('pointercancel', finir);
      document.body.classList.remove('glisse-en-cours');
      liste.insertBefore(tuileEl, place);
      place.remove();
      tuileEl.classList.remove('en-glisse');
      tuileEl.style.width = tuileEl.style.left = tuileEl.style.top = '';
      if (ongletCible) {
        ongletCible.classList.remove('cible-depot');
        const p = projetPar(tuileEl.dataset.id);
        if (p) changerOnglet(p, ongletCible.dataset.onglet);
        return;
      }
      const ids = [...liste.querySelectorAll(':scope > .tuile')].map((x) => x.dataset.id);
      const avant = selection().filter((x) => x.projet.couleur !== 'gris').map((x) => x.projet.id);
      if (ids.join() !== avant.join()) enregistrerOrdre(ids);
    };
    poignee.addEventListener('pointermove', deplacer);
    poignee.addEventListener('pointerup', finir);
    poignee.addEventListener('pointercancel', finir);
  }

  function deplacerAuClavier(e, id) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const ids = selection().filter((x) => x.projet.couleur !== 'gris').map((x) => x.projet.id);
    const i = ids.indexOf(id);
    const j = e.key === 'ArrowUp' ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    enregistrerOrdre(ids);
    rendre();
    const p = $(`.tuile[data-id="${id}"] .poignee`);
    if (p) p.focus();
  }

  /* ---------- Actions sur les tâches ---------- */

  function ouvrirAjout(projetId) {
    const tuileEl = $(`.tuile[data-id="${projetId}"]`);
    if (!tuileEl) { S.ajoutEnCours = null; return; }
    const ul = $('.taches', tuileEl);
    const existant = $('.tache.nouvelle', ul);
    if (existant) { $('.tache-texte', existant).focus(); return; }
    const texte = h('span', { class: 'tache-texte', 'data-indice': 'Nouvelle tâche · Entrée pour ajouter' });
    const li = h('li', { class: 'tache nouvelle' }, h('span', { class: 'case-vide', 'aria-hidden': 'true' }), texte);
    ul.append(li);
    S.ajoutEnCours = projetId;
    editer(texte, {
      valeur: '',
      surValider: async (val, _change, viaEntree) => {
        S.ajoutEnCours = viaEntree ? projetId : null;
        const r = await essayer(() => api('tache_creer', { methode: 'POST', donnees: { projet_id: projetId, texte: val } }));
        if (!r) { li.remove(); return; }
        S.taches.push(r.tache);
        // Si une autre édition a commencé entre-temps, on insère la ligne sans tout redessiner.
        if (editionActive || pop) { li.replaceWith(ligneTache(r.tache)); return; }
        rendre();
      },
      surVide: () => { S.ajoutEnCours = null; li.remove(); },
      surEchap: () => { S.ajoutEnCours = null; li.remove(); },
    });
  }

  function editerTache(t, el) {
    editer(el, {
      valeur: t.texte,
      surValider: async (val, change) => {
        if (!change) return;
        const r = await essayer(() => api('tache_modifier', { methode: 'POST', donnees: { id: t.id, texte: val } }));
        if (r) Object.assign(t, r.tache);
        afficherTexte(el, t.texte);
      },
      surVide: async () => {
        const ok = await confirmer('Supprimer la tâche ?', `Le texte est vide. Supprimer « ${texteBrut(t.texte)} » ? (Pour la garder dans les Archives, coche-la plutôt.)`, { ok: 'Supprimer', danger: true });
        if (!ok) { afficherTexte(el, t.texte); return; }
        const r = await essayer(() => api('tache_supprimer', { methode: 'POST', donnees: { id: t.id } }));
        if (r) { S.taches = S.taches.filter((x) => x.id !== t.id); rendre(); }
        else afficherTexte(el, t.texte);
      },
    });
  }

  async function finaliser(t, li, caseACocher) {
    li.classList.add('faite');
    caseACocher.disabled = true;
    const r = await essayer(() => api('tache_finaliser', { methode: 'POST', donnees: { id: t.id } }));
    if (!r) { li.classList.remove('faite'); caseACocher.checked = false; caseACocher.disabled = false; return; }
    S.taches = S.taches.filter((x) => x.id !== t.id);
    S.compteArchives++;
    setTimeout(() => { if (!editionActive && !pop) rendre(); else li.remove(); }, 450);
    const suite = r.prochaine ? ` · revient le ${fmtCourt.format(lireDate(r.prochaine))}` : '';
    toast(`Tâche archivée${suite}`, {
      annuler: async () => {
        const rr = await essayer(() => api('tache_restaurer', { methode: 'POST', donnees: { id: t.id } }));
        if (rr) { await essayer(charger); rendre(); }
      },
    });
  }

  /* ---------- Récurrence ---------- */

  function menuRecurrence(ancre, t) {
    const base = new Date();
    const actuelle = t.recurrence;
    const e = {
      type: actuelle?.type || null,
      intervalle: actuelle?.intervalle || 1,
      jour_semaine: actuelle?.jour_semaine || ((base.getDay() + 6) % 7) + 1,
      jour_mois: actuelle?.jour_mois || base.getDate(),
      mois: actuelle?.mois || base.getMonth() + 1,
      jour: actuelle?.jour || base.getDate(),
      date: actuelle?.date || iso(plusJours(base, 7)),
    };
    const zoneDetails = h('div', { class: 'details-rec' });
    const prochaine = h('p', { class: 'prochaine', 'aria-live': 'polite' });
    const choix = h('div', { class: 'choix-type', role: 'radiogroup', 'aria-label': 'Fréquence' });
    const types = [[null, 'Jamais'], ['jour', 'Chaque jour'], ['semaine', 'Chaque semaine'], ['mois', 'Chaque mois'], ['annee', 'Chaque année'], ['date', 'Date précise']];
    let minuterie = null;

    const objet = () => {
      switch (e.type) {
        case 'jour': return { type: 'jour', intervalle: e.intervalle };
        case 'semaine': return { type: 'semaine', intervalle: e.intervalle, jour_semaine: Number(e.jour_semaine) };
        case 'mois': return { type: 'mois', intervalle: e.intervalle, jour_mois: e.jour_mois === 'dernier' ? 'dernier' : Number(e.jour_mois) };
        case 'annee': return { type: 'annee', intervalle: e.intervalle, mois: Number(e.mois), jour: Number(e.jour) };
        case 'date': return { type: 'date', date: e.date };
      }
      return null;
    };

    const apercu = () => {
      clearTimeout(minuterie);
      const r = objet();
      if (!r) { prochaine.textContent = 'Tâche unique : elle ne reviendra pas.'; return; }
      prochaine.textContent = '…';
      minuterie = setTimeout(async () => {
        try {
          const rep = await api('recurrence_apercu', { methode: 'POST', donnees: { recurrence: r, cree_le: t.cree_le } });
          prochaine.textContent = rep.prochaine
            ? `Si tu la coches aujourd'hui, elle reviendra le ${fmtLong.format(lireDate(rep.prochaine))}.`
            : 'Cette date est passée : choisis une date à venir.';
        } catch (err) { prochaine.textContent = err.message; }
      }, 200);
    };

    const intervalle = (unite) => {
      const input = h('input', { id: 'rec-n', class: 'champ-petit', type: 'number', min: '1', max: '365', value: String(e.intervalle) });
      input.addEventListener('input', () => { e.intervalle = Math.max(1, Math.min(365, parseInt(input.value, 10) || 1)); apercu(); });
      return [h('label', { for: 'rec-n' }, 'Tous les'), input, h('span', null, unite)];
    };
    const liste = (id, valeur, options, surChoix, libelle) => {
      const sel = h('select', { id, class: 'champ-petit', 'aria-label': libelle },
        options.map(([v, l]) => h('option', { value: String(v), selected: String(v) === String(valeur) }, l)));
      sel.addEventListener('change', () => { surChoix(sel.value); apercu(); });
      return sel;
    };
    const jours31 = Array.from({ length: 31 }, (_, i) => [i + 1, String(i + 1)]);

    const details = () => {
      zoneDetails.replaceChildren();
      switch (e.type) {
        case 'jour': ajouter(zoneDetails, [intervalle('jour(s)')]); break;
        case 'semaine': ajouter(zoneDetails, [intervalle('semaine(s), le'), liste('rec-js', e.jour_semaine, JOURS.map((j, i) => [i + 1, j]), (v) => { e.jour_semaine = v; }, 'Jour de la semaine')]); break;
        case 'mois': ajouter(zoneDetails, [intervalle('mois, le'), liste('rec-jm', e.jour_mois, [...jours31, ['dernier', 'dernier jour']], (v) => { e.jour_mois = v; }, 'Jour du mois')]); break;
        case 'annee': ajouter(zoneDetails, [intervalle('an(s), le'), liste('rec-j', e.jour, jours31, (v) => { e.jour = v; }, 'Jour'), liste('rec-m', e.mois, MOIS.map((m, i) => [i + 1, m]), (v) => { e.mois = v; }, 'Mois')]); break;
        case 'date': {
          const input = h('input', { id: 'rec-date', class: 'champ-petit', type: 'date', value: e.date, min: iso(plusJours(new Date(), 1)) });
          input.addEventListener('input', () => { if (input.value) { e.date = input.value; apercu(); } });
          ajouter(zoneDetails, [h('label', { for: 'rec-date' }, 'Elle revient une fois, le'), input]);
          break;
        }
      }
      zoneDetails.hidden = !e.type;
    };
    const boutonsTypes = () => {
      choix.replaceChildren(...types.map(([v, l]) => h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(e.type === v),
        onclick: () => { e.type = v; boutonsTypes(); details(); apercu(); positionner(); },
      }, l)));
    };
    boutonsTypes(); details(); apercu();

    const enregistrer = async () => {
      const r = objet();
      const rep = await essayer(() => api('tache_modifier', { methode: 'POST', donnees: { id: t.id, recurrence: r } }));
      if (!rep) return;
      Object.assign(t, rep.tache);
      fermerPopover();
      rendre();
      toast(r ? `Récurrence : ${libelleRecurrence(t.recurrence)}` : 'Récurrence retirée');
    };

    ouvrirPopover(ancre, [
      h('div', { class: 'popover-titre' }, 'Répéter cette tâche'),
      choix, zoneDetails, prochaine,
      h('div', { class: 'pied-pop' },
        h('button', { type: 'button', class: 'bouton bouton-texte', onclick: () => fermerPopover(true) }, 'Annuler'),
        h('button', { type: 'button', class: 'bouton bouton-principal bouton-petit', onclick: enregistrer }, 'Enregistrer')),
    ], { titre: 'Répéter cette tâche' }).style.width = '340px';
    positionner();
  }

  /* =========================================================
   * Calendrier (choix d'une période)
   * ======================================================= */

  function ouvrirCalendrier(ancre, duInitial, auInitial, surAppliquer, sujet) {
    let du = duInitial ? lireDate(duInitial) : null;
    let au = auInitial ? lireDate(auInitial) : (du ? new Date(du) : null);
    let affiche = new Date((du || new Date()).getFullYear(), (du || new Date()).getMonth(), 1);
    let raccourci = du ? 'perso' : null;

    const zone = h('div', { class: 'cal-principal' });
    const raccourcis = h('div', { class: 'cal-raccourcis' });
    const aujourd = aujourdhui();
    const RACCOURCIS = [
      ['auj', "Aujourd'hui", () => [aujourd, aujourd]],
      ['sem', 'Cette semaine', () => [lundiDe(aujourd), plusJours(lundiDe(aujourd), 6)]],
      ['semp', 'Semaine dernière', () => [plusJours(lundiDe(aujourd), -7), plusJours(lundiDe(aujourd), -1)]],
      ['mois', 'Ce mois-ci', () => [new Date(aujourd.getFullYear(), aujourd.getMonth(), 1), new Date(aujourd.getFullYear(), aujourd.getMonth() + 1, 0)]],
      ['moisp', 'Mois dernier', () => [new Date(aujourd.getFullYear(), aujourd.getMonth() - 1, 1), new Date(aujourd.getFullYear(), aujourd.getMonth(), 0)]],
      ['an', 'Cette année', () => [new Date(aujourd.getFullYear(), 0, 1), new Date(aujourd.getFullYear(), 11, 31)]],
    ];

    const dessiner = () => {
      raccourcis.replaceChildren(...RACCOURCIS.map(([cle, libelle, f]) => h('button', {
        type: 'button', 'aria-pressed': String(raccourci === cle),
        onclick: () => { [du, au] = f(); raccourci = cle; affiche = new Date(du.getFullYear(), du.getMonth(), 1); dessiner(); },
      }, libelle)));
      const premier = new Date(affiche);
      const debutGrille = plusJours(premier, -((premier.getDay() + 6) % 7));
      const jours = [];
      for (let i = 0; i < 42; i++) {
        const d = plusJours(debutGrille, i);
        if (i >= 35 && d.getMonth() !== affiche.getMonth()) break;
        const k = iso(d);
        const bout = du && (k === iso(du) || (au && k === iso(au)));
        const dans = du && au && d > du && d < au;
        jours.push(h('button', {
          type: 'button',
          class: 'cal-jour' + (d.getMonth() !== affiche.getMonth() ? ' hors' : '') + (k === iso(aujourd) ? ' aujourdhui' : '') + (bout ? ' bout' : '') + (dans ? ' dans' : ''),
          'aria-label': fmtLong.format(d), 'aria-pressed': String(Boolean(bout || dans)),
          onclick: () => {
            raccourci = 'perso';
            if (!du || (du && au && iso(du) !== iso(au))) { du = d; au = d; }
            else if (d < du) { au = du; du = d; }
            else { au = d; }
            dessiner();
          },
        }, d.getDate()));
      }
      const nb = du && au ? joursEntre(du, au) + 1 : 0;
      zone.replaceChildren(
        h('div', { class: 'cal-mois' },
          h('button', { type: 'button', class: 'cal-nav', 'aria-label': 'Mois précédent', onclick: () => { affiche = new Date(affiche.getFullYear(), affiche.getMonth() - 1, 1); dessiner(); } }, icone('gauche', 16, 2.2)),
          h('span', null, `${MOIS[affiche.getMonth()].replace(/^./, (c) => c.toUpperCase())} ${affiche.getFullYear()}`),
          h('button', { type: 'button', class: 'cal-nav', 'aria-label': 'Mois suivant', onclick: () => { affiche = new Date(affiche.getFullYear(), affiche.getMonth() + 1, 1); dessiner(); } }, icone('droite', 16, 2.2))),
        h('div', { class: 'cal-grille' }, ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j) => h('span', { class: 'cal-jsem', 'aria-hidden': 'true' }, j)), jours),
        h('div', { class: 'cal-pied' },
          h('span', { class: 'cal-resume' }, du ? `${plage(iso(du), iso(au || du))}${nb > 1 ? ` · ${nb} jours` : ''}` : 'Choisis un jour ou une plage'),
          h('div', { class: 'pied-pop' },
            h('button', { type: 'button', class: 'bouton bouton-texte', onclick: () => { fermerPopover(true); surAppliquer(null, null); } }, 'Effacer'),
            h('button', { type: 'button', class: 'bouton bouton-principal bouton-petit', disabled: !du, onclick: () => { fermerPopover(true); surAppliquer(iso(du), iso(au || du)); } }, 'Appliquer'))));
      positionner();
    };
    const el = ouvrirPopover(ancre, [h('div', { class: 'popover-titre visuellement-cache' }, sujet || 'Période'), raccourcis, zone], { classe: 'calendrier a-gauche-ancre', titre: 'Choisir une période' });
    dessiner();
    return el;
  }

  /* =========================================================
   * Vue « Archives »
   * ======================================================= */

  async function chargerArchives() {
    const a = S.arch;
    a.chargement = true;
    const params = { type: a.type };
    if (a.du) { params.du = a.du; params.au = a.au || a.du; }
    const d = await essayer(() => api('archives', { params }));
    a.chargement = false;
    if (d) a.donnees = d;
    if (S.vue === 'archives') rendre();
  }

  function selectionArchives() {
    const a = S.arch;
    const d = a.donnees;
    if (!d) return [];
    const projets = new Map(d.projets.map((p) => [p.id, p]));
    const groupes = new Map();
    for (const t of d.taches) {
      const p = projets.get(t.projet_id);
      if (!p) continue;
      if (a.groupement && p.groupement !== a.groupement) continue;
      if (a.couleur !== 'toutes') {
        if (groupeTache(t) !== a.couleur) continue;
      }
      if (!groupes.has(p.id)) groupes.set(p.id, { projet: p, taches: [] });
      groupes.get(p.id).taches.push(t);
    }
    return [...groupes.values()].sort((x, y) => x.projet.ordre - y.projet.ordre || x.projet.id - y.projet.id);
  }

  function vueArchives() {
    const a = S.arch;
    const groupes = selectionArchives();
    const n = groupes.reduce((s, g) => s + g.taches.length, 0);
    const libelle = plage(a.du, a.au);
    const coul = FILTRES_COULEUR.find((c) => c.cle === a.couleur);

    const filtres = h('section', { class: 'carte filtres sans-impression', 'aria-label': 'Filtres' },
      h('div', { class: 'rangee' },
        h('div', { class: 'segment', role: 'group', 'aria-label': 'Type de date' },
          [['cree', 'Créées'], ['finalise', 'Finalisées']].map(([v, l]) => h('button', {
            type: 'button', 'aria-pressed': String(a.type === v), onclick: () => { if (a.type !== v) { a.type = v; chargerArchives(); } },
          }, l))),
        h('button', {
          type: 'button', class: 'bouton bouton-periode', 'data-actif': String(Boolean(a.du)), 'aria-haspopup': 'dialog', 'aria-expanded': 'false',
          onclick: (e) => ouvrirCalendrier(e.currentTarget, a.du, a.au, (du, au) => { a.du = du; a.au = au; chargerArchives(); }, 'Période'),
        }, icone('calendrier'), libelle || 'Toutes les dates', icone('bas', 14, 2.2)),
        a.du && h('button', { type: 'button', class: 'effacer-periode', 'aria-label': 'Effacer la période', onclick: () => { a.du = null; a.au = null; chargerArchives(); } }, icone('fermer', 14)),
        (() => {
          const s = h('select', { class: 'select', 'aria-label': 'Groupement' },
            h('option', { value: '' }, 'Tous les groupements'),
            S.groupements.map((g) => h('option', { value: g, selected: a.groupement === g }, g)));
          s.addEventListener('change', () => { a.groupement = s.value; rendre(); });
          return s;
        })()),
      h('div', { class: 'rangee', role: 'group', 'aria-label': 'Couleur' },
        FILTRES_COULEUR.map((c) => h('button', {
          type: 'button', class: 'puce puce-petite', 'aria-pressed': String(a.couleur === c.cle),
          title: c.cle !== 'toutes' ? 'Selon la pastille de la tâche' : null,
          onclick: () => { a.couleur = c.cle; rendre(); },
        }, c.points && points(c.points), c.libelle))));

    let resume;
    if (!a.donnees) resume = h('p', { class: 'resume' }, 'Chargement…');
    else {
      const verbe = (a.type === 'cree' ? 'créée' : 'finalisée') + (n > 1 ? 's' : '');
      resume = h('p', { class: 'resume resume-ecran' },
        h('strong', null, `${n} tâche${n > 1 ? 's' : ''}`), ` ${verbe}`,
        libelle ? ` ${libelle.charAt(0).toLowerCase()}${libelle.slice(1)}` : ', toutes dates',
        a.groupement ? ` · ${a.groupement}` : '',
        a.couleur !== 'toutes' ? ` · ${coul.libelle.toLowerCase()}` : '',
        a.donnees.tronque ? ' (les 3000 plus récentes)' : '');
    }

    const liste = groupes.length
      ? h('section', { class: 'tuiles', 'aria-label': 'Résultats' }, groupes.map(({ projet: p, taches }) => h('article', { class: 'tuile arch-groupe' },
        h('div', { class: 'tuile-entete' },
          h('span', { class: 'carre-projet carre-fixe fond-couleur', 'data-couleur': p.couleur, 'aria-hidden': 'true' }),
          h('h2', { class: 'tuile-titre' }, p.titre),
          lienProjet(p),
          h('span', { class: 'etiquette' }, p.groupement),
          libelleCouleurImpression(p.couleur),
          p.archive_le && h('span', { class: 'age' }, 'projet archivé')),
        h('ul', { class: 'taches' }, taches.map((t) => {
          const texte = h('span', { class: 'tache-texte' });
          afficherTexte(texte, t.texte);
          return h('li', { class: 'arch-tache' },
            t.couleur && t.couleur !== 'blanc' ? h('span', { class: 'pastille-fixe', 'data-couleur': t.couleur, title: `Couleur : ${COULEURS[t.couleur]?.nom}` }, h('span', { class: 'rond' })) : null,
            texte,
            t.images ? h('button', { type: 'button', class: 'image-tache', title: `${t.images} image${t.images > 1 ? 's' : ''}`, 'aria-label': `Voir les images (${t.images})`, onclick: () => ouvrirImagesTache(t) }, icone('image', 14, 2), h('span', null, String(t.images))) : null,
            liensOk(t).length ? h('span', { class: 'lien-tache-zone' }, iconesLiens(t, 12)) : null,
            t.recurrence && h('span', { class: 'rec' }, icone('recurrence', 12, 2.2), libelleRecurrence(t.recurrence)),
            h('span', { class: 'meta', title: `Créée le ${dateLongue(lireDate(t.cree_le))}` }, `créée ${dateCourte(lireDate(t.cree_le))}`),
            h('span', { class: 'meta fort', title: `Finalisée le ${dateLongue(lireDate(t.finalise_le))}` }, `finalisée ${dateCourte(lireDate(t.finalise_le))}`),
            h('button', { type: 'button', class: 'restaurer', 'aria-label': `Remettre en cours : ${texteBrut(t.texte)}`, title: 'Remettre en cours', onclick: () => restaurerTache(t) }, icone('annuler')));
        })))))
      : (a.donnees ? h('div', { class: 'vide' }, h('p', null, 'Aucune tâche archivée ne correspond.')) : null);

    return h('div', { class: 'page' }, entete(), filtres, resume, liste);
  }

  async function restaurerTache(t) {
    const r = await essayer(() => api('tache_restaurer', { methode: 'POST', donnees: { id: t.id } }));
    if (!r) return;
    await essayer(charger);
    await chargerArchives();
    toast('Tâche remise en cours.');
  }

  /* =========================================================
   * Vue « Compte »
   * ======================================================= */

  async function chargerCompte() {
    S.compte.info = await Noyau.api('sauvegarde_info');
    if (S.vue === 'compte' && S.ouvert) rendre();
    const e = Sync.etat();
    if (e.driveActif && Sync.jetonValide()) {
      try { S.compte.copies = await Sync.listerCopies(); S.compte.copiesErreur = null; }
      catch (err) { S.compte.copiesErreur = err.message; }
      if (S.vue === 'compte' && S.ouvert) rendre();
    }
  }

  /** Petite fenêtre à plusieurs choix. Résout avec la valeur du choix, ou null. */
  function choisir(titre, message, choix) {
    return new Promise((resoudre) => {
      const dlg = h('dialog', { class: 'confirmer', 'aria-labelledby': 'dlg-choix' },
        h('h2', { id: 'dlg-choix' }, titre),
        h('p', null, message),
        h('div', { class: 'pile-choix' },
          choix.map((c) => h('button', { type: 'button', class: 'bouton ' + (c.classe || ''), onclick: () => fermer(c.valeur) }, c.libelle)),
          h('button', { type: 'button', class: 'bouton bouton-texte', onclick: () => fermer(null) }, 'Annuler')));
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); fermer(null); });
      document.body.append(dlg);
      dlg.showModal();
      function fermer(v) { dlg.close(); dlg.remove(); resoudre(v); }
    });
  }

  function montrerCle(cle) {
    const dlg = h('dialog', { class: 'confirmer' },
      h('h2', null, 'Ta nouvelle clé de récupération'),
      h('p', null, "L'ancienne ne fonctionne plus. Range celle-ci en lieu sûr."),
      blocCle(cle),
      h('div', { class: 'pied-pop' }, h('button', { type: 'button', class: 'bouton bouton-principal', onclick: () => { dlg.close(); dlg.remove(); } }, "C'est rangé")));
    dlg.addEventListener('cancel', (e) => e.preventDefault());
    document.body.append(dlg);
    dlg.showModal();
  }

  function vueCompte() {
    const info = S.compte.info;
    const retour = h('button', { type: 'button', class: 'retour', onclick: () => allerA('encours') }, icone('gauche', 16, 2.2), 'Mes tâches');
    if (!info) return h('div', { class: 'page page-large' }, retour, h('h1', { class: 'titre-page' }, 'Compte'), h('p', { class: 'chargement' }, 'Chargement…'));
    return h('div', { class: 'page page-large' },
      retour,
      h('header', null, h('h1', { class: 'titre-page' }, 'Compte'), h('p', { class: 'sous-titre' }, `Mes tâches · version ${Noyau.VERSION_APP}`)),
      h('div', { class: 'colonnes' }, carteDrive(), carteSecurite()),
      h('div', { class: 'colonnes' }, carteVeille(), carteCopies()),
      carteOnglets(),
      carteGroupements(),
      carteEcheances(),
      cartePaye(),
      carteImpression(),
      h('h2', { class: 'titre-section' }, 'Sauvegarde en fichier .zip'),
      h('div', { class: 'colonnes' }, carteExport(info), carteImport(info)),
      h('div', { class: 'colonnes' }, carteInstaller(), carteAppareil()),
      carteFormat());
  }

  /* ---------- Google Drive ---------- */

  function carteDrive() {
    const e = Sync.etat();
    const titre = h('h2', { id: 't-drive' }, h('span', { class: 'pastille-icone' }, icone('nuage', 18)), 'Google Drive');
    if (!e.googleConfigure) {
      return h('section', { class: 'carte', 'aria-labelledby': 't-drive' }, titre,
        h('p', { class: 'alerte erreur' }, 'La connexion Google Drive n’est pas encore configurée pour cette app.'),
        h('p', { class: 'aide' }, 'En attendant, tes tâches sont chiffrées et enregistrées sur cet appareil seulement. Exporte un .zip de temps en temps.'));
    }
    if (!e.driveActif) {
      const b = h('button', { type: 'button', class: 'bouton bouton-principal' }, icone('nuage'), 'Brancher Google Drive');
      b.addEventListener('click', () => occupe(b, 'Connexion…', brancherDrive));
      return h('section', { class: 'carte', 'aria-labelledby': 't-drive' }, titre,
        h('p', { class: 'alerte erreur' }, 'Tes tâches sont sur cet appareil seulement.'),
        h('p', { class: 'aide' }, 'Branche Google Drive pour les retrouver sur tes autres appareils, et en cas de perte ou de vol de celui-ci. Seul le coffre chiffré y est envoyé.'),
        b);
    }
    const lignes = [
      ['Compte Google', e.compte || '—'],
      ['Dernier enregistrement', e.dernierEnvoi ? `${dateCourte(new Date(e.dernierEnvoi))} à ${heure(new Date(e.dernierEnvoi))}` : 'pas encore'],
      ['État', (TEXTES_SYNC[e.statut] || TEXTES_SYNC.local)[0] + (e.statut === 'erreur' && e.message ? ` : ${e.message}` : '')],
    ];
    const actions = [];
    if (Sync.jetonValide()) {
      const b = h('button', { type: 'button', class: 'bouton' }, 'Synchroniser maintenant');
      b.addEventListener('click', () => occupe(b, 'Synchronisation…', async () => {
        await essayer(() => Sync.synchroniser());
        await chargerCompte();
      }));
      actions.push(b);
    } else {
      actions.push(h('button', { type: 'button', class: 'bouton bouton-principal', onclick: reconnecterDrive }, 'Reconnecter Google Drive'));
    }
    actions.push(h('button', { type: 'button', class: 'bouton bouton-texte', onclick: debrancherDrive }, 'Débrancher'));
    return h('section', { class: 'carte', 'aria-labelledby': 't-drive' }, titre,
      h('dl', { class: 'infos' }, lignes.map(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
      h('p', { class: 'aide' }, 'Tes tâches sont dans le dossier « Mes tâches » de ton Drive, chiffrées. L’app ne peut voir aucun autre fichier de ton Drive.'),
      h('div', { class: 'rangee' }, actions));
  }

  async function brancherDrive() {
    try {
      await Sync.connecterGoogle();
      const r = await Sync.activerDrive();
      if (r === 'conflit') {
        const choix = await choisir('Un autre coffre est déjà dans ton Drive',
          "Ton Drive contient déjà un coffre « Mes tâches », différent de celui de cet appareil (créé séparément). Lequel veux-tu garder ?",
          [
            { valeur: 'drive', libelle: 'Utiliser celui du Drive (son mot de passe sera demandé)', classe: 'bouton-principal' },
            { valeur: 'appareil', libelle: 'Garder celui de cet appareil (celui du Drive va à la corbeille)' },
          ]);
        if (choix === 'drive') {
          if (!(await confirmer('Remplacer les tâches de cet appareil ?', "Les tâches de cet appareil seront remplacées par celles du Drive. Exporte d'abord un .zip si tu veux les garder.", { ok: 'Remplacer', danger: true }))) return;
          S.ouvert = false;
          await Sync.prendreCoffreDrive();
          afficherDeverrouillage({ nouvelAppareil: true });
          return;
        }
        if (choix === 'appareil') {
          await Sync.remplacerCoffreDrive();
          toast('Google Drive branché. Le coffre de cet appareil y est enregistré ; l’ancien est dans la corbeille du Drive pendant 30 jours.', { duree: 9000 });
        }
      } else if (r === 'fusionne') {
        await charger();
        toast('Google Drive branché. Tes tâches ont été fusionnées avec celles du Drive.');
      } else {
        toast('Google Drive branché. Tes tâches y sont enregistrées, chiffrées.');
      }
      await chargerCompte();
      rendre();
    } catch (err) {
      toast(err.message, { erreur: true });
    }
  }

  async function debrancherDrive() {
    const ok = await confirmer('Débrancher Google Drive ?',
      'Les tâches restent sur cet appareil et dans ton Drive, mais les prochains changements ne seront plus envoyés. Sans Drive, une perte de cet appareil emporte tes tâches.',
      { ok: 'Débrancher', danger: true });
    if (!ok) return;
    await Sync.deconnecterDrive();
    S.compte.copies = null;
    Agenda.charger({ force: true }).catch(() => {});
    rendre();
  }

  /* ---------- Sécurité ---------- */

  function carteSecurite() {
    const msg = h('p', { class: 'alerte', role: 'status', hidden: true });
    const bouton = h('button', { type: 'submit', class: 'bouton bouton-principal' }, 'Changer le mot de passe');
    const form = h('form', { class: 'carte', 'aria-labelledby': 't-securite', novalidate: true },
      h('h2', { id: 't-securite' }, h('span', { class: 'pastille-icone' }, icone('cadenas', 18)), 'Mot de passe'),
      champMotDePasse('mdp-actuel', 'Mot de passe actuel', 'current-password'),
      champMotDePasse('mdp-nouveau', 'Nouveau mot de passe (12 caractères ou plus)', 'new-password'),
      champMotDePasse('mdp-confirm', 'Confirmer le nouveau mot de passe', 'new-password'),
      msg,
      h('div', { class: 'rangee' },
        bouton,
        h('button', { type: 'button', class: 'bouton', onclick: () => verrouillerMaintenant('manuel') }, icone('cadenas'), 'Verrouiller maintenant')),
      h('details', { class: 'plus' },
        h('summary', null, 'Nouvelle clé de récupération'),
        h('p', { class: 'aide' }, "Si ta clé actuelle a été vue ou perdue. L'ancienne cessera de fonctionner. Il faut ton mot de passe actuel (champ ci-dessus)."),
        h('button', { type: 'button', class: 'bouton', onclick: (e) => nouvelleCle(e.currentTarget) }, 'Générer une nouvelle clé')));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      msg.hidden = false;
      const nouveau = $('#mdp-nouveau', form).value;
      if (nouveau !== $('#mdp-confirm', form).value) { msg.className = 'alerte erreur'; msg.textContent = 'Les deux nouveaux mots de passe ne sont pas identiques.'; return; }
      occupe(bouton, 'Changement…', async () => {
        try {
          await Sync.changerMotDePasse($('#mdp-actuel', form).value, nouveau);
          form.reset();
          msg.className = 'alerte succes';
          msg.textContent = 'Mot de passe changé. Sur tes autres appareils, il sera demandé au prochain déverrouillage.';
        } catch (err) { msg.className = 'alerte erreur'; msg.textContent = err.message; }
      });
    });

    async function nouvelleCle(b) {
      const mdp = $('#mdp-actuel', form).value;
      msg.hidden = false;
      if (!mdp) { msg.className = 'alerte erreur'; msg.textContent = 'Entre ton mot de passe actuel dans le premier champ.'; $('#mdp-actuel', form).focus(); return; }
      await occupe(b, 'Génération…', async () => {
        try {
          const cle = await Sync.nouvelleCleRecuperation(mdp);
          $('#mdp-actuel', form).value = '';
          msg.hidden = true;
          montrerCle(cle);
        } catch (err) { msg.className = 'alerte erreur'; msg.textContent = err.message; }
      });
    }
    return form;
  }

  /* ---------- Mise en veille ---------- */

  /* ---------- Impression ---------- */

  const IMPRESSION_DEFAUT = { imp_couleur: 'couleur', imp_colonnes: '2', imp_taille: 'normale', imp_dates: true, imp_recurrences: true, imp_cases: true, imp_notes: '0' };

  function reglagesImpression() {
    const r = Noyau.reglages();
    const o = {};
    for (const [k, v] of Object.entries(IMPRESSION_DEFAUT)) o[k] = r[k] === undefined ? v : r[k];
    return o;
  }

  /** Les choix d'impression deviennent des attributs sur <html>, lus par la feuille de style d'impression. */
  function appliquerImpression() {
    const o = reglagesImpression();
    const d = document.documentElement.dataset;
    d.impCouleur = o.imp_couleur;
    d.impColonnes = o.imp_colonnes;
    d.impTaille = o.imp_taille;
    d.impDates = o.imp_dates ? 'oui' : 'non';
    d.impRecurrences = o.imp_recurrences ? 'oui' : 'non';
    d.impCases = o.imp_cases ? 'oui' : 'non';
    d.impNotes = o.imp_notes;
  }
  window.addEventListener('beforeprint', () => { if (S.ouvert) appliquerImpression(); });

  function carteImpression() {
    const o = reglagesImpression();
    const changer = (cle, valeur) => { Noyau.changerReglages({ [cle]: valeur }); appliquerImpression(); rendre(); };
    const groupeChoix = (nom, libelle, cle, choix) => h('fieldset', { class: 'choix-impression' },
      h('legend', null, libelle),
      h('div', { class: 'segments' }, choix.map(([v, l, aide]) => h('label', { class: 'segment' + (String(o[cle]) === v ? ' actif' : ''), title: aide || null },
        h('input', { type: 'radio', name: nom, value: v, checked: String(o[cle]) === v, onchange: () => changer(cle, v) }), l))));
    const caseACocher = (cle, libelle) => h('label', { class: 'case-impression' },
      h('input', { type: 'checkbox', checked: Boolean(o[cle]), onchange: (e) => changer(cle, e.currentTarget.checked) }), libelle);

    const aides = {
      couleur: 'En-têtes de projet colorés et pastilles, comme à l’écran.',
      eco: 'Fonds blancs : seul un mince trait de couleur à gauche du projet et les pastilles restent. Beaucoup moins d’encre.',
      nb: 'Aucune encre de couleur. La couleur du projet est écrite en toutes lettres (ex. « bleu 4 ») ; pastilles : ● vive, ○ pastel.',
    };
    return h('section', { class: 'carte carte-impression', 'aria-labelledby': 't-impression' },
      h('h2', { id: 't-impression' }, h('span', { class: 'pastille-icone' }, icone('imprimer', 18)), 'Impression'),
      groupeChoix('imp-couleur', 'Couleurs', 'imp_couleur', [['couleur', 'Couleurs'], ['eco', 'Économie d’encre'], ['nb', 'Noir et blanc']]),
      h('p', { class: 'aide' }, aides[o.imp_couleur] || aides.couleur),
      h('div', { class: 'impression-grille' },
        groupeChoix('imp-colonnes', 'Mise en page', 'imp_colonnes', [['2', '2 colonnes'], ['1', '1 colonne']]),
        groupeChoix('imp-taille', 'Taille du texte', 'imp_taille', [['petite', 'Petite'], ['normale', 'Normale'], ['grande', 'Grande']]),
        groupeChoix('imp-notes', 'Lignes pour notes sous chaque projet', 'imp_notes', [['0', 'Aucune'], ['2', '2'], ['4', '4']])),
      h('fieldset', { class: 'choix-impression' }, h('legend', null, 'Afficher'),
        h('div', { class: 'cases-impression' },
          caseACocher('imp_cases', 'Cases à cocher'),
          caseACocher('imp_dates', 'Dates de création'),
          caseACocher('imp_recurrences', 'Récurrences'))),
      h('div', { class: 'actions-impression' },
        h('button', { type: 'button', class: 'bouton bouton-principal', onclick: () => { allerA('encours').then(choisirImpression); } }, icone('imprimer', 16), 'Imprimer « En cours »'),
        h('button', { type: 'button', class: 'bouton', onclick: () => { allerA('archives').then(() => setTimeout(imprimer, 300)); } }, 'Imprimer les archives')),
      h('p', { class: 'aide' }, 'L’impression reprend les filtres affichés (projet, recherche, groupement, dates, couleurs). Ces choix suivent tes appareils. Dans la fenêtre d’impression, « Enregistrer en PDF » crée un fichier.'));
  }

  function carteVeille() {
    const actuel = Number(Noyau.reglages().veille_minutes) || 0;
    const choix = [[1, '1 minute'], [5, '5 minutes'], [10, '10 minutes'], [15, '15 minutes'], [30, '30 minutes'], [60, '1 heure'], [120, '2 heures'], [480, '8 heures'], [0, 'Jamais']];
    if (!choix.some(([v]) => v === actuel)) choix.push([actuel, `${actuel} minutes`]);
    const sel = h('select', { id: 'veille', class: 'select' }, choix.map(([v, l]) => h('option', { value: String(v), selected: v === actuel }, l)));
    sel.addEventListener('change', async () => {
      const v = Number(sel.value);
      Noyau.changerReglages({ veille_minutes: v });
      await Sync.memoriserCle();
      demarrerVeille();
      rendre();
      toast(v ? `Verrouillage après ${sel.selectedOptions[0].textContent} sans activité.` : 'Mise en veille désactivée.');
    });
    return h('section', { class: 'carte', 'aria-labelledby': 't-veille' },
      h('h2', { id: 't-veille' }, h('span', { class: 'pastille-icone' }, icone('horloge', 18)), 'Mise en veille'),
      h('div', { class: 'champ' }, h('label', { for: 'veille' }, 'Verrouiller après'), sel),
      h('p', { class: 'aide' }, "Après ce délai sans activité, l'app se verrouille et redemande ton mot de passe, même si tu la fermes et la rouvres. Le réglage suit tes appareils."),
      actuel === 0 && h('p', { class: 'alerte erreur' }, 'Déconseillé : toute personne qui utilise cet appareil verra tes tâches.'));
  }

  /* ---------- Copies dans le Drive ---------- */

  function nomCopie(c) {
    const d = new Date(c.cree_le);
    const avant = c.nom.match(/avant-(\w+)/);
    return `${fmtCourtAn.format(d)} à ${heure(d)}${avant ? ` · avant ${avant[1] === 'import' ? 'un import' : 'une restauration'}` : ''}`;
  }

  function carteCopies() {
    const e = Sync.etat();
    const titre = h('h2', { id: 't-copies' }, h('span', { class: 'pastille-icone' }, icone('annuler', 18)), 'Revenir en arrière');
    const intro = h('p', { class: 'aide' }, 'Une copie par jour, plus une avant chaque import ou restauration. Les 60 plus récentes sont gardées dans ton Drive, chiffrées.');
    let corps;
    if (!e.driveActif) corps = h('p', { class: 'aide' }, 'Les copies quotidiennes sont gardées dans Google Drive. Branche Drive pour les activer.');
    else if (!Sync.jetonValide()) corps = h('button', { type: 'button', class: 'bouton', onclick: reconnecterDrive }, 'Reconnecter Google Drive pour voir les copies');
    else if (S.compte.copiesErreur) corps = h('p', { class: 'alerte erreur' }, S.compte.copiesErreur);
    else if (!S.compte.copies) corps = h('p', { class: 'aide' }, 'Chargement…');
    else if (!S.compte.copies.length) corps = h('p', { class: 'aide' }, 'La première copie sera faite aujourd’hui.');
    else {
      const tout = S.compte.toutesCopies;
      const liste = tout ? S.compte.copies : S.compte.copies.slice(0, 6);
      corps = h('div', null,
        liste.map((c) => h('div', { class: 'copie' },
          h('span', null, nomCopie(c)),
          h('button', { type: 'button', class: 'bouton bouton-petit', onclick: () => restaurerCopie(c) }, 'Restaurer'))),
        S.compte.copies.length > 6 && h('button', { type: 'button', class: 'lien', onclick: () => { S.compte.toutesCopies = !tout; rendre(); } },
          tout ? 'Voir moins' : `Voir les ${S.compte.copies.length} copies`));
    }
    return h('section', { class: 'carte', 'aria-labelledby': 't-copies' }, titre, intro, corps);
  }

  async function restaurerCopie(c) {
    const ok = await confirmer('Restaurer cette copie ?',
      `Tes tâches reviendront à leur état du ${nomCopie(c)}. Une copie de l'état actuel est faite juste avant, au cas où.`, { ok: 'Restaurer', danger: true });
    if (!ok) return;
    const r = await essayer(async () => { await Sync.restaurerCopie(c.id); return true; });
    if (!r) return;
    await charger();
    await chargerCompte();
    toast('Copie restaurée.');
  }

  /* ---------- Installer l'app ---------- */

  function carteInstaller() {
    const installee = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone;
    return h('section', { class: 'carte', 'aria-labelledby': 't-installer' },
      h('h2', { id: 't-installer' }, h('span', { class: 'pastille-icone' }, icone('telecharger', 18)), 'Installer l’app'),
      installee
        ? h('p', { class: 'alerte succes' }, 'L’app est installée sur cet appareil.')
        : [
          S.installation && h('button', {
            type: 'button', class: 'bouton bouton-principal',
            onclick: async () => { S.installation.prompt(); await S.installation.userChoice.catch(() => {}); S.installation = null; rendre(); },
          }, 'Installer sur cet appareil'),
          h('ul', { class: 'liste-aide' },
            h('li', null, h('strong', null, 'Ordinateur (Chrome ou Edge) : '), 'icône d’installation au bout de la barre d’adresse, ou menu ⋮ → « Installer Mes tâches ».'),
            h('li', null, h('strong', null, 'iPhone (Safari) : '), 'bouton Partager → « Sur l’écran d’accueil ».'),
            h('li', null, h('strong', null, 'Android (Chrome) : '), 'menu ⋮ → « Installer l’application ».')),
        ],
      h('p', { class: 'aide' }, 'Installée, l’app a sa propre icône et sa propre fenêtre, et fonctionne même sans Internet.'));
  }

  /* ---------- Cet appareil ---------- */

  function carteAppareil() {
    const e = Sync.etat();
    return h('section', { class: 'carte', 'aria-labelledby': 't-appareil' },
      h('h2', { id: 't-appareil' }, h('span', { class: 'pastille-icone' }, icone('appareil', 18)), 'Cet appareil'),
      h('p', { class: 'aide' }, 'Avant de donner, vendre ou faire réparer cet appareil : efface le coffre et la connexion Google qui y sont gardés. ' + (e.driveActif ? 'Tes tâches restent dans ton Drive.' : '')),
      !e.driveActif && h('p', { class: 'alerte erreur' }, 'Google Drive n’est pas branché : effacer cet appareil supprimerait tes tâches pour de bon. Exporte d’abord un .zip.'),
      h('button', { type: 'button', class: 'bouton bouton-danger', onclick: oublierAppareil }, 'Effacer cet appareil'));
  }

  async function oublierAppareil() {
    const e = Sync.etat();
    const ok = await confirmer('Effacer cet appareil ?',
      e.driveActif
        ? "Le coffre et la connexion Google gardés sur cet appareil seront effacés. Tes tâches restent dans ton Drive : tu les retrouveras avec ton mot de passe."
        : "ATTENTION : Google Drive n'est pas branché. Tes tâches seront supprimées définitivement, sauf si tu as un .zip.",
      { ok: 'Effacer', danger: true });
    if (!ok) return;
    if (e.driveActif) { try { await Sync.enregistrerMaintenant(); } catch { /* rien */ } }
    await Sync.oublierAppareil();
    location.reload();
  }

  /* ---------- Export / import .zip ---------- */

  function carteExport(info) {
    const s = S.sauv;
    const annees = info.annees.length ? info.annees : [{ annee: new Date().getFullYear(), taches: 0, projets: 0 }];
    if (s.periode === null) s.periode = String(annees[0].annee);
    const coches = { encours: true, archives: true, couleurs: true, images: true };
    const radioAnnee = h('input', { type: 'radio', name: 'periode', checked: s.periode !== 'tout' });
    const radioTout = h('input', { type: 'radio', name: 'periode', checked: s.periode === 'tout' });
    const selAnnee = h('select', { class: 'champ-petit', 'aria-label': 'Année' }, annees.map((a) => h('option', { value: String(a.annee), selected: String(a.annee) === s.periode }, String(a.annee))));
    const resume = h('span', { class: 'aide' });
    const nom = h('span', { class: 'fichier-nom' });

    const maj = () => {
      const p = radioTout.checked ? 'tout' : selAnnee.value;
      s.periode = p;
      nom.textContent = `taches-${p}_${iso(new Date())}.zip`;
      const t = p === 'tout' ? annees.reduce((x, a) => x + a.taches, 0) : (annees.find((a) => String(a.annee) === p)?.taches || 0);
      resume.textContent = p === 'tout' ? `${info.projets} projet${info.projets > 1 ? 's' : ''} · ${t} tâche${t > 1 ? 's' : ''}` : `${t} tâche${t > 1 ? 's' : ''} créée${t > 1 ? 's' : ''} en ${p}, avec leurs projets`;
    };
    radioAnnee.addEventListener('change', maj);
    radioTout.addEventListener('change', maj);
    selAnnee.addEventListener('change', () => { radioAnnee.checked = true; maj(); });
    maj();

    const caseInclure = (cle, libelle) => {
      const c = h('input', { type: 'checkbox', checked: true });
      c.addEventListener('change', () => { coches[cle] = c.checked; });
      return h('label', { class: 'option' }, c, libelle);
    };

    const telecharger = async () => {
      if (!coches.encours && !coches.archives) { toast('Coche au moins « Tâches en cours » ou « Archives ».', { erreur: true }); return; }
      await essayer(async () => {
        const lireImage = coches.images === false ? null : async (id, type) => new Uint8Array(await (await Sync.imageLire(id, 'img', type)).arrayBuffer());
        const { images: _i, ...options } = coches;
        const { blob, nom: nomFichier } = await Noyau.exporter({ periode: s.periode, ...options, lireImage });
        const url = URL.createObjectURL(blob);
        const a = h('a', { href: url, download: nomFichier });
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        toast(`Sauvegarde téléchargée : ${nomFichier}`);
        await chargerCompte();
      });
    };

    let derniere = "Aucune sauvegarde .zip téléchargée pour l'instant.";
    if (info.derniere_sauvegarde) {
      const d = lireDate(info.derniere_sauvegarde);
      const n = joursEntre(d, new Date());
      derniere = `Dernier .zip téléchargé : ${fmtJourMois.format(d)}, ${n <= 0 ? "aujourd'hui" : `il y a ${n} jour${n > 1 ? 's' : ''}`}.`;
    }

    return h('section', { class: 'carte', 'aria-labelledby': 't-export' },
      h('h2', { id: 't-export' }, h('span', { class: 'pastille-icone' }, icone('telecharger', 18)), 'Exporter'),
      h('p', { class: 'aide' }, derniere),
      h('fieldset', null, h('legend', null, 'Période'),
        h('div', { class: 'rangee' }, h('label', { class: 'option' }, radioAnnee, 'Une année'), selAnnee),
        h('label', { class: 'option' }, radioTout, 'Toutes les données'),
        h('p', { class: 'aide' }, "Une tâche appartient à l'année de sa création. Ses projets suivent avec elle.")),
      h('fieldset', null, h('legend', null, 'Inclure'),
        caseInclure('encours', 'Tâches en cours'), caseInclure('archives', 'Archives'), caseInclure('couleurs', 'Historique des couleurs'), caseInclure('images', 'Images jointes')),
      h('div', { class: 'boite-grise' }, nom, resume),
      h('p', { class: 'aide' }, 'Ce fichier n’est pas chiffré : il est lisible dans Excel. Range-le en lieu sûr.'),
      h('button', { type: 'button', class: 'bouton bouton-principal', onclick: telecharger }, icone('telecharger', 16, 2.2), 'Télécharger le .zip'));
  }

  function carteImport(info) {
    const s = S.sauv;
    const input = h('input', { id: 'fichier-import', type: 'file', accept: '.zip,application/zip', class: 'visuellement-cache' });
    input.addEventListener('change', () => { if (input.files[0]) analyser(input.files[0]); });
    const depot = h('div', { class: 'depot' },
      h('span', null, 'Glisse un fichier .zip ici'),
      h('label', { for: 'fichier-import', class: 'bouton bouton-petit' }, 'Choisir un fichier'), input);
    depot.addEventListener('dragover', (e) => { e.preventDefault(); depot.classList.add('survol'); });
    depot.addEventListener('dragleave', () => depot.classList.remove('survol'));
    depot.addEventListener('drop', (e) => { e.preventDefault(); depot.classList.remove('survol'); const f = e.dataTransfer.files[0]; if (f) analyser(f); });

    const contenu = [h('h2', { id: 't-import' }, h('span', { class: 'pastille-icone' }, icone('televerser', 18)), 'Importer'), depot];
    const avecDrive = Sync.etat().driveActif;

    if (s.erreur) contenu.push(h('p', { class: 'alerte erreur', role: 'alert' }, s.erreur));
    if (s.apercu) {
      const a = s.apercu, t = a.totaux;
      const cree = a.cree_le ? fmtJourMois.format(lireDate(a.cree_le)) : 'date inconnue';
      const periode = a.periode === 'tout' ? 'toutes mes données' : `l'année ${a.periode}`;
      contenu.push(
        h('div', { class: 'alerte succes' },
          h('div', { class: 'rangee' }, icone('coche', 18, 2.4), h('span', { class: 'fichier-nom' }, a.fichier),
            h('button', { type: 'button', class: 'restaurer', 'aria-label': 'Retirer le fichier', onclick: () => { s.apercu = null; s.lu = null; rendre(); } }, icone('fermer'))),
          h('p', { class: 'aide' }, `Fichier valide · format version ${a.version} · créé le ${cree}`),
          h('p', { class: 'aide' }, `${t.projets} projet${t.projets > 1 ? 's' : ''} · ${t.taches} tâche${t.taches > 1 ? 's' : ''} (${t.en_cours} en cours, ${t.archivees} archivée${t.archivees > 1 ? 's' : ''}) · ${t.couleurs} changement${t.couleurs > 1 ? 's' : ''} de couleur`)),
        h('fieldset', null, h('legend', null, 'Que faire avec ce fichier ?'),
          optionMode('fusion', 'Fusionner avec mes données', "Ajoute ce qui manque. Ce qui existe déjà n'est pas touché."),
          optionMode('remplacer', `Remplacer ${periode}`, `Les données de ${periode} dans l'app sont remplacées par celles du fichier.`)),
        h('p', { class: 'aide' }, avecDrive
          ? 'Avant l’import, une copie de l’état actuel est gardée dans ton Drive (section « Revenir en arrière »).'
          : 'Sans Google Drive, aucune copie automatique : exporte d’abord un .zip si tu veux pouvoir revenir en arrière.'),
        h('button', { type: 'button', class: 'bouton bouton-principal', disabled: s.envoi, onclick: importer }, s.envoi ? 'Import en cours…' : `Importer ${t.taches} tâche${t.taches > 1 ? 's' : ''}`));
    }
    return h('section', { class: 'carte', 'aria-labelledby': 't-import' }, contenu);

    function optionMode(v, titre, texte) {
      const r = h('input', { type: 'radio', name: 'mode', value: v, checked: s.mode === v });
      r.addEventListener('change', () => { s.mode = v; });
      return h('label', { class: 'option option-carte' }, r, h('span', null, h('strong', null, titre), h('small', null, texte)));
    }

    async function analyser(f) {
      s.erreur = null; s.apercu = null; s.lu = null;
      if (f.size > info.taille_max_mo * 1024 * 1024) { s.erreur = `Fichier trop volumineux (${info.taille_max_mo} Mo au maximum).`; rendre(); return; }
      try {
        const lu = await Noyau.lireFichierEchange(f);
        s.lu = lu;
        s.apercu = { fichier: f.name, cree_le: lu.manifeste.cree_le || null, version: Number(lu.manifeste.version), periode: lu.periode, totaux: Noyau.totaux(lu.donnees) };
        s.mode = 'fusion';
      } catch (e) { s.erreur = e.message; }
      rendre();
    }

    async function importer() {
      const a = s.apercu;
      if (s.mode === 'remplacer') {
        const periode = a.periode === 'tout' ? 'toutes tes données' : `toutes les tâches de ${a.periode}`;
        if (!(await confirmer('Remplacer les données ?', `${periode.charAt(0).toUpperCase() + periode.slice(1)} seront remplacées par le contenu du fichier.`, { ok: 'Remplacer', danger: true }))) return;
      }
      s.envoi = true; rendre();
      try {
        if (Sync.etat().driveActif) {
          try { await Sync.copieAvant('import'); } catch (e) {
            if (!(await confirmer('Copie de sécurité impossible', `La copie dans le Drive a échoué (${e.message}). Importer quand même ?`, { ok: 'Importer quand même', danger: true }))) { s.envoi = false; rendre(); return; }
          }
        }
        const st = Noyau.ecrireEchange(s.lu.donnees, s.mode, s.lu.periode);
        for (const im of st.images_a_stocker) {
          try {
            const blob = new Blob([im.octets], { type: im.type });
            const { mini } = await preparerImage(blob, { seulementMini: true });
            await Sync.imageEnregistrer(im.id, { image: blob, mini });
          } catch (e) { console.warn('Image importée non gardée :', e.message); }
        }
        await Sync.enregistrerMaintenant();
        toast(`Import terminé : ${st.taches_ajoutees} tâche${st.taches_ajoutees > 1 ? 's' : ''} ajoutée${st.taches_ajoutees > 1 ? 's' : ''}, ${st.projets_ajoutes} projet${st.projets_ajoutes > 1 ? 's' : ''} ajouté${st.projets_ajoutes > 1 ? 's' : ''}${st.taches_ignorees ? `, ${st.taches_ignorees} déjà présente${st.taches_ignorees > 1 ? 's' : ''}` : ''}.`, { duree: 8000 });
        s.apercu = null; s.lu = null;
        await charger();
      } catch (e) { s.erreur = e.message; }
      s.envoi = false;
      await chargerCompte();
    }
  }

  function carteFormat() {
    return h('section', { class: 'carte', 'aria-labelledby': 't-format' },
      h('h2', { id: 't-format' }, 'Ce que contient le .zip'),
      h('p', { class: 'aide' }, "Un format ouvert et documenté : du JSON pour l'app, plus un CSV lisible dans Excel ou Google Sheets. Une version future de l'app, ou un autre outil, pourra relire n'importe quelle sauvegarde, y compris celles de la version serveur."),
      h('div', { class: 'arbre' },
        'taches-2026_2026-11-17.zip\n',
        '├─ manifeste.json  ', h('span', { class: 'gris' }, 'format, version, date, totaux'), '\n',
        '├─ projets.json    ', h('span', { class: 'gris' }, 'titre, groupement, couleur'), '\n',
        '├─ taches.json     ', h('span', { class: 'gris' }, 'texte, gras, dates, récurrence'), '\n',
        '├─ couleurs.json   ', h('span', { class: 'gris' }, 'chaque changement de couleur'), '\n',
        '└─ taches.csv      ', h('span', { class: 'gris' }, 'la même chose, en tableau')));
  }

  /* =========================================================
   * Impression
   * ======================================================= */

  function imprimer() {
    appliquerImpression();
    const zone = $('#entete-impression');
    let sousTitre, total;
    if (S.vue === 'archives') {
      const a = S.arch;
      const groupes = selectionArchives();
      const n = groupes.reduce((s, g) => s + g.taches.length, 0);
      sousTitre = ['Archives', `${a.type === 'cree' ? 'créées' : 'finalisées'} ${(plage(a.du, a.au) || 'toutes dates').toLowerCase()}`,
        a.groupement || 'tous les groupements', a.couleur === 'toutes' ? null : FILTRES_COULEUR.find((c) => c.cle === a.couleur).libelle.toLowerCase()].filter(Boolean).join(' · ');
      total = `${n} tâche${n > 1 ? 's' : ''}, ${groupes.length} projet${groupes.length > 1 ? 's' : ''}`;
    } else {
      if (S.vue !== 'encours') { S.vue = 'encours'; rendre(); }
      const f = S.filtre;
      const sel = selection().filter((x) => x.projet.couleur !== 'gris' && (!S.impChoix || S.impChoix.has(x.projet.id)));
      const n = sel.reduce((s, g) => s + g.taches.length, 0);
      sousTitre = ['En cours', f.projet ? projetPar(f.projet)?.titre : null, f.texte.trim() ? `recherche « ${f.texte.trim()} »` : null,
        f.groupement || 'tous les groupements', f.du ? `créées ${plage(f.du, f.au).toLowerCase()}` : 'toutes les dates',
        f.couleur === 'toutes' ? null : FILTRES_COULEUR.find((c) => c.cle === f.couleur).libelle.toLowerCase(),
        S.impChoix ? 'projets choisis' : null].filter(Boolean).join(' · ');
      total = `${n} tâche${n > 1 ? 's' : ''}, ${sel.length} projet${sel.length > 1 ? 's' : ''}`;
    }
    zone.replaceChildren(
      h('div', null, h('h1', { class: 'titre-app' }, h('img', { class: 'logo', src: 'icone.svg', alt: '', width: '28', height: '28' }), 'Mes tâches'), h('p', null, sousTitre)),
      h('div', { class: 'droite' }, h('p', null, `Imprimé le ${fmtJourMois.format(new Date())}`), h('p', null, total)));
    // Projets décochés dans le menu d'impression : masqués pendant l'impression (2.21.0).
    S.impEnCours = Boolean(S.vue === 'encours' && S.impChoix);
    if (!S.impEnCours) S.impChoix = null;
    masquerProjetsNonChoisis();
    window.print();
  }

  /** Masque (CSSOM, sans dépendre de styles.css) les tuiles des projets décochés. Rejoué après chaque rendu. */
  function masquerProjetsNonChoisis() {
    if (!S.impChoix || S.vue !== 'encours') return;
    document.querySelectorAll('#tuiles .tuile').forEach((el) => {
      if (S.impChoix.has(el.dataset.id)) return;
      el.classList.add('imp-exclu');
      el.style.setProperty('display', 'none', 'important');
    });
  }
  function reafficherProjetsImprimes() {
    document.querySelectorAll('.tuile.imp-exclu').forEach((el) => { el.classList.remove('imp-exclu'); el.style.removeProperty('display'); });
  }

  // Pendant l'aperçu, Chrome met la page à la largeur du papier : la règle « grand écran » change et
  // la page se redessinait sans le choix (cause du bogue 2.21.0 à 2.21.3). S.imprime bloque ce rendu ;
  // le choix reste actif jusqu'au premier clic ou à la première touche après l'aperçu (2.21.4).
  S.imprime = false;
  window.addEventListener('beforeprint', () => {
    S.imprime = true;
    if (S.impEnCours) return;
    S.impChoix = null;
    reafficherProjetsImprimes();
  });
  window.addEventListener('afterprint', () => {
    const retour = () => {
      document.removeEventListener('pointerdown', retour, true);
      document.removeEventListener('keydown', retour, true);
      S.imprime = false;
      S.impEnCours = false;
      S.impChoix = null;
      reafficherProjetsImprimes();
      // La largeur a pu changer pendant l'aperçu : redessiner selon l'écran réel.
      if (S.ouvert && S.vue === 'encours' && !editionActive && !pop && !document.querySelector('dialog[open]')) rendre();
    };
    document.addEventListener('pointerdown', retour, true);
    document.addEventListener('keydown', retour, true);
  });

  /** Menu intermédiaire : cocher les projets à imprimer (2.21.0). Le choix est gardé pour la session. */
  S.impExclus = new Set();
  function choisirImpression() {
    if (S.vue !== 'encours') return imprimer();
    const sel = selection().filter((x) => x.projet.couleur !== 'gris');
    if (sel.length < 2) { S.impChoix = null; return imprimer(); }
    const urgent = (x) => x.taches.some((t) => t.couleur === 'rouge');
    const cases = sel.map((x) => ({ x, cb: h('input', { type: 'checkbox', checked: !S.impExclus.has(x.projet.id), onchange: maj }) }));
    const bTout = h('button', { type: 'button', class: 'bouton bouton-petit', onclick: () => { const tout = !cases.every((c) => c.cb.checked); cases.forEach((c) => { c.cb.checked = tout; }); maj(); } });
    const nbUrgents = sel.filter(urgent).length;
    const bUrgents = h('button', {
      type: 'button', class: 'bouton bouton-petit', disabled: !nbUrgents, title: 'Projets qui ont au moins une tâche rouge',
      onclick: () => { cases.forEach((c) => { c.cb.checked = urgent(c.x); }); maj(); },
    }, h('span', { class: 'aj-pastille fond-couleur', 'data-couleur': 'rouge', 'aria-hidden': 'true' }), `Sélectionner les urgents (${nbUrgents})`);
    const bImprimer = h('button', { type: 'button', class: 'bouton bouton-principal', onclick: lancer }, icone('imprimer', 16));
    const libImprimer = h('span');
    bImprimer.append(libImprimer);

    const dlg = h('dialog', { class: 'confirmer choix-projets-imp', 'aria-labelledby': 'dlg-imp' },
      h('h2', { id: 'dlg-imp' }, 'Projets à imprimer'),
      h('p', null, 'Coche les projets à mettre sur papier. Les filtres en cours s’appliquent aussi.'),
      h('div', { class: 'imp-boutons' }, bTout, bUrgents),
      h('ul', { class: 'imp-projets' }, cases.map(({ x, cb }) => h('li', null,
        h('label', { class: 'case-impression imp-projet' }, cb,
          h('span', { class: 'imp-projet-nom' }, x.projet.titre),
          h('span', { class: 'imp-projet-nb' }, urgent(x) ? h('span', { class: 'aj-pastille fond-couleur', 'data-couleur': 'rouge', title: 'A une tâche rouge' }) : null,
            `${x.taches.length} tâche${x.taches.length > 1 ? 's' : ''}`))))),
      h('div', { class: 'pied-pop' },
        h('button', { type: 'button', class: 'bouton bouton-texte', onclick: () => fermer() }, 'Annuler'),
        bImprimer));
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); fermer(); });
    document.body.append(dlg);
    maj();
    dlg.showModal();

    function maj() {
      const n = cases.filter((c) => c.cb.checked).length;
      bTout.textContent = n === cases.length ? 'Tout désélectionner' : 'Tout sélectionner';
      libImprimer.textContent = n ? `Imprimer (${n} projet${n > 1 ? 's' : ''})` : 'Imprimer';
      bImprimer.disabled = !n;
    }
    function fermer() { dlg.close(); dlg.remove(); }
    function lancer() {
      S.impExclus = new Set(cases.filter((c) => !c.cb.checked).map((c) => c.x.projet.id));
      const choix = new Set(cases.filter((c) => c.cb.checked).map((c) => c.x.projet.id));
      fermer();
      S.impChoix = choix.size === cases.length ? null : choix;
      // Laisser la fenêtre se fermer avant d'ouvrir l'impression.
      setTimeout(imprimer, 50);
    }
  }

  /* =========================================================
   * Bloc-notes temporaire (2.8)
   * Une fenêtre flottante, déplaçable et redimensionnable, par-dessus la page.
   * Son contenu n'est gardé nulle part : il disparaît à la fermeture (avec quelques secondes pour annuler)
   * et au verrouillage. Seul ce qu'on « enregistre en tâche » est conservé.
   * ======================================================= */

  const blocNotes = { el: null, texte: '', place: null };
  const PREF_PLACE = 'mes-taches-bloc-notes-place';

  function lirePlace() {
    try { const p = JSON.parse(lirePref(PREF_PLACE) || 'null'); if (p && p.w > 200 && p.h > 140) return p; } catch { /* rien */ }
    return { x: Math.max(16, window.innerWidth - 460), y: 96, w: 420, h: 340 };
  }
  function garderPlace() { if (blocNotes.place) ecrirePref(PREF_PLACE, JSON.stringify(blocNotes.place)); }

  function placer(el) {
    const p = blocNotes.place;
    p.w = Math.min(p.w, window.innerWidth - 16); p.h = Math.min(p.h, window.innerHeight - 16);
    p.x = Math.min(Math.max(8, p.x), window.innerWidth - p.w - 8);
    p.y = Math.min(Math.max(8, p.y), window.innerHeight - 60);
    Object.assign(el.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px` });
  }

  function basculerBlocNotes() {
    if (blocNotes.el) { const z = $('.bn-texte', blocNotes.el); if (document.activeElement === z) fermerBlocNotes(); else z.focus(); return; }
    ouvrirBlocNotes();
  }

  function majBoutonBlocNotes() { const b = $('#bouton-bloc-notes'); if (b) b.setAttribute('aria-pressed', String(Boolean(blocNotes.el))); }

  function ouvrirBlocNotes(texteInitial = '') {
    if (!S.ouvert) return;
    if (blocNotes.el) { $('.bn-texte', blocNotes.el).focus(); return; }
    blocNotes.place = lirePlace();
    const zone = h('textarea', {
      class: 'bn-texte', 'aria-label': 'Notes temporaires', spellcheck: 'true',
      placeholder: 'Notes, idées, bouts de courriel…\nRien n’est gardé à la fermeture, sauf ce que tu enregistres en tâche.',
    });
    zone.value = texteInitial;
    const compteur = h('span', { class: 'bn-compte' });
    const majCompte = () => {
      const t = zone.value.trim();
      const lignes = t ? t.split(/\n+/).filter((l) => l.trim()).length : 0;
      compteur.textContent = t ? `${lignes} ligne${lignes > 1 ? 's' : ''} · ${[...t].length} caractères` : 'Temporaire : effacé à la fermeture';
      boutonTache.disabled = !t;
    };
    const boutonTache = h('button', { type: 'button', class: 'bn-bouton bn-principal', title: 'Enregistrer en tâche (Ctrl+Entrée)', onclick: () => preparerTache() }, icone('plus', 14, 2.4), h('span', null, 'Tâche'));
    const barre = h('div', { class: 'bn-barre', title: 'Glisser pour déplacer' },
      icone('note', 15, 2.2), h('strong', null, 'Bloc-notes'),
      h('span', { class: 'bn-espace' }),
      boutonTache,
      h('button', { type: 'button', class: 'bn-bouton', 'aria-label': 'Effacer le contenu', title: 'Effacer le contenu', onclick: () => effacerBlocNotes() }, icone('corbeille', 15)),
      h('button', { type: 'button', class: 'bn-bouton', 'aria-label': 'Fermer (le contenu disparaît)', title: 'Fermer : le contenu disparaît', onclick: () => fermerBlocNotes() }, icone('fermer', 15, 2.4)));
    const enregistrement = h('div', { class: 'bn-enregistrer', hidden: true });
    const el = h('div', { class: 'bloc-notes', role: 'dialog', 'aria-label': 'Bloc-notes temporaire' },
      barre, zone, enregistrement, h('div', { class: 'bn-pied' }, compteur, h('span', { class: 'bn-coin', 'aria-hidden': 'true' })));
    document.body.append(el);
    blocNotes.el = el;
    placer(el);

    zone.addEventListener('input', majCompte);
    zone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); preparerTache(); }
      if (e.key === 'Escape') { e.stopPropagation(); zone.blur(); }
    });

    // Déplacer par la barre de titre
    barre.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || window.innerWidth < 640) return;
      e.preventDefault();
      const dx = e.clientX - blocNotes.place.x, dy = e.clientY - blocNotes.place.y;
      barre.setPointerCapture(e.pointerId);
      el.classList.add('deplace');
      const bouger = (ev) => { blocNotes.place.x = ev.clientX - dx; blocNotes.place.y = ev.clientY - dy; placer(el); };
      const lacher = () => { barre.removeEventListener('pointermove', bouger); el.classList.remove('deplace'); garderPlace(); };
      barre.addEventListener('pointermove', bouger);
      barre.addEventListener('pointerup', lacher, { once: true });
      barre.addEventListener('pointercancel', lacher, { once: true });
    });
    // Redimensionner par le coin (poignée maison : fonctionne aussi au doigt sur tablette)
    const coin = $('.bn-coin', el);
    coin.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY, w0 = blocNotes.place.w, h0 = blocNotes.place.h;
      coin.setPointerCapture(e.pointerId);
      const bouger = (ev) => { blocNotes.place.w = Math.max(260, w0 + ev.clientX - x0); blocNotes.place.h = Math.max(180, h0 + ev.clientY - y0); placer(el); };
      const lacher = () => { coin.removeEventListener('pointermove', bouger); garderPlace(); };
      coin.addEventListener('pointermove', bouger);
      coin.addEventListener('pointerup', lacher, { once: true });
      coin.addEventListener('pointercancel', lacher, { once: true });
    });

    majCompte();
    majBoutonBlocNotes();
    zone.focus();
    zone.setSelectionRange(zone.value.length, zone.value.length);
  }

  function fermerBlocNotes({ silencieux = false } = {}) {
    const el = blocNotes.el;
    if (!el) return;
    const texte = $('.bn-texte', el).value;
    el.remove();
    blocNotes.el = null;
    majBoutonBlocNotes();
    if (!silencieux && texte.trim()) toast('Bloc-notes fermé : contenu effacé', { annuler: () => ouvrirBlocNotes(texte), duree: 8000 });
  }

  function effacerBlocNotes() {
    const zone = blocNotes.el && $('.bn-texte', blocNotes.el);
    if (!zone || !zone.value.trim()) return;
    const texte = zone.value;
    zone.value = '';
    zone.dispatchEvent(new Event('input'));
    zone.focus();
    toast('Contenu effacé', { annuler: () => { if (blocNotes.el) { const z = $('.bn-texte', blocNotes.el); z.value = texte; z.dispatchEvent(new Event('input')); } else ouvrirBlocNotes(texte); }, duree: 8000 });
  }

  /** Texte brut → texte de tâche : les astérisques restent des astérisques (pas du gras). */
  const versTexteTache = (t) => t.replace(/\\/g, '\\\\').replace(/\*/g, '\\*').replace(/\s+/g, ' ').trim().slice(0, 2000);

  function preparerTache() {
    const el = blocNotes.el;
    if (!el) return;
    const zone = $('.bn-texte', el);
    const panneau = $('.bn-enregistrer', el);
    const debut = zone.selectionStart, fin = zone.selectionEnd;
    const selection = fin > debut ? zone.value.slice(debut, fin) : '';
    const source = (selection || zone.value).trim();
    if (!source) { zone.focus(); return; }
    const lignes = source.split(/\n+/).map((l) => l.trim()).filter(Boolean);

    const actifs = S.projets.filter((p) => p.couleur !== 'gris');
    const dernier = lirePref('mes-taches-bloc-notes-projet');
    const choix = h('select', { class: 'select bn-projet', 'aria-label': 'Projet' },
      S.groupements.map((g) => {
        const l = actifs.filter((p) => p.groupement === g);
        return l.length ? h('optgroup', { label: g }, l.map((p) => h('option', { value: p.id, selected: p.id === dernier }, p.titre))) : null;
      }),
      h('option', { value: '__nouveau', selected: !actifs.some((p) => p.id === dernier) }, '+ Nouveau projet « À classer »'));
    const parLigne = h('input', { type: 'checkbox' });
    const apercu = h('p', { class: 'bn-apercu' });
    const majApercu = () => {
      apercu.textContent = parLigne.checked
        ? `${lignes.length} tâches, une par ligne.`
        : `« ${source.replace(/\s+/g, ' ').slice(0, 90)}${source.length > 90 ? '…' : ''} »`;
    };
    parLigne.addEventListener('change', majApercu);
    majApercu();

    const valider = async () => {
      let projetId = choix.value;
      const r = await essayer(async () => {
        if (projetId === '__nouveau') {
          let p = S.projets.find((x) => x.titre === 'À classer' && x.couleur !== 'gris');
          if (!p) {
            const rp = await api('projet_creer', { methode: 'POST', donnees: { titre: 'À classer', groupement: S.groupements[0] } });
            p = rp.projet; S.projets.unshift(p); S.couleurs.push({ projet_id: p.id, couleur: 'blanc', le: p.cree_le });
          }
          projetId = p.id;
        }
        const textes = parLigne.checked ? lignes : [source];
        const crees = [];
        for (const t of textes) {
          const rt = await api('tache_creer', { methode: 'POST', donnees: { projet_id: projetId, texte: versTexteTache(t) } });
          crees.push(rt.tache);
        }
        return crees;
      });
      if (!r) return;
      S.taches.push(...r);
      ecrirePref('mes-taches-bloc-notes-projet', projetId);
      // Ce qui est enregistré quitte le bloc-notes (la sélection, ou tout).
      zone.value = selection ? (zone.value.slice(0, debut) + zone.value.slice(fin)).replace(/\n{3,}/g, '\n\n') : '';
      zone.dispatchEvent(new Event('input'));
      panneau.hidden = true; panneau.replaceChildren();
      if (!editionActive) rendre();
      const p = projetPar(projetId);
      toast(`${r.length > 1 ? `${r.length} tâches ajoutées` : 'Tâche ajoutée'} dans ${p ? p.titre : 'le projet'}`, { action: { libelle: 'Voir', fn: () => { allerA('encours').then(() => allerAuProjet(projetId, r[0].id)); } } });
      zone.focus();
    };

    panneau.replaceChildren();
    ajouter(panneau, [
      h('div', { class: 'bn-ligne' }, h('strong', null, selection ? 'Enregistrer la sélection dans' : 'Enregistrer dans'), choix),
      lignes.length > 1 ? h('label', { class: 'bn-case' }, parLigne, `Une tâche par ligne (${lignes.length})`) : null,
      apercu,
      h('div', { class: 'bn-ligne bn-actions' },
        h('button', { type: 'button', class: 'bouton bouton-principal bouton-petit', onclick: valider }, 'Enregistrer'),
        h('button', { type: 'button', class: 'bouton bouton-texte bouton-petit', onclick: () => { panneau.hidden = true; panneau.replaceChildren(); zone.focus(); } }, 'Annuler')),
      h('p', { class: 'bn-aide' }, 'Couleur, récurrence et détails pourront être ajoutés ensuite dans la tâche.')]);
    panneau.hidden = false;
    choix.focus();
    panneau.onkeydown = (e) => { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); valider(); } if (e.key === 'Escape') { e.stopPropagation(); panneau.hidden = true; zone.focus(); } };
  }

  // Touche « N » (hors saisie) : ouvrir le bloc-notes.
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'n' && e.key !== 'N') || e.ctrlKey || e.metaKey || e.altKey || !S.ouvert) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable="true"], dialog')) return;
    e.preventDefault();
    ouvrirBlocNotes();
  });
  window.addEventListener('resize', () => { if (blocNotes.el) placer(blocNotes.el); });

  /* =========================================================
   * Images (2.14) : captures et photos jointes aux tâches
   * Réduites (2400 px au plus), chiffrées sur l'appareil, puis envoyées dans le dossier du Drive.
   * ======================================================= */

  const PEUT_WEBP = (() => { try { const c = document.createElement('canvas'); c.width = c.height = 1; return c.toDataURL('image/webp').startsWith('data:image/webp'); } catch { return false; } })();
  const urlsImages = new Map();

  function oublierUrlsImages() {
    for (const u of urlsImages.values()) { if (typeof u === 'string') URL.revokeObjectURL(u); }
    urlsImages.clear();
  }

  function nombreImages() {
    const m = Noyau.modele;
    return Object.values(m.images || {}).filter((im) => m.taches[im.tache_id]).length;
  }

  async function decoderImage(blob) {
    if (typeof createImageBitmap === 'function') {
      try { return await createImageBitmap(blob); } catch { /* on essaie autrement */ }
    }
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      return img;
    } catch {
      throw new Error('Format d’image non reconnu par ce navigateur.');
    } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }

  async function encoder(source, max, qualite, type) {
    const l = source.width, hh = source.height;
    const r = Math.min(1, max / Math.max(l, hh));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(l * r)); c.height = Math.max(1, Math.round(hh * r));
    const ctx = c.getContext('2d');
    if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, type, qualite));
    if (!blob) throw new Error('Impossible de préparer l’image.');
    return { blob, largeur: c.width, hauteur: c.height };
  }

  /** Date de prise de vue d'une photo JPEG (EXIF DateTimeOriginal), sinon null. Lecture minimale, sans bibliothèque. */
  async function dateExif(fichier) {
    try {
      if (!/jpe?g/i.test(fichier.type)) return null;
      const v = new DataView(await fichier.slice(0, 256 * 1024).arrayBuffer());
      if (v.getUint16(0) !== 0xFFD8) return null;
      let p = 2;
      while (p + 4 < v.byteLength) {
        const marqueur = v.getUint16(p), taille = v.getUint16(p + 2);
        if (marqueur === 0xFFE1 && v.getUint32(p + 4) === 0x45786966) {
          const t = p + 10, le = v.getUint16(t) === 0x4949;
          const u16 = (o) => v.getUint16(t + o, le), u32 = (o) => v.getUint32(t + o, le);
          const chercher = (ifd, tag) => {
            const n = u16(ifd);
            for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (u16(e) === tag) return e; }
            return -1;
          };
          const lireTexte = (e) => { const o = u32(e + 8); let r = ''; for (let i = 0; i < 19; i++) r += String.fromCharCode(v.getUint8(t + o + i)); return r; };
          const ifd0 = u32(4);
          const exif = chercher(ifd0, 0x8769);
          let e = exif >= 0 ? chercher(u32(exif + 8), 0x9003) : -1;
          if (e < 0) e = chercher(ifd0, 0x0132);
          if (e < 0) return null;
          const m = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/.exec(lireTexte(e));
          return m ? `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6]}` : null;
        }
        if (marqueur === 0xFFDA) break;
        p += 2 + taille;
      }
    } catch { /* pas d'EXIF lisible */ }
    return null;
  }

  const pad2 = (n) => String(n).padStart(2, '0');
  const versDateHeure = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;

  /** « 19 nov. 2026, 08:21:05 » */
  function dateHeureSecondes(texte) {
    if (!texte) return '';
    const d = lireDate(texte);
    return `${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS_COURTS[d.getMonth()]} ${d.getFullYear()}, ${texte.slice(11, 19)}`;
  }

  /** Date de prise : EXIF d'une photo, sinon date du fichier choisi (pas pour une capture collée, datée de maintenant). */
  async function datePrise(f) {
    const exif = await dateExif(f);
    if (exif) return exif;
    if (f.lastModified && Math.abs(Date.now() - f.lastModified) > 60000) return versDateHeure(new Date(f.lastModified));
    return null;
  }

  /** Réduit l'image (2400 px au plus) et fait une miniature (360 px). Garde l'original s'il est déjà plus léger. */
  async function preparerImage(fichier, { seulementMini = false } = {}) {
    if (!/^image\//.test(fichier.type || '')) throw new Error('Ce fichier n’est pas une image.');
    if (fichier.size > 40 * 1024 * 1024) throw new Error('Image trop lourde (40 Mo au plus).');
    const source = await decoderImage(fichier);
    const type = PEUT_WEBP ? 'image/webp' : 'image/jpeg';
    const mini = (await encoder(source, 360, 0.72, type)).blob;
    if (seulementMini) return { mini };
    let { blob: image, largeur, hauteur } = await encoder(source, 2400, 0.86, type);
    let typeFinal = type;
    const gardable = ['image/png', 'image/jpeg', 'image/webp'].includes(fichier.type) && Math.max(source.width, source.height) <= 2400;
    if (gardable && fichier.size <= image.size) { image = fichier; typeFinal = fichier.type; largeur = source.width; hauteur = source.height; }
    source.close?.();
    return { image, mini, type: typeFinal, largeur, hauteur };
  }

  /** URL locale (blob:) d'une image ; la miniature d'abord, l'image entière sur demande. */
  async function urlImage(im, sorte = 'mini') {
    const cle = `${im.id}:${sorte}`;
    if (urlsImages.has(cle)) return urlsImages.get(cle);
    const promesse = Sync.imageLire(im.id, sorte, sorte === 'mini' ? (PEUT_WEBP ? 'image/webp' : 'image/jpeg') : im.type)
      .then((b) => { const u = URL.createObjectURL(b); urlsImages.set(cle, u); return u; })
      .catch((e) => { urlsImages.delete(cle); throw e; });
    urlsImages.set(cle, promesse);
    return promesse;
  }

  function vignette(im, { onclick, classe = '' } = {}) {
    const img = h('img', { alt: im.nom || 'Image', loading: 'lazy', decoding: 'async' });
    const cadre = h('button', { type: 'button', class: 'vignette chargement ' + classe, title: im.nom, onclick }, img);
    const charger = () => urlImage(im, 'mini').then((u) => { img.src = u; cadre.classList.remove('chargement'); })
      .catch((e) => { cadre.classList.remove('chargement'); cadre.classList.add('absente'); cadre.title = e.code === 'jeton' ? 'Reconnecte Google pour voir cette image' : e.code === 'absente' ? 'Image pas encore disponible sur cet appareil' : e.message; });
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entrees) => { if (entrees.some((x) => x.isIntersecting)) { obs.disconnect(); charger(); } }, { rootMargin: '200px' });
      requestAnimationFrame(() => obs.observe(cadre));
    } else charger();
    return cadre;
  }

  /* ---------- Conservation : 31 jours, sauf les images « conservées » (2.15) ---------- */

  const joursRestants = (im) => Noyau.JOURS_IMAGES - joursEntre(lireDate(im.cree_le), new Date());

  async function expirerImages() {
    if (!S.ouvert) return;
    const etat = Sync.etat();
    if (etat.driveActif && etat.statut !== 'ok' && etat.statut !== 'attente') return;
    const r = await api('images_expirer', { methode: 'POST' });
    if (!r.images.length) return;
    for (const im of r.images) { const t = S.taches.find((x) => x.id === im.tache_id); if (t) t.images = Math.max(0, (t.images || 1) - 1); }
    if (!editionActive && !pop && !document.querySelector('dialog[open]')) rendre();
    toast(`${r.images.length} image${r.images.length > 1 ? 's' : ''} de plus de ${Noyau.JOURS_IMAGES} jours retirée${r.images.length > 1 ? 's' : ''} (corbeille du Drive : 30 jours)`, { duree: 9000 });
  }

  /** Vignette avec ses petits boutons : conserver (en haut à gauche), supprimer (en haut à droite), jours restants. */
  function caseImage(im, { onOuvrir, apres, selection = null, date = false }) {
    const cadre = vignette(im, { onclick: onOuvrir });
    cadre.title = `${im.nom} — ajoutée le ${dateHeureSecondes(im.cree_le)}` + (im.prise_le && im.prise_le !== im.cree_le ? `, prise le ${dateHeureSecondes(im.prise_le)}` : '');
    const garder = Boolean(im.garder);
    const reste = joursRestants(im);
    const enSelection = selection !== null;
    const choisie = enSelection && selection.has(im.id);
    if (enSelection) { cadre.setAttribute('aria-pressed', String(choisie)); cadre.title = choisie ? 'Sélectionnée' : 'Sélectionner'; }
    return h('div', { class: 'case-image' + (choisie ? ' choisie' : '') + (enSelection ? ' en-selection' : '') },
      cadre,
      enSelection ? h('span', { class: 'coche-image', 'aria-hidden': 'true' }, choisie ? icone('coche', 14, 3) : null) : null,
      !enSelection ? h('button', {
        type: 'button', class: 'garder-image', 'aria-pressed': String(garder),
        'aria-label': garder ? `Ne plus conserver ${im.nom}` : `Conserver ${im.nom}`,
        title: garder ? 'Conservée : ne sera jamais retirée. Cliquer pour la rendre temporaire.' : `Retirée automatiquement dans ${Math.max(0, reste)} j. Cliquer pour la conserver.`,
        onclick: async (e) => {
          e.stopPropagation();
          const r = await essayer(() => api('image_garder', { methode: 'POST', donnees: { id: im.id, garder: !garder } }));
          if (r) { im.garder = !garder; toast(im.garder ? 'Image conservée' : `Image temporaire : retirée dans ${Math.max(0, reste)} j`); await apres?.(); }
        },
      }, icone('signet', 14, 2.2)) : null,
      !garder ? h('span', { class: 'expire-image' + (reste <= 7 ? ' bientot' : ''), title: `Retirée automatiquement dans ${Math.max(0, reste)} jour${reste > 1 ? 's' : ''}` }, `${Math.max(0, reste)} j`) : null,
      !enSelection ? h('button', { type: 'button', class: 'retirer-image', 'aria-label': `Supprimer ${im.nom}`, title: 'Supprimer l’image', onclick: (e) => { e.stopPropagation(); supprimerImage(im, apres); } }, icone('fermer', 13, 2.6)) : null,
      date ? h('time', { class: 'galerie-date case-date', datetime: im.cree_le.replace(' ', 'T') }, dateHeureSecondes(im.cree_le)) : null);
  }

  /* ---------- Bouton sur la ligne de tâche ---------- */

  function boutonImagesTache(t) {
    if (t.images) {
      return h('button', { type: 'button', class: 'image-tache', title: `${t.images} image${t.images > 1 ? 's' : ''}`, 'aria-label': `Voir les images de la tâche (${t.images})`, onclick: () => ouvrirImagesTache(t) },
        icone('image', 14, 2), h('span', null, String(t.images)));
    }
    return h('button', { type: 'button', class: 'rec-bouton image-bouton', 'aria-label': 'Ajouter une image à cette tâche', title: 'Ajouter une image ou une capture', onclick: () => ouvrirImagesTache(t) }, icone('image', 14, 2));
  }

  /* ---------- Fenêtre des images d'une tâche ---------- */

  async function ajouterImages(t, fichiers, etat) {
    const liste = [...fichiers].filter((f) => f && /^image\//.test(f.type));
    if (!liste.length) { toast('Aucune image à ajouter.', { erreur: true }); return 0; }
    let n = 0;
    for (const [i, f] of liste.entries()) {
      etat?.(`Ajout de l’image ${i + 1} sur ${liste.length}…`);
      try {
        const p = await preparerImage(f);
        const id = crypto.randomUUID();
        await Sync.imageEnregistrer(id, { image: p.image, mini: p.mini });
        const nom = f.name && f.name !== 'image.png' ? f.name : `capture-${iso(new Date())}.${p.type.split('/')[1]}`;
        const prise_le = await datePrise(f);
        await api('image_ajouter', { methode: 'POST', donnees: { id, tache_id: t.id, nom, type: p.type, largeur: p.largeur, hauteur: p.hauteur, taille: p.image.size, prise_le } });
        n++;
      } catch (e) { toast(`Image non ajoutée : ${e.message}`, { erreur: true }); }
    }
    etat?.('');
    const tt = S.taches.find((x) => x.id === t.id);
    t.images = (t.images || 0) + n; if (tt && tt !== t) tt.images = t.images;
    return n;
  }

  function ouvrirImagesTache(t) {
    const dlg = h('dialog', { class: 'dialogue-images', 'aria-labelledby': 'dlg-images-titre' });
    const grille = h('div', { class: 'grille-images' });
    const etat = h('p', { class: 'images-etat', role: 'status' });
    const entree = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
    const remplir = async () => {
      const { images } = await api('images', { donnees: { tache_id: t.id } });
      grille.replaceChildren(...images.map((im, i) => caseImage(im, { onOuvrir: () => ouvrirVisionneuse(images, i, { depuisTache: true, apresSuppression: remplir }), apres: remplir, date: true })));
      grille.hidden = !images.length;
    };
    const ajouter = async (fichiers) => {
      const n = await ajouterImages(t, fichiers, (m) => { etat.textContent = m; });
      if (n) { await remplir(); toast(`${n} image${n > 1 ? 's' : ''} ajoutée${n > 1 ? 's' : ''}`); }
    };
    entree.addEventListener('change', () => { if (entree.files.length) ajouter(entree.files); entree.value = ''; });
    const zone = h('div', { class: 'zone-depot', tabindex: '0' },
      icone('image', 22, 1.8),
      h('p', null, h('strong', null, 'Glisse des images ici'), ' ou colle une capture (Ctrl+V)'),
      h('button', { type: 'button', class: 'bouton bouton-petit', onclick: () => entree.click() }, icone('plus', 14, 2.4), 'Choisir des images'));
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('survol'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('survol'));
    zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('survol'); ajouter(e.dataTransfer.files); });
    const coller = (e) => {
      if (!dlg.open || document.querySelector('dialog.visionneuse[open]')) return;
      const fichiers = [...(e.clipboardData?.items || [])].filter((x) => x.kind === 'file' && x.type.startsWith('image/')).map((x) => x.getAsFile());
      if (fichiers.length) { e.preventDefault(); ajouter(fichiers); }
    };
    document.addEventListener('paste', coller);
    const fermer = () => { document.removeEventListener('paste', coller); dlg.close(); dlg.remove(); if (!editionActive) rendre(); };
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); fermer(); });
    dlg.append(
      h('div', { class: 'dlg-entete' },
        h('div', null, h('h2', { id: 'dlg-images-titre' }, 'Images'), h('p', { class: 'dlg-sous' }, texteBrut(t.texte))),
        h('button', { type: 'button', class: 'bouton-outil', 'aria-label': 'Fermer', onclick: fermer }, icone('fermer', 17, 2.2))),
      grille, zone, etat, entree);
    document.body.append(dlg);
    dlg.showModal();
    remplir();
    zone.focus();
  }

  async function supprimerImage(im, apres) {
    const r = await essayer(() => api('image_supprimer', { methode: 'POST', donnees: { id: im.id } }));
    if (!r) return;
    const t = S.taches.find((x) => x.id === im.tache_id); if (t) t.images = Math.max(0, (t.images || 1) - 1);
    await apres?.();
    if (!document.querySelector('dialog[open]') && !editionActive) rendre();
    toast('Image supprimée', { duree: 10000, annuler: async () => {
      const rr = await essayer(() => api('image_reinserer', { methode: 'POST', donnees: { image: r.image } }));
      if (rr) { if (t) t.images = (t.images || 0) + 1; await apres?.(); if (!document.querySelector('dialog[open]') && !editionActive) rendre(); }
    } });
  }

  /* ---------- Visionneuse ---------- */

  function ouvrirVisionneuse(liste, index, { depuisTache = false, apresSuppression = null } = {}) {
    let i = index;
    const dlg = h('dialog', { class: 'visionneuse', 'aria-label': 'Visionneuse d’images' });
    const img = h('img', { class: 'vis-image', alt: '' });
    const legende = h('div', { class: 'vis-legende' });
    const compteur = h('span', { class: 'vis-compte' });
    const precedent = h('button', { type: 'button', class: 'vis-fleche vis-gauche', 'aria-label': 'Image précédente', onclick: () => aller(-1) }, icone('gauche', 26, 2));
    const suivant = h('button', { type: 'button', class: 'vis-fleche vis-droite', 'aria-label': 'Image suivante', onclick: () => aller(1) }, icone('droite', 26, 2));
    const telecharger = h('a', { class: 'vis-bouton', title: 'Télécharger', 'aria-label': 'Télécharger' }, icone('telecharger', 18, 2));
    const actions = h('div', { class: 'vis-actions' });
    let jeton = 0;
    const afficher = async () => {
      const im = liste[i];
      const n = ++jeton;
      img.removeAttribute('src');
      dlg.classList.add('chargement');
      compteur.textContent = liste.length > 1 ? `${i + 1} / ${liste.length}` : '';
      precedent.hidden = suivant.hidden = liste.length < 2;
      legende.replaceChildren(h('strong', null, im.tache_texte ? texteBrut(im.tache_texte) : im.nom),
        h('span', null, [im.projet_titre, im.nom, im.tache_finalisee ? 'tâche archivée' : null].filter(Boolean).join(' · ')),
        h('span', { class: 'vis-dates' }, `Ajoutée le ${dateHeureSecondes(im.cree_le)}` + (im.prise_le && im.prise_le !== im.cree_le ? ` · prise le ${dateHeureSecondes(im.prise_le)}` : '')));
      actions.replaceChildren();
      ajouter(actions, [
        compteur, telecharger,
        !depuisTache ? h('button', { type: 'button', class: 'vis-bouton vis-texte', onclick: () => allerALaTache(im) }, 'Aller à la tâche') : null,
        h('button', { type: 'button', class: 'vis-bouton', title: 'Supprimer l’image', 'aria-label': 'Supprimer l’image', onclick: async () => {
          fermer();
          await supprimerImage(im, async () => { await apresSuppression?.(); if (S.vue === 'images') rendre(); });
        } }, icone('corbeille', 18, 2)),
        h('button', { type: 'button', class: 'vis-bouton', title: 'Fermer (Échap)', 'aria-label': 'Fermer', onclick: () => fermer() }, icone('fermer', 20, 2.2))]);
      try {
        const petite = await urlImage(im, 'mini');
        if (n === jeton && !img.src) img.src = petite;
        const grande = await urlImage(im, 'img');
        if (n !== jeton) return;
        img.src = grande;
        img.alt = im.nom;
        telecharger.href = grande;
        telecharger.download = im.nom && /\.[a-z0-9]{2,5}$/i.test(im.nom) ? im.nom.replace(/\.[a-z0-9]{2,5}$/i, `.${(im.type || 'image/webp').split('/')[1].replace('jpeg', 'jpg')}`) : `${im.nom || 'image'}.${(im.type || 'image/webp').split('/')[1].replace('jpeg', 'jpg')}`;
      } catch (e) {
        if (n === jeton) legende.append(h('span', { class: 'vis-erreur' }, e.code === 'jeton' ? 'Reconnecte Google pour afficher cette image.' : e.code === 'absente' ? 'Cette image n’est pas encore arrivée sur cet appareil.' : e.message));
      } finally { if (n === jeton) dlg.classList.remove('chargement'); }
    };
    const aller = (d) => { if (liste.length < 2) return; i = (i + d + liste.length) % liste.length; afficher(); };
    const clavier = (e) => { if (e.key === 'ArrowLeft') aller(-1); if (e.key === 'ArrowRight') aller(1); };
    let x0 = null;
    img.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    img.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) aller(e.clientX < x0 ? 1 : -1); x0 = null; });
    function fermer() { dlg.removeEventListener('keydown', clavier); dlg.close(); dlg.remove(); }
    dlg.addEventListener('keydown', clavier);
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); fermer(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.classList.contains('vis-scene')) fermer(); });
    dlg.append(h('div', { class: 'vis-scene' }, img, precedent, suivant), h('div', { class: 'vis-barre' }, legende, actions));
    document.body.append(dlg);
    dlg.showModal();
    afficher();
  }

  async function allerALaTache(im) {
    document.querySelectorAll('dialog[open]').forEach((d) => { d.close(); d.remove(); });
    if (im.tache_finalisee) { await allerA('archives'); toast('Cette tâche est dans les Archives.'); return; }
    await allerA('encours');
    allerAuProjet(im.projet_id, im.tache_id);
  }

  /* ---------- Onglet « Images » : la galerie ---------- */

  S.galerie = { projet: '', archivees: true, garde: 'toutes', selection: null };
  const fmtMoisAnnee = new Intl.DateTimeFormat('fr-CA', { month: 'long', year: 'numeric' });

  function vueImages() {
    const g = S.galerie;
    const toutes = imagesGalerie();
    const liste = toutes.filter((im) => (!g.projet || im.projet_id === g.projet) && (g.archivees || !im.tache_finalisee)
      && (g.garde === 'toutes' || (g.garde === 'gardees' ? im.garder : g.garde === 'bientot' ? !im.garder && joursRestants(im) <= 7 : !im.garder)));
    const projets = [...new Map(toutes.map((im) => [im.projet_id, im.projet_titre])).entries()].sort((a, b) => a[1].localeCompare(b[1], 'fr'));
    const groupes = new Map();
    for (const [i, im] of liste.entries()) {
      const cle = (im.cree_le || '').slice(0, 7);
      if (!groupes.has(cle)) groupes.set(cle, []);
      groupes.get(cle).push([i, im]);
    }
    const sel = g.selection;
    const basculer = (im) => { if (sel.has(im.id)) sel.delete(im.id); else sel.add(im.id); rendre(); };
    const nbBientot = toutes.filter((im) => !im.garder && joursRestants(im) <= 7).length;

    const barreSelection = sel ? h('div', { class: 'barre-selection', role: 'toolbar', 'aria-label': 'Images sélectionnées' },
      h('span', null, sel.size ? `${sel.size} sélectionnée${sel.size > 1 ? 's' : ''}` : 'Touche les images à sélectionner'),
      h('button', { type: 'button', class: 'aj-lien', onclick: () => { if (sel.size === liste.length) sel.clear(); else liste.forEach((im) => sel.add(im.id)); rendre(); } }, sel.size === liste.length && liste.length ? 'Aucune' : 'Tout'),
      h('span', { class: 'bn-espace' }),
      h('button', { type: 'button', class: 'bouton bouton-petit', disabled: !sel.size, onclick: () => garderSelection(true) }, icone('signet', 14, 2.2), 'Conserver'),
      h('button', { type: 'button', class: 'bouton bouton-petit', disabled: !sel.size, onclick: () => garderSelection(false) }, 'Temporaires'),
      h('button', { type: 'button', class: 'bouton bouton-petit bouton-danger', disabled: !sel.size, onclick: () => supprimerSelection() }, icone('corbeille', 14, 2.2), 'Supprimer'),
      h('button', { type: 'button', class: 'bouton bouton-petit bouton-texte', onclick: () => { g.selection = null; rendre(); } }, 'Terminé')) : null;

    return h('div', { class: 'page page-images' },
      entete(),
      h('div', { class: 'filtres sans-impression' },
        h('div', { class: 'barre-filtres' },
          h('select', { class: 'select select-galerie', 'aria-label': 'Projet', onchange: (e) => { g.projet = e.currentTarget.value; rendre(); } },
            h('option', { value: '' }, 'Tous les projets'), projets.map(([id, titre]) => h('option', { value: id, selected: g.projet === id }, titre))),
          h('select', { class: 'select select-galerie', 'aria-label': 'Conservation', onchange: (e) => { g.garde = e.currentTarget.value; rendre(); } },
            [['toutes', 'Toutes les images'], ['temporaires', `Temporaires (${Noyau.JOURS_IMAGES} j)`], ['bientot', `Retirées dans 7 j ou moins${nbBientot ? ` (${nbBientot})` : ''}`], ['gardees', 'Conservées']]
              .map(([v, l]) => h('option', { value: v, selected: g.garde === v }, l))),
          h('label', { class: 'case-impression' }, h('input', { type: 'checkbox', checked: g.archivees, onchange: (e) => { g.archivees = e.currentTarget.checked; rendre(); } }), 'Tâches archivées'),
          h('span', { class: 'bn-espace' }),
          liste.length && !sel ? h('button', { type: 'button', class: 'bouton bouton-petit', onclick: () => { g.selection = new Set(); rendre(); } }, 'Sélectionner') : null),
        h('p', { class: 'aide-galerie' }, `${liste.length} image${liste.length > 1 ? 's' : ''} · les images sont retirées après ${Noyau.JOURS_IMAGES} jours, sauf celles marquées « conserver » (signet en haut à gauche).`)),
      liste.length
        ? h('div', { class: 'galerie' + (sel ? ' en-selection' : '') }, [...groupes.entries()].map(([cle, items]) => h('section', { class: 'galerie-mois' },
          h('h2', { class: 'galerie-titre' }, cle ? majuscule(fmtMoisAnnee.format(new Date(`${cle}-15T12:00:00`))) : 'Sans date'),
          h('div', { class: 'galerie-grille' }, items.map(([i, im]) => h('figure', { class: 'galerie-item' },
            caseImage(im, { onOuvrir: () => (sel ? basculer(im) : ouvrirVisionneuse(liste, i)), apres: async () => rendre(), selection: sel }),
            h('figcaption', null, h('span', { class: 'galerie-tache' }, texteBrut(im.tache_texte)),
              h('span', { class: 'galerie-projet' }, im.projet_titre + (im.tache_finalisee ? ' · archivée' : '')),
              h('time', { class: 'galerie-date', datetime: im.cree_le.replace(' ', 'T'), title: im.prise_le && im.prise_le !== im.cree_le ? `Prise le ${dateHeureSecondes(im.prise_le)}` : 'Date d’ajout' }, dateHeureSecondes(im.cree_le)))))))))
        : h('div', { class: 'vide' }, h('h2', null, toutes.length ? 'Aucune image pour ces filtres' : 'Aucune image'),
          h('p', null, toutes.length ? 'Change le projet ou le type d’images.' : 'Ajoute une image ou une capture d’écran à une tâche : icône 🖼 au survol de la tâche, ou menu ⋯ → « Ajouter une image… ».')),
      barreSelection);
  }

  async function garderSelection(garder) {
    const ids = [...S.galerie.selection];
    const r = await essayer(() => api('image_garder', { methode: 'POST', donnees: { ids, garder } }));
    if (!r) return;
    S.galerie.selection = null;
    rendre();
    toast(garder ? `${ids.length} image${ids.length > 1 ? 's' : ''} conservée${ids.length > 1 ? 's' : ''}` : `${ids.length} image${ids.length > 1 ? 's' : ''} rendue${ids.length > 1 ? 's' : ''} temporaire${ids.length > 1 ? 's' : ''}`);
  }

  async function supprimerSelection() {
    const ids = [...S.galerie.selection];
    const r = await essayer(() => api('images_supprimer', { methode: 'POST', donnees: { ids } }));
    if (!r) return;
    const majCompte = (liste, d) => { for (const im of liste) { const t = S.taches.find((x) => x.id === im.tache_id); if (t) t.images = Math.max(0, (t.images || 0) + d); } };
    majCompte(r.images, -1);
    S.galerie.selection = null;
    rendre();
    toast(`${r.images.length} image${r.images.length > 1 ? 's' : ''} supprimée${r.images.length > 1 ? 's' : ''}`, { duree: 10000, annuler: async () => {
      const rr = await essayer(() => api('images_reinserer', { methode: 'POST', donnees: { images: r.images } }));
      if (rr) { majCompte(r.images, 1); rendre(); }
    } });
  }

  function imagesGalerie() {
    const m = Noyau.modele;
    return Object.values(m.images || {}).filter((im) => m.taches[im.tache_id]).map((im) => {
      const t = m.taches[im.tache_id];
      const p = m.projets[t.projet_id];
      return { ...im, projet_id: t.projet_id, tache_texte: t.texte, tache_finalisee: Boolean(t.finalise_le), projet_titre: p ? p.titre : '' };
    }).sort((a, b) => (a.cree_le < b.cree_le ? 1 : a.cree_le > b.cree_le ? -1 : 0) || (b.maj || 0) - (a.maj || 0));
  }

  /* =========================================================
   * Rafraîchissements et démarrage
   * ======================================================= */

  // Changements d'un autre appareil arrivés pendant une édition : appliqués dès qu'elle se termine.
  setInterval(() => {
    if (S.distantEnAttente && S.ouvert && !editionActive && !pop && !document.querySelector('dialog[open]')) rafraichirDepuisDistant(true);
  }, 3000);
  // Chaque minute : nouveau jour (bloc « Aujourd'hui » à refaire) ou simple mise à jour de l'agenda.
  let jourAffiche = iso(new Date());
  setInterval(async () => {
    if (!S.ouvert) return;
    const jour = iso(new Date());
    if (jour !== jourAffiche) {
      jourAffiche = jour;
      expirerImages().catch(() => {});
      if (S.vue === 'encours' && !editionActive && !pop && !document.querySelector('dialog[open]')) { await essayer(charger); rendre(); }
      Agenda.charger({ force: true }).catch(() => {});
    } else majAgenda();
  }, 60000);
  // Les minuteries sont ralenties en arrière-plan : on vérifie la veille au retour.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') verifierVeille(); });
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.installation = e; });

  demarrer();
})();
