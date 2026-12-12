'use strict';
/* ===================== Données de base ===================== */
// Coordonnées : service d'adresses de l'État (Géoplateforme IGN). prec : housenumber > street > municipality
const SITE_GEO = [{"lat": 48.80454, "lng": 2.41509, "prec": "housenumber"}, {"lat": 48.805178, "lng": 2.333471, "prec": "municipality"}, {"lat": 48.751282, "lng": 2.52001, "prec": "municipality"}, {"lat": 48.775031, "lng": 2.486352, "prec": "housenumber"}, {"lat": 48.83925, "lng": 2.523187, "prec": "municipality"}, {"lat": 48.791346, "lng": 2.331515, "prec": "municipality"}, {"lat": 48.821318, "lng": 2.501093, "prec": "street"}, {"lat": 48.810461, "lng": 2.545098, "prec": "street"}, {"lat": 48.823948, "lng": 2.407129, "prec": "municipality"}, {"lat": 48.794898, "lng": 2.541501, "prec": "municipality"}, {"lat": 48.771362, "lng": 2.360681, "prec": "housenumber"}, {"lat": 48.770824, "lng": 2.414015, "prec": "housenumber"}, {"lat": 48.777176, "lng": 2.471299, "prec": "housenumber"}, {"lat": 48.850026, "lng": 2.473508, "prec": "municipality"}, {"lat": 48.754087, "lng": 2.324116, "prec": "housenumber"}, {"lat": 48.802263, "lng": 2.378916, "prec": "housenumber"}, {"lat": 48.812508, "lng": 2.381523, "prec": "housenumber"}, {"lat": 48.820327, "lng": 2.471927, "prec": "municipality"}, {"lat": 48.805692, "lng": 2.350931, "prec": "street"}];
const SITES_DEFAUT = [
  ['ALFORTVILLE', 'Alfortville', 6, '7 place Salvador-Allende, 94140 Alfortville', true],
  ['ARCUEIL', 'Arcueil', 13, 'Arcueil 94110', false],
  ['BOISSY', 'Boissy-Saint-Léger', 5, 'Boissy-Saint-Léger 94470', false],
  ['BONNEUIL', 'Bonneuil-sur-Marne', 2.5, '5 rue Paul-Vaillant-Couturier, 94380 Bonneuil-sur-Marne', true],
  ['BRY', 'Bry-sur-Marne', 11, 'Bry-sur-Marne 94360', false],
  ['CACHAN', 'Cachan', 13, 'Cachan 94230', false],
  ['CHAMPIGNY', 'Champigny · Stalingrad', 8, 'Avenue de Stalingrad, 94500 Champigny-sur-Marne', false],
  ['CHAMPIGNY', 'Champigny · Abreuvoir', 10, "7 rue de l'Abreuvoir, 94500 Champigny-sur-Marne", true],
  ['CHARENTON', 'Charenton-le-Pont', 7, 'Charenton-le-Pont 94220', false],
  ['CHENNEVIERES', 'Chennevières-sur-Marne', 10, 'Chennevières-sur-Marne 94430', false],
  ['CHEVILLY LARUE', 'Chevilly-Larue', 9.5, '60 avenue Franklin-Roosevelt, 94550 Chevilly-Larue', true],
  ['CHOISY LE ROI', 'Choisy-le-Roi', 6, '1 place Brossolette, 94600 Choisy-le-Roi', false],
  ['CRETEIL', 'Créteil · Mont-Mesly', 1, '10 avenue Georges-Duhamel, 94000 Créteil', false],
  ['FONTENAY', 'Fontenay-sous-Bois', 9.5, 'Fontenay-sous-Bois 94120', false],
  ['FRESNES', 'Fresnes', 13, '28 rue Maurice-Ténine, 94260 Fresnes', true],
  ['IVRY', 'Ivry · Stalingrad', 9.5, '124 boulevard de Stalingrad, 94200 Ivry-sur-Seine', true],
  ['IVRY', 'Ivry · Thorez', 9, '193 avenue Maurice-Thorez, 94200 Ivry-sur-Seine', true],
  ['JOINVILLE', 'Joinville-le-Pont', 5.5, 'Joinville-le-Pont 94340', false],
  ['KREMLIN BICETRE', 'Le Kremlin-Bicêtre', 12, '28-34 rue Benoît-Malon, 94270 Le Kremlin-Bicêtre', false],
].map((s, i) => ({ id: 's' + (i + 1), label: s[0], nom: s[1], kmB2: s[2], adresse: s[3], sure: s[4], kmDom: null, ...SITE_GEO[i] }));

const BAREMES_2026 = {
  annee: 2026, repas: 30.11, forfait: 60.22,
  b2: [0.53, 0.77], plein: [0.75, 0.88],
  plafond: { paris: 156.04, petite: 141.86, autre: 120.58 },
  navigoJour: 12.30, navigoSemaine: 32.40,
};
const SETTINGS_DEFAUT = {
  nom: '', prenom: '', agent: '', adresse: '', habite94: true, cv: 5, taux: 'b2', navigo: false,
  depart: 'CRISTOLIEN', nature: 'ACCUEIL', gps: true, baremes: BAREMES_2026, lastBackup: null, rappel: true,
};
const NATURES = ['ACCUEIL', 'FORMATION', 'MISSION'];
const FRAIS_TYPES = [
  ['parking', 'Parking', 'M'], ['peage', 'Péage', 'M'], ['taxi', 'Taxi', 'M'], ['bus', 'Bus', 'M'],
  ['train', 'Train SNCF', 'G'], ['metro', 'Métro RATP', 'H'], ['avion', 'Avion', 'I'],
  ['hotel', 'Hôtel (découcher)', 'L'], ['autre', 'Autre', 'M'],
];
const ZONES = [['petite', 'Val-de-Marne, 92, 93'], ['paris', 'Paris'], ['autre', 'Ailleurs']];

/* ===================== Stockage (IndexedDB) ===================== */
const DB = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('frais-deplacement', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('photos'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (store, mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode); const s = t.objectStore(store); let out;
      const req = fn(s); if (req) req.onsuccess = () => { out = req.result; };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error);
    });
  };
  return {
    get: (k, st = 'kv') => tx(st, 'readonly', s => s.get(k)),
    set: (k, v, st = 'kv') => tx(st, 'readwrite', s => s.put(v, k)),
    del: (k, st = 'kv') => tx(st, 'readwrite', s => s.delete(k)),
    keys: (st) => tx(st, 'readonly', s => s.getAllKeys()),
    clear: (st) => tx(st, 'readwrite', s => s.clear()),
  };
})();

const S = { settings: null, sites: null, days: [] };
async function load() {
  S.settings = Object.assign({}, SETTINGS_DEFAUT, (await DB.get('settings')) || {});
  S.settings.baremes = Object.assign({}, BAREMES_2026, S.settings.baremes || {});
  S.sites = (await DB.get('sites')) || SITES_DEFAUT.map(s => ({ ...s }));
  const LABELS_V1 = { 'CHAMPIGNY STALINGRAD': 'CHAMPIGNY', 'CHAMPIGNY ABREUVOIR': 'CHAMPIGNY', 'CRETEIL MONT MESLY': 'CRETEIL', 'IVRY STALINGRAD': 'IVRY', 'IVRY THOREZ': 'IVRY' };
  S.sites.forEach(x => { if (LABELS_V1[x.label]) x.label = LABELS_V1[x.label]; const def = SITES_DEFAUT.find(d => d.id === x.id); if (x.lat == null && def && def.adresse === x.adresse) Object.assign(x, { lat: def.lat, lng: def.lng, prec: def.prec }); });
  S.days = (await DB.get('days')) || [];
}
const saveSettings = () => DB.set('settings', S.settings);
const saveSites = () => DB.set('sites', S.sites);
const saveDays = () => DB.set('days', S.days);

/* ===================== Outils ===================== */
const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => (Math.round((n || 0) * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const kmTxt = n => (Math.round(n * 10) / 10).toLocaleString('fr-FR') + ' km';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const JOURS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const dateObj = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const dateCourt = iso => { const d = dateObj(iso); return `${JOURS[d.getDay()]} ${d.getDate()}`; };
const dateFR = iso => { const d = dateObj(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const minutes = t => { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
const siteById = id => S.sites.find(s => s.id === id);
const fraisType = id => FRAIS_TYPES.find(f => f[0] === id) || FRAIS_TYPES[FRAIS_TYPES.length - 1];

/* ===================== Règles de calcul ===================== */
function kmAller(day) {
  if (day.siteId === 'autre') return num(day.kmLibre);
  const s = siteById(day.siteId); if (!s) return 0;
  if (S.settings.habite94 && s.kmDom != null && s.kmDom !== '') return Math.min(s.kmB2, num(s.kmDom));
  return s.kmB2;
}
function plus30Estime(day, mode) {
  const k = kmAller(day);
  return (mode || day.mode) === 'voiture' ? k >= 5 : k >= 1.5;
}
function tauxKm() { const b = S.settings.baremes; return (S.settings.taux === 'plein' ? b.plein : b.b2)[S.settings.cv === 6 ? 1 : 0]; }

function calcDay(day) {
  const b = S.settings.baremes;
  const dep = minutes(day.depart), ret = minutes(day.retour);
  const km = day.mode === 'voiture' ? kmAller(day) * 2 : 0;
  const plus30 = day.plus30 == null ? plus30Estime(day) : day.plus30;
  const midiPossible = dep != null && ret != null && dep <= 11 * 60 && ret >= 14 * 60;
  const midi = midiPossible && !day.repasFourni && !day.cantine && plus30;
  const soirPossible = dep != null && ret != null && dep <= 18 * 60 && ret >= 21 * 60;
  const soir = soirPossible && !day.soirFourni;
  const repas = (midi ? 1 : 0) + (soir ? 1 : 0);
  const col = { G: 0, H: 0, I: 0, M: 0 }; let hotel = 0;
  (day.frais || []).forEach(f => { const c = fraisType(f.type)[2]; if (c === 'L') hotel += num(f.montant); else col[c] += num(f.montant); });
  let dec = 0, decEur = 0;
  if (day.decoucher === 'forfait') { dec = 1; decEur = b.forfait; }
  if (day.decoucher === 'facture') { dec = 1; decEur = Math.min(hotel, b.plafond[day.zone || 'petite']); }
  const kmEur = km * tauxKm();
  const repasEur = repas * b.repas;
  const total = kmEur + repasEur + decEur + col.G + col.H + col.I + col.M;
  return { km, kmEur, plus30, midi, midiPossible, soir, soirPossible, repas, repasEur, dec, decEur, ...col, hotel, total };
}
function weekKey(iso) { const d = dateObj(iso); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function transportCap(days) {
  const b = S.settings.baremes, weeks = {};
  days.forEach(d => { const c = calcDay(d); const tr = c.G + c.H; if (tr > 0) (weeks[weekKey(d.date)] ||= []).push(tr); });
  let reduction = 0;
  Object.values(weeks).forEach(list => {
    const sum = list.reduce((a, x) => a + x, 0);
    const cap = list.length === 1 ? Math.min(sum, b.navigoJour ?? 12.30) : Math.min(sum, b.navigoSemaine ?? 32.40, list.reduce((a, x) => a + Math.min(x, b.navigoJour ?? 12.30), 0));
    reduction += sum - cap;
  });
  return reduction;
}
function sumDays(days) {
  const t = { km: 0, kmEur: 0, repas: 0, repasEur: 0, dec: 0, decEur: 0, autres: 0, total: 0, plafond: 0 };
  t.plafond = transportCap(days);
  days.forEach(d => { const c = calcDay(d); t.km += c.km; t.kmEur += c.kmEur; t.repas += c.repas; t.repasEur += c.repasEur; t.dec += c.dec; t.decEur += c.decEur; t.autres += c.G + c.H + c.I + c.M; t.total += c.total; });
  t.autres -= t.plafond; t.total -= t.plafond;
  return t;
}
const monthDays = ym => S.days.filter(d => d.date.startsWith(ym)).sort((a, b) => a.date.localeCompare(b.date) || (a.depart || '').localeCompare(b.depart || ''));
const lieu = d => d.siteId === 'autre' ? (d.arriveeLibre || 'Autre lieu') : (siteById(d.siteId)?.nom || '?');

/* ===================== Composants communs ===================== */
const LOGO = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 160 160"><rect width="160" height="160" rx="36" fill="#0C419A"/><path d="M44 46H116L44 114H116" fill="none" stroke="#fff" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/></svg>';
const head = (title, opts = {}) => `
  <div class="head"><div class="l">${opts.back ? `<a class="sq" href="${opts.back}" aria-label="Retour">‹</a>` : ''}
  <div>${opts.over ? `<p class="over">${opts.logo ? LOGO : ''}${esc(opts.over)}</p>` : ''}<h1>${esc(title)}</h1>${opts.sub ? `<p class="sub">${esc(opts.sub)}</p>` : ''}</div></div>
  ${opts.right || ''}</div>`;
const seg = (name, options, value) => `<div class="seg" role="group">${options.map(([v, l]) =>
  `<button type="button" data-seg="${name}" data-val="${esc(v)}" aria-pressed="${String(v) === String(value)}">${esc(l)}</button>`).join('')}</div>`;
const field = (label, inner) => `<label class="field">${esc(label)}${inner}</label>`;
const check = (name, label, on, extra = '') => `<label class="check ${extra}">${extra ? esc(label) : ''}<input type="checkbox" data-k="${name}" ${on ? 'checked' : ''}>${extra ? '' : esc(label)}</label>`;
const siteOptions = sel => S.sites.map(s => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.nom)}</option>`).join('');

/* ===================== Installation ===================== */
const isInstalled = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installHidden = false; try { installHidden = sessionStorage.getItem('zarmig-install-hide') === '1'; } catch {}
let tutoOS = null;
function viewInstaller() {
  if (!tutoOS) tutoOS = isIOS() ? 'ios' : 'android';
  const ios = tutoOS === 'ios';
  const steps = ios
    ? ['Ouvre le lien dans <strong>Safari</strong> (pas WhatsApp ni Chrome).', 'Appuie sur le bouton <strong>Partager</strong> en bas.', 'Choisis <strong>« Sur l\'écran d\'accueil »</strong>.', 'Appuie sur <strong>Ajouter</strong> en haut à droite.', 'Ouvre ensuite <strong>Zarmig depuis l\'icône</strong>.']
    : ['Ouvre le lien dans <strong>Chrome</strong>.', 'Appuie sur le menu <strong>⋮</strong> en haut à droite.', 'Choisis <strong>« Installer l\'application »</strong>.', 'Appuie sur <strong>Installer</strong>.', 'Ouvre ensuite <strong>Zarmig depuis l\'icône</strong>.'];
  return `
  ${head('Installer Zarmig', { back: isInstalled() ? '#/reglages' : '#/pointage', sub: '1 minute, puis l\'appli s\'ouvre en plein écran et marche sans réseau.' })}
  ${seg('tutoOS', [['ios', 'iPhone'], ['android', 'Android']], tutoOS)}
  <section class="card" style="align-items:center"><img src="${ios ? 'tuto-iphone.gif' : 'tuto-android.gif'}" alt="Tutoriel animé d'installation ${ios ? 'iPhone' : 'Android'}" style="width:100%;max-width:360px;border-radius:10px"></section>
  <section class="card" style="gap:8px">${steps.map((t, i) => `<div class="rowline" style="justify-content:flex-start;font-size:14px;gap:10px"><span style="flex:none;width:26px;height:26px;border-radius:50%;background:var(--brand);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:13px">${i + 1}</span><span>${t}</span></div>`).join('')}</section>
  <div class="note warn">${ios ? 'Le lien est dans WhatsApp ou SMS ? Appuie longuement dessus puis <strong>« Ouvrir dans Safari »</strong>.' : 'Le lien est dans WhatsApp ou SMS ? Appuie sur <strong>⋮</strong> puis <strong>« Ouvrir dans Chrome »</strong>.'}</div>`;
}

const installBanner = () => !isInstalled() && !installHidden ? `<div class="navcard primary" style="gap:10px"><a href="#/installer" style="color:#fff;flex:1;display:flex;justify-content:space-between;align-items:center;min-height:44px"><span>Installer Zarmig sur ton téléphone</span><span>›</span></a><button class="x" data-act="hideInstall" aria-label="Masquer" style="background:transparent;border-color:rgba(255,255,255,.5);color:#fff">×</button></div>` : '';

/* ===================== Écran : Mon mois ===================== */
let curMonth = todayISO().slice(0, 7);
function shiftMonth(n) { const [y, m] = curMonth.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); curMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; render(); }

function viewMois() {
  const [y, m] = curMonth.split('-').map(Number);
  const days = monthDays(curMonth); const t = sumDays(days);
  const alerts = [];
  days.forEach(d => { const c = calcDay(d); if (c.repas === 0 && !d.repasFourni && !d.cantine && c.midiPossible) alerts.push(`Le ${dateCourt(d.date).toLowerCase()} n'a pas de repas.`); });
  const sansPhoto = days.reduce((n, d) => n + (d.frais || []).filter(f => !f.photoId).length, 0);
  if (sansPhoto) alerts.push(`${sansPhoto} frais sans photo de justificatif.`);
  const plafondNote = t.plafond > 0 ? `<div class="note info">Tes frais de train et métro dépassent le plafond (Navigo Jour ou Navigo Semaine) : l'estimation retire ${eur(t.plafond)}.</div>` : '';
  const now = new Date(); const lb = S.settings.lastBackup ? new Date(S.settings.lastBackup) : null;
  const needBackup = S.settings.rappel && S.days.length && ((now.getDate() >= 25 && (!lb || lb.getMonth() !== now.getMonth() || lb.getFullYear() !== now.getFullYear())) || (lb && now - lb > 35 * 86400000));
  return `
  ${head(`${cap(MOIS[m - 1])} ${y}`, { over: 'Zarmig', logo: true, right: `<div style="display:flex;gap:8px"><button class="sq" data-act="prev" aria-label="Mois précédent">‹</button><button class="sq" data-act="next" aria-label="Mois suivant">›</button></div>` })}
  <section class="hero">
    <div><p style="font-size:13px;opacity:.9">Estimation à percevoir</p><p class="big">${eur(t.total)}</p></div>
    <div class="grid2">
      <div class="tile"><p>Kilomètres · ${kmTxt(t.km)}</p><p>${eur(t.kmEur)}</p></div>
      <div class="tile"><p>Repas · ${t.repas}</p><p>${eur(t.repasEur)}</p></div>
      <div class="tile"><p>Découchers · ${t.dec}</p><p>${eur(t.decEur)}</p></div>
      <div class="tile"><p>Autres frais</p><p>${eur(t.autres)}</p></div>
    </div>
  </section>
  ${needBackup ? `<div class="note warn"><strong>Pense à sauvegarder.</strong> <a href="#/reglages">Sauvegarder maintenant ›</a></div>` : ''}
  ${plafondNote}
  ${alerts.length ? `<div class="note warn"><strong>Rien oublié ?</strong> ${alerts.map(esc).join(' ')} Vérifie avant ta demande Alienorh.</div>` : ''}
  <div class="head"><h2 style="font-size:16px">Journées (${days.length})</h2><div style="display:flex;gap:16px"><a href="#/historique" class="link">Historique</a><button class="link" data-act="pointerMois">+ Pointer</button></div></div>
  <div class="list">
    ${days.length ? days.map(d => { const c = calcDay(d);
      const det = [d.enCours ? 'en cours' : '', d.mode === 'voiture' ? kmTxt(c.km) : 'transports', c.repas ? `${c.repas} repas` : (d.repasFourni ? 'repas fourni' : 'sans repas'), c.dec ? 'découcher' : ''].filter(Boolean).join(' · ');
      return `<button class="item" data-edit="${d.id}"><div style="min-width:0"><p class="t">${esc(dateCourt(d.date))} · ${esc(lieu(d))}</p><p class="d">${esc(det)}</p></div><p class="v">${eur(c.total)}</p></button>`; }).join('')
      : `<p class="empty">Aucune journée ce mois-ci. Pense à pointer tes déplacements, c'est l'affaire de 10 secondes.</p>`}
  </div>
  ${days.length ? `<div class="grid2"><button class="btn ghost" data-act="excel">Tableau Excel</button><button class="btn dark" data-act="pdf">PDF justificatifs</button></div>` : ''}`;
}

/* ===================== GPS et adresses ===================== */
const GEO_API = 'https://data.geopf.fr/geocodage';
function distM(a, b) { const R = 6371000, t = x => x * Math.PI / 180; const dLat = t(b.lat - a.lat), dLng = t(b.lng - a.lng); const h = Math.sin(dLat / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
const getPos = () => new Promise((res, rej) => { if (!navigator.geolocation) return rej(new Error('nogeo')); navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude }), rej, { enableHighAccuracy: true, timeout: 12000, maximumAge: 20000 }); });
function nearestSite(pos) {
  let best = null;
  S.sites.forEach(s => { if (s.lat == null) return; const d = distM(pos, s); const lim = s.prec === 'housenumber' ? 500 : s.prec === 'street' ? 900 : 1800; if (d <= lim && (!best || d < best.d)) best = { site: s, d, sure: s.prec === 'housenumber' && s.sure }; });
  return best;
}
async function geocodeSite(s) {
  try { const j = await fetch(`${GEO_API}/search?q=${encodeURIComponent(s.adresse)}&limit=1`).then(r => r.json()); const f = j.features && j.features[0]; if (f) { s.lng = f.geometry.coordinates[0]; s.lat = f.geometry.coordinates[1]; s.prec = f.properties.type; } } catch {}
}
function detect94(adresse) { const m = String(adresse || '').match(/\b(\d{5})\b/); return m ? m[1].startsWith('94') : null; }
let gpsState = { status: 'idle', site: null, sure: false, at: 0 };
async function runGps(force) {
  if (!S.settings.gps || gpsState.status === 'loading') return;
  if (!force && Date.now() - gpsState.at < 120000) return;
  gpsState = { status: 'loading', site: null, sure: false, at: Date.now() }; render();
  try { const pos = await getPos(); const n = nearestSite(pos); gpsState = { status: n ? 'found' : 'none', site: n ? n.site.id : null, sure: n ? n.sure : false, at: Date.now() }; }
  catch (e) { gpsState = { status: e && e.code === 1 ? 'denied' : 'error', site: null, sure: false, at: Date.now() }; }
  if (route()[0] === 'pointage' && !route()[1]) render();
}
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const PIN = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
let pickSite = null;
function viewPointage() {
  const today = todayISO(); const dObj = new Date();
  const dateLong = `${['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'][dObj.getDay()]} ${dObj.getDate()} ${MOIS[dObj.getMonth()]}`;
  const forgotten = S.days.filter(d => d.enCours && d.date < today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const cur = S.days.filter(d => d.date === today).sort((a, b) => (b.depart || '').localeCompare(a.depart || ''))[0];
  const last = [...S.days].sort((a, b) => b.date.localeCompare(a.date))[0];
  let html = `${head('Pointage', { over: 'Zarmig', logo: true })}
  <p class="sub" style="margin:0;font-size:15px">${dateLong}</p>
  ${installBanner()}
  ${S.settings.habite94 && !S.settings.adresse.trim() ? `<a class="note warn" href="#/reglages" style="display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px"><span><strong>Renseigne ton domicile</strong> pour des km au plus juste.</span><span>›</span></a>` : ''}`;
  if (forgotten) {
    html += `<div class="note warn" style="display:flex;flex-direction:column;gap:10px;font-size:15px"><span><strong>Tu as oublié de terminer ${esc(dateCourt(forgotten.date).toLowerCase())}.</strong> À quelle heure es-tu partie ?</span>
      ${field('Heure de fin', `<input type="time" id="oubliHeure" value="${esc(forgotten.departPrevu || '17:00')}">`)}
      <button class="btn" data-act="closeForgotten" data-id="${forgotten.id}">Valider</button></div>`;
  }
  if (cur && cur.enCours) {
    const c = calcDay({ ...cur, retour: nowHM() });
    html += `<section class="card"><div class="rowline"><h2>Journée en cours</h2><span style="font-size:12px;font-weight:600;color:var(--ok);background:var(--ok-bg);padding:4px 10px;border-radius:999px">En cours</span></div>
      <div class="rowline"><span class="muted">Site</span><span>${esc(lieu(cur))}</span></div>
      <div class="rowline"><span class="muted">Début</span><span>${esc(cur.depart)}</span></div>
      <div class="rowline"><span class="muted">Moyen de transport</span><span>${cur.mode === 'voiture' ? 'Voiture · ' + kmTxt(c.km) : 'Transports'}</span></div></section>
      <button class="btn big" data-act="finishDay" data-id="${cur.id}" style="height:64px;font-size:18px;background:var(--btndark)">Je termine</button>
      <button class="link" data-edit="${cur.id}" style="align-self:center">Modifier la journée ›</button>
      <div class="note info">Repas fourni, cantine ou parking à ajouter ? Touche « Modifier la journée ».</div>`;
  } else if (cur) {
    const c = calcDay(cur);
    html += `<div class="note ok" style="font-size:16px"><strong>Journée terminée, bonne soirée !</strong></div>
      <section class="card"><div class="rowline"><span class="muted">Site</span><span>${esc(lieu(cur))}</span></div>
      <div class="rowline"><span class="muted">Horaires</span><span>${esc(cur.depart)} – ${esc(cur.retour)}</span></div>
      <div class="rowline"><span class="muted">Kilomètres</span><span>${cur.mode === 'voiture' ? kmTxt(c.km) + ' · ' + eur(c.kmEur) : 'transports'}</span></div>
      <div class="rowline"><span class="muted">Repas</span><span>${c.repas ? eur(c.repasEur) : 'aucun'}</span></div>
      <div class="result ok"><span>Total de la journée</span><strong>${eur(c.total)}</strong></div></section>
      <button class="link" data-edit="${cur.id}" style="align-self:center">Modifier la journée ›</button>
      <button class="link" data-act="manual" style="align-self:center">Pointer une autre journée à la main ›</button>`;
  } else {
    const sel = pickSite || (gpsState.status === 'found' ? gpsState.site : null) || (last && last.siteId !== 'autre' ? last.siteId : S.sites[0]?.id);
    const s = siteById(sel);
    let gpsLine = '';
    if (!S.settings.gps) gpsLine = '';
    else if (gpsState.status === 'loading') gpsLine = `<div class="note info" style="display:flex;gap:10px;align-items:center">${PIN}<span>Je cherche où tu es…</span></div>`;
    else if (gpsState.status === 'found' && !pickSite) gpsLine = `<div class="note info" style="display:flex;gap:10px;align-items:center"><span style="color:var(--blue);display:flex">${PIN}</span><span>${gpsState.sure ? 'Tu es à' : 'Tu sembles être à'} <strong>${esc(siteById(gpsState.site)?.nom)}</strong></span></div>`;
    else if (gpsState.status === 'none') gpsLine = `<div class="note info" style="display:flex;gap:10px;align-items:center">${PIN}<span>Pas de centre tout près. Choisis le site ci-dessous.</span></div>`;
    else if (gpsState.status === 'denied') gpsLine = `<p class="srcnote">Position non autorisée : choisis le site ci-dessous.</p>`;
    html += `${gpsLine}
      <section class="card"><h2>Prête pour la journée ?</h2>
      <p style="margin:0;font-size:14px;color:var(--soft);line-height:1.45">Appuie en arrivant : je note l'heure et le site. Tu termineras ce soir.</p>
      ${field('Site', `<select data-pick="1">${siteOptions(sel)}</select>`)}
      <button class="btn big" data-act="startDay" data-site="${s ? s.id : ''}" style="height:64px;font-size:18px">Je commence</button></section>
      ${S.settings.gps && gpsState.status !== 'loading' ? `<button class="link" data-act="regps" style="align-self:center">Relancer la détection</button>` : ''}
      <button class="link" data-act="manual" style="align-self:center">Pointer une autre journée à la main ›</button>`;
  }
  return html;
}

/* ===================== Écran : Historique ===================== */
let curYear = new Date().getFullYear();
function viewHistorique() {
  const months = [];
  for (let m = 12; m >= 1; m--) { const ym = `${curYear}-${pad(m)}`; const days = monthDays(ym); if (days.length) months.push([ym, m, days, sumDays(days)]); }
  const all = S.days.filter(d => d.date.startsWith(curYear + '-')); const t = sumDays(all);
  return `
  ${head(`Historique ${curYear}`, { over: 'Mon mois', right: `<div style="display:flex;gap:8px"><button class="sq" data-act="prevY" aria-label="Année précédente">‹</button><button class="sq" data-act="nextY" aria-label="Année suivante">›</button></div>` })}
  <section class="hero">
    <div><p style="font-size:13px;opacity:.9">Total de l'année (estimation)</p><p class="big">${eur(t.total)}</p></div>
    <div class="grid2"><div class="tile"><p>Kilomètres</p><p>${kmTxt(t.km)}</p></div><div class="tile"><p>Journées</p><p>${all.length}</p></div></div>
  </section>
  <div class="list">${months.length ? months.map(([ym, m, days, s]) => `<button class="item" data-month="${ym}"><div><p class="t">${cap(MOIS[m - 1])} ${curYear}</p><p class="d">${days.length} jour${days.length > 1 ? 's' : ''} · ${kmTxt(s.km)} · ${s.repas} repas</p></div><p class="v">${eur(s.total)} ›</p></button>`).join('')
    : `<p class="empty">Rien de pointé en ${curYear} pour l'instant.</p>`}</div>
  <p class="sub" style="margin:0">Touche un mois pour voir ses journées, le tableau Excel et le PDF.</p>`;
}

/* ===================== Écran : Ajouter / modifier ===================== */
let draft = null;
function newDraft() {
  const last = [...S.days].sort((a, b) => b.date.localeCompare(a.date))[0];
  return { id: uid(), date: todayISO(), nature: last?.nature || S.settings.nature, siteId: last?.siteId || S.sites[0]?.id, arriveeLibre: '', kmLibre: '',
    depart: last?.depart || '08:00', retour: last?.retour || '17:00', mode: last?.mode || 'voiture', repasFourni: false, soirFourni: false, cantine: false,
    plus30: null, decoucher: 'aucun', zone: 'petite', frais: [], _new: true };
}
function viewSaisie() {
  if (!draft) draft = newDraft();
  const d = draft; const c = calcDay(d); const s = siteById(d.siteId) || S.sites[0];
  const natureSel = NATURES.includes(d.nature) ? d.nature : 'AUTRE';
  const kmBlock = d.mode !== 'voiture' ? `<div class="result off"><span>Transports en commun</span><strong>0 km</strong></div>` :
    d.siteId === 'autre' ? `${field('Distance aller (km)', `<input inputmode="decimal" data-k="kmLibre" value="${esc(d.kmLibre)}" placeholder="ex. 12">`)}
      <div class="result info"><span>Retenu : ${kmTxt(num(d.kmLibre))} × 2</span><strong>${kmTxt(c.km)} · ${eur(c.kmEur)}</strong></div>` :
    `<div class="rowline"><span class="muted">Créteil B2 → site</span><span>${kmTxt(s.kmB2)}</span></div>
     ${S.settings.habite94 ? `<div class="rowline"><span class="muted">Domicile → site</span>${s.kmDom != null && s.kmDom !== '' ? `<span>${kmTxt(num(s.kmDom))}</span>` : `<a href="#/site/${s.id}" class="link" style="min-height:0">À renseigner ›</a>`}</div>
     ${S.settings.adresse.trim() ? `<a class="link" href="${esc(mapsLinks(s).vm)}" target="_blank" rel="noopener" style="min-height:32px;display:flex;align-items:center">Vérifier sur ViaMichelin ›</a><p class="srcnote">Domicile : ${esc(S.settings.adresse)}</p>` : ''}` : ''}
     <div class="result info"><span>Retenu : ${kmTxt(kmAller(d))} × 2</span><strong>${kmTxt(c.km)} · ${eur(c.kmEur)}</strong></div>`;
  return `
  ${head(d._new ? 'Pointer une journée' : 'Modifier la journée', { back: d._new ? '#/pointage' : '#/mois' })}
  <section class="card">
    <div class="grid2">
      ${field('Date', `<input type="date" data-k="date" value="${esc(d.date)}">`)}
      ${field('Nature', `<select data-k="natureSel">${NATURES.map(n => `<option value="${n}" ${n === natureSel ? 'selected' : ''}>${cap(n.toLowerCase())}</option>`).join('')}<option value="AUTRE" ${natureSel === 'AUTRE' ? 'selected' : ''}>Autre…</option></select>`)}
    </div>
    ${natureSel === 'AUTRE' ? field('Nature (texte libre)', `<input data-k="nature" value="${esc(d.nature === 'AUTRE' ? '' : d.nature)}">`) : ''}
    ${field("Site d'arrivée", `<select data-k="siteId">${siteOptions(d.siteId)}<option value="autre" ${d.siteId === 'autre' ? 'selected' : ''}>Autre lieu…</option></select>`)}
    ${d.siteId === 'autre' ? field("Lieu d'arrivée", `<input data-k="arriveeLibre" value="${esc(d.arriveeLibre)}" placeholder="ex. PARIS 13">`) : ''}
    <div class="grid2">
      ${field('Départ', `<input type="time" data-k="depart" value="${esc(d.depart)}">`)}
      ${field('Retour', `<input type="time" data-k="retour" value="${esc(d.retour)}">`)}
    </div>
    <div class="field">Moyen de transport${seg('mode', [['voiture', 'Voiture'], ['transports', 'Transports']], d.mode)}</div>
  </section>
  <section class="card"><h2>Kilomètres (calcul auto)</h2>${kmBlock}</section>
  <section class="card">
    <h2>Repas</h2>
    ${check('repasFourni', 'Repas fourni (formation, invitation)', d.repasFourni)}
    ${check('cantine', 'Cantine sur place', d.cantine)}
    ${check('plus30', 'Trajet de plus de 30 min aller-retour', c.plus30)}
    ${c.soirPossible ? check('soirFourni', 'Repas du soir fourni', d.soirFourni) : ''}
    <div class="result ${c.repas ? 'ok' : 'off'}"><span>${c.midi && c.soir ? 'Repas midi + soir dus' : c.midi ? 'Repas de midi dû' : c.soir ? 'Repas du soir dû' : c.midiPossible ? 'Pas de repas dû' : 'Pas de repas (horaires)'}</span><strong>${eur(c.repasEur)}</strong></div>
  </section>
  <section class="card">
    <h2>Découcher</h2>
    ${seg('decoucher', [['aucun', 'Non'], ['forfait', 'Forfait'], ['facture', 'Facture']], d.decoucher)}
    ${d.decoucher === 'facture' ? `${field('Zone', `<select data-k="zone">${ZONES.map(([v, l]) => `<option value="${v}" ${v === d.zone ? 'selected' : ''}>${l} (max ${eur(S.settings.baremes.plafond[v])})</option>`).join('')}</select>`)}
      <p class="sub" style="margin:0">Ajoute la facture d'hôtel ci-dessous (type « Hôtel »).</p>` : ''}
    ${d.decoucher !== 'aucun' ? `<div class="result ok"><span>Découcher</span><strong>${eur(c.decEur)}</strong></div>` : ''}
  </section>
  <section class="card">
    <h2>Autres frais et justificatifs</h2>
    <div class="list" id="fraisList">${(d.frais || []).map((f, i) => `
      <div class="proof">
        ${f.photoId ? `<img class="thumb" data-photo="${f.photoId}" alt="Justificatif">` : `<div class="thumb">Pas de photo</div>`}
        <div class="grow">
          <label class="field"><select data-frais="${i}" data-fk="type" aria-label="Type de frais">${FRAIS_TYPES.map(t => `<option value="${t[0]}" ${t[0] === f.type ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></label>
          <label class="field"><input inputmode="decimal" data-frais="${i}" data-fk="montant" value="${esc(f.montant)}" placeholder="Montant en €" aria-label="Montant"></label>
        </div>
        <button class="x" data-delfrais="${i}" aria-label="Supprimer ce frais">×</button>
      </div>`).join('')}</div>
    <button class="btn dashed" data-act="photo"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>Ajouter un justificatif</button>
    <button class="link" data-act="fraisSansPhoto" style="align-self:center">+ Frais sans photo</button>
  </section>
  <button class="btn big" data-act="saveDay">Enregistrer · ${eur(c.total)}</button>
  ${!d._new ? `<button class="btn danger" data-act="delDay">Supprimer la journée</button>` : ''}`;
}

/* ===================== Écran : Conseil ===================== */
const cons = { siteId: null, depart: '08:00', retour: '17:00' };
function viewConseil() {
  if (!cons.siteId) { const last = [...S.days].sort((a, b) => b.date.localeCompare(a.date))[0]; cons.siteId = last?.siteId !== 'autre' && last?.siteId || S.sites[0]?.id; if (last) { cons.depart = last.depart || cons.depart; cons.retour = last.retour || cons.retour; } }
  const base = { siteId: cons.siteId, depart: cons.depart, retour: cons.retour, frais: [], decoucher: 'aucun', plus30: null };
  const v = calcDay({ ...base, mode: 'voiture' }); const t = calcDay({ ...base, mode: 'transports' });
  const vEur = v.total, tEur = t.total; const diff = v.repas !== t.repas;
  const winT = tEur > vEur; const s = siteById(cons.siteId);
  const dep = minutes(cons.depart), ret = minutes(cons.retour);
  const tips = [];
  if (ret != null && ret >= 21 * 60) tips.push(['Retour après 21h', `tu as droit au repas du soir (${eur(S.settings.baremes.repas)}).`]);
  if ((dep != null && dep < 6 * 60) || (ret != null && ret > 22 * 60)) tips.push(['Départ avant 6h ou retour après 22h', 'tu peux partir la veille ou rentrer le lendemain, avec repas et nuit remboursés.']);
  tips.push(["Nuit à l'hôtel ?", `garde la facture : remboursée jusqu'à ${eur(S.settings.baremes.plafond.petite)} (94) au lieu du forfait de ${eur(S.settings.baremes.forfait)}.`]);
  tips.push(['Plusieurs jours de suite ?', 'un Navigo semaine peut être plus intéressant que des tickets.']);
  return `
  ${head('Je pars où ?', { sub: "Conseil seulement : rien n'est enregistré." })}
  ${field('Site', `<select data-c="siteId">${siteOptions(cons.siteId)}</select>`)}
  <div class="grid2">
    ${field('Départ', `<input type="time" data-c="depart" value="${esc(cons.depart)}">`)}
    ${field('Retour', `<input type="time" data-c="retour" value="${esc(cons.retour)}">`)}
  </div>
  <div class="grid2">
    <div class="card cmp ${diff && !winT ? 'win' : ''}"><p style="font-size:15px;font-weight:600">Voiture</p>
      <p class="s">${kmTxt(kmAller(base))} × 2 = ${kmTxt(v.km)}<br>${v.repas ? 'Repas dû' : (v.midiPossible ? 'Trajet &lt; 30 min : pas de repas' : 'Pas de repas (horaires)')}</p><p class="amt">${eur(vEur)}</p></div>
    <div class="card cmp ${diff && winT ? 'win' : ''}"><p style="font-size:15px;font-weight:600">Transports</p>
      <p class="s">${t.plus30 ? 'Plus de 30 min aller-retour' : 'Moins de 30 min'}<br>${t.repas ? 'Repas dû' : 'Pas de repas'}${S.settings.navigo ? '' : ' + ticket'}</p><p class="amt">${eur(tEur)}</p></div>
  </div>
  ${diff ? `<div class="note ok"><p style="margin:0;font-size:15px;font-weight:700">Le plus avantageux : ${winT ? 'transports' : 'voiture'}</p><p style="margin:4px 0 0">+ ${eur(Math.abs(tEur - vEur))} par rapport ${winT ? 'à la voiture' : 'aux transports'}</p></div>
    ${winT ? `<p class="sub" style="margin:0">Astuce : garde ton ticket ou ton historique Navigo au cas où on te le demande.</p>` : ''}`
    : `<div class="note info">Ici le repas est le même dans les deux cas : la voiture rapporte ${eur(v.kmEur)} de km en plus.</div>`}
  <p class="sub" style="margin:0">Durées de trajet estimées d'après la distance.</p>
  <h2 style="font-size:16px;margin-top:4px">Autres conseils</h2>
  <div class="list">${tips.map(([a, b]) => `<div class="card" style="font-size:14px;line-height:1.45;display:block"><strong>${esc(a)} :</strong> ${esc(b)}</div>`).join('')}</div>
  <a class="navcard primary" href="#/droits"><span>Tous mes droits (règles et montants)</span><span>›</span></a>`;
}

/* ===================== Écran : Mes droits ===================== */
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
document.addEventListener('input', e => {
  if (e.target.id !== 'qDroits') return;
  const words = norm(e.target.value).split(/\s+/).filter(Boolean); let n = 0;
  document.querySelectorAll('[data-search]').forEach(c => { const ok = words.every(w => c.dataset.search.includes(w)); c.classList.toggle('hidden', !ok); if (ok) n++; });
  document.getElementById('noDroits').classList.toggle('hidden', n > 0);
});
function viewDroits() {
  const b = S.settings.baremes;
  const U26 = ['https://jurilettres.ucanss.fr/lettresCirculaires/LC008-26/LC008-26.pdf', 'montants 2026 UCANSS'];
  const P15 = ['https://jurilettres.ucanss.fr/textes_conventionnels/PA_23_juillet_2015_frais_de_deplacement/PA_23_juillet_2015_frais_de_deplacement.pdf', 'protocole UCANSS'];
  const CAISSE = 'Source : formulaire et liste des distances de ta caisse';
  const items = [
    ['voiture essence kilometre km distance domicile b2 cv taux', 'Kilomètres · taux Créteil B2', `${eur(b.b2[0]).replace(' €', '')} / ${eur(b.b2[1])}`, 'Distance retenue : la plus courte entre Créteil B2 → site et domicile → site, × 2 (aller-retour).\nHors Val-de-Marne : toujours depuis B2.\nTaux : 5 CV et moins / 6 CV et plus.', [U26], CAISSE],
    ['manger dejeuner midi cantine panier restaurant', 'Repas de midi', eur(b.repas), "Dû si tu ne peux rentrer ni au travail ni chez toi entre 11h et 14h.\nEntre sites de ta caisse : seulement sans cantine ni repas fourni, et trajet de plus de 30 min aller-retour.", [P15, U26]],
    ['diner soir manger panier restaurant', 'Repas du soir', eur(b.repas), 'Dû si tu ne peux pas être rentrée entre 18h et 21h.', [P15, U26]],
    ['hotel nuit dormir nuitee facture forfait', 'Découcher', `jusqu'à ${eur(b.plafond.paris)}`, `Si tu ne peux pas rentrer chez toi entre 0h et 5h.\nAvec facture : Paris ${eur(b.plafond.paris)} · 92-93-94 ${eur(b.plafond.petite)} · ailleurs ${eur(b.plafond.autre)}.\nSans facture : forfait ${eur(b.forfait)}.`, [P15, U26]],
    ['tot tard veille lendemain horaires matin', 'Départ tôt, retour tard', '', 'Départ avant 6h ou retour après 22h : tu peux partir la veille ou rentrer le lendemain, repas et nuit remboursés.', [P15]],
    ['navigo ticket rer metro bus train sncf ratp mobilis abonnement transport', 'Train, métro, bus', '', "1 jour dans la semaine : limite d'un Navigo Jour (ex-Mobilis, ${eur(b.navigoJour)}).\n2 jours ou plus : limite d'un Navigo Semaine (${eur(b.navigoSemaine)}).\nL'appli applique ce plafond toute seule dans l'estimation.\nDéjà un abonnement ? Seules les zones non couvertes.", [P15], CAISSE],
    ['parking peage taxi stationnement autoroute justificatif photo ticket', 'Parking, péage, taxi', 'frais réels', "Remboursés sur justificatif : garde tes tickets et photographie-les dans l'appli.", [P15]],
    ['alienorh demande oubli vehicule periode mois tableau', 'Demande Alienorh', '', "Une seule demande par période (un mois civil maximum) : impossible d'ajouter un oubli ensuite.\nUn véhicule différent = une demande séparée.\nMatin + après-midi le même jour = une seule demande, sans ce tableau.", [], CAISSE],
  ];
  return `
  ${head('Mes droits', { back: '#/conseil', sub: `Règles des frais de déplacement, protocole UCANSS · montants ${b.annee}` })}
  <label class="field"><input type="search" id="qDroits" placeholder="Rechercher : repas, hôtel, Navigo…" aria-label="Rechercher dans mes droits" autocomplete="off"></label>
  <p class="empty hidden" id="noDroits">Aucun résultat. Essaie un autre mot.</p>
  ${items.map(([k, t, a, x, links = [], caisse = '']) => `<section class="card" style="gap:6px" data-search="${esc(norm(k + ' ' + t + ' ' + a + ' ' + x))}"><div class="rowline" style="align-items:baseline"><h2>${esc(t)}</h2><span style="font-size:13px;font-weight:600;color:var(--blue);white-space:nowrap">${esc(a)}</span></div>
    <p style="margin:0;font-size:14px;color:var(--soft);line-height:1.45;white-space:pre-line">${esc(x)}</p>
    ${links.map(([u, l]) => `<a class="src" href="${u}" target="_blank" rel="noopener">Source : ${esc(l)} ›</a>`).join('')}${caisse ? `<p class="srcnote">${esc(caisse)}</p>` : ''}</section>`).join('')}
  <p class="sub" style="margin:0">Montants revalorisés chaque 1er janvier. En cas de doute, la règle de ta caisse et ton service du personnel font foi.</p>`;
}

/* ===================== Écran : Réglages ===================== */
function viewReglages() {
  const st = S.settings, b = st.baremes;
  const lb = st.lastBackup ? dateFR(st.lastBackup.slice(0, 10)) : 'jamais';
  return `
  ${head('Réglages')}
  <section class="card">
    <h2>Moi</h2>
    <div class="grid2">${field('Nom', `<input data-s="nom" value="${esc(st.nom)}" autocomplete="family-name">`)}${field('Prénom', `<input data-s="prenom" value="${esc(st.prenom)}" autocomplete="given-name">`)}</div>
    ${field('Adresse du domicile', `<input data-s="adresse" value="${esc(st.adresse)}" autocomplete="street-address" placeholder="n°, rue, code postal, ville">`)}
    <button class="btn dashed" data-act="locateHome">${PIN}Utiliser ma position</button>
    ${(() => { const h = detect94(st.adresse); return !st.adresse.trim() ? '' : h == null ? `<p class="srcnote">Ajoute le code postal pour que je sache si tu es dans le 94.</p>` : h ? `<div class="result ok"><span>Val-de-Marne détecté</span><strong>domicile ou B2</strong></div>` : `<div class="result info"><span>Hors Val-de-Marne</span><strong>départ Créteil B2</strong></div>`; })()}
    ${st.habite94 && st.adresse.trim() ? `<a class="link" href="#/sites" style="display:flex;align-items:center">Distances domicile → sites (${S.sites.filter(x => x.kmDom != null && x.kmDom !== '').length}/${S.sites.length} renseignées) ›</a>` : ''}
  </section>
  <section class="card">
    <h2>Profil</h2>
    ${field("N° d'agent", `<input data-s="agent" inputmode="numeric" value="${esc(st.agent)}">`)}
    <div class="field">Puissance de la voiture${seg('cv', [['5', '5 CV et moins'], ['6', '6 CV et plus']], String(st.cv))}</div>
    <div class="field">Taux kilométrique appliqué${seg('taux', [['b2', 'Créteil B2'], ['plein', 'Plein']], st.taux)}</div>
    ${check('navigo', "J'ai déjà un abonnement Navigo", st.navigo, 'between')}
    ${check('gps', 'Reconnaître le site par GPS', st.gps, 'between')}
  </section>
  <section class="card" style="gap:8px">
    <div class="rowline"><h2>Barèmes ${esc(b.annee)}</h2><button class="link" data-act="editBaremes">${window._editB ? 'Terminer' : 'Modifier'}</button></div>
    ${window._editB ? `
      ${field('Année', `<input data-b="annee" inputmode="numeric" value="${b.annee}">`)}
      ${field('Repas (€)', `<input data-b="repas" inputmode="decimal" value="${b.repas}">`)}
      <div class="grid2">${field('Km B2 ≤ 5 CV', `<input data-b="b2.0" inputmode="decimal" value="${b.b2[0]}">`)}${field('Km B2 6 CV +', `<input data-b="b2.1" inputmode="decimal" value="${b.b2[1]}">`)}</div>
      <div class="grid2">${field('Km plein ≤ 5 CV', `<input data-b="plein.0" inputmode="decimal" value="${b.plein[0]}">`)}${field('Km plein 6 CV +', `<input data-b="plein.1" inputmode="decimal" value="${b.plein[1]}">`)}</div>
      ${field('Découcher forfait (€)', `<input data-b="forfait" inputmode="decimal" value="${b.forfait}">`)}
      <div class="grid2">${field('Plafond Paris', `<input data-b="plafond.paris" inputmode="decimal" value="${b.plafond.paris}">`)}${field('Plafond 92-93-94', `<input data-b="plafond.petite" inputmode="decimal" value="${b.plafond.petite}">`)}</div>
      ${field('Plafond ailleurs', `<input data-b="plafond.autre" inputmode="decimal" value="${b.plafond.autre}">`)}
      <div class="grid2">${field('Navigo Jour', `<input data-b="navigoJour" inputmode="decimal" value="${b.navigoJour}">`)}${field('Navigo Semaine', `<input data-b="navigoSemaine" inputmode="decimal" value="${b.navigoSemaine}">`)}</div>
      <button class="link" data-act="resetBaremes" style="align-self:flex-start">Remettre les barèmes 2026</button>` : `
      <div class="rowline"><span class="muted">Repas</span><span>${eur(b.repas)}</span></div>
      <div class="rowline"><span class="muted">Km Créteil B2 (≤ 5 CV / 6 CV et +)</span><span>${eur(b.b2[0])} / ${eur(b.b2[1])}</span></div>
      <div class="rowline"><span class="muted">Km plein (≤ 5 CV / 6 CV et +)</span><span>${eur(b.plein[0])} / ${eur(b.plein[1])}</span></div>
      <div class="rowline"><span class="muted">Découcher (forfait)</span><span>${eur(b.forfait)}</span></div>
      <div class="rowline"><span class="muted">Plafond transports (Navigo Jour / Semaine)</span><span>${eur(b.navigoJour)} / ${eur(b.navigoSemaine)}</span></div>`}
  </section>
  <section class="card">
    <h2>Apparence</h2>
    ${seg('theme', [['auto', 'Auto'], ['jour', 'Jour'], ['nuit', 'Nuit']], st.theme || 'auto')}
    <p class="srcnote">Auto suit le réglage de ton téléphone.</p>
  </section>
  <a class="navcard" href="#/droits"><span>Mes droits</span><span class="muted">›</span></a>
  <a class="navcard" href="#/installer"><span>Installer sur un autre téléphone</span><span class="muted">›</span></a>
  <a class="navcard" href="#/sites"><span>Sites et distances (${S.sites.length})</span><span class="muted">›</span></a>
  <section class="card">
    <h2>Sauvegarde</h2>
    <p class="sub" style="margin:0">Un fichier avec tes journées, réglages et photos, à ranger dans Fichiers, iCloud ou Google Drive.</p>
    <div class="grid2"><button class="btn" data-act="backup">Sauvegarder</button><button class="btn ghost" data-act="restore">Restaurer</button></div>
    <p style="margin:0;font-size:12px" class="muted">Dernière sauvegarde : ${esc(lb)}</p>
    ${check('rappel', 'Rappel en fin de mois', st.rappel, 'between')}
  </section>`;
}

/* ===================== Écran : Sites ===================== */
function viewSites() {
  return `
  ${head('Sites et distances', { back: '#/reglages', sub: 'Distances depuis Créteil B2 (trajet simple, liste du service du personnel).' })}
  <div class="list">${S.sites.map(s => `<a class="item" href="#/site/${s.id}"><div style="min-width:0"><p class="t">${esc(s.nom)}${s.sure ? '' : ' <span class="tag">· à vérifier</span>'}</p>
    <p class="d">B2 : ${kmTxt(s.kmB2)}${S.settings.habite94 ? ` · domicile : ${s.kmDom != null && s.kmDom !== '' ? kmTxt(num(s.kmDom)) : 'à renseigner'}` : ''}</p></div><span class="muted" style="font-size:18px">›</span></a>`).join('')}</div>
  <button class="btn ghost" data-act="addSite">+ Ajouter un site</button>
  <p class="sub" style="margin:0">« À vérifier » : adresse trouvée dans un annuaire public, confirme-la si tu peux.</p>`;
}
function mapsLinks(s) {
  const home = S.settings.adresse.trim(); const dest = s.adresse;
  const vm = `https://www.viamichelin.fr/web/Itineraires?departure=${encodeURIComponent(home)}&arrival=${encodeURIComponent(dest)}`;
  const gm = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(home)}&destination=${encodeURIComponent(dest)}&travelmode=driving`;
  return { vm, gm, home };
}
function viewSite(id) {
  const s = siteById(id); if (!s) return viewSites();
  const L = mapsLinks(s);
  return `
  ${head(s.nom, { back: '#/sites' })}
  <section class="card">
    ${field('Nom affiché', `<input data-site="nom" value="${esc(s.nom)}">`)}
    ${field('Nom dans le tableau Excel', `<input data-site="label" value="${esc(s.label)}">`)}
    ${field('Adresse', `<input data-site="adresse" value="${esc(s.adresse)}">`)}
    ${s.sure ? '' : `<p class="sub" style="margin:0">Adresse trouvée dans un annuaire public, à vérifier.</p>`}
    ${check('sure', 'Adresse vérifiée', s.sure)}
    ${field('Distance Créteil B2 → site (km, trajet simple)', `<input data-site="kmB2" inputmode="decimal" value="${s.kmB2}">`)}
  </section>
  ${S.settings.habite94 ? `<section class="card">
    <h2>Distance depuis mon domicile</h2>
    ${field('Domicile → site (km, trajet simple)', `<input data-site="kmDom" inputmode="decimal" value="${esc(s.kmDom ?? '')}" placeholder="ex. 7">`)}
    ${L.home ? `<a class="btn" href="${esc(L.vm)}" target="_blank" rel="noopener">Trouver ma distance sur ViaMichelin</a>
      <p class="sub" style="margin:0">Choisis « trajet le plus court », puis reviens taper les km ci-dessus.</p>
      <a class="link" href="${esc(L.gm)}" target="_blank" rel="noopener" style="align-self:center;display:flex;align-items:center">Ouvrir plutôt dans Google Maps</a>`
      : `<div class="note info">Renseigne ton adresse dans <a href="#/reglages">Réglages</a> pour ouvrir l'itinéraire déjà rempli.</div>`}
  </section>` : `<div class="note info">Tu habites hors du Val-de-Marne : la distance part toujours de Créteil B2.</div>`}
  ${s.id.startsWith('u') ? `<button class="btn danger" data-act="delSite" data-id="${s.id}">Supprimer ce site</button>` : ''}`;
}

/* ===================== Accueil (1re ouverture) ===================== */
function viewAccueil(n) {
  const st = S.settings;
  const steps = {
    1: ['Bonjour\u00a0! On fait connaissance\u00a0?', "Ton nom et ton n° d'agent, et je remplis ton tableau Excel à ta place. Plus jamais de recopie !",
      `<section class="card"><div class="grid2">${field('Nom', `<input data-s="nom" value="${esc(st.nom)}" autocomplete="family-name">`)}${field('Prénom', `<input data-s="prenom" value="${esc(st.prenom)}" autocomplete="given-name">`)}</div>${field("N° d'agent", `<input data-s="agent" inputmode="numeric" value="${esc(st.agent)}">`)}</section>`],
    2: ['Tu habites où\u00a0?', "C'est juste pour calculer tes km au plus juste. Promis, ça reste sur ton téléphone.",
      `<section class="card">${field('Adresse', `<input data-s="adresse" value="${esc(st.adresse)}" autocomplete="street-address" placeholder="n°, rue, code postal, ville">`)}<button class="btn dashed" data-act="locateHome">${PIN}Utiliser ma position</button>${(() => { const h = detect94(st.adresse); return !st.adresse.trim() ? '' : h == null ? `<p class="srcnote">Ajoute le code postal pour que je sache si tu es dans le 94.</p>` : h ? `<div class="result ok"><span>Val-de-Marne détecté</span><strong>domicile ou B2</strong></div>` : `<div class="result info"><span>Hors Val-de-Marne</span><strong>départ Créteil B2</strong></div>`; })()}<p class="srcnote">Pas dans le 94 ? Pas de souci, tes km partiront de Créteil B2.</p></section>`],
    3: ['Et ta voiture\u00a0?', "Jette un œil à ta carte grise, case P.6 : c'est elle qui fixe le prix de ton km.",
      `<section class="card">${seg('cv', [['5', '5 CV et moins'], ['6', '6 CV et plus']], String(st.cv))}<p class="srcnote">Taux Créteil B2 : ${eur(st.baremes.b2[0])}/km (5 CV et moins) ou ${eur(st.baremes.b2[1])}/km (6 CV et plus).</p></section><p class="sub" style="margin:0;text-align:center">Tu pourras tout changer quand tu veux dans Réglages.</p>`],
  };
  const [t, x, inner] = steps[n] || steps[1];
  return `
  <div class="head"><div class="l">${LOGO.replace('width="18" height="18"', 'width="36" height="36"')}<span style="font-size:18px;font-weight:700;color:var(--h1)">Zarmig</span></div><span class="over">Étape ${n} sur 3</span></div>
  <div class="dots">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>
  <div><h1 style="font-size:26px;margin-top:8px">${esc(t)}</h1><p class="sub" style="font-size:15px">${esc(x)}</p></div>
  ${inner}
  <div style="margin-top:auto;display:flex;flex-direction:column;gap:6px;padding-top:20px">
    <button class="btn big" data-act="onbNext" data-n="${n}">${n === 3 ? "C'est parti !" : 'Continuer'}</button>
    <button class="link" data-act="onbSkip" style="align-self:center">Je ferai ça plus tard</button>
  </div>`;
}

/* ===================== Thème jour / nuit ===================== */
const darkMQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function applyTheme() {
  const m = S.settings?.theme || 'auto';
  const dark = m === 'nuit' || (m === 'auto' && darkMQ && darkMQ.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = dark ? '#0E1626' : '#0C419A';
}
if (darkMQ && darkMQ.addEventListener) darkMQ.addEventListener('change', applyTheme);

/* ===================== Routeur et rendu ===================== */
function route() { const r = (location.hash || '#/pointage').slice(2).split('/'); if (r[0] === 'ajouter') r[0] = 'pointage'; return r; }
async function render() {
  const [r, p] = route();
  const views = { accueil: () => viewAccueil(Number(p) || 1), historique: viewHistorique, pointage: () => p === 'form' ? viewSaisie() : viewPointage(), mois: viewMois, conseil: viewConseil, droits: viewDroits, reglages: viewReglages, sites: viewSites, site: () => viewSite(p), installer: viewInstaller };
  const fn = views[r] || viewSaisie;
  document.body.classList.toggle('onb', r === 'accueil');
  const scroll = window.scrollY;
  $('#view').innerHTML = fn();
  const tab = { installer: 'pointage', historique: 'mois', pointage: 'pointage', mois: 'mois', conseil: 'conseil', droits: 'conseil', reglages: 'reglages', sites: 'reglages', site: 'reglages' }[r] || 'pointage';
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  if (render._last === location.hash) window.scrollTo(0, scroll); else window.scrollTo(0, 0);
  render._last = location.hash;
  document.querySelectorAll('img[data-photo]').forEach(async img => { const p = await DB.get(img.dataset.photo, 'photos'); if (p) img.src = URL.createObjectURL(p.blob); });
}
window.addEventListener('hashchange', () => { if (route()[0] === 'pointage' && !location.hash.includes('keep')) { /* nouvelle saisie */ } render(); });

/* ===================== Interactions ===================== */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act],[data-seg],[data-edit],[data-delfrais],[data-month]'); if (!el) return;
  const [r] = route();
  if (el.dataset.seg) {
    const k = el.dataset.seg, v = el.dataset.val;
    if (r === 'pointage') { draft[k] = v; if (k === 'mode') draft.plus30 = null; }
    else if (r === 'installer') { tutoOS = v; }
    else if (r === 'accueil') { S.settings[k] = v === 'true' ? true : v === 'false' ? false : (k === 'cv' ? Number(v) : v); await saveSettings(); }
    else if (r === 'reglages') { S.settings[k] = v === 'true' ? true : v === 'false' ? false : (k === 'cv' ? Number(v) : v); await saveSettings(); if (k === 'theme') applyTheme(); }
    return render();
  }
  if (el.dataset.month) { curMonth = el.dataset.month; location.hash = '#/mois'; return; }
  if (el.dataset.edit) { const d = S.days.find(x => x.id === el.dataset.edit); draft = JSON.parse(JSON.stringify(d)); draft._new = false; location.hash = '#/pointage/form'; return; }
  if (el.dataset.delfrais != null) { draft.frais.splice(Number(el.dataset.delfrais), 1); return render(); }
  const a = el.dataset.act;
  if (a === 'onbNext') { const n = Number(el.dataset.n); if (n >= 3) { S.settings.onboarded = true; await saveSettings(); location.hash = '#/pointage'; } else location.hash = '#/accueil/' + (n + 1); return; }
  if (a === 'onbSkip') { S.settings.onboarded = true; await saveSettings(); location.hash = '#/pointage'; return; }
  if (a === 'prevY') { curYear--; return render(); }
  if (a === 'nextY') { curYear++; return render(); }
  if (a === 'hideInstall') { installHidden = true; try { sessionStorage.setItem('zarmig-install-hide', '1'); } catch {} return render(); }
  if (a === 'startDay') {
    const sid = el.dataset.site || S.sites[0]?.id; const last = [...S.days].sort((x, y) => y.date.localeCompare(x.date))[0];
    const d = { id: uid(), date: todayISO(), nature: last?.nature || S.settings.nature, siteId: sid, arriveeLibre: '', kmLibre: '', depart: nowHM(), retour: '', departPrevu: last?.retour || '17:00',
      mode: last?.mode || 'voiture', repasFourni: false, soirFourni: false, cantine: false, plus30: null, decoucher: 'aucun', zone: 'petite', frais: [], enCours: true };
    S.days.push(d); await saveDays(); toast('Bonne journée !'); pickSite = null; return render();
  }
  if (a === 'finishDay') { const d = S.days.find(x => x.id === el.dataset.id); if (d) { d.retour = nowHM(); d.enCours = false; await saveDays(); } return render(); }
  if (a === 'closeForgotten') { const d = S.days.find(x => x.id === el.dataset.id); const h = $('#oubliHeure')?.value; if (!h) return toast("Indique l'heure de fin."); if (d) { d.retour = h; d.enCours = false; await saveDays(); toast('Journée complétée'); } return render(); }
  if (a === 'manual') { draft = newDraft(); location.hash = '#/pointage/form'; return; }
  if (a === 'regps') return runGps(true);
  if (a === 'locateHome') {
    toast('Je cherche ton adresse…');
    try { const pos = await getPos(); const j = await fetch(`${GEO_API}/reverse?lon=${pos.lng}&lat=${pos.lat}&limit=1`).then(r => r.json()); const f = j.features && j.features[0];
      if (!f) return toast("Je n'ai pas trouvé d'adresse ici.");
      S.settings.adresse = f.properties.label; const h = detect94(S.settings.adresse); if (h != null) S.settings.habite94 = h; await saveSettings(); toast('Adresse remplie, vérifie-la'); return render();
    } catch (e) { return toast(e && e.code === 1 ? 'Position non autorisée.' : 'Impossible de trouver ta position.'); }
  }
  if (a === 'pointerMois') { draft = newDraft(); if (curMonth !== todayISO().slice(0, 7)) draft.date = curMonth + '-01'; location.hash = '#/pointage/form'; return; }
  if (a === 'prev') return shiftMonth(-1);
  if (a === 'next') return shiftMonth(1);
  if (a === 'photo') return $('#photoInput').click();
  if (a === 'fraisSansPhoto') { draft.frais.push({ id: uid(), type: 'parking', montant: '', photoId: null }); return render(); }
  if (a === 'saveDay') {
    if (!draft.date) return toast('Choisis une date.');
    if (draft.nature === 'AUTRE' || (!NATURES.includes(draft.nature) && !String(draft.nature || '').trim())) return toast('Précise la nature du déplacement.');
    if (draft.siteId === 'autre' && !String(draft.arriveeLibre || '').trim()) return toast("Indique le lieu d'arrivée.");
    const dup = S.days.find(x => x.id !== draft.id && x.date === draft.date && x.siteId === draft.siteId && x.depart === draft.depart);
    if (dup && !confirm('Tu as déjà pointé cette journée à ce site. Enregistrer quand même ?')) return;
    const d = { ...draft }; delete d._new; d.enCours = !d.retour;
    const i = S.days.findIndex(x => x.id === d.id); if (i >= 0) S.days[i] = d; else S.days.push(d);
    await saveDays(); curMonth = d.date.slice(0, 7); draft = null; toast('Journée enregistrée'); location.hash = '#/mois'; return;
  }
  if (a === 'delDay') {
    if (!confirm('Supprimer cette journée ?')) return;
    for (const f of draft.frais || []) if (f.photoId) await DB.del(f.photoId, 'photos');
    S.days = S.days.filter(x => x.id !== draft.id); await saveDays(); draft = null; location.hash = '#/mois'; return;
  }
  if (a === 'excel') return exportExcel(curMonth);
  if (a === 'pdf') return exportPDF(curMonth);
  if (a === 'backup') return backup();
  if (a === 'restore') return $('#restoreInput').click();
  if (a === 'editBaremes') { window._editB = !window._editB; return render(); }
  if (a === 'resetBaremes') { S.settings.baremes = JSON.parse(JSON.stringify(BAREMES_2026)); await saveSettings(); return render(); }
  if (a === 'addSite') { const s = { id: 'u' + uid(), label: 'NOUVEAU SITE', nom: 'Nouveau site', kmB2: 0, adresse: '', sure: false, kmDom: null }; S.sites.push(s); await saveSites(); location.hash = '#/site/' + s.id; return; }
  if (a === 'delSite') { if (!confirm('Supprimer ce site ?')) return; S.sites = S.sites.filter(s => s.id !== el.dataset.id); await saveSites(); location.hash = '#/sites'; return; }
});

document.addEventListener('change', async e => {
  const t = e.target; const [r, p] = route();
  const val = t.type === 'checkbox' ? t.checked : t.value;
  if (r === 'pointage' && t.dataset.pick) { pickSite = val; return render(); }
  if (r === 'pointage' && draft) {
    if (t.dataset.frais != null) { draft.frais[Number(t.dataset.frais)][t.dataset.fk] = val; return render(); }
    const k = t.dataset.k; if (!k) return;
    if (k === 'natureSel') draft.nature = val === 'AUTRE' ? 'AUTRE' : val;
    else if (k === 'siteId') { draft.siteId = val; draft.plus30 = null; }
    else draft[k] = val;
    return render();
  }
  if (r === 'conseil' && t.dataset.c) { cons[t.dataset.c] = val; return render(); }
  if ((r === 'accueil' || r === 'reglages') && t.dataset.s === 'adresse') { S.settings.adresse = val; const h = detect94(val); if (h != null) S.settings.habite94 = h; await saveSettings(); return render(); }
  if (r === 'accueil' && t.dataset.s) { S.settings[t.dataset.s] = val; await saveSettings(); return; }
  if (r === 'reglages') {
    if (t.dataset.s) { S.settings[t.dataset.s] = val; await saveSettings(); return; }
    if (t.dataset.k) { S.settings[t.dataset.k] = val; await saveSettings(); return; }
    if (t.dataset.b) { const [k1, k2] = t.dataset.b.split('.'); const b = S.settings.baremes; if (k2 != null) b[k1][k2] = num(val); else b[k1] = num(val); await saveSettings(); return; }
  }
  if (r === 'site') {
    const s = siteById(p); if (!s) return;
    if (t.dataset.site === 'adresse') { s.adresse = val; s.lat = null; await geocodeSite(s); await saveSites(); return render(); }
    if (t.dataset.site) { const k = t.dataset.site; s[k] = (k === 'kmB2') ? num(val) : (k === 'kmDom' ? (val === '' ? null : num(val)) : val); }
    if (t.dataset.k === 'sure') s.sure = val;
    await saveSites(); return render();
  }
});

/* ===================== Photos ===================== */
async function compress(file) {
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const max = 1600; let w = img.naturalWidth, h = img.naturalHeight; const k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
  URL.revokeObjectURL(url);
  const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.72));
  return { blob, w, h };
}
$('#photoInput').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f || !draft) return;
  try { const p = await compress(f); const id = 'p' + uid(); await DB.set(id, p, 'photos'); draft.frais.push({ id: uid(), type: draft.decoucher === 'facture' ? 'hotel' : 'parking', montant: '', photoId: id }); render(); }
  catch { toast("Impossible de lire cette photo."); }
});

/* ===================== Partage de fichiers ===================== */
async function deliver(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return true; } catch (err) { if (err.name === 'AbortError') return false; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); return true;
}

/* ===================== ZIP (sans compression) ===================== */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) { // files: [{name, data:Uint8Array}]
  const enc = new TextEncoder(); const parts = []; const central = []; let off = 0;
  for (const f of files) {
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true);
    h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nm, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, 0, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true);
    c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + sz;
  }
  const cdSize = central.reduce((n, p) => n + p.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
}

/* ===================== Excel ===================== */
const b64bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const xmlEsc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function setCell(xml, ref, value) {
  const re = new RegExp(`<c r="${ref}" s="(\\d+)"(?: t="\\w+")?(?:/>|>[\\s\\S]*?</c>)`);
  return xml.replace(re, (m, s) => {
    if (value === '' || value == null) return `<c r="${ref}" s="${s}"/>`;
    if (typeof value === 'number') return `<c r="${ref}" s="${s}"><v>${value}</v></c>`;
    return `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(value)}</t></is></c>`;
  });
}
const excelDate = iso => { const d = dateObj(iso); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(1899, 11, 30)) / 86400000); };
const excelTime = t => { const m = minutes(t); return m == null ? '' : m / 1440; };
const r2 = n => Math.round(n * 100) / 100;
function buildXlsx(days) {
  const T = window.XLSX_TEMPLATE; const dec = new TextDecoder();
  let sh = dec.decode(b64bytes(T['xl/worksheets/sheet1.xml']));
  const st = S.settings;
  sh = setCell(sh, 'B2', (st.nom || '').toUpperCase()); sh = setCell(sh, 'B3', (st.prenom || '').toUpperCase());
  sh = setCell(sh, 'B4', /^\d+$/.test(st.agent) ? Number(st.agent) : st.agent);
  days.forEach((d, i) => {
    const r = 15 + i, c = calcDay(d), s = siteById(d.siteId);
    sh = setCell(sh, 'A' + r, excelDate(d.date));
    sh = setCell(sh, 'B' + r, (d.nature || '').toUpperCase());
    sh = setCell(sh, 'C' + r, st.depart || '');
    sh = setCell(sh, 'D' + r, d.siteId === 'autre' ? (d.arriveeLibre || '').toUpperCase() : (s?.label || ''));
    sh = setCell(sh, 'E' + r, excelTime(d.depart)); sh = setCell(sh, 'F' + r, excelTime(d.retour));
    sh = setCell(sh, 'G' + r, c.G ? r2(c.G) : ''); sh = setCell(sh, 'H' + r, c.H ? r2(c.H) : ''); sh = setCell(sh, 'I' + r, c.I ? r2(c.I) : '');
    sh = setCell(sh, 'J' + r, c.km ? r2(c.km) : ''); sh = setCell(sh, 'K' + r, c.repas || ''); sh = setCell(sh, 'L' + r, c.dec || ''); sh = setCell(sh, 'M' + r, c.M ? r2(c.M) : '');
  });
  const enc = new TextEncoder();
  const order = ['[Content_Types].xml', '_rels/.rels', ...Object.keys(T).filter(k => k !== '[Content_Types].xml' && k !== '_rels/.rels')];
  return zip(order.map(name => ({ name, data: name === 'xl/worksheets/sheet1.xml' ? enc.encode(sh) : b64bytes(T[name]) })));
}
async function exportExcel(ym) {
  const days = monthDays(ym); if (!days.length) return toast('Aucune journée ce mois-ci.');
  if (!S.settings.nom) toast('Astuce : renseigne ton nom dans Réglages.');
  for (let i = 0; i < days.length; i += 19) {
    const part = days.length > 19 ? `_${i / 19 + 1}` : '';
    const blob = new Blob([buildXlsx(days.slice(i, i + 19))], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const ok = await deliver(blob, `Frais_de_mission_${ym}${part}.xlsx`); if (!ok) return;
  }
}

/* ===================== PDF ===================== */
const WIN = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97, 'Œ': 0x8C, 'œ': 0x9C };
function pdfStr(s) {
  let out = '';
  for (const ch of String(s)) {
    let code = WIN[ch] ?? ch.charCodeAt(0); if (code > 255) code = 63;
    const c = String.fromCharCode(code); out += (c === '(' || c === ')' || c === '\\') ? '\\' + c : c;
  }
  return '(' + out + ')';
}
const latin1 = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
async function buildPDF(title, lines, images) {
  // images: [{caption, bytes, w, h}]
  const objs = []; const add = parts => { objs.push(parts); return objs.length; };
  const catalog = add(null), pages = add(null);
  const font = add(['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>']);
  const fontB = add(['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>']);
  const kids = [];
  const W = 595, H = 842;
  const page = (content, xobj) => {
    const cs = add([`<< /Length ${content.length} >>\nstream\n`, content, '\nendstream']);
    const res = `<< /Font << /F1 ${font} 0 R /F2 ${fontB} 0 R >>${xobj ? ` /XObject << /Im1 ${xobj} 0 R >>` : ''} >>`;
    kids.push(add([`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 ${W} ${H}] /Resources ${res} /Contents ${cs} 0 R >>`]));
  };
  const txt = (x, y, s, size = 11, bold = false) => `BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${y} Td ${pdfStr(s)} Tj ET\n`;
  // page récap
  for (let i = 0; i < Math.max(1, Math.ceil(lines.length / 40)); i++) {
    let c = `0.047 0.255 0.604 rg 0 ${H - 8} ${W * 0.75} 8 re f 0 0.639 0.878 rg ${W * 0.75} ${H - 8} ${W * 0.25} 8 re f 0.078 0.129 0.239 rg\n`;
    c += txt(40, H - 50, title, 16, true);
    lines.slice(i * 40, i * 40 + 40).forEach((l, j) => { c += txt(40, H - 80 - j * 17, l[0], 10, !!l[1]); });
    page(latin1(c));
  }
  for (const im of images) {
    const xo = add([`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`, im.bytes, '\nendstream']);
    const maxW = W - 80, maxH = H - 130; const k = Math.min(maxW / im.w, maxH / im.h); const w = im.w * k, h = im.h * k;
    let c = `0.078 0.129 0.239 rg\n` + txt(40, H - 50, im.caption, 12, true);
    c += `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((W - w) / 2).toFixed(2)} ${(H - 80 - h).toFixed(2)} cm /Im1 Do Q\n`;
    page(latin1(c), xo);
  }
  objs[catalog - 1] = [`<< /Type /Catalog /Pages ${pages} 0 R >>`];
  objs[pages - 1] = [`<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`];
  const chunks = []; let off = 0; const offs = [];
  const push = x => { const b = typeof x === 'string' ? latin1(x) : x; chunks.push(b); off += b.length; };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  objs.forEach((o, i) => { offs.push(off); push(`${i + 1} 0 obj\n`); o.forEach(push); push('\nendobj\n'); });
  const xref = off;
  push(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join(''));
  push(`trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(chunks, { type: 'application/pdf' });
}
async function exportPDF(ym) {
  const days = monthDays(ym); if (!days.length) return toast('Aucune journée ce mois-ci.');
  const [y, m] = ym.split('-').map(Number); const st = S.settings; const t = sumDays(days);
  const lines = [[`${st.prenom} ${st.nom}${st.agent ? ' · agent n° ' + st.agent : ''}`.trim() || ' ', 0], [' ', 0], ['Journées', 1]];
  days.forEach(d => { const c = calcDay(d); lines.push([`${dateFR(d.date)}  ${lieu(d)}  ·  ${kmTxt(c.km)}  ·  ${c.repas} repas${c.dec ? ' · découcher' : ''}  ·  ${eur(c.total)}`, 0]); });
  lines.push([' ', 0], [`Total estimé : ${eur(t.total)}  (km ${eur(t.kmEur)} · repas ${eur(t.repasEur)} · découchers ${eur(t.decEur)} · autres ${eur(t.autres)})`, 1]);
  const images = [];
  for (const d of days) for (const f of d.frais || []) {
    if (!f.photoId) continue; const p = await DB.get(f.photoId, 'photos'); if (!p) continue;
    images.push({ caption: `${dateFR(d.date)} · ${fraisType(f.type)[1]} · ${f.montant ? eur(num(f.montant)) : 'montant ?'} · ${lieu(d)}`, bytes: new Uint8Array(await p.blob.arrayBuffer()), w: p.w, h: p.h });
  }
  lines.push([' ', 0], [`${images.length} justificatif(s) en pages suivantes.`, 0]);
  const blob = await buildPDF(`Zarmig · frais de déplacement · ${MOIS[m - 1]} ${y}`, lines, images);
  await deliver(blob, `Justificatifs_${ym}.pdf`);
}

/* ===================== Sauvegarde ===================== */
const blobToDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
async function backup() {
  const photos = {};
  for (const k of await DB.keys('photos')) { const p = await DB.get(k, 'photos'); photos[k] = { data: await blobToDataURL(p.blob), w: p.w, h: p.h }; }
  const data = { app: 'frais-deplacement', version: 1, date: new Date().toISOString(), settings: S.settings, sites: S.sites, days: S.days, photos };
  const ok = await deliver(new Blob([JSON.stringify(data)], { type: 'application/json' }), `Sauvegarde_frais_${todayISO()}.json`);
  if (ok) { S.settings.lastBackup = new Date().toISOString(); await saveSettings(); render(); toast('Sauvegarde créée'); }
}
$('#restoreInput').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const data = JSON.parse(await f.text()); if (data.app !== 'frais-deplacement') throw 0;
    if (!confirm('Remplacer toutes les données actuelles par cette sauvegarde ?')) return;
    await DB.clear('photos');
    for (const [k, p] of Object.entries(data.photos || {})) { const blob = await (await fetch(p.data)).blob(); await DB.set(k, { blob, w: p.w, h: p.h }, 'photos'); }
    S.settings = data.settings; S.sites = data.sites; S.days = data.days;
    await saveSettings(); await saveSites(); await saveDays(); await load(); applyTheme(); toast('Sauvegarde restaurée'); render();
  } catch { toast("Ce fichier n'est pas une sauvegarde valide."); }
});

/* ===================== Démarrage ===================== */
(async () => {
  await load();
  if (S.settings.onboarded == null) { S.settings.onboarded = !!(S.settings.nom || S.days.length); await saveSettings(); }
  applyTheme();
  if (route()[0] === 'pointage' && !route()[1]) setTimeout(() => runGps(false), 300);
  if (!S.settings.onboarded && !location.hash.startsWith('#/accueil')) location.hash = '#/accueil/1';
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.addEventListener('hashchange', () => { const [r0, r1] = route(); if (r0 !== 'pointage' || r1 !== 'form') draft = draft && !draft._new ? null : draft; if (r0 === 'pointage' && !r1) { pickSite = null; runGps(false); } });
  render();
})();
