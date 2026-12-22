/* Vodeni primer in kratka navodila. Primer uporablja isti izračun kot aplikacija, a ničesar ne shrani med predračune. */
const SAY = {
  keramika: 'Kopalnica 2,4 krat 2, višina 2,5, odstranim stare ploščice. Dodaj nišo. Stranka Ana Novak.',
  slikar: 'Beljenje sobe 5 krat 4, višina 2,6, z glajenjem. Stranka Ana Novak.',
  knauf: 'Spuščeni strop 5 krat 4, 8 vgradnih luči, z izolacijo. Stranka Ana Novak.',
  elektro: 'Nova inštalacija, 8 vtičnic, 2 stikali, 3 svetlobni izpusti. Stranka Ana Novak.',
  voda: 'Zamenjava bojlerja, 15 kilometrov. Stranka Ana Novak.',
  klima: 'Montaža klime, dolžina inštalacije 5 metrov, demontaža stare. Stranka Ana Novak.',
  parket: 'Laminat 5 krat 4, odstranim staro oblogo. Stranka Ana Novak.',
  zidar: 'Fasada 120 kvadratov. Stranka Ana Novak.',
  krov: 'Nova kritina 140 kvadratov, sleme 12 metrov. Stranka Ana Novak.',
  avto: 'Mali servis, 5 litrov olja. Stranka Ana Novak.',
  vrt: 'Živa meja, dolžina 25 metrov, višina 1,8, z odvozom. Stranka Ana Novak.',
  cisto: 'Generalno čiščenje 80 kvadratov. Stranka Ana Novak.',
  sencila: 'Rolete, 4 okna. Stranka Ana Novak.',
  kovinar: 'Kovinska ograja 12 metrov. Stranka Ana Novak.',
  mizar: 'Vgradna omara, širina 2,4, višina 2,6, 4 predali. Stranka Ana Novak.',
  selitve: 'Selitev stanovanja 70 kvadratov, 3 delavci. Stranka Ana Novak.',
  zemlja: 'Izkop, dolžina 10, širina 3, globina 1, z odvozom. Stranka Ana Novak.',
  aparati: 'Popravilo aparata, 2 uri. Stranka Ana Novak.',
  kolo: 'Veliki servis koles, 3 kolesa. Stranka Ana Novak.',
  dogodki: 'Fotografiranje dogodka 5 ur. Stranka Ana Novak.',
  studio: 'Spletna stran 5 podstrani. Stranka Ana Novak.' };
if (EN) Object.assign(SAY, SAYE);
const TSTEP = [['Vneseš po svoje', 'Vneseš'], ['Program izračuna', 'Izračun'], ['Preveriš in popraviš', 'Preveriš'], ['PDF je pripravljen', 'PDF']];
/* Vzorčni logotip, dokler mojster nima svojega */
let _sl; const sampleLogo = () => { if (_sl) return _sl; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 560; c.height = 190; x.fillStyle = '#c4562b'; x.beginPath(); x.moveTo(12, 96); x.lineTo(92, 26); x.lineTo(172, 96); x.lineTo(150, 96); x.lineTo(150, 166); x.lineTo(34, 166); x.lineTo(34, 96); x.fill(); x.fillStyle = '#fff'; x.fillRect(74, 108, 36, 58); x.fillStyle = '#2b1d12'; x.font = '800 62px Figtree,sans-serif'; x.fillText(EN ? 'YOUR' : 'TVOJ', 200, 92); x.fillStyle = '#c4562b'; x.fillText(EN ? 'LOGO' : 'LOGOTIP', 200, 156); return _sl = c.toDataURL('image/png'); };
/* Začasno stanje: mojstrove cene in podatki, manjkajoče dopolni vzorec */
const tourS = k => { const s = S.set, none = !s.name; return { ...S, trades: [k], last: {}, matDef: true, set: { ...s, name: s.name || X('Tvoje podjetje s.p.'), addr: s.addr || (none ? 'Tvoj naslov 1, 1000 Ljubljana' : ''), phone: s.phone || (none ? '040 000 000' : ''), logo: s.logo || (none ? sampleLogo() : ''), logoL: s.logo ? s.logoL : false, color: s.logo || !none ? s.color : '#b93a14', tpl: V.tpl || s.tpl, pics: true } }; };
function tourInit(k) {
  const T = tourS(k), d = parseDictation(T, SAY[k]), p = d.parts.find(x => x.job); V.k = k; V.p = p; V.typed = 0;
  /* Mera, ki jo mojster v primeru poskusi spremeniti */
  const r = p.jd.rooms[0], i = p.job.in.find(x => (x.t === 'm' || x.t === 'n') && p.hit.has(x.k) && !['%', 'km'].includes(x.u)) || p.job.in.find(x => (x.t === 'm' || x.t === 'n') && !x.from && !['%', 'km', 'mesec'].includes(x.u));
  const room = r && num(r.d) && num(r.s), v = room ? num(r.s) : num(values(p.job, p.jd)[i.k]);
  V.adj = room ? { l: 'Širina prostora', u: 'm', st: .5, get: () => num(r.s), set: x => { r.s = raw(x); } } : { l: i.l, u: i.u, st: i.t === 'n' && !['m', '%'].includes(i.u) ? 1 : v >= 100 ? 10 : v >= 15 ? 5 : v >= 5 ? 1 : .5, get: () => num(values(p.job, p.jd)[i.k]), set: x => { p.jd.vals[i.k] = raw(x); } };
  /* korak naj bo dovolj velik, da se znesek res spremeni */
  const a = V.adj, v0 = a.get(), jd = JSON.stringify(p.jd), t0 = tourSum().t.all; for (let n = 0; n < 5; n++) { a.set(v0 + a.st); const t = tourSum().t.all; a.set(v0); if (t !== t0) break; a.st *= 2; } if (!room && !(i.k in JSON.parse(jd).vals)) delete p.jd.vals[i.k];
}
function tourQ() {
  const T = tourS(V.k), p = V.p, l = partLines(T, p, 'g'), vat = !S.set.vat ? 'n' : VAT22.has(p.job.t) ? 'b' : 'a';
  return { T, q: { id: 'primer', no: 'VZOREC-001', date: today(), status: 'osnutek', client: { name: 'Ana Novak', addr: 'Vzorčna ulica 1, 4000 Kranj', email: '', phone: '', tax: '' }, groups: [{ id: 'g', name: p.job.n, jd: p.jd }], lines: l, vat, disc: 0, days: num(S.set.days) || 15, photos: [], hours: true, detail: 'vse', note: S.set.note } };
}
/* Besedilo se izpisuje kot med govorom, ob vsakem stavku pa se pokaže, kaj je program razumel */
let tourT; const tourHits = n => { const full = SAY[V.k], done = n >= full.length, seen = plainN(full.slice(0, n)), p = V.p, rows = [[p.job.n, '', 0], ...[...p.hit.values()].map(([a, b, u]) => [a, `${b} ${u}`.trim(), 1])], k = done ? rows.length : Math.floor(rows.length * n / full.length * .95); return rows.slice(0, k).map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b) || '✓'}</b></li>`).join('') + (done || /novak/.test(seen) ? '<li><span>Stranka</span><b>Ana Novak</b></li>' : ''); };
function tourType() {
  clearTimeout(tourT); if (V.v !== 'tour' || V.step !== 1) return; const s = SAY[V.k], e = $('#tt'); if (!e) return; if (matchMedia('(prefers-reduced-motion:reduce)').matches) V.typed = s.length;
  V.typed = Math.min(s.length, V.typed + 2); if (V.mode !== 'tap') e.textContent = s.slice(0, V.typed); const h = tourHits(V.typed); if ($('#th').dataset.h !== h) { $('#th').innerHTML = $('#th').dataset.h = h; } const on = V.typed < s.length; $('#tw').classList.toggle('on', on); $('#tw b').textContent = on ? TMODE[V.mode][2] : TMODE[V.mode][3]; if (V.mode === 'tap') $('#tp').innerHTML = tourTap(V.typed); if (on) tourT = setTimeout(tourType, 55);
}
/* Trije načini vnosa z istim rezultatom */
const TMODE = { say: ['Povej', 'mic', 'Poslušam', 'Razumel sem vse', 'Z internetom samo poslušam in razumem.'], type: ['Napiši', 'pen', 'Pišeš', 'Razumel sem vse', 'Isti stavek napišeš. Deluje tudi brez interneta.'], tap: ['Poklikaj', 'tap', 'Izbiraš', 'Vse je vpisano', 'Izbereš delo, vpišeš mere in vklopiš, kar potrebuješ. Deluje tudi brez interneta.'] };
const tourTap = n => { const p = V.p, r = p.jd.rooms[0], room = r && num(r.d) ? [['Dolžina', r.d, 'm'], ['Širina', r.s, 'm'], ...(p.job.room === 'tla' ? [] : [['Višina', r.v, 'm']])] : [], rest = [...p.hit.entries()].filter(([k, h]) => h[0] !== 'Prostor').map(([, h]) => h), all = [...room, ...rest].slice(0, 6), k = Math.floor((all.length + 1) * n / SAY[V.k].length); return `<button class="tile" tabindex="-1" aria-pressed="true">${ic(TRADES[p.job.t][1])}<b>${esc(p.job.n)}</b></button>${all.map(([a, b, u], i) => `<div class="mera"><span class="lab">${esc(a)}</span>${b === 'da' || b === 'ne' ? `<input class="sw" type="checkbox" tabindex="-1" disabled ${k > i && b === 'da' ? 'checked' : ''}>` : `<span class="fld ${k > i ? 'on' : ''}">${k > i ? esc(nv(b)) : ''}</span><span class="u">${esc(u)}</span>`}</div>`).join('')}`; };
const tourSum = () => { const { q } = tourQ(), t = totals(q); return { q, t }; };
const tourLive = () => { const { q, t } = tourSum(), a = V.adj; $('#ta').textContent = qty(a.get()); $('#tl').innerHTML = `<span>Delo</span><b>${eur(t.delo)}</b><span>Material</span><b>${eur(t.mat)}</b><span>Ocena časa</span><b>${qty(t.h)} h</b><span class="all">${q.vat === 'n' ? 'Skupaj' : 'Skupaj z DDV'}</span><span class="all">${eur(t.all)}</span>`; const d = r2(t.all - V.was); $('#td').textContent = d ? `${euro((d > 0 ? '+' : '−') + money(Math.abs(d)))} glede na prej. Vse količine so se preračunale same.` : 'Tapni plus ali minus in poglej, kaj se zgodi z zneskom.'; };
const helpBtn = () => `<button class="inst" data-a="tour">${ic(I.eye)}<span><b>Poglej, kako deluje</b><span>Povej, napiši ali poklikaj do PDF-ja v eni minuti</span></span></button>`;
const HELP = [
  ['Kako naredim predračun?', 'Na tri načine: tapni »Povej« in povej delo, mere in stranko, isto napiši ali pa izberi delo in poklikaj mere. Potem tapni »Pripravi PDF« in ga pošlji.', 'home', 'Začni'],
  ['Ali ga lahko pripravim vnaprej?', 'Da. Doma vpiši mere, material in stranko ter pod postavkami tapni »Shrani za na objekt«. Na objektu na začetnem zaslonu tapni »Preveri«: kar drži, potrdiš, kar ne, popraviš ali dodaš, in zaključiš PDF.', 'home', 'Začni'],
  ['Kaj vse lahko povem?', 'Delo, mere, količine, dodatke in stranko. Na primer: »dodaj nišo«, »brez odvoza«, »ploščice so po 32 evrov«, »popust 5 procentov«, »naslednje delo beljenje sobe 5 krat 4«. Zmotiš se? Reci »ne, širina je 2,2«.', 'voice', 'Poskusi'],
  ['Kako vpišem svoje cene?', 'V »Cenik« tapni postavko in vpiši ceno. Velja za vse naslednje predračune. Najpogostejše cene vpišeš najhitreje v pripravi.', 'prepAll', 'Odpri pripravo'],
  ['Kako dodam logotip?', 'Pod »Podjetje« tapni polje za logotip in izberi sliko. Enobarvno ozadje aplikacija odstrani sama.', 'set', 'Odpri Podjetje'],
  ['Kako zamenjam sliko materiala?', 'V »Cenik« tapni material in izberi »Moja slika«. Na predračunu bo pomanjšana ob količini in ceni.', 'cat', 'Odpri Cenik'],
  ['Kako ponovim podoben predračun?', 'V seznamu tapni znak za kopijo ob predračunu. Spremeni mere in stranko. Pogosta dela shrani kot predlogo v meniju s tremi pikami.', 'list', 'Odpri Predračune'],
  ['Kaj deluje brez interneta?', 'Slikanje, vpis, izračun, podpis in PDF. Poslušanje in pošiljanje potrebujeta internet. Pripravljen predračun počaka, da ga pošlješ.'],
  ['Kako stranka potrdi predračun?', 'V predogledu tapni »Stranka podpiše zdaj«. Podpiše se s prstom, podpis pa je na PDF-ju.']
];
const TOUR_V = {
  tour() {
    const n = TSTEP.length, st = V.step ||= 1; V.mode ||= 'say'; nav(0); if (!V.p) tourInit(V.k || S.trades.find(x => SAY[x]) || S.pick?.[0] || 'keramika');
    $('#top').className = 'flow'; $('#top').innerHTML = `<div class="wrap"><button data-a="tourBack" aria-label="Nazaj">${ic(I.back)}</button><h2 class="t">${TSTEP[st - 1][0]}</h2>${langBtn()}<button data-a="tourEnd" style="width:auto;padding:0 14px;font-weight:600">Zapri</button></div><div class="wrap steps" style="grid-template-columns:repeat(${n},1fr)" aria-label="Korak ${st} od ${n}">${TSTEP.map((x, i) => `<span class="${i + 1 < st ? 'done' : i + 1 === st ? 'now' : ''}"><i></i>${x[1]}</span>`).join('')}</div>`;
    $('#bar').innerHTML = st < n ? `<div><span class="sum"><span>Primer, korak ${st} od ${n}</span></span><button class="go" data-a="tourNext">Naprej</button></div>` : `<div><button class="sec" data-a="tourPdf">${ic(I.down)}PDF</button><button class="go grow" data-a="tourDo">${S.trades.length ? 'Naredi svojega' : 'Izberi svoj poklic'}</button></div>`;
    if (st === 1) { setTimeout(tourType, 250); setTimeout(() => { const c = $('.chips'), b = c?.querySelector('[aria-pressed=true]'); if (b && (b.offsetLeft < c.scrollLeft || b.offsetLeft + b.offsetWidth > c.scrollLeft + c.clientWidth)) c.scrollLeft = b.offsetLeft - 16; }); const ks = S.trades.length ? [...S.trades, ...Object.keys(TRADES).filter(k => !S.trades.includes(k))] : Object.keys(TRADES); return `<p><b>Trije načini, isti predračun.</b> Izberi, kar ti je hitreje, ali jih kombiniraj in dodaj slike.</p><div class="seg var modes">${Object.entries(TMODE).map(([k, m]) => `<button data-a="tourMode" data-k="${k}" aria-pressed="${V.mode === k}">${ic(I[m[1]])}<b>${m[0]}</b></button>`).join('')}</div><div class="chips" role="group" aria-label="Primer za poklic">${ks.map(k => `<button data-a="tourK" data-k="${k}" aria-pressed="${V.k === k}">${TRADES[k][0]}</button>`).join('')}</div>
      <div class="two"><section class="card"><div class="ear ${V.mode === 'say' ? '' : 'slim'}" id="tw"><span class="wave">${ic(I[TMODE[V.mode][1]])}</span><b>${TMODE[V.mode][2]}</b></div>${V.mode === 'tap' ? `<div id="tp" class="col" style="gap:10px">${tourTap(V.typed)}</div><span id="tt" hidden></span>` : `<p class="said m-${V.mode}" aria-label="${esc(SAY[V.k])}">${V.mode === 'say' ? (EN ? '“' : '»') : ''}<span id="tt" aria-hidden="true">${esc(SAY[V.k].slice(0, V.typed))}</span>${V.mode === 'say' ? (EN ? '”' : '«') : ''}</p>`}<p class="mut">${TMODE[V.mode][4]}</p></section><section class="card heard"><h2>Program razume</h2><ul id="th" style="min-height:120px">${tourHits(V.typed)}</ul></section></div>`; }
    if (st === 2) { const { q, t } = tourSum(), sec = (k, nm) => { const l = q.lines.filter(x => x.t === k); return l.length ? `<div class="sub"><span class="tag ${k}"></span>${nm}<b>${eur(r2(l.reduce((a, x) => a + lineNet(x), 0)))}</b></div>${l.map(x => `<div class="li">${thumb(x)}<span class="m"><b>${esc(x.n)}</b><span>${qty(x.q)} ${esc(x.u)} × ${eur(x.p)}${packText(x) ? ' · ' + packText(x) : ''}</span></span><span class="num">${money(lineNet(x))}</span></div>`).join('')}` : ''; };
      return `<p>Iz teh podatkov je nastalo <b>${q.lines.length} postavk</b> z delom, materialom in urami${t.h ? ` (približno ${qty(t.h)} h)` : ''}. Zvečer ti ni treba računati.</p><div class="two"><section class="list"><div class="lh"><h2>${esc(V.p.job.n)}</h2><span class="mut">${esc(measuresText(q.groups[0]))}</span></div>${sec('d', 'Delo')}${sec('m', 'Material')}</section><section class="card"><h2>Skupaj</h2><div class="tot">${totRows(q, t)}</div><p class="mut">Cene so vzorčne. Ko vpišeš svoje, računa po tvojih.</p></section></div>`; }
    if (st === 3) { V.was ??= tourSum().t.all; const has = tourSum().q.lines.some(x => x.t === 'm') || V.p.jd.mat === false; setTimeout(tourLive); const ex = V.ex ||= V.p.job.r.map(x => item(S, x[0])).find(x => x && !tourSum().q.lines.some(l => l.item === x.id)) || {}, facts = [...V.p.hit.values()].slice(0, 3); return `<p>Predračun lahko pripraviš že doma, ko poznaš mere in material. <b>Na objektu samo preveriš, popraviš ali dodaš in zaključiš.</b></p><div class="two"><section class="card">${facts.length ? `<div><h3>Drži?</h3>${facts.map(([a, b, u], i) => `<button class="fact" data-a="tourOk" data-n="${i}" aria-pressed="${!!V.oks?.[i]}"><span>${esc(a)}</span><b>${esc(b)} ${esc(u)}</b><i>✓</i></button>`).join('')}</div>` : ''}<h3>Kaj je drugače?</h3><div class="mera"><span class="lab">${esc(V.adj.l)}</span><span class="in"><button class="stp" data-a="tourAdj" data-n="-1" aria-label="Manj">−</button><b id="ta" class="tnum"></b><button class="stp" data-a="tourAdj" data-n="1" aria-label="Več">+</button><span class="u">${esc(V.adj.u)}</span></span></div>${has ? `<div><h3 style="margin-bottom:8px">Material dobavi</h3><div class="seg"><button data-a="tourMat" data-n="1" aria-pressed="${V.p.jd.mat !== false}">Jaz</button><button data-a="tourMat" data-n="0" aria-pressed="${V.p.jd.mat === false}">Stranka</button></div></div>` : ''}${ex.id ? `<label class="mera"><span class="lab">Dodaj: ${esc(ex.n)}<small>${eur(ex.p)} na ${esc(ex.u)}</small></span><input class="sw" type="checkbox" data-a="tourEx" ${V.p.extra.has(ex.id) ? 'checked' : ''}></label>` : ''}</section><section class="card"><div class="tot" id="tl"></div><p id="td" role="status" style="font-weight:600"></p></section></div>`; }
    const { T, q } = tourQ(); return `<p>Tako ga dobi stranka: ${S.set.logo ? 's tvojim logotipom' : 's tvojim logotipom, ko ga dodaš'}. Pošlješ ga po e-pošti ali WhatsAppu ali ga natisneš.</p><div class="seg">${Object.entries(TPL).map(([k, nm]) => `<button data-a="tourTpl" data-k="${k}" aria-pressed="${T.set.tpl === k}">${nm}</button>`).join('')}</div><div class="doc on">${layout(T, q, [], false).map((p, i) => `<div class="sheet">${toSvg(p, `Vzorčni predračun, stran ${i + 1}`)}</div>`).join('')}</div>
      <section class="opom"><b>Naslednjič še hitreje</b><ul><li>Vpiši svoje cene. To narediš enkrat.</li><li>Podoben predračun kopiraš z enim dotikom.</li><li>Pogosta dela shraniš kot predlogo.</li></ul></section>`;
  },
  help() {
    nav(1); $('#bar').innerHTML = ''; head('Navodila', 'helpBack');
    return `${helpBtn()}${HELP.map(([t, x, a, l]) => `<details class="card"><summary>${t}</summary><div class="col"><p>${x}</p>${a ? `<div><button class="sec" data-a="helpGo" data-k="${a}">${l}</button></div>` : ''}</div></details>`).join('')}`;
  }
};
const TOUR_A = {
  tour: () => go('tour', { step: 1, from: V.v }), help: () => go('help'), helpBack: () => go(S.trades.length ? 'home' : 'start'),
  helpGo: e => { const k = e.dataset.k; if (!S.trades.length) return go('start'); A[k] ? A[k]() : go(k); },
  tourGo: st => { const { k, p, adj, typed, was, tpl, from, mode, ex, oks } = V; clearTimeout(tourT); go('tour', { step: st, k, p, adj, typed, was, tpl, from, mode, ex, oks }); },
  tourNext: () => { if (V.step === 1) V.typed = SAY[V.k].length; buzz(8); A.tourGo(V.step + 1); },
  tourBack: () => V.step > 1 ? A.tourGo(V.step - 1) : A.tourEnd(),
  tourK: e => { const x = $('.chips').scrollLeft, from = V.from, mode = V.mode; clearTimeout(tourT); V = { v: 'tour', step: 1, k: e.dataset.k, from, mode }; keep(); $('.chips').scrollLeft = x; },
  tourMode: e => { const x = $('.chips').scrollLeft; clearTimeout(tourT); V.mode = e.dataset.k; V.typed = 0; keep(); $('.chips').scrollLeft = x; }, tourOk: e => { const o = V.oks ||= {}; o[e.dataset.n] = !o[e.dataset.n]; buzz(8); e.setAttribute('aria-pressed', o[e.dataset.n]); },
  tourEx: () => { const x = V.p.extra, i = V.ex.id; x.has(i) ? x.delete(i) : x.set(i, 1); tourLive(); },
  tourAdj: e => { const a = V.adj, v = r2(a.get() + a.st * +e.dataset.n); if (v < a.st) return; a.set(v); buzz(8); tourLive(); },
  tourMat: e => { V.p.jd.mat = e.dataset.n === '1'; keep(); }, tourTpl: e => { V.tpl = e.dataset.k; keep(); },
  tourPdf: async () => { const { T, q } = tourQ(); try { if (await saveFile(makePdf(T, q, [], false), EN ? 'Sample_quote.pdf' : 'Vzorcni_predracun.pdf')) toast('Vzorčni PDF je shranjen.'); } catch (e) { console.error(e); toast('PDF ni uspel.'); } },
  tourSeen: () => { clearTimeout(tourT); if (!S.set.tour) { S.set.tour = true; save(); } },
  tourEnd: () => { const f = V.from; A.tourSeen(); go(S.trades.length ? (f === 'help' || f === 'set' ? f : 'home') : 'start'); },
  tourDo: () => { const k = V.k; A.tourSeen(); if (!S.trades.length) { S.pick = [k]; return go('start'); } go('home'); }
};
