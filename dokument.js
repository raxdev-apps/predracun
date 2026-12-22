/* Ena postavitev dokumenta, dva izhoda: SVG (predogled, tisk) in PDF. Kar mojster vidi, to stranka dobi.
   Ukazi: t=besedilo, r=pravokotnik, l=črta, i=slika. Mere so v mm, pisava v točkah. */
const TPL = { moderen: 'Moderna', klasik: 'Klasična', cist: 'Elegantna' };
const lum = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const mixc = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/* Barva iz logotipa mora biti berljiva na belem papirju */
const readable = c => { let k = 0, x = c; while (1.05 / (lum(x) + .05) < 4.6 && k < 1) { k += .06; x = mixc(c, '#000000', k); } return x; };
let _m; const mdoc = () => { if (!_m) { _m = new window.jspdf.jsPDF({ unit: 'mm' }); fonts(_m); } return _m; };
function fonts(d) { d.addFileToVFS('r.ttf', PDF_FONT.r); d.addFont('r.ttf', 'S', 'normal'); d.addFileToVFS('b.ttf', PDF_FONT.b); d.addFont('b.ttf', 'S', 'bold'); }
const tw = (s, z, b) => { const d = mdoc(); d.setFont('S', b ? 'bold' : 'normal'); d.setFontSize(z); return d.getTextWidth(s); };
function wrap(s, z, b, w) {
  const out = []; s = tr(String(s || ''));
  for (const par of s.split('\n')) {
    let l = '';
    for (let word of par.split(/\s+/)) {
      while (tw(word, z, b) > w) { let n = word.length - 1; while (n > 1 && tw(word.slice(0, n), z, b) > w) n--; if (l) { out.push(l); l = ''; } out.push(word.slice(0, n)); word = word.slice(n); }
      const t = l ? l + ' ' + word : word; if (tw(t, z, b) > w) { out.push(l); l = word; } else l = t;
    }
    out.push(l);
  }
  return out;
}
const dims = new Map(); function imgDim(src) { const k = src.length + src.slice(-60); if (!dims.has(k)) { try { const p = mdoc().getImageProperties(src); dims.set(k, [p.width, p.height, p.fileType]); } catch { dims.set(k, null); } } return dims.get(k); }
/* Mere dela v vrstici pod naslovom, npr. »Tla 4,8 m² · Stene 20 m²« */
function measuresText(g) { if (!g?.jd) return ''; const j = JOBS.find(x => x.id === g.jd.job), v = values(j, g.jd); return j.in.filter(i => (i.t === 'm' || i.t === 'n' && ['kos', 'm', 'kW', 'cm'].includes(i.u)) && v[i.k] > 0).slice(0, 5).map(i => `${i.l} ${qty(v[i.k])} ${i.u}`).join('  ·  '); }

/* Če se predračun s stisnjenimi vrsticami konča stran prej, uporabi stisnjene (da seštevek ne ostane sam na novi strani) */
function layout(S, q, photos, nalog) { const a = layoutAt(S, q, photos, nalog, 0); if (a.length < 2 || S.set.pics === false) return a; const b = layoutAt(S, q, photos, nalog, 1); return b.length < a.length ? b : a; }
function layoutAt(S, q, photos, nalog, tight) {
  const s = S.set, L = 16, R = 194, col = readable(/^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '#b93a14'), tpl = TPL[s.tpl] ? s.tpl : 'moderen', ink = '#1f1a16', mut = '#655a50', hair = '#e4ddd4', tint = mixc(col, '#ffffff', .92);
  const pages = [[]]; let pg = pages[0], y = 0;
  const T = (v, x, yy, z = 9, o = {}) => { if (v) pg.push({ k: 't', v: tr(String(v)), x, y: yy, z, b: o.b, c: o.c || ink, a: o.a }); };
  const Rr = (x, yy, w, h, c, r = 0) => pg.push({ k: 'r', x, y: yy, w, h, c, r }), Ln = (x1, y1, x2, y2, c = hair, w = .2) => pg.push({ k: 'l', x1, y1, x2, y2, c, w });
  const fit = (src, mw, mh) => { const d = src && imgDim(src); if (!d) return null; const k = Math.min(mw / d[0], mh / d[1]); return [d[0] * k, d[1] * k]; };
  const title = nalog ? 'Delovni nalog' : 'Predračun', t = totals(q), c = q.client, name = s.name || 'Naziv tvojega podjetja';
  const info = [s.addr, s.tax && 'Davčna št.: ' + s.tax, s.iban && 'TRR: ' + s.iban, s.phone, s.email, s.web].filter(Boolean);
  const lg = fit(s.logo, tpl === 'moderen' ? 70 : 60, tpl === 'moderen' ? 27 : 24), lite = lg && s.logoL;
  // glava
  if (tpl === 'moderen') {
    /* logotip stoji neposredno na papirju, brez okvirja; svetel logotip dobi barvno podlago */
    const w = '#ffffff'; if (lg && !lite) { Rr(98, 0, 112, 42, col); Rr(0, 42, 210, 1.2, col); } else Rr(0, 0, 210, 42, col);
    if (lg) pg.push({ k: 'i', src: s.logo, x: L, y: 21 - lg[1] / 2, w: lg[0], h: lg[1] }); else wrap(name, 18, 1, 88).slice(0, 2).forEach((l, i) => T(l, L, 20 + i * 7.5, 18, { b: 1, c: w }));
    const il = info.flatMap(x => wrap(x, 8.5, 0, 82)).slice(0, lg ? 6 : 7); let yy = 21 - (il.length + (lg ? 1 : 0)) * 2.05 + 2; if (lg) { const nl = wrap(name, 10.5, 1, 82).slice(0, 1); T(nl[0], R, yy, 10.5, { b: 1, c: w, a: 'r' }); yy += 4.8; } il.forEach(x => { T(x, R, yy, 8.5, { c: w, a: 'r' }); yy += 4.1; }); y = tight ? 53 : 56;
  } else if (tpl === 'klasik') {
    let yy = 18; if (lg) { if (lite) Rr(L, 10, lg[0] + 8, lg[1] + 6, col, 2.5); pg.push({ k: 'i', src: s.logo, x: L + (lite ? 4 : 0), y: 13, w: lg[0], h: lg[1] }); } else wrap(name, 17, 1, 84).slice(0, 2).forEach((l, i) => T(l, L, 21 + i * 7.2, 17, { b: 1, c: col }));
    if (lg) { wrap(name, 11, 1, 90).slice(0, 2).forEach(l => { T(l, R, yy, 11, { b: 1, a: 'r' }); yy += 5; }); }
    info.flatMap(x => wrap(x, 8.5, 0, 90)).slice(0, 8).forEach(x => { T(x, R, yy, 8.5, { c: mut, a: 'r' }); yy += 4.1; }); y = Math.max(yy, lg ? 17 + lg[1] : 0, 38) + 2; Rr(L, y, R - L, .9, col); y += tight ? 10.5 : 14;
  } else {
    let yy = 16; if (lg) { if (lite) Rr(L, 11, lg[0] + 8, lg[1] + 6, col, 2.5); pg.push({ k: 'i', src: s.logo, x: L + (lite ? 4 : 0), y: 14, w: lg[0], h: lg[1] }); yy = 14 + lg[1] + (lite ? 9 : 6); } else yy = 20;
    wrap(name, lg ? 10 : 15, 1, 92).slice(0, 2).forEach(l => { T(l, L, yy, lg ? 10 : 15, { b: 1 }); yy += lg ? 4.6 : 6.4; });
    const il = info.flatMap(x => wrap(x, 8.5, 0, 90)).slice(0, 8); il.forEach(x => { T(x, L, yy, 8.5, { c: mut }); yy += 4.1; }); T(title, R, 24, 27, { a: 'r', c: col }); T('št. ' + q.no, R, 31, 10.5, { a: 'r', b: 1 }); y = Math.max(yy, 40) + 3; Ln(L, y, R, y, '#bdb3a8', .25); y += 9;
  }
  // naslov in stranka
  const y0 = y; if (tpl !== 'cist') { T(title, L, y, 22, { b: 1, c: col }); T('št. ' + q.no, L, y + 7, 10.5, { b: 1 }); y += 14; } else y += 0;
  const meta = [['Datum', fdate(q.date)], ...(nalog ? [] : [['Velja do', fdate(addDays(q.date, num(q.days)))]])]; meta.forEach(([a, b]) => { T(a, L, y, 9, { c: mut }); T(b, L + 20, y, 9); y += 4.8; });
  const cl = [...wrap(c.name || 'Ime stranke', 11, 1, 74).slice(0, 2).map(x => [x, 11, 1]), ...[c.addr, c.tax && 'Davčna št.: ' + c.tax, c.phone, c.email].filter(Boolean).flatMap(x => wrap(x, 9, 0, 74)).slice(0, 6).map(x => [x, 9, 0])], ch = cl.length * 4.8 + 10.5, cy = y0 - 6;
  if (tpl === 'cist') Ln(108, cy, 108, cy + ch, col, .5); else Rr(108, cy, R - 108, ch, tpl === 'moderen' ? tint : '#f6f3ef', 2.5);
  T(nalog ? 'Naročnik' : 'Za stranko', 113, cy + 5.5, 8, { c: mut }); cl.forEach(([x, z, b], i) => T(x, 113, cy + 11 + i * 4.8, z, { b, c: c.name || i ? ink : mut }));
  y = Math.max(y, cy + ch) + (tight ? 7 : 9);
  // tabela
  const only = q.detail === 'skupaj' && !nalog, X = nalog ? { q: 176, u: 179 } : { q: 126, u: 128.5, p: 166, s: R - 2 }, tW = (only ? 166 : X.q - 18) - L - 2;
  const head = () => { if (tpl === 'moderen') Rr(L, y - 4.8, R - L, 7.4, col, 1.2); const k = tpl === 'moderen' ? '#ffffff' : tpl === 'klasik' ? col : mut, o = { b: 1, c: k }; T('Opis', L + 2, y, 8.5, o); if (!only) { T('Količina', X.q, y, 8.5, { ...o, a: 'r' }); T('Enota', X.u, y, 8.5, o); } if (!nalog) { if (!only) T('Cena (€)', X.p, y, 8.5, { ...o, a: 'r' }); T('Znesek (€)', R - 2, y, 8.5, { ...o, a: 'r' }); } if (tpl !== 'moderen') Ln(L, y + 2.4, R, y + 2.4, tpl === 'klasik' ? col : '#bdb3a8', tpl === 'klasik' ? .6 : .3); y += 8; };
  const pic = l => s.pics !== false && picSrc(S, l); const page = () => { pg = []; pages.push(pg); T(`${title} ${q.no}`, L, 14, 8.5, { c: mut }); T(name, R, 14, 8.5, { c: mut, a: 'r' }); y = 26; };
  const need = (h, tab) => { if (y + h > 279) { page(); if (tab) head(); } };
  const sg = signed(q, nalog), vs = nalog || sg ? [q] : variants(q), two = vs.length > 1;
  const body = q => { for (const g of groups(q)) {
    const G = q.groups.find(x => x.id === g.id), ms = measuresText(G);
    if (only) { const nl = wrap(g.name, 10, 1, tW), ml = ms ? wrap(ms, 8.5, 0, tW) : []; need(nl.length * 4.8 + ml.length * 4.2 + 4, 1); T(money(g.sum), R - 2, y, 10, { b: 1, a: 'r' }); nl.forEach(l => { T(l, L + 2, y, 10, { b: 1 }); y += 4.8; }); ml.forEach(l => { T(l, L + 2, y, 8.5, { c: mut }); y += 4.2; }); Ln(L, y - 1.4, R, y - 1.4); y += 4.4; continue; }
    const ml = ms ? wrap(ms, 8.5, 0, 150) : []; need(20 + ml.length * 4, 1);
    if (tpl !== 'cist') Rr(L, y - 4.6, R - L, 6.8, tint, 1.2); T(g.name, L + 2, y, 10, { b: 1, c: tpl === 'cist' ? ink : col }); if (!nalog) T(money(g.sum), R - 2, y, 10, { b: 1, a: 'r', c: tpl === 'cist' ? ink : col }); y += 6.4;
    ml.forEach(l => { T(l, L + 2, y, 8.5, { c: mut }); y += 4.2; }); if (ml.length) y += 1.8;
    for (const [k, nm] of [['d', 'Delo'], ['m', 'Material']]) {
      const ls = g.lines.filter(l => l.t === k); if (!ls.length) continue; need(12, 1);
      T(nm, L + 2, y, 8, { b: 1, c: mut }); if (!nalog) T(money(r2(ls.reduce((a, l) => a + lineNet(l), 0))), R - 2, y, 8, { c: mut, a: 'r' }); Ln(L, y + 1.7, R, y + 1.7); y += 6;
      for (const l of ls) {
        const im = pic(l), dx = im ? (tight ? 10.6 : 13.5) : 0, sb = packText(l), n = wrap(tr(l.n) + (l.d ? (EN ? ` (discount ${qty(l.d)}%)` : ` (popust ${qty(l.d)} %)`) : '') + (l.dv && /[ab]/.test(q.vat) && l.dv !== q.vat ? (EN ? ` (VAT ${qty(VAT[l.dv])}%)` : ` (DDV ${qty(VAT[l.dv])} %)`) : ''), 9, 0, tW - dx), th = n.length * 4.2 + (sb ? 3.8 : 0), pz = tight ? 7.8 : 10.6, hh = im ? Math.max(pz + (tight ? .9 : 1.8), th + (tight ? .7 : 2)) : th + (tight ? 1.3 : 1.7); need(hh, 1); const y1 = y; if (im) { pg.push({ k: 'i', src: im, x: L + 2, y: y1 - 3.7, w: pz, h: pz }); y += (hh - th) / 2 - (tight ? .1 : .9); }
        T(qty(l.q), X.q, y, 9, { a: 'r' }); T(l.u, X.u, y, 9, { c: mut }); if (!nalog) { T(money(l.p), X.p, y, 9, { a: 'r' }); T(money(lineNet(l)), R - 2, y, 9, { a: 'r' }); }
        n.forEach(x => { T(x, L + 2 + dx, y, 9); y += 4.2; }); if (sb) T(sb, L + 2 + dx, y - .3, 8, { c: mut }); y = y1 + hh; Ln(L, y - 3.9 + (im ? .1 : 0), R, y - 3.9 + (im ? .1 : 0), '#efeae3', .15);
      }
      y += 1.2;
    }
    y += 2.4;
  } };
  // seštevek in pogoji drug ob drugem
  const cond = nalog ? [[`Predviden čas: ${qty(t.h)} ur`, 1], [q.note]] : [['Predračun ni račun.', 1], [two ? 'Ponudba vsebuje dve izvedbi. Stranka izbere eno.' : ''], [vatNote(q)], [!two && q.hours && t.h ? `Predviden obseg dela: približno ${qty(Math.ceil(t.h))} delovnih ur.` : ''], [s.pay], [q.note]];
  const cw = nalog || two ? R - L : 84, cL = cond.filter(x => x[0]).flatMap(([x, b]) => [...wrap(x, 8.5, b, cw).map(l => [l, b]), null]);
  const rowsOf = t => [...(t.disc ? [['Skupaj postavke', eur(t.gross)], [`Popust ${qty(q.disc)} %`, '-' + eur(t.disc)]] : []), ...(q.vat === 'n' ? [] : [[q.vat === 'r' ? 'Skupaj' : 'Osnova brez DDV', eur(t.net)]]), ...(/[ab]/.test(q.vat) ? t.rates.map(r => [`DDV ${qty(r.k)} %` + (t.rates.length > 1 ? ` od ${eur(r.b)}` : ''), eur(r.t)]) : [])];
  const rows = nalog ? [] : rowsOf(t);
  const box = (yb, t, rows, lab) => { rows.forEach(([a, b]) => { T(a, 116, yb, 9.5, { c: mut }); T(b, R - 2, yb, 9.5, { a: 'r' }); yb += 5.4; }); if (tpl === 'cist') { Ln(114, yb - 1.5, R, yb - 1.5, col, .5); T(lab, 116, yb + 5.5, 12, { b: 1 }); T(eur(t.all), R - 2, yb + 5.5, 15, { b: 1, a: 'r', c: col }); } else { Rr(112, yb - 2, R - 112, 12.5, col, 2.5); T(lab, 117, yb + 5.8, 11, { b: 1, c: '#ffffff' }); T(eur(t.all), R - 4, yb + 6.1, 15, { b: 1, a: 'r', c: '#ffffff' }); } return yb + 14; };
  const cH = cL.reduce((a, l) => a + (l ? 4 : 1.8), 0);
  if (two) {
    vs.forEach((v, i) => { const tt = totals(v), rr = rowsOf(tt); need(44); T(`${'AB'[i]}  ${vname(q, i)}`, L, y, 14, { b: 1, c: col }); y += 8.5; head(); body(v); need(rr.length * 5.4 + 16); y += 2; y = box(y, tt, rr, 'Skupaj ' + 'AB'[i]) + 5; });
    need(Math.min(90, cH) + 19); y += 1; for (const l of cL) { if (l) T(l[0], L, y, 8.5, { b: l[1], c: l[1] ? ink : mut }); y += l ? 4 : 1.8; if (y > 268) page(); } var ya = y;
  } else {
    head(); body(q);
    need(Math.max(rows.length * 5.4 + (tight ? 14 : 20), Math.min(90, cH)) + (sg && tight ? 30.5 : tight ? 20.5 : 19)); y += 3; let yt = y, moved = false; var ya = y;
    if (!nalog) var yb = box(yt, t, rows, 'Za plačilo');
    for (const l of cL) { if (l) T(l[0], L, ya, 8.5, { b: l[1], c: l[1] ? ink : mut }); ya += l ? 4 : 1.8; if (ya > 268) { page(); ya = y; moved = true; } }
    if (!nalog && !moved) ya = Math.max(ya, yb);
  }
  y = ya; need(sg ? 27 : 17); y += sg ? 22 : 12; if (sg) { const d = fit(sg.src, 58, 20); if (d) pg.push({ k: 'i', src: sg.src, x: R - 62, y: y - d[1] + 1.5, w: d[0], h: d[1] }); T(`${sg.name}, ${sg.at}`, R - 64, y + 8, 8, { b: 1 }); } Ln(L, y, L + 64, y, '#9c8f82', .25); Ln(R - 64, y, R, y, '#9c8f82', .25); T(nalog ? 'Izvajalec' : 'Pripravil', L, y + 4, 8, { c: mut }); T(nalog ? 'Stranka potrjuje opravljeno delo' : 'Stranka potrjuje naročilo', R - 64, y + 4, 8, { c: mut });
  // fotografije
  photos.filter(p => p.src && !p.hide && imgDim(p.src)).forEach((p, i) => { if (i % 4 === 0) { page(); T('Fotografije', L, 25, 14, { b: 1, c: col }); } const [w, h] = fit(p.src, 86, 104), x = L + (i % 2) * 92, yy = 32 + (i % 4 > 1 ? 118 : 0); pg.push({ k: 'i', src: p.src, x, y: yy, w, h }); if (p.cap) wrap(p.cap, 8.5, 0, 86).slice(0, 2).forEach((l, n) => T(l, x, yy + h + 4.6 + n * 4, 8.5, { c: mut })); });
  pages.forEach((p, i) => { pg = p; Ln(L, 283, R, 283); T([s.name, s.phone, s.email].filter(Boolean).join('  ·  ').slice(0, 95), L, 288, 7.5, { c: mut }); T(`Stran ${i + 1} od ${pages.length}`, R, 288, 7.5, { a: 'r', c: mut }); });
  return pages;
}
const toSvg = (p, label = 'Stran dokumenta') => `<svg class="page" viewBox="0 0 210 297" role="img" aria-label="${esc(label)}" font-family="PDFSans,'Open Sans',sans-serif"><rect width="210" height="297" fill="#fff"/>${p.map(o => o.k === 't' ? `<text x="${o.x.toFixed(2)}" y="${o.y.toFixed(2)}" font-size="${(o.z * .35278).toFixed(3)}" fill="${o.c}"${o.b ? ' font-weight="700"' : ''}${o.a ? ' text-anchor="end"' : ''}>${esc(o.v)}</text>` : o.k === 'r' ? `<rect x="${o.x}" y="${o.y.toFixed(2)}" width="${o.w.toFixed(2)}" height="${o.h.toFixed(2)}" rx="${o.r}" fill="${o.c}"/>` : o.k === 'l' ? `<path d="M${o.x1} ${o.y1.toFixed(2)}L${o.x2} ${o.y2.toFixed(2)}" stroke="${o.c}" stroke-width="${o.w}"/>` : `<image href="${esc(o.src)}" x="${o.x}" y="${o.y.toFixed(2)}" width="${o.w.toFixed(2)}" height="${o.h.toFixed(2)}"/>`).join('')}</svg>`;
function makePdf(S, q, photos, nalog) {
  const d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }); fonts(d);
  layout(S, q, photos, nalog).forEach((p, i) => {
    if (i) d.addPage();
    for (const o of p) if (o.k === 't') { d.setFont('S', o.b ? 'bold' : 'normal'); d.setFontSize(o.z); d.setTextColor(o.c); d.text(o.v, o.x, o.y, o.a ? { align: 'right' } : undefined); } else if (o.k === 'r') { d.setFillColor(o.c); o.r ? d.roundedRect(o.x, o.y, o.w, o.h, o.r, o.r, 'F') : d.rect(o.x, o.y, o.w, o.h, 'F'); } else if (o.k === 'l') { d.setDrawColor(o.c); d.setLineWidth(o.w); d.line(o.x1, o.y1, o.x2, o.y2); } else d.addImage(o.src, imgDim(o.src)[2], o.x, o.y, o.w, o.h, undefined, 'FAST');
  });
  d.setProperties({ title: tr(`${nalog ? 'Delovni nalog' : 'Predračun'} ${q.no}`), author: S.set.name || '' }); return d.output('blob');
}
