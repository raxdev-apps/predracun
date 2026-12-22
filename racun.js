/* Google račun: skupna knjižnica RAXDEV Cloud (/assets/rx-cloud/rx-cloud.js), tabela app_saves.
   Podatki dveh naprav se ZDRUŽIJO (novejša sprememba zmaga), zato izbira »katero stanje obdržim« ni potrebna.
   V oblak gredo logotip, podjetje, cenik s slikami postavk, predloge, stranke in predračuni. Fotografije prostorov ostanejo v napravi. */
const SEC = ['set', 'cat', 'own', 'norm', 'sets', 'trades', 'use', 'last', 'learn', 'fav', 'prep', 'matDef', 'pics'], CK = 'pvm_state';
let snapJ = {}, chain = Promise.resolve();
const qJson = ({ upd, ...r }) => JSON.stringify(r);
function prime(S) { snapJ = {}; for (const k of SEC) snapJ[k] = JSON.stringify(S[k]); for (const q of S.quotes) snapJ['q' + q.id] = qJson(q); }
/* Ugotovi, kaj se je spremenilo, in to časovno označi */
function stamp(S, now = Date.now()) {
  for (const k of SEC) { const j = JSON.stringify(S[k]); if (snapJ[k] !== j) { S.at[k] = now; snapJ[k] = j; } }
  for (const q of S.quotes) { const j = qJson(q); if (snapJ['q' + q.id] !== j) { q.upd = now; snapJ['q' + q.id] = j; } }
}
/* first = prva združitev naprave z računom: prazna polja nikoli ne prepišejo izpolnjenih */
function merge(a, b, first) {
  const o = { ...a, at: { ...a.at }, dead: { ...b.dead } };
  for (const [k, t] of Object.entries(a.dead)) o.dead[k] = Math.max(t, o.dead[k] || 0);
  for (const k of SEC) if ((b.at[k] || 0) > (a.at[k] || 0)) { o[k] = b[k]; o.at[k] = b.at[k]; }
  if (first) {
    const has = b.set.name || b.set.logo, w = has ? b.set : a.set, l = has ? a.set : b.set; o.set = { ...w }; for (const k in l) if (o.set[k] === '' || o.set[k] === undefined) o.set[k] = l[k]; o.at.set = Math.max(a.at.set || 0, b.at.set || 0) + 1;
    o.trades = [...new Set([...b.trades, ...a.trades])]; o.sets = [...b.sets, ...a.sets.filter(x => !b.sets.some(y => y.id === x.id))]; for (const k of ['cat', 'own', 'norm', 'last', 'use', 'learn']) o[k] = { ...a[k], ...b[k] };
  }
  /* slike postavk in predloge se združijo posamično, da jih druga naprava ne prepiše */
  const nw = (b.at.pics || 0) > (a.at.pics || 0); o.pics = nw ? { ...a.pics, ...b.pics } : { ...b.pics, ...a.pics };
  const sm = new Map((o.sets || []).map(x => [x.id, x])); for (const x of [...a.sets, ...b.sets]) if (!sm.has(x.id)) sm.set(x.id, x); o.sets = [...sm.values()].filter(x => !o.dead[x.id]);
  const m = new Map(a.quotes.map(q => [q.id, q])); for (const q of b.quotes) { const x = m.get(q.id); if (!x || (q.upd || 0) > (x.upd || 0)) m.set(q.id, q); }
  o.quotes = [...m.values()].filter(q => !(o.dead[q.id] >= (q.upd || 0))).sort((x, y) => y.date.localeCompare(x.date) || y.no.localeCompare(x.no, 'sl', { numeric: true }));
  const c = new Map(); for (const x of [...a.clients, ...b.clients]) { const k = x.name.trim().toLowerCase(); if (!c.has(k)) c.set(k, x); } o.clients = [...c.values()].slice(0, 500);
  return o;
}
const cloudCopy = (S, n = 1e9) => { const { wip, backup, pick, ...r } = S; return JSON.stringify({ ...r, quotes: S.quotes.slice(0, n) }); };
function mirror(S) {
  const u = window.RXCloud?.user?.(); if (!u || S.uid !== u.id) return;
  for (let n = S.quotes.length || 1; n >= 1; n = Math.floor(n / 2)) { const j = cloudCopy(S, n); if (j.length > 1.8e6 && n > 1) continue; try { if (localStorage.getItem(CK) !== j) localStorage.setItem(CK, j); return; } catch { } }
}
let saw = false;
const cloudOpt = h => ({
  app: 'predracun', keys: [CK], compact: true, size: 44, slot: '[data-rx-slot]', theme: 'bg', every: 8, lang: LANG,
  describe: s => { try { const n = JSON.parse(s[CK]).quotes.length; return (EN ? 'Quotes: ' : 'Predračuni: ') + n; } catch { return ''; } },
  /* Knjižnica vpraša za stanje v oblaku in takoj zatem za lokalno. Takrat zahtevamo prenos, h.restore pa podatke združi. */
  isEmpty: s => { const v = s[CK]; if (!v) return true; if (v !== localStorage.getItem(CK)) { saw = true; queueMicrotask(() => { saw = false; }); return false; } return saw; },
  onRestore: f => { chain = chain.then(() => h.restore(f && f[CK])).catch(e => console.warn('sync', e)); }
});
function startCloud(h) {
  return new Promise(ok => { if (window.RXCloud) return ok(true); const s = document.createElement('script'); s.src = '/assets/rx-cloud/rx-cloud.js'; s.onload = () => ok(true); s.onerror = () => ok(false); document.head.append(s); }).then(up => {
    if (!up || !window.RXCloud) return false; let last = null;
    window.RXCloud.onChange(({ user }) => { const id = user ? user.id : null; if (id === last) return; last = id; if (id) chain = chain.then(() => h.user(id)).catch(e => console.warn('sync', e)); });
    window.RXCloud.init(cloudOpt(h)); return true;
  });
}
