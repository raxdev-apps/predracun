/* Vnaprej pripravljen predračun: doma vse vpišeš, na objektu samo preveriš, popraviš, dodaš in zaključiš.
   q.ready = { on: datum ali '', was: znesek ob pripravi }, q.ok = { oznaka dela: 1 } */
const readyL = () => S.quotes.filter(q => q.ready).sort((a, b) => (a.ready.on || '9').localeCompare(b.ready.on || '9'));
const readyDay = d => { if (!d) return 'brez datuma'; const n = -daysAgo(d); return n === 0 ? 'danes' : n === 1 ? 'jutri' : fdate(d); };
const readyHtml = () => { const l = readyL(); return l.length ? `<section class="opom rdy"><b>Pripravljeno za na objekt</b>${l.slice(0, 5).map(q => `<div class="wait"><button class="m" data-a="open" data-id="${q.id}"><b>${esc(q.client.name || q.no)}</b><span>${readyDay(q.ready.on)} · ${esc(q.groups[0]?.name || q.no)} · ${eur(totals(q).all)}</span></button><button class="go" data-a="check" data-id="${q.id}">Preveri</button></div>`).join('')}</section>` : ''; };
const backTo = q => go(q.ready ? 'check' : 'quote', { id: q.id });
const okAll = q => q.groups.every(g => q.ok?.[g.id]);
/* Vrstice z merami enega dela. Vse se popravi kar tu, brez odpiranja drugega zaslona. */
function checkRows(g) {
  const j = JB(g.jd.job), v = values(j, g.jd), F = (k, l, u, val, x = '') => `<label class="f"><span>${l} <span class="mut">${u}</span></span><input inputmode="decimal" autocomplete="off" data-ck="${g.id}" data-k="${k}" ${x} value="${esc(nv(val))}"></label>`;
  const rooms = (g.jd.rooms || []).filter((r, i) => i || num(r.d) || num(r.s)).map((r, i) => `<div class="${j.room === 'tla' ? 'g2' : 'g3'} big">${[['d', 'Dolžina'], ['s', 'Širina'], ...(j.room === 'tla' ? [] : [['v', 'Višina']])].map(([k, l]) => F(k, l, 'm', r[k], `data-r="${i}"`)).join('')}</div>`).join('');
  const f = j.in.filter(i => (i.t === 'm' || i.t === 'n') && i.u !== '%' && (v[i.k] > 0 || !i.from)), b = j.in.filter(i => i.t === 'b');
  return `${rooms}${f.length ? `<div class="g2 big">${f.map(i => F(i.k, i.l, i.u, raw(v[i.k]) || '0')).join('')}</div>` : ''}${b.map(i => `<label class="mera"><span class="lab">${i.l}</span><input class="sw" type="checkbox" data-ck="${g.id}" data-k="${i.k}" ${v[i.k] ? 'checked' : ''}></label>`).join('')}`;
}
const checkLines = g => ['m', 'd'].map(t => { const l = g.lines.filter(x => x.t === t); return l.length ? `<details class="sub-d" data-d="${g.id + t}" ${V.open?.[g.id + t] ? 'open' : ''}><summary><span class="row"><span class="tag ${t}"></span>${t === 'm' ? 'Material' : 'Delo'} · ${l.length}</span><b class="num">${eur(r2(l.reduce((a, x) => a + lineNet(x), 0)))}</b></summary><div class="list">${l.map(x => `<button data-a="line" data-id="${x.id}">${thumb(x)}<span class="m"><b>${esc(x.n)}</b><span>${qty(x.q)} ${esc(x.u)} × ${eur(x.p)}</span></span><span class="num">${money(lineNet(x))}</span></button>`).join('')}</div></details>` : ''; }).join('');
function checkBar() { const q = Q(); if (V.v !== 'check' || !q) return; const t = totals(q), d = r2(t.all - (q.ready?.was ?? t.all)); $('#bar').innerHTML = `<div><span class="sum"><b>${eur(t.all)}</b><span>${d ? `${euro((d > 0 ? '+' : '−') + money(Math.abs(d)))} glede na pripravo` : 'enako kot ob pripravi'}</span></span><button class="go" data-a="checkDone" ${q.lines.length ? '' : 'disabled'}>${ic(I.doc)}Zaključi PDF</button></div>`; }
const checkView = {
  check() {
    const q = Q(); if (!q) { V = { v: 'home' }; return views.home(); } nav(0); head('Preveri na objektu', 'qBack', `<button data-a="toQuote" style="width:auto;padding:0 14px;font-weight:600">Uredi vse</button>`); setTimeout(checkBar);
    const gs = groups(q); for (const g of q.groups) if (!gs.some(x => x.id === g.id)) gs.push({ id: g.id, name: g.name, lines: [], sum: 0 }); const c = q.client, n = q.groups.length, k = q.groups.filter(g => q.ok?.[g.id]).length;
    return `<section class="card"><div class="row sp" style="flex-wrap:nowrap"><div><h2>${esc(c.name || 'Brez stranke')}</h2><span class="mut">${esc([c.addr, q.ready ? readyDay(q.ready.on) : ''].filter(Boolean).join(' · '))}</span></div>${c.phone ? `<a class="sec" style="padding:0 16px" href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ''))}">Pokliči</a>` : ''}</div><p class="mut">Preveri vsako delo. Kar drži, potrdi. Kar ne, popravi in znesek se preračuna sam.${n > 1 ? ` Potrjeno: ${k} od ${n}.` : ''}</p></section>
    ${gs.map(g => { const G = q.groups.find(x => x.id === g.id), ok = q.ok?.[g.id]; return `<section class="card ck ${ok ? 'ok' : ''}"><div class="row sp" style="flex-wrap:nowrap"><div><h2>${esc(g.name)}</h2><b class="num" id="cs-${g.id}">${eur(g.sum)}</b></div>${G ? `<button class="${ok ? 'sec' : 'go'}" data-a="ckOk" data-g="${g.id}" aria-pressed="${!!ok}">${ok ? '✓ Drži' : 'Drži'}</button>` : ''}</div>${G?.jd && !ok ? checkRows(G) : G?.jd ? `<p class="mut">${esc(measuresText(G))}</p>` : ''}<div id="cl-${g.id}">${checkLines(g)}</div></section>`; }).join('')}
    <div class="row"><button class="sec grow" data-a="addLine">${ic(I.plus)}Postavka</button><button class="sec grow" data-a="addJob">${ic(I.plus)}Še delo</button><button class="sec grow" data-a="cam">${ic(I.cam)}Slikaj</button></div>${photosHtml(q.photos)}`;
  }
};
const checkInput = t => {
  const q = Q(), g = q.groups.find(x => x.id === t.dataset.ck), k = t.dataset.k; if (!g?.jd) return;
  if (t.dataset.r) { const rs = g.jd.rooms.filter((r, i) => i || num(r.d) || num(r.s)); if (rs[t.dataset.r]) rs[t.dataset.r][k] = t.value || '0'; } else if (t.type === 'checkbox') g.jd.vals[k] = t.checked; else g.jd.vals[k] = t.value;
  rebuild(S, q, g); save(); const v = values(JB(g.jd.job), g.jd), G = groups(q).find(x => x.id === g.id) || { id: g.id, lines: [], sum: 0 };
  document.querySelectorAll(`[data-ck="${g.id}"]`).forEach(e => { if (e !== t && !e.dataset.r && e.type !== 'checkbox') e.value = raw(v[e.dataset.k]) || '0'; }); $('#cs-' + g.id).textContent = eur(G.sum); $('#cl-' + g.id).innerHTML = checkLines(G); checkBar();
};
document.addEventListener('toggle', e => { const d = e.target.dataset?.d; if (d && V.v === 'check') (V.open ||= {})[d] = e.target.open; }, true);
const CHECK_A = {
  ready: () => { const q = Q(); sheet(`<form id="frd"><h2>Pripravi vnaprej</h2><p>Predračun počaka na začetnem zaslonu. Na objektu samo preveriš mere, popraviš, kar je drugače, in zaključiš PDF. Deluje tudi brez interneta.</p><label class="f">Kdaj greš na objekt? <input id="rd-on" type="date" value="${esc(q.ready?.on || '')}"></label><button class="go">Shrani za na objekt</button>${q.ready ? '<button type="button" class="txt" data-a="readyOff">Odstrani s seznama</button>' : ''}</form>`); $('#frd').onsubmit = e => { e.preventDefault(); q.ready = { on: $('#rd-on').value, was: totals(q).all }; q.ok = {}; rememberClient(q.client); flush(); closeSheet(); go('home'); toast('Pripravljeno. Na objektu tapni »Preveri«.'); }; },
  readyOff: () => { const q = Q(); delete q.ready; delete q.ok; save(); closeSheet(); go('quote', { id: q.id }); },
  check: async e => { const q = S.quotes.find(x => x.id === e.dataset.id); await loadPh(q.photos); go('check', { id: q.id }); },
  ckOk: e => { const q = Q(), i = e.dataset.g; q.ok ||= {}; q.ok[i] ? delete q.ok[i] : q.ok[i] = 1; buzz(12); save(); keep(); },
  checkDone: () => { const q = Q(), fin = () => { rememberClient(q.client); delete q.ready; delete q.ok; save(); go('view', { id: q.id }); toast('Preverjeno. Predračun je pripravljen za pošiljanje.'); }; okAll(q) ? fin() : ask('Je vse preverjeno?', 'Nekaterih del še nisi potrdil. PDF lahko vseeno zaključiš.', 'Zaključi', fin); }
};
