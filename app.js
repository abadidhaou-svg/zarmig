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
  depart: 'CRISTOLIEN', nature: 'ACCUEIL', gps: true, kmDomCrist: null, homeGeo: null, theme: 'auto', baremes: BAREMES_2026, lastBackup: null, rappel: true,
};
const NATURES = ['ACCUEIL', 'MISSION'];
const CRISTOLIEN = { nom: 'Cristolien', adresse: '93-95 avenue du Général de Gaulle, 94000 Créteil', lat: 48.795314, lng: 2.447196 };
const KINDS = { deplacement: 'Déplacement', tt: 'Télétravail', formation: 'Formation', reunion: 'Réunion', conge: 'Congé' };
const TICKET_KINDS = ['tt', 'formation', 'reunion'];
const kindOf = d => d.kind || 'deplacement';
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
  S.sites.forEach(x => { if (LABELS_V1[x.label]) x.label = LABELS_V1[x.label]; const def = SITES_DEFAUT.find(d => d.id === x.id); if (def && !String(x.nom || '').trim()) x.nom = def.nom; if (def && !String(x.label || '').trim()) x.label = def.label; if (x.lat == null && def && def.adresse === x.adresse) Object.assign(x, { lat: def.lat, lng: def.lng, prec: def.prec }); });
  S.days = (await DB.get('days')) || [];
  const h94 = detect94(S.settings.adresse); if (h94 != null) S.settings.habite94 = h94;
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
  const dom = kmDomEff(s);
  if (S.settings.habite94 && dom != null) return Math.min(s.kmB2, dom);
  return s.kmB2;
}
function kmDomEff(s) { if (s.kmDom != null && s.kmDom !== '') return num(s.kmDom); if (s.kmDomAuto != null) return s.kmDomAuto; return null; }
function kmFormation(d) { if (d.from === 'surplace') return 0; if (d.from === 'site') { const s = siteById(d.fromSite); return s ? s.kmB2 : 0; } return S.settings.kmDomCrist ?? 0; }
function plus30Estime(day, mode) {
  const k = kmAller(day);
  return (mode || day.mode) === 'voiture' ? k >= 5 : k >= 1.5;
}
function tauxKm() { const b = S.settings.baremes; return (S.settings.taux === 'plein' ? b.plein : b.b2)[S.settings.cv === 6 ? 1 : 0]; }

function calcDay(day) {
  const b = S.settings.baremes; const k = kindOf(day);
  if (k !== 'deplacement') {
    const km = (k === 'formation' || k === 'reunion') ? kmFormation(day) * 2 : 0; const kmEur = km * tauxKm();
    return { km, kmEur, repas: 0, repasEur: 0, dec: 0, decEur: 0, G: 0, H: 0, I: 0, M: 0, hotel: 0, total: kmEur, ticket: TICKET_KINDS.includes(k) ? 1 : 0, midiPossible: false, soirPossible: false, plus30: false };
  }
  const dep = minutes(day.depart), ret = minutes(day.retour);
  const km = day.mode === 'voiture' ? kmAller(day) * 2 : 0;
  const plus30 = day.plus30 == null ? plus30Estime(day) : day.plus30;
  const midiPossible = dep != null && ret != null && dep <= 11 * 60 && ret >= 14 * 60;
  const midi = midiPossible && !day.repasFourni && !day.cantine && plus30;
  const soirPossible = dep != null && ret != null && dep <= 18 * 60 && ret >= 21 * 60;
  const soir = soirPossible && !day.soirFourni;
  const ticketDay = S.days.some(x => x.date === day.date && TICKET_KINDS.includes(kindOf(x)));
  const repas = ticketDay ? 0 : (midi ? 1 : 0) + (soir ? 1 : 0);
  const col = { G: 0, H: 0, I: 0, M: 0 }; let hotel = 0;
  (day.frais || []).forEach(f => { const c = fraisType(f.type)[2]; if (c === 'L') hotel += num(f.montant); else col[c] += num(f.montant); });
  let dec = 0, decEur = 0;
  if (day.decoucher === 'forfait') { dec = 1; decEur = b.forfait; }
  if (day.decoucher === 'facture') { dec = 1; decEur = Math.min(hotel, b.plafond[day.zone || 'petite']); }
  const kmEur = km * tauxKm();
  const repasEur = repas * b.repas;
  const total = kmEur + repasEur + decEur + col.G + col.H + col.I + col.M;
  return { km, kmEur, plus30, midi: midi && !ticketDay, midiPossible, soir: soir && !ticketDay, soirPossible, repas, repasEur, dec, decEur, ...col, hotel, total, ticket: 0, ticketDay };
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
  const t = { km: 0, kmEur: 0, repas: 0, repasEur: 0, dec: 0, decEur: 0, autres: 0, total: 0, plafond: 0, tickets: 0, nDep: 0 };
  t.plafond = transportCap(days);
  const ticketDates = new Set();
  days.forEach(d => { const c = calcDay(d); if (c.ticket) ticketDates.add(d.date); if (kindOf(d) === 'deplacement') t.nDep++; t.km += c.km; t.kmEur += c.kmEur; t.repas += c.repas; t.repasEur += c.repasEur; t.dec += c.dec; t.decEur += c.decEur; t.autres += c.G + c.H + c.I + c.M; t.total += c.total; });
  t.tickets = ticketDates.size;
  t.autres -= t.plafond; t.total -= t.plafond;
  return t;
}
const KIND_ORDER = { deplacement: 0, formation: 1, reunion: 2, tt: 3, conge: 4 };
const monthDays = ym => S.days.filter(d => d.date.startsWith(ym)).sort((a, b) => a.date.localeCompare(b.date) || KIND_ORDER[kindOf(a)] - KIND_ORDER[kindOf(b)] || (a.depart || '').localeCompare(b.depart || ''));
const lieu = d => { const k = kindOf(d); if (k === 'tt') return 'Domicile'; if (k === 'conge') return 'Congé'; if (k !== 'deplacement') return 'Cristolien'; if (d.siteId === 'autre') return d.arriveeLibre || 'Autre lieu'; const s = siteById(d.siteId); return s ? (s.nom || s.label) : 'Site'; };
function detect94(adresse) { const m = String(adresse || '').match(/\b(\d{5})\b/); return m ? m[1].startsWith('94') : null; }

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

/* ===================== GPS et adresses ===================== */
const GEO_API = 'https://data.geopf.fr/geocodage';
function distM(a, b) { const R = 6371000, t = x => x * Math.PI / 180; const dLat = t(b.lat - a.lat), dLng = t(b.lng - a.lng); const h = Math.sin(dLat / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
const getPos = (maxAge = 20000) => new Promise((res, rej) => { if (!navigator.geolocation) return rej(new Error('nogeo')); navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude }), rej, { enableHighAccuracy: true, timeout: 12000, maximumAge: maxAge }); });
function nearestSite(pos) {
  let best = null;
  S.sites.forEach(s => { if (s.lat == null) return; const d = distM(pos, s); const lim = s.prec === 'housenumber' ? 500 : s.prec === 'street' ? 900 : 1800; if (d <= lim && (!best || d < best.d)) best = { site: s, d, sure: s.prec === 'housenumber' && s.sure }; });
  return best;
}
async function geocodeSite(s) {
  try { const j = await fetch(`${GEO_API}/search?q=${encodeURIComponent(s.adresse)}&limit=1`).then(r => r.json()); const f = j.features && j.features[0]; if (f) { s.lng = f.geometry.coordinates[0]; s.lat = f.geometry.coordinates[1]; s.prec = f.properties.type; } } catch {}
}
let gpsState = { status: 'idle', site: null, sure: false, at: 0, atCrist: false };
const ROUTE_API = 'https://data.geopf.fr/navigation/itineraire';
async function geocode(q) { const j = await fetch(`${GEO_API}/search?q=${encodeURIComponent(q)}&limit=1`).then(r => r.json()); const f = j.features && j.features[0]; return f ? { lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], type: f.properties.type, label: f.properties.label } : null; }
async function routeKm(a, b) { const u = `${ROUTE_API}?resource=bdtopo-osrm&start=${a.lng},${a.lat}&end=${b.lng},${b.lat}&profile=car&optimization=shortest&distanceUnit=kilometer&getSteps=false&getBbox=false&geometryFormat=polyline`; const j = await fetch(u).then(r => r.json()); return typeof j.distance === 'number' ? Math.round(j.distance * 10) / 10 : null; }
let distJob = { running: false, done: 0, total: 0, error: false };
async function computeHomeDistances(force) {
  const adr = S.settings.adresse.trim(); if (!adr || distJob.running) return;
  if (!force && S.settings.homeGeo && S.settings.homeGeo.q === adr && S.sites.every(s => s.lat == null || s.kmDomAuto != null) && S.settings.kmDomCrist != null) return;
  distJob = { running: true, done: 0, total: S.sites.filter(s => s.lat != null).length + 1, error: false }; render();
  try {
    const home = await geocode(adr); if (!home) throw new Error('adresse');
    S.settings.homeGeo = { q: adr, lat: home.lat, lng: home.lng };
    S.settings.kmDomCrist = await routeKm(home, CRISTOLIEN); distJob.done++;
    for (const s of S.sites) { if (s.lat == null) continue; try { s.kmDomAuto = await routeKm(home, s); } catch { s.kmDomAuto = null; distJob.error = true; } distJob.done++; if (distJob.done % 4 === 0) render(); }
    await saveSettings(); await saveSites();
  } catch { distJob.error = true; }
  distJob.running = false; render();
}
async function runGps(force) {
  if (!S.settings.gps || gpsState.status === 'loading') return;
  if (!force && Date.now() - gpsState.at < 120000) return;
  gpsState = { status: 'loading', site: null, sure: false, at: Date.now() }; render();
  try { const pos = await getPos(force ? 0 : 20000); const n = nearestSite(pos); gpsState = { status: n ? 'found' : 'none', site: n ? n.site.id : null, sure: n ? n.sure : false, at: Date.now(), atCrist: distM(pos, CRISTOLIEN) < 350 }; }
  catch (e) { gpsState = { status: e && e.code === 1 ? 'denied' : 'error', site: null, sure: false, at: Date.now(), atCrist: false }; }
  if (['pointage', 'formation'].includes(route()[0]) && route()[1] !== 'form') render();
}
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const PIN = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
let pickSite = null;
/* ===================== Écran : Historique ===================== */
let curYear = new Date().getFullYear();
function viewHistorique() {
  const months = [];
  for (let m = 12; m >= 1; m--) { const ym = `${curYear}-${pad(m)}`; const days = monthDays(ym); if (days.length) months.push([ym, m, days, sumDays(days)]); }
  const all = S.days.filter(d => d.date.startsWith(curYear + '-')); const t = sumDays(all);
  return `
  ${head(`Historique ${curYear}`, { back: '#/reglages', right: `<div style="display:flex;gap:8px"><button class="sq" data-act="prevY" aria-label="Année précédente">‹</button><button class="sq" data-act="nextY" aria-label="Année suivante">›</button></div>` })}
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
  const nat = NATURES.includes(last?.nature) ? last.nature : 'ACCUEIL';
  return { id: uid(), date: todayISO(), nature: nat, siteId: nat === 'ACCUEIL' ? (last && last.siteId !== 'autre' ? last.siteId : S.sites[0]?.id) : 'autre', arriveeLibre: '', kmLibre: '',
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
    `<div class="rowline"><span class="muted">Cristolien → site (liste officielle)</span><span>${kmTxt(s.kmB2)}</span></div>
     ${S.settings.habite94 ? `<div class="rowline"><span class="muted">Domicile → site (trajet le plus court)</span><span>${kmDomEff(s) != null ? kmTxt(kmDomEff(s)) : (distJob.running ? 'calcul…' : '—')}</span></div>` : ''}
     <div class="result info"><span>Retenu : ${kmTxt(kmAller(d))} × 2</span><strong>${kmTxt(c.km)} · ${eur(c.kmEur)}</strong></div>`;
  return `
  ${head(d._new ? 'Pointer une journée' : 'Modifier la journée', { back: d._new ? '#/pointage' : '#/mois' })}
  ${d._new ? '' : `<p class="sub" style="margin:0">${esc(dateFR(d.date))}</p>`}
  <section class="card">
    <div class="grid2">
      ${field('Date', `<input type="date" data-k="date" value="${esc(d.date)}">`)}
      ${field('Nature', `<select data-k="natureSel">${NATURES.map(n => `<option value="${n}" ${n === natureSel ? 'selected' : ''}>${cap(n.toLowerCase())}</option>`).join('')}<option value="AUTRE" ${natureSel === 'AUTRE' ? 'selected' : ''}>Autre…</option></select>`)}
    </div>
    ${natureSel === 'AUTRE' ? field('Nature (texte libre)', `<input data-k="nature" value="${esc(d.nature === 'AUTRE' ? '' : d.nature)}">`) : ''}
    ${d.siteId !== 'autre' ? field("Site d'arrivée (espaces d'accueil)", `<select data-k="siteId">${siteOptions(d.siteId)}</select>`)
      : field("Lieu d'arrivée", `<input data-k="arriveeLibre" value="${esc(d.arriveeLibre)}" placeholder="ex. PARIS 13">`)}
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
    ['voiture essence kilometre km distance domicile b2 cv taux', 'Kilomètres · taux Cristolien', `${eur(b.b2[0]).replace(' €', '')} / ${eur(b.b2[1])}`, 'Distance retenue : la plus courte entre Cristolien → site et domicile → site, × 2 (aller-retour).\nHors Val-de-Marne : toujours depuis Cristolien.\nTaux : 5 CV et moins / 6 CV et plus.', [U26], CAISSE],
    ['manger dejeuner midi cantine panier restaurant', 'Repas de midi', eur(b.repas), "Dû si tu ne peux rentrer ni au travail ni chez toi entre 11h et 14h.\nEntre sites de ta caisse : seulement sans cantine ni repas fourni, et trajet de plus de 30 min aller-retour.", [P15, U26]],
    ['diner soir manger panier restaurant', 'Repas du soir', eur(b.repas), 'Dû si tu ne peux pas être rentrée entre 18h et 21h.', [P15, U26]],
    ['hotel nuit dormir nuitee facture forfait', 'Découcher', `jusqu'à ${eur(b.plafond.paris)}`, `Si tu ne peux pas rentrer chez toi entre 0h et 5h.\nAvec facture : Paris ${eur(b.plafond.paris)} · 92-93-94 ${eur(b.plafond.petite)} · ailleurs ${eur(b.plafond.autre)}.\nSans facture : forfait ${eur(b.forfait)}.`, [P15, U26]],
    ['tot tard veille lendemain horaires matin', 'Départ tôt, retour tard', '', 'Départ avant 6h ou retour après 22h : tu peux partir la veille ou rentrer le lendemain, repas et nuit remboursés.', [P15]],
    ['navigo ticket rer metro bus train sncf ratp mobilis abonnement transport', 'Train, métro, bus', '', `1 jour dans la semaine : limite d'un Navigo Jour (ex-Mobilis, ${eur(b.navigoJour)}).\n2 jours ou plus : limite d'un Navigo Semaine (${eur(b.navigoSemaine)}).\nL'appli applique ce plafond toute seule dans l'estimation.\nDéjà un abonnement ? Seules les zones non couvertes.`, [P15], CAISSE],
    ['parking peage taxi stationnement autoroute justificatif photo ticket', 'Parking, péage, taxi', 'frais réels', "Remboursés sur justificatif : garde tes tickets et photographie-les dans l'appli.", [P15]],
    ['alienorh demande oubli vehicule periode mois tableau', 'Demande Alienorh', '', "Une seule demande par période (un mois civil maximum) : impossible d'ajouter un oubli ensuite.\nUn véhicule différent = une demande séparée.\nMatin + après-midi le même jour = une seule demande, sans ce tableau.", [], CAISSE],
  ];
  return `
  ${head('Mes droits', { back: '#/reglages', sub: `Règles des frais de déplacement, protocole UCANSS · montants ${b.annee}` })}
  <label class="field"><input type="search" id="qDroits" placeholder="Rechercher : repas, hôtel, Navigo…" aria-label="Rechercher dans mes droits" autocomplete="off"></label>
  <p class="empty hidden" id="noDroits">Aucun résultat. Essaie un autre mot.</p>
  ${items.map(([k, t, a, x, links = [], caisse = '']) => `<section class="card" style="gap:6px" data-search="${esc(norm(k + ' ' + t + ' ' + a + ' ' + x))}"><div class="rowline" style="align-items:baseline"><h2>${esc(t)}</h2><span style="font-size:13px;font-weight:600;color:var(--blue);white-space:nowrap">${esc(a)}</span></div>
    <p style="margin:0;font-size:14px;color:var(--soft);line-height:1.45;white-space:pre-line">${esc(x)}</p>
    ${links.map(([u, l]) => `<a class="src" href="${u}" target="_blank" rel="noopener">Source : ${esc(l)} ›</a>`).join('')}${caisse ? `<p class="srcnote">${esc(caisse)}</p>` : ''}</section>`).join('')}
  <p class="sub" style="margin:0">Montants revalorisés chaque 1er janvier. En cas de doute, la règle de ta caisse et ton service du personnel font foi.</p>`;
}

/* ===================== Écran : Sites ===================== */
function viewSites() {
  return `
  ${head('Sites et distances', { back: '#/reglages', sub: 'Cristolien → site : liste du service du personnel (trajet simple). Domicile → site : calcul automatique, trajet le plus court.' })}
  ${distStatus()}
  <div class="list">${S.sites.map(s => `<a class="item" href="#/site/${s.id}"><div style="min-width:0"><p class="t">${esc(s.nom || s.label)}${s.sure ? '' : ' <span class="tag">· adresse à vérifier</span>'}</p>
    <p class="d">Cristolien : ${kmTxt(s.kmB2)}${S.settings.habite94 ? ` · domicile : ${kmDomEff(s) != null ? kmTxt(kmDomEff(s)) + (s.kmDom != null && s.kmDom !== '' ? ' (modifié)' : '') : '—'}` : ''}</p></div><span class="muted" style="font-size:18px">›</span></a>`).join('')}</div>
  <button class="btn ghost" data-act="addSite">+ Ajouter un site</button>`;
}
function distStatus() {
  if (!S.settings.adresse.trim()) return `<div class="note warn">Renseigne ton adresse dans Réglages pour calculer les distances depuis chez toi.</div>`;
  if (distJob.running) return `<div class="note info">Calcul des distances depuis chez toi… ${distJob.done}/${distJob.total}</div>`;
  const n = S.sites.filter(s => s.kmDomAuto != null).length;
  return `<div class="result ${distJob.error ? 'off' : 'ok'}"><span>${distJob.error ? 'Certaines distances n\'ont pas pu être calculées' : 'Distances depuis chez toi calculées'}</span><strong>${n}/${S.sites.length}</strong></div>
    <button class="link" data-act="recalcDist" style="align-self:flex-start">Recalculer</button>`;
}
function viewSite(id) {
  const s = siteById(id); if (!s) return viewSites();
  return `
  ${head(s.nom || s.label, { back: '#/sites' })}
  <section class="card">
    ${field('Nom affiché', `<input data-site="nom" value="${esc(s.nom)}">`)}
    ${field('Nom dans le tableau Excel', `<input data-site="label" value="${esc(s.label)}">`)}
    ${field('Adresse', `<input data-site="adresse" value="${esc(s.adresse)}">`)}
    ${check('sure', 'Adresse vérifiée', s.sure)}
    ${field('Cristolien → site (km, trajet simple, liste officielle)', `<input data-site="kmB2" inputmode="decimal" value="${s.kmB2}">`)}
  </section>
  ${S.settings.habite94 ? `<section class="card">
    <h2>Depuis mon domicile</h2>
    <div class="rowline"><span class="muted">Calcul automatique (trajet le plus court)</span><span>${s.kmDomAuto != null ? kmTxt(s.kmDomAuto) : '—'}</span></div>
    ${field('Corriger à la main (km, trajet simple)', `<input data-site="kmDom" inputmode="decimal" value="${esc(s.kmDom ?? '')}" placeholder="laisser vide = calcul auto">`)}
  </section>` : `<div class="note info">Tu habites hors du Val-de-Marne : la distance part toujours de Cristolien.</div>`}
  ${s.id.startsWith('u') ? `<button class="btn danger" data-act="delSite" data-id="${s.id}">Supprimer ce site</button>` : ''}`;
}
/* ===================== Jours fériés ===================== */
function feries(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  const easter = new Date(y, month - 1, day);
  const plus = n => { const x = new Date(easter); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
  return new Set([`${y}-01-01`, plus(1), `${y}-05-01`, `${y}-05-08`, plus(39), plus(50), `${y}-07-14`, `${y}-08-15`, `${y}-11-01`, `${y}-11-11`, `${y}-12-25`]);
}
function workingDays(ym) {
  const [y, m] = ym.split('-').map(Number); const F = feries(y); const out = [];
  for (let d = 1; d <= 31; d++) { const dt = new Date(y, m - 1, d); if (dt.getMonth() !== m - 1) break; const iso = `${ym}-${pad(d)}`; const wd = dt.getDay(); if (wd >= 1 && wd <= 5) out.push({ iso, d, wd, ferie: F.has(iso) }); }
  return out;
}
const dayEntries = iso => S.days.filter(x => x.date === iso);
const dateLongFR = iso => { const d = dateObj(iso); return `${['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'][d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`; };
const KIND_COLOR = { deplacement: ['var(--brand)', '#fff'], tt: ['#6D4AC9', '#fff'], formation: ['#0E8A7E', '#fff'], reunion: ['#B45309', '#fff'], conge: ['var(--seg)', 'var(--muted)'] };
const homeCommune = () => { const m = S.settings.adresse.match(/\b\d{5}\s+(.+)$/); return m ? m[1].trim().toUpperCase() : 'DOMICILE'; };

/* ===================== Bienvenue (1re ouverture) ===================== */
function viewBienvenue() {
  const st = S.settings;
  return `
  <div class="head"><div class="l">${LOGO.replace('width="18" height="18"', 'width="40" height="40"')}<span style="font-size:20px;font-weight:700;color:var(--h1)">Zarmig</span></div></div>
  <div><h1 style="font-size:26px">Bonjour ! Une minute et c'est prêt.</h1><p class="sub" style="font-size:15px">Le reste, je le calcule pour toi.</p></div>
  <section class="card">
    <div class="grid2">${field('Nom', `<input data-s="nom" value="${esc(st.nom)}" autocomplete="family-name">`)}${field('Prénom', `<input data-s="prenom" value="${esc(st.prenom)}" autocomplete="given-name">`)}</div>
    ${field("N° d'agent", `<input data-s="agent" inputmode="numeric" value="${esc(st.agent)}">`)}
    ${field('Adresse du domicile', `<input data-s="adresse" value="${esc(st.adresse)}" autocomplete="street-address" placeholder="n°, rue, code postal, ville">`)}
    <button class="btn dashed" data-act="locateHome">${PIN}Utiliser ma position</button>
    ${home94Line()}
    <div class="field">Voiture (carte grise, case P.6)${seg('cv', [['5', '5 CV et moins'], ['6', '6 CV et plus']], String(st.cv))}</div>
  </section>
  <div style="margin-top:auto;display:flex;flex-direction:column;gap:6px;padding-top:16px">
    <button class="btn big" data-act="welcomeDone">C'est parti</button>
    <button class="link" data-act="welcomeSkip" style="align-self:center">Je ferai ça plus tard</button>
  </div>`;
}
function home94Line() {
  const st = S.settings; if (!st.adresse.trim()) return '';
  const h = detect94(st.adresse);
  if (h == null) return `<p class="srcnote">Ajoute le code postal pour que je sache si tu es dans le 94.</p>`;
  return h ? `<div class="result ok"><span>Val-de-Marne détecté</span><strong>domicile ou Cristolien</strong></div>` : `<div class="result info"><span>Hors Val-de-Marne</span><strong>départ Cristolien</strong></div>`;
}

/* ===================== Aujourd'hui ===================== */
const chipBtn = (txt, act, extra = '', on = false) => `<button class="btn ghost" data-act="${act}" ${extra} style="flex:1;min-width:0;height:52px;border-radius:16px;font-size:14px;white-space:nowrap;padding:0 6px;${on ? 'background:var(--tint);' : 'border-color:var(--field);color:var(--ink);'}">${txt}</button>`;
const dureeTxt = hm => { const m = minutes(nowHM()) - minutes(hm); if (m == null || isNaN(m) || m < 1) return 'à l\'instant'; const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h ${pad(r)}` : `${r} min`; };
function panierState(cur) {
  const c = calcDay({ ...cur, retour: nowHM() }); const dep = minutes(cur.depart);
  const midi = c.ticketDay ? ['off', 'ticket'] : c.midi ? ['on', 'acquis'] : (cur.repasFourni || cur.cantine) ? ['off', 'fourni'] : dep > 11 * 60 ? ['off', 'non dû'] : ['wait', 'dès 14h'];
  const soir = c.ticketDay ? ['off', 'ticket'] : c.soir ? ['on', 'acquis'] : cur.soirFourni ? ['off', 'fourni'] : dep > 18 * 60 ? ['off', 'non dû'] : ['wait', 'dès 21h'];
  const pill = (l, [st, t]) => `<span class="pill ${st}">${st === 'on' ? '✓ ' : ''}${l}<small>${t}</small></span>`;
  return `<div class="pills">${pill('Midi', midi)}${pill('Soir', soir)}</div>`;
}
let sqAnim = false;
const OLD_HOST = location.hostname === 'abadidhaou-svg.github.io';
const NEW_URL = 'https://zarmig-app.github.io/';
const movedBanner = () => OLD_HOST ? `<div class="note warn" style="display:flex;flex-direction:column;gap:10px;font-size:15px"><span><strong>Zarmig a changé d'adresse.</strong> 1. Sauvegarde tes données ici. 2. Ouvre la nouvelle adresse et installe-la. 3. Restaure le fichier dans Réglages.</span>
  <div class="grid2"><a class="btn" href="#/sauvegarde">Sauvegarder</a><a class="btn ghost" href="${NEW_URL}" target="_blank" rel="noopener">Nouvelle adresse</a></div></div>` : '';
function viewPointage() {
  const today = todayISO();
  const forgotten = S.days.filter(d => d.enCours && d.date < today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const entries = dayEntries(today);
  const dep = entries.filter(d => kindOf(d) === 'deplacement');
  const cur = dep.find(d => d.enCours);
  const others = entries.filter(d => kindOf(d) !== 'deplacement');
  const anim = sqAnim ? ' anim' : ''; sqAnim = false;
  let html = `${head("Aujourd'hui", { over: 'Zarmig', logo: true })}
  <p class="sub" style="margin:-8px 0 0;font-size:15px">${dateLongFR(today)}</p>${movedBanner()}`;
  let notes = `${!S.settings.nom ? `<a class="note warn" href="#/bienvenue" style="display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:44px"><span><strong>Termine ta configuration</strong> (1 minute).</span><span>›</span></a>` : ''}`;
  if (forgotten) {
    notes = `<div class="note warn" style="display:flex;flex-direction:column;gap:10px;font-size:15px"><span><strong>Tu as oublié de terminer ${esc(dateCourt(forgotten.date).toLowerCase())}.</strong> À quelle heure es-tu partie ?</span>
      ${field('Heure de fin', `<input type="time" id="oubliHeure" value="${esc(forgotten.departPrevu || '17:00')}">`)}
      <button class="btn" data-act="closeForgotten" data-id="${forgotten.id}">Valider</button></div>` + notes;
  }
  const chips = `<div style="display:flex;gap:8px">${chipBtn('Télétravail', 'quickKind', 'data-kind="tt"')}${chipBtn('Formation', 'openFormation', 'data-kind="formation"')}${chipBtn('Réunion', 'openFormation', 'data-kind="reunion"')}</div>`;
  if (cur) {
    html += `<div class="bigsq dark${anim}"><div class="sqline">${PIN}<span>${esc(lieu(cur))} · depuis ${dureeTxt(cur.depart)}</span></div>
        <button class="sqact" data-act="finishDay" data-id="${cur.id}">Je termine</button>${panierState(cur)}</div>
      <p class="sub" style="margin:0;text-align:center">Une particularité aujourd'hui ?</p>
      <div style="display:flex;gap:8px">${chipBtn('Repas fourni', 'toggleFourni', `data-id="${cur.id}"`, cur.repasFourni)}${chipBtn('+ Ticket', 'addTicket', `data-id="${cur.id}"`)}${chipBtn('Transports', 'toggleMode', `data-id="${cur.id}"`, cur.mode === 'transports')}</div>
      <p class="sub" style="margin:0;text-align:center">Réunion ou formation cet après-midi ? <button class="link" data-act="openFormation" data-kind="reunion" style="min-height:0">Réunion</button> · <button class="link" data-act="openFormation" data-kind="formation" style="min-height:0">Formation</button></p>`;
  } else if (entries.length) {
    const total = entries.reduce((a, d) => a + calcDay(d).total, 0);
    const tk = entries.some(d => TICKET_KINDS.includes(kindOf(d)));
    html += `<div class="bigsq${anim}" style="justify-content:space-between"><div><p style="margin:0;font-size:14px">Journée enregistrée</p><p style="margin:2px 0 0;font-size:36px;font-weight:700;letter-spacing:-0.5px">${eur(total)}</p><p style="margin:2px 0 0;font-size:14px;opacity:.9">${tk ? '1 ticket resto' : 'Bonne soirée !'}</p></div>
        <div class="tile" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><p style="font-size:14px">${entries.map(d => KINDS[kindOf(d)]).join(' + ')}</p><p style="font-size:14px;text-align:right">${esc(lieu(dep[0] || entries[0]))}</p></div></div>
      <section class="card" style="gap:8px">${entries.map(d => { const c = calcDay(d); const k = kindOf(d);
        const det = k === 'deplacement' ? `${esc(d.depart)}–${esc(d.retour)} · ${d.mode === 'voiture' ? kmTxt(c.km) : 'transports'}${c.repas ? ' · panier' : ''}` : k === 'tt' ? 'ticket resto' : `${c.km ? kmTxt(c.km) + ' · ' : ''}ticket resto`;
        return `<button class="item" data-open="${d.id}" style="box-shadow:none"><div><p class="t">${KINDS[k]} · ${esc(lieu(d))}</p><p class="d">${det}</p></div><p class="v">${c.total ? eur(c.total) : ''} ›</p></button>`; }).join('')}</section>
      ${dep.length && !others.length ? `<p class="sub" style="margin:0;text-align:center">Réunion ou formation aujourd'hui ? <button class="link" data-act="openFormation" data-kind="reunion" style="min-height:0">Réunion</button> · <button class="link" data-act="openFormation" data-kind="formation" style="min-height:0">Formation</button></p>` : ''}`;
  } else {
    const sel = pickSite || (gpsState.status === 'found' ? gpsState.site : '') || '';
    let gpsLine = '';
    if (S.settings.gps) {
      if (gpsState.status === 'loading') gpsLine = `Je cherche où tu es…`;
      else if (gpsState.status === 'denied') gpsLine = `Position refusée : choisis ton site dans la case bleue. <button class="link" data-act="gpsHelp" style="min-height:0">Comment l'autoriser ?</button>`;
      else if (gpsState.status === 'none' && !sel) gpsLine = `Pas de centre reconnu tout près : choisis ton site dans la case bleue.`;
      else if (gpsState.status === 'found' && !pickSite && !gpsState.sure) gpsLine = `Tu sembles être ici. Vérifie le site.`;
    }
    html += `<div class="bigsq"><label class="sqline sqsel">${PIN}<select data-pick="1" aria-label="Site">${sel ? '' : '<option value="" selected disabled>Choisis ton site</option>'}${siteOptions(sel)}</select><span aria-hidden="true">▾</span></label>
        <button class="sqact" data-act="startDay" data-site="${esc(sel)}">Je commence<small>Déplacement · km + panier</small></button></div>
      <p class="sub" style="margin:0;text-align:center">Ou aujourd'hui c'est :</p>
      ${chips}
      ${gpsLine ? `<div class="note info">${gpsLine}</div>` : ''}`;
  }
  html += notes + (OLD_HOST ? '' : installBanner()) + `<button class="link" data-act="manual" style="align-self:center">Ajouter un jour passé</button>`;
  return html;
}
setInterval(() => {
  const [r, p] = route(); if (r !== 'pointage' || p || document.hidden) return;
  if (!S.days.some(d => d.enCours && d.date === todayISO())) return;
  const ae = document.activeElement; if (ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName)) return;
  render();
}, 30000);

/* ===================== Formation / Réunion ===================== */
let fo = null;
function viewFormation(kind, date) {
  const iso = date || todayISO();
  if (!fo || fo.kind !== kind || fo.date !== iso) {
    const depToday = dayEntries(iso).find(d => kindOf(d) === 'deplacement' && d.siteId !== 'autre');
    const wd = dateObj(iso).getDay();
    fo = { kind, date: iso, half: kind === 'reunion' && wd === 3 ? 'apm' : (depToday ? 'apm' : 'journee'),
      from: gpsState.atCrist ? 'surplace' : depToday ? 'site' : 'domicile', fromSite: depToday?.siteId || S.sites[0]?.id };
  }
  const km = kmFormation(fo);
  return `
  ${head(KINDS[kind], { back: date ? '#/jour/' + iso : '#/pointage', sub: `${dateLongFR(iso)} · à Cristolien` })}
  <section class="card"><h2>Quand ?</h2>${seg('half', [['matin', 'Matin'], ['apm', 'Après-midi'], ['journee', 'Journée']], fo.half)}</section>
  <section class="card" style="gap:8px"><h2>Tu pars d'où ?</h2>
    <div class="seg" role="group">${[['domicile', 'Domicile'], ['site', 'Un site'], ['surplace', 'Sur place']].map(([v, l]) => `<button type="button" data-act="foFrom" data-v="${v}" aria-pressed="${fo.from === v}">${l}</button>`).join('')}</div>
    ${fo.from === 'site' ? field('Site de départ', `<select data-fo="fromSite">${siteOptions(fo.fromSite)}</select>`) : ''}
    ${fo.from === 'domicile' && S.settings.kmDomCrist == null ? `<p class="sub" style="margin:0">${S.settings.adresse ? 'Calcul de la distance en cours…' : 'Ajoute ton adresse dans Réglages pour calculer la distance.'}</p>` : ''}
    ${fo.from === 'surplace' ? `<p class="sub" style="margin:0">Déjà à Cristolien : 0 km.</p>` : ''}
  </section>
  <div class="result info"><span>Retenu : ${kmTxt(km)} × 2</span><strong>${kmTxt(km * 2)} · ${eur(km * 2 * tauxKm())}</strong></div>
  <p class="sub" style="margin:0">Pas de panier ce jour-là (ticket resto).</p>
  <button class="btn big" data-act="saveFormation" style="margin-top:auto">Valider</button>`;
}

/* ===================== Une journée (depuis le calendrier) ===================== */
function viewJour(iso) {
  const entries = dayEntries(iso);
  return `
  ${head(dateLongFR(iso), { back: '#/mois' })}
  ${entries.length ? entries.map(d => { const c = calcDay(d); const k = kindOf(d);
    const det = k === 'deplacement' ? `${esc(d.depart || '')}${d.retour ? '–' + esc(d.retour) : ''}${d.mode === 'voiture' ? ' · ' + kmTxt(c.km) : ' · transports'}${c.repas ? ' · panier' : ''}` : (c.km ? kmTxt(c.km) + ' · ' : '') + (c.ticket ? 'ticket resto' : '');
    return `<button class="item" data-open="${d.id}"><div><p class="t">${KINDS[k]} · ${esc(lieu(d))}${d.enCours ? ' (en cours)' : ''}</p><p class="d">${det}</p></div><p class="v">${c.total ? eur(c.total) : ''} ›</p></button>`; }).join('') : `<p class="sub" style="margin:0">Rien de pointé ce jour-là.</p>`}
  <h2 style="margin-top:4px">Ajouter</h2>
  <div class="grid2">
    <button class="btn" data-act="dayDep" data-date="${iso}">Déplacement</button>
    <button class="btn ghost" data-act="quickKind" data-kind="tt" data-date="${iso}">Télétravail</button>
    <button class="btn ghost" data-act="openFormation" data-kind="formation" data-date="${iso}">Formation</button>
    <button class="btn ghost" data-act="openFormation" data-kind="reunion" data-date="${iso}">Réunion</button>
    <button class="btn ghost" data-act="quickKind" data-kind="conge" data-date="${iso}" style="grid-column:1/3">Congé</button>
  </div>
  ${entries.map((d, i) => `<button class="link danger" data-act="delEntry" data-id="${d.id}" style="align-self:center;${i === 0 ? 'margin-top:auto;' : 'margin-top:-8px;'}">Supprimer ${{ formation: 'la ', reunion: 'la ' }[kindOf(d)] || 'le '}${KINDS[kindOf(d)].toLowerCase()}</button>`).join('')}`;
}

/* ===================== Mon mois ===================== */
let curMonth = todayISO().slice(0, 7);
function shiftMonth(n) { const [y, m] = curMonth.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); curMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; render(); }
function viewMois() {
  const [y, m] = curMonth.split('-').map(Number);
  const days = monthDays(curMonth); const t = sumDays(days);
  const wdays = workingDays(curMonth); const ouvres = wdays.filter(w => !w.ferie).length;
  const worked = new Set(days.filter(d => kindOf(d) !== 'conge').map(d => d.date)).size;
  const today = todayISO();
  const firstUse = S.days.reduce((mn, d) => d.date < mn ? d.date : mn, today);
  const next = MOIS[m % 12];
  const F = feries(y); const all = [];
  for (let d = 1; d <= 31; d++) { const dt = new Date(y, m - 1, d); if (dt.getMonth() !== m - 1) break; const iso = `${curMonth}-${pad(d)}`; const wd = dt.getDay(); all.push({ iso, d, wd, we: wd === 0 || wd === 6, ferie: F.has(iso) }); }
  const lead = (all[0].wd + 6) % 7;
  const cells = '<div></div>'.repeat(lead) + all.map(w => {
    const es = dayEntries(w.iso); const k = es.length ? (es.find(x => x.enCours) ? 'encours' : kindOf(es.find(x => kindOf(x) === 'deplacement') || es[0])) : null;
    const extra = es.length > 1 ? '+' : '';
    let bg = 'var(--card)', fg = 'var(--ink)', bd = '1px solid var(--line)', lab = '';
    if (w.ferie && !k) { bg = 'var(--seg)'; fg = 'var(--muted)'; bd = '1px solid transparent'; lab = 'férié'; }
    else if (w.we && !k) { bg = 'var(--bg)'; fg = 'var(--muted)'; }
    else if (k === 'encours') { bg = 'var(--ok-bg)'; fg = 'var(--ok)'; bd = '1px solid transparent'; lab = 'en cours'; }
    else if (k) { [bg, fg] = KIND_COLOR[k]; bd = '1px solid transparent'; lab = { deplacement: '', tt: 'TT', formation: 'form.', reunion: 'réun.', conge: 'congé' }[k] + extra; }
    else if (!w.ferie && w.iso < today && w.iso >= firstUse) { bg = 'var(--warn-bg)'; fg = 'var(--warn)'; bd = '1px solid var(--warn-line)'; lab = '?'; }
    return `<button data-day="${w.iso}" aria-label="${dateLongFR(w.iso)}" style="height:44px;border-radius:9px;background:${bg};color:${fg};border:${bd};display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 14px var(--font);line-height:1.1;cursor:pointer;padding:0;min-width:0">${w.d}${lab ? `<span style="font-size:9px;font-weight:500">${lab}</span>` : ''}</button>`;
  }).join('');
  const dot = (c, txt) => `<span style="display:inline-flex;align-items:center;gap:4px"><span style="width:10px;height:10px;border-radius:3px;background:${c}"></span>${txt}</span>`;
  const now = new Date(); const lb = S.settings.lastBackup ? new Date(S.settings.lastBackup) : null;
  const needBackup = S.settings.rappel && S.days.length && ((now.getDate() >= 25 && (!lb || lb.getMonth() !== now.getMonth() || lb.getFullYear() !== now.getFullYear())) || (lb && now - lb > 35 * 86400000));
  const missing = wdays.filter(w => !w.ferie && w.iso < today && w.iso >= firstUse && !dayEntries(w.iso).length).length;
  return `
  ${head(`${cap(MOIS[m - 1])} ${y}`, { over: 'Mon mois', right: `<div style="display:flex;gap:8px"><button class="sq" data-act="prev" aria-label="Mois précédent">‹</button><button class="sq" data-act="next" aria-label="Mois suivant">›</button></div>` })}
  <p class="sub" style="margin:-8px 0 0;font-size:15px">${worked} jour${worked > 1 ? 's' : ''} travaillé${worked > 1 ? 's' : ''} sur ${ouvres} jours ouvrés</p>
  <section class="hero bigsq" style="justify-content:space-between">
    <div><p style="font-size:14px">Tu vas toucher environ</p><p class="big">${eur(t.total)}</p><p style="font-size:14px;opacity:.9;margin-top:2px">${t.nDep} déplacement${t.nDep > 1 ? 's' : ''} · ${kmTxt(t.km)} · ${t.repas} panier${t.repas > 1 ? 's' : ''}</p></div>
    <div class="tile" style="display:flex;justify-content:space-between;align-items:center"><p style="font-size:14px">Tickets resto à recevoir en ${next}</p><p style="font-size:20px">${t.tickets}</p></div>
  </section>
  <section class="card" style="gap:8px">
    <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x, i) => `<div style="text-align:center;font-size:12px;color:var(--muted);${i > 4 ? 'opacity:.7' : ''}">${x}</div>`).join('')}${cells}</div>
    <div style="display:flex;gap:10px;font-size:12px;color:var(--muted);flex-wrap:wrap">${dot('var(--brand)', 'déplacement')}${dot('#6D4AC9', 'télétravail')}${dot('#0E8A7E', 'formation')}${dot('#B45309', 'réunion')}${dot('var(--seg)', 'congé / férié')}</div>
  </section>
  ${needBackup ? `<div class="note warn"><strong>Pense à sauvegarder.</strong> <a href="#/sauvegarde">Sauvegarder maintenant ›</a></div>` : ''}
  ${missing ? `<div class="note warn"><strong>Rien oublié ?</strong> ${missing} jour${missing > 1 ? 's' : ''} passé${missing > 1 ? 's' : ''} sans pointage (en orange).</div>` : ''}
  ${t.plafond > 0 ? `<div class="note info">Tes frais de train et métro dépassent le plafond Navigo : l'estimation retire ${eur(t.plafond)}.</div>` : ''}
  <p class="sub" style="margin:0">Touche un jour pour le voir, le modifier ou l'ajouter.</p>
  <button class="btn big" data-act="download" style="margin-top:auto">Télécharger</button>
  <p class="srcnote" style="text-align:center">Tableau Excel du mois + récapitulatif PDF (avec les justificatifs s'il y en a).</p>`;
}

/* ===================== Réglages ===================== */
const communeOf = a => { const m = String(a || '').match(/\b\d{5}\s+([^,]+)/); return m ? m[1].trim() : ''; };
function viewReglages() {
  const st = S.settings;
  const row = (href, txt) => `<a href="${href}" style="display:flex;justify-content:space-between;align-items:center;padding:14px;font-size:15px;color:var(--ink);border-top:1px solid var(--line);min-height:48px;box-sizing:border-box"><span>${txt}</span><span class="muted">›</span></a>`;
  return `
  ${head('Réglages', { over: 'Zarmig', logo: true })}
  <p class="sub" style="margin:-8px 0 0;font-size:15px">${esc([st.prenom, st.nom].filter(Boolean).join(' ') || 'Ton profil')}${communeOf(st.adresse) ? ' · ' + esc(communeOf(st.adresse)) : ''}</p>
  <section class="card">
    <h2>Moi</h2>
    <div class="grid2">${field('Nom', `<input data-s="nom" value="${esc(st.nom)}" autocomplete="family-name">`)}${field('Prénom', `<input data-s="prenom" value="${esc(st.prenom)}" autocomplete="given-name">`)}</div>
    ${field("N° d'agent", `<input data-s="agent" inputmode="numeric" value="${esc(st.agent)}">`)}
    ${field('Adresse du domicile', `<input data-s="adresse" value="${esc(st.adresse)}" autocomplete="street-address" placeholder="n°, rue, code postal, ville">`)}
    <button class="btn dashed" data-act="locateHome">${PIN}Utiliser ma position</button>
    ${home94Line()}
    ${st.adresse.trim() && st.habite94 ? distStatus() : ''}
    <div class="field">Voiture${seg('cv', [['5', '5 CV et moins'], ['6', '6 CV et plus']], String(st.cv))}</div>
  </section>
  <section class="card" style="padding:0;gap:0;overflow:hidden"><p style="margin:0;padding:14px 14px 6px;font-size:13px;color:var(--muted);font-weight:600">Plus</p>
    ${row('#/droits', 'Mes droits')}${row('#/historique', "Historique de l'année")}${row('#/sauvegarde', 'Sauvegarder / restaurer')}${row('#/sites', 'Sites et distances')}${row('#/installer', 'Installer sur un autre téléphone')}${row('#/avance', 'Avancé (barèmes, taux, GPS, apparence)')}
  </section>`;
}
function viewSauvegarde() {
  const st = S.settings; const lb = st.lastBackup ? dateFR(st.lastBackup.slice(0, 10)) : 'jamais';
  return `
  ${head('Sauvegarde', { back: '#/reglages', sub: 'Un fichier avec tes journées, réglages et photos, à ranger dans Fichiers, iCloud ou Google Drive.' })}
  <section class="card">
    <div class="grid2"><button class="btn" data-act="backup">Sauvegarder</button><button class="btn ghost" data-act="restore">Restaurer</button></div>
    <p class="srcnote">Dernière sauvegarde : ${esc(lb)}</p>
    ${check('rappel', 'Rappel en fin de mois', st.rappel, 'between')}
  </section>`;
}
function viewAvance() {
  const st = S.settings, b = st.baremes;
  return `
  ${head('Avancé', { back: '#/reglages' })}
  <section class="card">
    <div class="field">Taux kilométrique${seg('taux', [['b2', 'Cristolien'], ['plein', 'Plein']], st.taux)}</div>
    ${check('navigo', "J'ai déjà un abonnement Navigo", st.navigo, 'between')}
    ${check('gps', 'Reconnaître le site par GPS', st.gps, 'between')}
    <div class="field">Apparence${seg('theme', [['auto', 'Auto'], ['jour', 'Jour'], ['nuit', 'Nuit']], st.theme || 'auto')}</div>
  </section>
  <section class="card" style="gap:8px">
    <div class="rowline"><h2>Barèmes ${esc(b.annee)}</h2><button class="link" data-act="editBaremes">${window._editB ? 'Terminer' : 'Modifier'}</button></div>
    ${window._editB ? `
      ${field('Année', `<input data-b="annee" inputmode="numeric" value="${b.annee}">`)}
      ${field('Repas (€)', `<input data-b="repas" inputmode="decimal" value="${b.repas}">`)}
      <div class="grid2">${field('Km Cristolien ≤ 5 CV', `<input data-b="b2.0" inputmode="decimal" value="${b.b2[0]}">`)}${field('Km Cristolien 6 CV +', `<input data-b="b2.1" inputmode="decimal" value="${b.b2[1]}">`)}</div>
      <div class="grid2">${field('Km plein ≤ 5 CV', `<input data-b="plein.0" inputmode="decimal" value="${b.plein[0]}">`)}${field('Km plein 6 CV +', `<input data-b="plein.1" inputmode="decimal" value="${b.plein[1]}">`)}</div>
      ${field('Découcher forfait (€)', `<input data-b="forfait" inputmode="decimal" value="${b.forfait}">`)}
      <div class="grid2">${field('Plafond Paris', `<input data-b="plafond.paris" inputmode="decimal" value="${b.plafond.paris}">`)}${field('Plafond 92-93-94', `<input data-b="plafond.petite" inputmode="decimal" value="${b.plafond.petite}">`)}</div>
      ${field('Plafond ailleurs', `<input data-b="plafond.autre" inputmode="decimal" value="${b.plafond.autre}">`)}
      <div class="grid2">${field('Navigo Jour', `<input data-b="navigoJour" inputmode="decimal" value="${b.navigoJour}">`)}${field('Navigo Semaine', `<input data-b="navigoSemaine" inputmode="decimal" value="${b.navigoSemaine}">`)}</div>
      <button class="link" data-act="resetBaremes" style="align-self:flex-start">Remettre les barèmes 2026</button>` : `
      <div class="rowline"><span class="muted">Repas</span><span>${eur(b.repas)}</span></div>
      <div class="rowline"><span class="muted">Km Cristolien (≤ 5 CV / 6 CV et +)</span><span>${eur(b.b2[0])} / ${eur(b.b2[1])}</span></div>
      <div class="rowline"><span class="muted">Km plein (≤ 5 CV / 6 CV et +)</span><span>${eur(b.plein[0])} / ${eur(b.plein[1])}</span></div>
      <div class="rowline"><span class="muted">Découcher (forfait)</span><span>${eur(b.forfait)}</span></div>
      <div class="rowline"><span class="muted">Plafond transports (Navigo Jour / Semaine)</span><span>${eur(b.navigoJour)} / ${eur(b.navigoSemaine)}</span></div>`}
  </section>`;
}
function viewGpsHelp() {
  return `
  ${head('Autoriser la position', { back: '#/pointage' })}
  <section class="card"><h2>iPhone</h2><p style="margin:0;font-size:14px;line-height:1.5">Réglages du téléphone → Confidentialité et sécurité → Service de localisation → Safari (ou Zarmig) → « Lorsque l'app est active ».</p></section>
  <section class="card"><h2>Android</h2><p style="margin:0;font-size:14px;line-height:1.5">Ouvre Zarmig, appuie sur le cadenas ou les ⋮ en haut → Autorisations → Position → Autoriser. Ou : Paramètres → Applications → Chrome → Autorisations → Position.</p></section>
  <p class="sub" style="margin:0">Sans la position, tout marche quand même : choisis simplement le site dans la liste.</p>`;
}

/* ===================== Routeur et rendu ===================== */
function route() { const r = (location.hash || '#/pointage').slice(2).split('/'); if (r[0] === 'ajouter') r[0] = 'pointage'; return r; }
async function render() {
  const [r, p, q] = route();
  const views = { bienvenue: viewBienvenue, pointage: () => p === 'form' ? viewSaisie() : viewPointage(), formation: () => viewFormation(p, q), jour: () => viewJour(p),
    mois: viewMois, historique: viewHistorique, droits: viewDroits, reglages: viewReglages, sauvegarde: viewSauvegarde, avance: viewAvance, gpshelp: viewGpsHelp,
    sites: viewSites, site: () => viewSite(p), installer: viewInstaller };
  const fn = views[r] || viewPointage;
  document.body.classList.toggle('onb', r === 'bienvenue');
  const scroll = window.scrollY;
  const v = $('#view'); v.innerHTML = fn();
  if (render._last !== location.hash) { v.classList.remove('fade'); void v.offsetWidth; v.classList.add('fade'); setTimeout(() => delete v.dataset.dir, 260); }
  const tab = { pointage: 'pointage', formation: 'pointage', gpshelp: 'pointage', mois: 'mois', jour: 'mois' }[r] || (views[r] ? 'reglages' : 'pointage');
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  if (render._last === location.hash) window.scrollTo(0, scroll); else window.scrollTo(0, 0);
  render._last = location.hash;
  document.querySelectorAll('img[data-photo]').forEach(async img => { const ph = await DB.get(img.dataset.photo, 'photos'); if (ph) img.src = URL.createObjectURL(ph.blob); });
}
/* Balayage entre les 3 onglets */
const TABS = ['#/pointage', '#/mois', '#/reglages'];
let sw = null;
document.addEventListener('touchstart', e => {
  const t = e.touches[0]; const [r, p] = route();
  if (e.touches.length !== 1 || p || !['pointage', 'mois', 'reglages'].includes(r) || document.body.classList.contains('onb')) { sw = null; return; }
  if (t.clientX < 24 || t.clientX > innerWidth - 24 || e.target.closest('input,select,textarea,.seg')) { sw = null; return; }
  sw = { x: t.clientX, y: t.clientY, at: Date.now(), r };
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!sw) return; const t = e.changedTouches[0]; const dx = t.clientX - sw.x, dy = t.clientY - sw.y; const s0 = sw; sw = null;
  if (Date.now() - s0.at > 700 || Math.abs(dx) < 60 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
  const i = ['pointage', 'mois', 'reglages'].indexOf(s0.r) + (dx < 0 ? 1 : -1);
  if (i < 0 || i > 2) return;
  $('#view').dataset.dir = dx < 0 ? 'next' : 'prev'; location.hash = TABS[i];
}, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const [r0, r1] = route(); if (r0 !== 'pointage' || r1) return;
  if (S.days.some(d => d.enCours && d.date === todayISO())) return render();
  pickSite = null; runGps(true);
});
window.addEventListener('hashchange', () => {
  const [r0, r1] = route();
  if (r0 !== 'pointage' || r1 !== 'form') draft = draft && !draft._new ? null : draft;
  if (r0 !== 'formation') fo = null;
  if (r0 === 'pointage' && !r1) { pickSite = null; runGps(false); }
  if (r0 === 'formation') runGps(false);
  render();
});

/* ===================== Interactions ===================== */
const setSetting = async (k, v) => { S.settings[k] = v === 'true' ? true : v === 'false' ? false : (k === 'cv' ? Number(v) : v); await saveSettings(); if (k === 'theme') applyTheme(); };
async function addKind(kind, iso, extra = {}) {
  const exists = dayEntries(iso).find(d => kindOf(d) === kind);
  if (exists) Object.assign(exists, extra); else S.days.push({ id: uid(), kind, date: iso, frais: [], decoucher: 'aucun', ...extra });
  await saveDays();
}
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act],[data-seg],[data-edit],[data-open],[data-delfrais],[data-month],[data-day]'); if (!el) return;
  const [r] = route();
  if (el.dataset.seg) {
    const k = el.dataset.seg, v = el.dataset.val;
    if (r === 'pointage') { draft[k] = v; if (k === 'mode') draft.plus30 = null; }
    else if (r === 'installer') tutoOS = v;
    else if (r === 'formation') fo[k] = v;
    else await setSetting(k, v);
    return render();
  }
  if (el.dataset.day) { location.hash = '#/jour/' + el.dataset.day; return; }
  if (el.dataset.month) { curMonth = el.dataset.month; location.hash = '#/mois'; return; }
  if (el.dataset.open || el.dataset.edit) {
    const d = S.days.find(x => x.id === (el.dataset.open || el.dataset.edit)); if (!d) return;
    const k = kindOf(d);
    if (k === 'formation' || k === 'reunion') { fo = { kind: k, date: d.date, half: d.half || 'journee', from: d.from || 'domicile', fromSite: d.fromSite || S.sites[0]?.id }; location.hash = `#/formation/${k}/${d.date}`; return; }
    if (k !== 'deplacement') { location.hash = '#/jour/' + d.date; return; }
    draft = JSON.parse(JSON.stringify(d)); draft._new = false; location.hash = '#/pointage/form'; return;
  }
  if (el.dataset.delfrais != null) { draft.frais.splice(Number(el.dataset.delfrais), 1); return render(); }
  const a = el.dataset.act;
  if (a === 'welcomeDone') {
    if (!S.settings.nom.trim()) return toast('Indique au moins ton nom.');
    S.settings.onboarded = true; await saveSettings(); location.hash = '#/pointage'; computeHomeDistances(true); return;
  }
  if (a === 'welcomeSkip') { S.settings.onboarded = true; await saveSettings(); location.hash = '#/pointage'; return; }
  if (a === 'prevY') { curYear--; return render(); }
  if (a === 'nextY') { curYear++; return render(); }
  if (a === 'hideInstall') { installHidden = true; try { sessionStorage.setItem('zarmig-install-hide', '1'); } catch {} return render(); }
  if (a === 'gpsHelp') { location.hash = '#/gpshelp'; return; }
  if (a === 'startDay') {
    const sid = el.dataset.site || pickSite; if (!sid) { toast('Choisis ton site.'); const sl = $('select[data-pick]'); if (sl) sl.focus(); return; } const last = [...S.days].filter(d => kindOf(d) === 'deplacement').sort((x, y) => y.date.localeCompare(x.date))[0];
    S.days.push({ id: uid(), kind: 'deplacement', date: todayISO(), nature: 'ACCUEIL', siteId: sid, arriveeLibre: '', kmLibre: '', depart: nowHM(), retour: '', departPrevu: last?.retour || '17:00',
      mode: last?.mode || 'voiture', repasFourni: false, soirFourni: false, cantine: false, plus30: null, decoucher: 'aucun', zone: 'petite', frais: [], enCours: true });
    await saveDays(); toast('Bonne journée !'); pickSite = null; sqAnim = true; try { navigator.vibrate && navigator.vibrate(30); } catch {} return render();
  }
  if (a === 'finishDay') { const d = S.days.find(x => x.id === el.dataset.id); if (d) { d.retour = nowHM(); d.enCours = false; await saveDays(); } sqAnim = true; try { navigator.vibrate && navigator.vibrate(30); } catch {} return render(); }
  if (a === 'toggleFourni') { const d = S.days.find(x => x.id === el.dataset.id); if (d) { d.repasFourni = !d.repasFourni; await saveDays(); } return render(); }
  if (a === 'toggleMode') { const d = S.days.find(x => x.id === el.dataset.id); if (d) { d.mode = d.mode === 'transports' ? 'voiture' : 'transports'; d.plus30 = null; await saveDays(); } return render(); }
  if (a === 'addTicket') { const d = S.days.find(x => x.id === el.dataset.id); if (!d) return; draft = JSON.parse(JSON.stringify(d)); draft._new = false; location.hash = '#/pointage/form'; setTimeout(() => $('#photoInput').click(), 300); return; }
  if (a === 'closeForgotten') { const d = S.days.find(x => x.id === el.dataset.id); const h = $('#oubliHeure')?.value; if (!h) return toast("Indique l'heure de fin."); if (d) { d.retour = h; d.enCours = false; await saveDays(); toast('Journée complétée'); } return render(); }
  if (a === 'quickKind') {
    const iso = el.dataset.date || todayISO(); const k = el.dataset.kind;
    await addKind(k, iso); toast(k === 'tt' ? 'Télétravail noté' : 'Congé noté');
    if (el.dataset.date) { location.hash = '#/jour/' + iso; return; } return render();
  }
  if (a === 'openFormation') { const iso = el.dataset.date; location.hash = `#/formation/${el.dataset.kind}${iso ? '/' + iso : ''}`; return; }
  if (a === 'foFrom') { fo.from = el.dataset.v; return render(); }
  if (a === 'saveFormation') {
    if (fo.from === 'domicile' && S.settings.kmDomCrist == null) { if (!S.settings.adresse.trim()) return toast('Renseigne ton adresse dans Réglages.'); toast('Calcul de la distance…'); await computeHomeDistances(true); if (S.settings.kmDomCrist == null) return toast('Distance introuvable : vérifie ta connexion.'); }
    await addKind(fo.kind, fo.date, { half: fo.half, from: fo.from, fromSite: fo.fromSite, nature: fo.kind.toUpperCase() });
    toast(`${KINDS[fo.kind]} notée`); const back = route()[2] ? '#/jour/' + fo.date : '#/pointage'; fo = null; location.hash = back; return;
  }
  if (a === 'delEntry') { const d = S.days.find(x => x.id === el.dataset.id); if (!d || !confirm(`Supprimer ${KINDS[kindOf(d)].toLowerCase()} ?`)) return; for (const f of d.frais || []) if (f.photoId) await DB.del(f.photoId, 'photos'); S.days = S.days.filter(x => x.id !== d.id); await saveDays(); return render(); }
  if (a === 'dayDep') { draft = newDraft(); draft.date = el.dataset.date; location.hash = '#/pointage/form'; return; }
  if (a === 'manual') { draft = newDraft(); location.hash = '#/pointage/form'; return; }
  if (a === 'recalcDist') return computeHomeDistances(true);
  if (a === 'locateHome') {
    toast('Je cherche ton adresse…');
    try { const pos = await getPos(); const j = await fetch(`${GEO_API}/reverse?lon=${pos.lng}&lat=${pos.lat}&limit=1`).then(x => x.json()); const f = j.features && j.features[0];
      if (!f) return toast("Je n'ai pas trouvé d'adresse ici.");
      S.settings.adresse = f.properties.label; const h = detect94(S.settings.adresse); if (h != null) S.settings.habite94 = h; await saveSettings(); toast('Adresse remplie, vérifie-la'); render(); computeHomeDistances(true); return;
    } catch (err) { return toast(err && err.code === 1 ? 'Position non autorisée.' : 'Impossible de trouver ta position.'); }
  }
  if (a === 'prev') return shiftMonth(-1);
  if (a === 'next') return shiftMonth(1);
  if (a === 'download') return downloadMonth(curMonth);
  if (a === 'photo') return $('#photoInput').click();
  if (a === 'fraisSansPhoto') { draft.frais.push({ id: uid(), type: 'parking', montant: '', photoId: null }); return render(); }
  if (a === 'saveDay') {
    if (!draft.date) return toast('Choisis une date.');
    if (draft.nature === 'AUTRE' || (!NATURES.includes(draft.nature) && !String(draft.nature || '').trim())) return toast('Précise la nature du déplacement.');
    if (draft.siteId === 'autre' && !String(draft.arriveeLibre || '').trim()) return toast("Indique le lieu d'arrivée.");
    const dup = S.days.find(x => x.id !== draft.id && kindOf(x) === 'deplacement' && x.date === draft.date && x.siteId === draft.siteId && x.depart === draft.depart);
    if (dup && !confirm('Tu as déjà pointé cette journée à ce site. Enregistrer quand même ?')) return;
    const d = { ...draft, kind: 'deplacement' }; delete d._new; d.enCours = !d.retour;
    const i = S.days.findIndex(x => x.id === d.id); if (i >= 0) S.days[i] = d; else S.days.push(d);
    await saveDays(); curMonth = d.date.slice(0, 7); draft = null; toast('Journée enregistrée'); location.hash = d.date === todayISO() ? '#/pointage' : '#/mois'; return;
  }
  if (a === 'delDay') {
    if (!confirm('Supprimer cette journée ?')) return;
    for (const f of draft.frais || []) if (f.photoId) await DB.del(f.photoId, 'photos');
    S.days = S.days.filter(x => x.id !== draft.id); await saveDays(); draft = null; location.hash = '#/mois'; return;
  }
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
  if (r === 'formation' && t.dataset.fo) { fo[t.dataset.fo] = val; return render(); }
  if (r === 'pointage' && draft) {
    if (t.dataset.frais != null) { draft.frais[Number(t.dataset.frais)][t.dataset.fk] = val; return render(); }
    const k = t.dataset.k; if (!k) return;
    if (k === 'natureSel') { draft.nature = val; if (val === 'ACCUEIL') { if (draft.siteId === 'autre') draft.siteId = S.sites[0]?.id; } else draft.siteId = 'autre'; draft.plus30 = null; }
    else if (k === 'siteId') { draft.siteId = val; draft.plus30 = null; }
    else draft[k] = val;
    return render();
  }
  if (t.dataset.s === 'adresse') { S.settings.adresse = val; const h = detect94(val); if (h != null) S.settings.habite94 = h; await saveSettings(); render(); computeHomeDistances(true); return; }
  if (t.dataset.s) { S.settings[t.dataset.s] = val; await saveSettings(); return; }
  if (t.dataset.k && ['reglages', 'avance', 'sauvegarde'].includes(r)) { S.settings[t.dataset.k] = val; await saveSettings(); return; }
  if (t.dataset.b) { const [k1, k2] = t.dataset.b.split('.'); const b = S.settings.baremes; if (k2 != null) b[k1][k2] = num(val); else b[k1] = num(val); await saveSettings(); return; }
  if (r === 'site') {
    const s = siteById(p); if (!s) return;
    if (t.dataset.site === 'adresse') { s.adresse = val; s.lat = null; s.kmDomAuto = null; await geocodeSite(s); await saveSites(); render(); computeHomeDistances(true); return; }
    if (t.dataset.site) { const k = t.dataset.site; s[k] = (k === 'kmB2') ? num(val) : (k === 'kmDom' ? (val === '' ? null : num(val)) : val); }
    if (t.dataset.k === 'sure') s.sure = val;
    await saveSites(); return render();
  }
});
/* ===================== Thème jour / nuit ===================== */
const darkMQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function applyTheme() {
  const m = S.settings?.theme || 'auto';
  const dark = m === 'nuit' || (m === 'auto' && darkMQ && darkMQ.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = dark ? '#0E1626' : '#0C419A';
}
if (darkMQ && darkMQ.addEventListener) darkMQ.addEventListener('change', applyTheme);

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
const ROWS = 23;
const excelRows = days => days.filter(d => { const k = kindOf(d); return k === 'deplacement' || ((k === 'formation' || k === 'reunion') && calcDay(d).km > 0); });
function buildXlsx(days) {
  const T = window.XLSX_TEMPLATE; const dec = new TextDecoder();
  let sh = dec.decode(b64bytes(T['xl/worksheets/sheet1.xml']));
  const st = S.settings;
  sh = setCell(sh, 'B2', (st.nom || '').toUpperCase()); sh = setCell(sh, 'B3', (st.prenom || '').toUpperCase());
  sh = setCell(sh, 'B4', /^\d+$/.test(st.agent) ? Number(st.agent) : st.agent);
  days.forEach((d, i) => {
    const r = 15 + i, c = calcDay(d), s = siteById(d.siteId), k = kindOf(d);
    sh = setCell(sh, 'A' + r, excelDate(d.date));
    if (k === 'deplacement') {
      sh = setCell(sh, 'B' + r, (d.nature || '').toUpperCase());
      sh = setCell(sh, 'C' + r, st.depart || 'CRISTOLIEN');
      sh = setCell(sh, 'D' + r, d.siteId === 'autre' ? (d.arriveeLibre || '').toUpperCase() : (s?.label || ''));
      sh = setCell(sh, 'E' + r, excelTime(d.depart)); sh = setCell(sh, 'F' + r, excelTime(d.retour));
    } else {
      sh = setCell(sh, 'B' + r, k === 'formation' ? 'FORMATION' : 'REUNION');
      sh = setCell(sh, 'C' + r, d.from === 'site' ? (siteById(d.fromSite)?.label || '') : homeCommune());
      sh = setCell(sh, 'D' + r, st.depart || 'CRISTOLIEN');
    }
    sh = setCell(sh, 'G' + r, c.G ? r2(c.G) : ''); sh = setCell(sh, 'H' + r, c.H ? r2(c.H) : ''); sh = setCell(sh, 'I' + r, c.I ? r2(c.I) : '');
    sh = setCell(sh, 'J' + r, c.km ? r2(c.km) : ''); sh = setCell(sh, 'K' + r, c.repas || ''); sh = setCell(sh, 'L' + r, c.dec || ''); sh = setCell(sh, 'M' + r, c.M ? r2(c.M) : '');
  });
  const enc = new TextEncoder();
  const order = ['[Content_Types].xml', '_rels/.rels', ...Object.keys(T).filter(k => k !== '[Content_Types].xml' && k !== '_rels/.rels')];
  return zip(order.map(name => ({ name, data: name === 'xl/worksheets/sheet1.xml' ? enc.encode(sh) : b64bytes(T[name]) })));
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
async function buildMonthPDF(ym) {
  const days = monthDays(ym);
  const [y, m] = ym.split('-').map(Number); const st = S.settings; const t = sumDays(days);
  const lines = [[`${st.prenom} ${st.nom}${st.agent ? ' · agent n° ' + st.agent : ''}`.trim() || ' ', 0], [' ', 0], ['Journées', 1]];
  days.forEach(d => { const c = calcDay(d); const k = kindOf(d);
    if (k === 'deplacement') lines.push([`${dateFR(d.date)}  Déplacement · ${lieu(d)}  ·  ${kmTxt(c.km)}  ·  ${c.repas} panier${c.dec ? ' · découcher' : ''}  ·  ${eur(c.total)}`, 0]);
    else lines.push([`${dateFR(d.date)}  ${KINDS[k]}${k === 'formation' || k === 'reunion' ? ' · Cristolien' : ''}${c.km ? '  ·  ' + kmTxt(c.km) + '  ·  ' + eur(c.total) : ''}${c.ticket ? '  ·  ticket resto' : ''}`, 0]); });
  lines.push([' ', 0], [`Total estimé : ${eur(t.total)}  (km ${eur(t.kmEur)} · paniers ${eur(t.repasEur)} · découchers ${eur(t.decEur)} · autres ${eur(t.autres)})`, 1]);
  lines.push([`Tickets restaurant à recevoir : ${t.tickets}`, 1]);
  const images = [];
  for (const d of days) for (const f of d.frais || []) {
    if (!f.photoId) continue; const p = await DB.get(f.photoId, 'photos'); if (!p) continue;
    images.push({ caption: `${dateFR(d.date)} · ${fraisType(f.type)[1]} · ${f.montant ? eur(num(f.montant)) : 'montant ?'} · ${lieu(d)}`, bytes: new Uint8Array(await p.blob.arrayBuffer()), w: p.w, h: p.h });
  }
  if (images.length) lines.push([' ', 0], [`${images.length} justificatif(s) en pages suivantes.`, 0]);
  return buildPDF(`Zarmig · frais de déplacement · ${MOIS[m - 1]} ${y}`, lines, images);
}
async function deliverMany(items) {
  const files = items.map(([blob, name]) => new File([blob], name, { type: blob.type }));
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files, title: 'Zarmig' }); return true; } catch (err) { if (err.name === 'AbortError') return false; }
  }
  for (const [blob, name] of items) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); await new Promise(r => setTimeout(r, 600)); }
  return true;
}
async function downloadMonth(ym) {
  const days = monthDays(ym); if (!days.length) return toast('Rien de pointé ce mois-ci.');
  if (!S.settings.nom) toast('Astuce : renseigne ton nom dans Réglages.');
  toast('Je prépare tes fichiers…');
  const rows = excelRows(days); const items = [];
  for (let i = 0; i < rows.length; i += ROWS) {
    const part = rows.length > ROWS ? `_${i / ROWS + 1}` : '';
    items.push([new Blob([buildXlsx(rows.slice(i, i + ROWS))], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `Frais_de_mission_${ym}${part}.xlsx`]);
  }
  items.push([await buildMonthPDF(ym), `Recapitulatif_${ym}.pdf`]);
  await deliverMany(items);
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
  if (S.settings.onboarded == null) { S.settings.onboarded = !!(S.settings.nom || S.days.length); }
  if (S.settings.nom) S.settings.onboarded = true;
  await saveSettings(); await saveSites();
  applyTheme();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!S.settings.onboarded && !S.settings.nom) location.hash = '#/bienvenue';
  render();
  const [r0, r1] = route(); if (r0 === 'pointage' && !r1) setTimeout(() => runGps(false), 300);
  if (S.settings.adresse.trim()) setTimeout(() => computeHomeDistances(false), 800);
})();
