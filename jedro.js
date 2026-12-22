/* Računsko jedro: brez dostopa do zaslona, da ga je mogoče preizkusiti posebej. */
const r2 = x => Math.round((x + Number.EPSILON * Math.sign(x)) * 100) / 100;
/* "1.200,50" -> 1200.5, "3.5" -> 3.5 */
/* Razume tudi račune: 2,4+3,1  4*2,5  (3+2)x2  10:4 */
const num = s => {
  if (typeof s === 'number') return isFinite(s) ? s : 0;
  s = String(s ?? '').replace(/[\s€%]/g, '').replace(/[x×·]/gi, '*').replace(/[:÷]/g, '/').replace(/[−–]/g, '-');
  let i = 0;
  const one = t => { if (EN) { t = t.includes(',') && (t.includes('.') || /,.*,/.test(t)) ? t.replace(/,/g, '') : t.replace(',', '.'); return parseFloat(t); } if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3}){2,}$/.test(t)) t = t.replace(/\./g, ''); return parseFloat(t); };
  const atom = () => { if (s[i] === '(') { i++; const v = sum(); if (s[i] === ')') i++; return v; } if (s[i] === '-') { i++; return -atom(); } const m = /^[\d.,]+/.exec(s.slice(i)); if (!m) return NaN; i += m[0].length; return one(m[0]); };
  const mul = () => { let v = atom(); while (s[i] === '*' || s[i] === '/') { const o = s[i++], w = atom(); if (isNaN(w)) break; v = o === '*' ? v * w : v / w; } return v; };
  const sum = () => { let v = mul(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], w = mul(); if (isNaN(w)) break; v = o === '+' ? v + w : v - w; } return v; };
  const n = sum(); return isFinite(n) ? Math.max(0, Math.min(n, 1e7)) : 0;
};
const isExpr = s => /[\d)][\s]*[-+*x×:÷/−]/i.test(String(s));
const group = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '.'), DP = EN ? '.' : ',';
/* Shranjene mere so zapisane v jeziku, v katerem so nastale. Za prikaz se zamenja samo decimalno ločilo. */
const nv = v => /^\d+[.,]\d+$/.test(v ?? '') ? String(v).replace(/[.,]/, DP) : v;
const money = n => { const [a, b] = Math.abs(n).toFixed(2).split('.'); return (n < 0 ? '-' : '') + group(a) + DP + b; };
const euro = s => EN ? (/^[-−+]/.test(s) ? s[0] + '€' + s.slice(1) : '€' + s) : s + ' €', eur = n => euro(money(n));
const qty = n => { const [a, b] = String(r2(n)).split('.'); return group(a) + (b ? DP + b : ''); };
const raw = n => n ? String(r2(n)).replace('.', DP) : '';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number), t = new Date(y, m - 1, d + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
const fdate = iso => { const [y, m, d] = (iso || today()).split('-').map(Number); return EN ? `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}` : `${d}. ${m}. ${y}`; };

const WHOLE = new Set(['kos', 'vreča', 'par', 'os', 'sedež', ...WHOLE_EXTRA]);
const newState = () => ({
  v: 1, trades: [], set: { name: '', addr: '', tax: '', iban: '', phone: '', email: '', web: '', logo: '', vat: true, urno: false, urna: 28, marza: 0, days: 15, pay: 'Plačilo v 8 dneh po izstavitvi računa.', note: 'Cena je informativna in temelji na ocenjenih merah. Končni obračun se izvede po dejansko opravljenih delih.', color: '#b93a14', tpl: 'moderen', prefix: 'P', detail: 'vse', hours: true, skin: 'meter', pics: true },
  at: {}, dead: {}, uid: '',
  cat: {}, own: {}, norm: {}, sets: [], clients: [], quotes: [], use: {}, last: {}, learn: {}, fav: {}, pics: {}, prep: null, wip: null, backup: 0
});
/* Postavka z mojstrovimi popravki */
function item(S, id) {
  const b = ITEMS[id], o = S.own[id], c = S.cat[id] || {};
  if (o) return { id, ...o };
  if (!b) return null;
  return { id, n: c.n ?? b[0], u: b[1], p: c.p ?? b[2], t: b[3], h: b[4] };
}
function roomSum(rooms) {
  const r = { tla: 0, stene: 0, obseg: 0, vis: 0 };
  for (const x of rooms || []) {
    const a = num(x.d), b = num(x.s), v = num(x.v);
    if (!a || !b) continue;
    r.tla += a * b; r.obseg += 2 * (a + b); r.vis = Math.max(r.vis, v);
    r.stene += Math.max(0, 2 * (a + b) * v - (v ? num(x.o) : 0));
  }
  for (const k in r) r[k] = r2(r[k]);
  return r;
}
/* Vrednosti vseh vnosov: ročna mera ima prednost pred samodejno */
function values(job, jd) {
  const r = roomSum(jd.rooms), v = {};
  for (const i of job.in) {
    const m = jd.vals[i.k];
    if (i.t === 'm') v[i.k] = m !== undefined && m !== '' ? num(m) : i.from ? r2(i.from(r)) : 0;
    else if (i.t === 'n') v[i.k] = m !== undefined ? num(m) : i.d;
    else v[i.k] = m !== undefined ? m : i.d;
  }
  const a = v.tla || v.p || 0;
  v.obseg = r.obseg || r2(4 * Math.sqrt(a)); v.vis = r.vis || 2.5;
  return v;
}
const measured = (job, v) => { const m = job.in.filter(i => i.t === 'm'); return !m.length || m.some(i => v[i.k] > 0) || (job.in.some(i => i.t === 'n' && i.u === 'h') && job.id === 'str_popr'); };
function mkLine(S, id, q, g) {
  const it = item(S, id); if (!it) return null;
  const l = { id: uid(), item: id, g, n: it.n, u: it.u, q, p: it.p, t: it.t, h: it.h || 0, d: 0 };
  if (it.t === 'm' && S.set.marza) l.p = r2(l.p * (1 + num(S.set.marza) / 100));
  if (S.set.urno && it.t === 'd' && l.h > 0 && id !== 'km') { l.q = Math.max(.25, Math.ceil(r2(q * l.h) * 4) / 4); l.u = 'h'; l.p = num(S.set.urna); l.h = 1; }
  return l;
}
/* Mere -> postavke */
function build(S, jd, g) {
  const job = JOBS.find(j => j.id === jd.job), v = values(job, jd), out = [];
  if (!measured(job, v)) return out;
  const nm = S.norm[job.id] || {};
  for (const [id, f, k0 = 1, o = {}] of job.l) {
    const c = nm[id] || {}; if (c.off) continue;
    const it = item(S, id); if (!it) continue;
    if (it.t === 'm' && jd.mat === false) continue;
    let q = Number(f(v)) || 0; if (!(q > 0)) continue;
    q *= c.k ?? k0;
    if (o.p) q = Math.ceil(r2(q / o.p) - 1e-9) || 1;
    else if (WHOLE.has(it.u)) q = Math.ceil(r2(q));
    else q = it.t === 'm' ? Math.ceil(r2(q) * 10 - 1e-9) / 10 : r2(q);
    if (q > 0) { const l = mkLine(S, id, q, g); l.q0 = l.q; out.push(l); }
  }
  const km = num(jd.km); if (km && !out.some(l => l.item === 'km')) out.push(mkLine(S, 'km', km, g));
  return out;
}
/* Ob popravku mer obdrži mojstrove spremembe cen, opisov in izbrisane postavke */
function rebuild(S, q, grp) {
  const old = q.lines.filter(l => l.g === grp.id), fresh = build(S, grp.jd, grp.id).filter(l => !(grp.rm || []).includes(l.item));
  for (const l of fresh) { const o = old.find(x => x.item === l.item && !x.man); if (o && o.ed) Object.assign(l, { n: o.n, p: o.p, d: o.d, dv: o.dv, ed: 1 }); if (o) l.id = o.id; }
  const man = old.filter(l => l.man), at = q.lines.findIndex(l => l.g === grp.id), rest = q.lines.filter(l => l.g !== grp.id);
  rest.splice(at < 0 ? rest.length : at, 0, ...fresh, ...man); q.lines = rest;
}
const lineNet = l => r2(l.q * l.p * (1 - (l.d || 0) / 100));
const VAT = { a: 9.5, b: 22, r: 0, n: 0 };
function totals(q) {
  let gross = 0, h = 0, delo = 0, mat = 0; const by = {};
  const f = 1 - (q.disc || 0) / 100;
  for (const l of q.lines) {
    const n = lineNet(l); gross += n; if (l.t === 'd') { delo += n; h += l.q * (l.h || 0); } else mat += n;
    const rate = q.vat === 'r' || q.vat === 'n' ? 0 : l.dv ? VAT[l.dv] : VAT[q.vat];
    by[rate] = (by[rate] || 0) + n;
  }
  gross = r2(gross); const net = r2(gross * f), rates = [], ks = Object.keys(by).map(Number).sort((a, b) => a - b);
  let left = net, vat = 0;
  ks.forEach((k, i) => { const b = i === ks.length - 1 ? r2(left) : r2(by[k] * f); left -= b; const t = r2(b * k / 100); vat += t; rates.push({ k, b, t }); });
  vat = r2(vat);
  return { gross, disc: r2(gross - net), net, vat, all: r2(net + vat), rates, h: r2(h), delo: r2(delo), mat: r2(mat) };
}
const vatNote = q => q.vat === 'r' ? 'Obrnjena davčna obveznost – DDV obračuna naročnik (76.a člen ZDDV-1).' : q.vat === 'n' ? 'DDV ni obračunan na podlagi prvega odstavka 94. člena ZDDV-1.' : '';
function nextNo(S) {
  const pre = `${S.set.prefix || 'P'}-${new Date().getFullYear()}-`;
  const m = S.quotes.reduce((a, q) => q.no.startsWith(pre) ? Math.max(a, parseInt(q.no.slice(pre.length)) || 0) : a, 0);
  return pre + String(m + 1).padStart(3, '0');
}
/* Dve ponudbi: q.lines/q.groups je vedno izbrana izvedba, druga čaka v q.alt. q.ai = 0 osnovna, 1 boljša */
const swapAlt = q => { const o = { lines: q.lines, groups: q.groups }; q.lines = q.alt.lines; q.groups = q.alt.groups; q.alt = o; q.ai = q.ai ? 0 : 1; };
const vname = (q, i) => (q.vn || ['Osnovna izvedba', 'Boljša izvedba'])[i];
const variants = q => !q.alt ? [q] : [q, { ...q, ...q.alt, ai: q.ai ? 0 : 1 }].sort((a, b) => (a.ai || 0) - (b.ai || 0));
/* Podpis velja samo za točno to vsebino */
const signKey = q => JSON.stringify([q.no, q.vat, q.disc, q.client.name, q.lines.map(l => [l.n, l.u, l.q, l.p, l.d, l.dv || ''])]);
const signed = (q, nalog) => { const s = q.signs?.[nalog ? 'n' : 'q']; return s && s.key === hashStr(signKey(q)) ? s : null; };
const hashStr = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
/* Skupine za prikaz in PDF */
function groups(q) {
  const out = []; for (const l of q.lines) { let g = out.find(x => x.id === (l.g || '')); if (!g) out.push(g = { id: l.g || '', name: (q.groups.find(x => x.id === l.g) || {}).name || 'Dodatne postavke', lines: [] }); g.lines.push(l); }
  for (const g of out) g.sum = r2(g.lines.reduce((a, l) => a + lineNet(l), 0));
  return out;
}
