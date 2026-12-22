/*! © 2026 RAXDEV */
/* »Kopalnica dva cela štiri krat dva, brez ploščic, stranka Ana Novak« -> izpolnjen obrazec. Brez strežnika in AI. */
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const NW = { nic: 0, en: 1, ena: 1, eno: 1, dva: 2, dve: 2, tri: 3, stiri: 4, pet: 5, sest: 6, sedem: 7, osem: 8, devet: 9, deset: 10, enajst: 11, dvanajst: 12, trinajst: 13, stirinajst: 14, petnajst: 15, sestnajst: 16, sedemnajst: 17, osemnajst: 18, devetnajst: 19, dvajset: 20, trideset: 30, stirideset: 40, petdeset: 50, sestdeset: 60, sedemdeset: 70, osemdeset: 80, devetdeset: 90, sto: 100, dvesto: 200, tristo: 300, stiristo: 400, petsto: 500 };
for (const [a, x] of [['ena', 1], ['dva', 2], ['tri', 3], ['stiri', 4], ['pet', 5], ['sest', 6], ['sedem', 7], ['osem', 8], ['devet', 9]]) for (const t of ['dvajset', 'trideset', 'stirideset', 'petdeset', 'sestdeset', 'sedemdeset', 'osemdeset', 'devetdeset']) NW[a + 'in' + t] = NW[t] + x;
if (EN) Object.assign(NW, NWE);
function numbers(s) {
  let w = plain(s).replace(/\btal(a|eh|mi)?\b/g, 'tla').replace(/\be[- ]kol/g, 'ekol').replace(/(\d)[.,](\d)/g, '$1.$2').replace(/([x×*])/g, ' krat ').replace(/(\d)(m2|m²|m|km|kw|cm|h|kos)\b/g, '$1 $2').replace(/m²/g, 'm2').replace(/([,;:!?]|\.(?!\d))/g, ' , ').split(/\s+/).filter(Boolean).map(x => x in NW ? NW[x] : /^\d+(\.\d+)?$/.test(x) ? +x : x), o = [];
  for (let i = 0; i < w.length; i++) {
    let x = w[i]; if (typeof x === 'number') {
      if (x >= 100 && x % 100 === 0 && typeof w[i + 1] === 'number' && w[i + 1] < 100 && !Number.isInteger(w[i + 1]) === false) { x += w[++i]; }
      if (['cela', 'celih', 'celi', 'cele', 'vejica', 'pika', 'point'].includes(w[i + 1]) && typeof w[i + 2] === 'number') { x = +(x + '.' + w[i + 2]); i += 2; } else if (w[i + 1] === 'in' && w[i + 2] === 'pol') { x += .5; i += 2; } else if (w[i + 2] === 'in' && w[i + 3] === 'pol') { x += .5; w.splice(i + 2, 2); }
    } else if (x === 'pol' && typeof w[i + 1] !== 'number') x = 'pol'; o.push(x);
  } return o;
}
const KW = { kopalnica: 'kopalnic', plo_tla: 'talne ploscic keramik hodnik', plo_kuh: 'kuhinjsk oblog', terasa: 'teras balkon', stopnice: 'stopnic', soba: 'belj pleska barva sob', stanovanje: 'belj stanovanj', glajenje: 'glaj kita', plesen: 'plesen plesni', sp_strop: 'spusc strop', pred_stena: 'predeln knauf', mansarda: 'mansard podstres', el_soba: 'elektr instalac vticnic', el_ev: 'polnilnic', el_pv: 'soncn elektrarn fotovolt', v_wcz: 'wc skoljk kotlicek', v_boj: 'bojler', v_int: 'intervenc zamas pusca odtok', h_kl: 'klim montaz', h_ser: 'klim servis', h_tc: 'toplotn crpalk', h_rad: 'radiator', h_talno: 'talno gretj ogrevanj', laminat: 'laminat vinil', par_lep: 'parket', par_brus: 'parket brus obnov lakir', vrata: 'vrat', okna: 'okn', fasada: 'fasad', omet: 'omet', estrih: 'estrih', tlakovci: 'tlak dvoris', streha: 'streh kritin', zlebovi: 'zleb', servis: 'mali servis olj', gume: 'gum premontaz', kosnja: 'kosnj kosi trav', ziva: 'ziv mej', trata: 'trat', selitev: 'selit', izkop: 'izkop', jarek: 'jarek drenaz', rolete: 'rolet zaluzij', tenda: 'tend markiz', komarniki: 'komarnik', omara: 'omar', kuh_meri: 'kuhinj meri', kuhinja: 'kuhinj montaz', kolo_flota: 'izposoj koles', kolo_vel: 'veliki servis koles', kov_ograja: 'kovinsk ograj', kljuc: 'kljucavnic cilind', kolo_mali: 'kolo servis koles', fotka: 'fotograf porok', catering: 'pogostit catering', splet: 'spletn stran', logotip: 'logotip', les: 'lazur opaz napusc', obloga: 'stensk oblog', el_stan: 'prenov elektr', el_omara: 'razdeln omaric', el_luci: 'luci svetil stikal', v_kop: 'vodovod napeljav', v_arm: 'umivalnik armatur pip', zid: 'zidan zida', rusenje: 'rusen podr', str_popr: 'popravil streh zateka', zleb_cist: 'ciscen zleb', vservis: 'veliki servis filtr', zavore: 'zavor avto', a_teren: 'akumulator', a_klima: 'polnjen klim', drevo: 'dreves obrez podir', ograja: 'paneln ograj', hisnik: 'hisnis', c_stan: 'ciscen stanovanj', c_gradb: 'ciscen gradn', c_globin: 'globinsk sedezn', c_okna: 'ciscen okn', rol_popr: 'popravil rolet', nadstresek: 'nadstres', dvorvrata: 'dvoriscn vrat', police: 'polic', les_stop: 'lesen stopnic', prevoz: 'prevoz kombi', odvozi: 'praznjen odvoz', planiranje: 'planiran', aparat: 'pralni pomivaln aparat popravil', apar_prik: 'priklop aparat', kolo_guma: 'plasc zracnic', kolo_skoda: 'skod kolo', glasba: 'dj bend glasb', letak: 'letak katalog' };
const TOG = { trg: ['trgovin'], demo: ['demont', 'odstran', 'star'], velike: ['velik format', 'velikega format'], kit: ['glaj', 'kitan'], izol: ['izolacij'], vlaga: ['vlaz', 'vlag'], dv: ['dvojn'], izr: ['izravn'], imp: ['impregn'], belj: ['belj'], oder: ['oder', 'odra'], mot: ['motor'], hr: ['hranilnik'], kanal: ['kanal'], disk: ['disk'], diag: ['diagnost'], pak: ['pakir'], od: ['odvoz'], cink: ['cinkan'], e: ['e kol', 'ekol', 'elektricn'], plo: ['ploscic'], opr: ['oprem', 'naprav'], obl: ['oblog', 'laminat', 'parket'], dob: ['vrat', 'okn', 'polnilnic'] };
const stems = s => plain(s).replace(/\be[- ]kol/g, 'ekol').split(/[^a-z0-9]+/).filter(x => x.length > 2 && !['dobavim', 'jaz', 'tudi', 'novo', 'nove', 'nov', 'stevilo', 'povprecna', 'predvidene', 'stevilo', 'the', 'and', 'with', 'number', 'average', 'supply', 'estimated', 'quantity', 'for', 'per', 'two', 'from'].includes(x)).map(x => x.slice(0, Math.max(3, Math.min(5, x.length - 1))));

const labS = l => { if (!EN) return stems(l); const t = X(l).toLowerCase(); return [...stems(t), ...Object.keys(LX).filter(k => t.includes(k)).map(k => LX[k])]; };
/* Narekovanje: mojster govori, program samo posluša. Besedilo se razreže na stavke, poznejši popravi prejšnjega.
   Vrne dela z merami, dodatke, izpuščene postavke, cene, stranko, popust, DDV, veljavnost in opombo. */
const DIMS = [['d', ['dolzin', 'dolg'], 'Dolžina'], ['s', ['sirin', 'sirok'], 'Širina'], ['v', ['visin', 'visok'], 'Višina'], ['o', ['odprtin'], 'Odprtine']];
const comma = x => String(r2(x)).replace('.', DP);
const cap = s => s.trim().replace(/(^|\s)(\S)/g, (a, b, c) => b + c.toUpperCase());
const wordsOf = t => (' ' + plain(t).replace(/[^a-z0-9]+/g, ' ') + ' ');
function rankJobs(S, text) {
  const pl = wordsOf(text), has = k => pl.includes(' ' + k);
  return JOBS.map(j => { let p = 0; for (const k of ((EN ? KWE : KW)[j.id] || '').split(' ')) if (k && has(k)) p += 4; for (const k of stems(X(EN ? JN[j.id] : j.n))) if (has(k)) p += 2; for (const k of stems(X(j.s))) if (has(k)) p += .5; if (p && S.trades.includes(j.t)) p += 1.5; if (p) p += Math.min(1, (S.use[j.id] || 0) * .1) + (S.fav?.[j.id] ? 1 : 0); return { j, p }; }).filter(x => x.p >= 3).sort((a, b) => b.p - a.p);
}
/* Najbližja postavka: najprej iz dela, nato predlogi, poklic in ves cenik */
function findItem(S, job, text, only) {
  const ws = wordsOf(text).split(' ').filter(x => x.length > 2 && !/^(dodaj|dodatn\w*|se|plus|zraven|brez|evr\w*|eur|cen[aeo]|stane\w*|naj|bodo|ur[aei]?|kos\w{0,2}|metr\w*|kvadrat\w*|odstrani\w*|izpusti\w*|z?brisi|tudi|za|po)$/.test(x)); if (!ws.length) return null;
  const tier = new Map(); for (const [i] of job.l) tier.set(i, 3); if (!only) { for (const [i] of job.r) tier.set(i, 2.5); for (const j of JOBS) if (j.t === job.t) for (const [i] of [...j.l, ...j.r]) if (!tier.has(i)) tier.set(i, 1.5); for (const i of Object.keys(S.own)) tier.set(i, 2); }
  let best = null, bp = 0; for (const [id, b] of tier) { const it = item(S, id); if (!it) continue; const st = stems(X(it.n)); let hit = 0; ws.forEach(x => { const n = st.findIndex(k => x.startsWith(k)); if (n >= 0) hit += n === 0 ? 3 : n === 1 ? 2 : 1; }); if ((hit >= 2 || (hit && b >= 2.5)) && hit * 2 + b > bp) { bp = hit * 2 + b; best = it; } }
  return best;
}
/* En stavek pri znanem delu */
function clause(S, p, text) {
  const { job, jd } = p, w = numbers(text), used = new Set(), lab = new Set(), pl = wordsOf(text), set = (k, label, val, u) => { p.hit.set(k, [label, val, u]); p.last = k; };
  const isN = n => typeof w[n] === 'number', side = (n, ks) => { for (let k = 1; k <= 3; k++) { const x = w[n - k]; if (x === undefined || x === ',' || typeof x === 'number') break; if (!lab.has(n - k) && ks.some(s => x.startsWith(s))) return [k, n - k]; } for (let k = 1; k <= 3; k++) { const x = w[n + k]; if (x === undefined || x === ',' || typeof x === 'number') break; if (!lab.has(n + k) && ks.some(s => x.startsWith(s))) return [k + .5, n + k]; } return null; };
  const room = () => { if (/ (se en|nov|drugi|tretji|cetrti|naslednji) prostor/.test(pl) || !jd.rooms.length) { if (!jd.rooms.length || jd.rooms.at(-1).d) jd.rooms.push({ d: '', s: '', v: jd.rooms[0]?.v ?? (job.room === 'tla' ? '' : raw(2.5)), o: job.room === 'tla' ? '' : '2' }); } return jd.rooms.at(-1); };
  const nr = () => jd.rooms.length > 1 ? jd.rooms.length + '. prostor' : 'Prostor', showRoom = r => { if (r.d || r.s) set('room' + jd.rooms.length, nr(), `${r.d || '–'} × ${r.s || '–'}${job.room !== 'tla' && r.v ? ' × ' + r.v : ''}`, 'm'); };
  // A krat B (krat C)
  for (let first = true, i; (i = w.findIndex((x, n) => isN(n) && !used.has(n) && ['krat', 'na'].includes(w[n + 1]) && isN(n + 2))) >= 0; first = false) {
    const a = w[i], b = w[i + 2], c = ['krat', 'na'].includes(w[i + 3]) && isN(i + 4) ? w[i + 4] : 0; [i, i + 2, c ? i + 4 : i].forEach(n => used.add(n));
    const own = EN ? stems(JN[job.id]) : [], near = job.in.find(x => x.t === 'm' && x.u === 'm²' && !own.some(k => labS(x.l).includes(k)) && side(i, labS(x.l))), m2 = near || (!job.room && job.in.find(x => x.t === 'm' && x.u === 'm²')), ms = job.in.filter(x => ['m', 'n'].includes(x.t) && x.u === 'm');
    if (job.room && !near) { if (!first) jd.rooms.push({ d: '', s: '', v: jd.rooms[0].v, o: jd.rooms[0].o }); const r = first ? room() : jd.rooms.at(-1); r.d = comma(a); r.s = comma(b); if (c && job.room !== 'tla') r.v = comma(c); showRoom(r); }
    else if (m2) { jd.vals[m2.k] = comma(a * b); set(m2.k, m2.l, comma(a * b), 'm²'); }
    else ms.slice(0, 2).forEach((x, n) => { jd.vals[x.k] = comma([a, b][n]); set(x.k, x.l, comma([a, b][n]), 'm'); });
  }
  // ali oznake stojijo za številkami (»8 vtičnic 2 stikali«) ali pred njimi (»okna 12 kvadratov«)
  const lastN = w.findLastIndex(x => typeof x === 'number'), after1 = job.in.some(q => ['m', 'n'].includes(q.t) && side(lastN, labS(q.l))?.[1] > lastN);
  w.forEach((x, n) => {
    if (!isN(n) || used.has(n)) return; const nx = String(w[n + 1] || '');
    if (/^(proc|odst)/.test(nx) || /^(evr|eur)/.test(nx) || /^(dni|dan)/.test(nx)) return;
    if (/^(km|kilomet)/.test(nx) && !job.in.some(k => k.u === 'km')) { jd.km = comma(x); used.add(n); set('km', 'Prevoz', comma(x), 'km'); return; }
    if (job.room) { let b = null; for (const [k, ks] of DIMS) { if (job.room === 'tla' && (k === 'v' || k === 'o')) continue; const s = side(n, ks); if (s && (!b || s[0] < b[0])) b = [s[0], s[1], k]; } if (b && !job.in.some(q => q.t !== 'b' && q.t !== 'c' && side(n, labS(q.l))?.[0] < b[0])) { const r = room(); r[b[2]] = comma(x); lab.add(b[1]); used.add(n); showRoom(r); if (b[2] === 'o') set('o', 'Odprtine', comma(x), 'm²'); return; } }
    const un = /^(kvadr|m2)/.test(nx) ? 'm²' : /^(met|m$)/.test(nx) ? 'm' : /^(ur|h$)/.test(nx) ? 'h' : /^(kw|kilovat)/.test(nx) ? 'kW' : /^(cm|centim)/.test(nx) ? 'cm' : /^(ose|gost|ljud)/.test(nx) ? 'oseb' : /^(km|kilomet)/.test(nx) ? 'km' : '';
    let best = null, bd = null; for (const q of job.in) { if (!['m', 'n'].includes(q.t) || (un && un !== 'oseb' && q.u !== un)) continue; const s = side(n, labS(q.l)); if (s && s[1] > n && !after1 && isN(s[1] + 1)) continue; if (s && (!bd || s[0] < bd[0])) { bd = s; best = q; } }
    const free = q => !p.hit.has(q.k); if (!best && un) best = job.in.find(q => ['m', 'n'].includes(q.t) && q.u === un && free(q)) || (un === 'm²' && job.in.find(q => q.t === 'm' && q.u === un)); if (!best && !un && w.length > 1 && typeof w[n + 1] === 'string' && w[n + 1] !== ',') best = job.in.find(q => q.t === 'n' && q.u === 'kos' && free(q));
    if (!best && p.fixNext && p.last && w.filter(z => typeof z === 'string' && z !== ',' && !['ne', 'pardon', 'popravek', 'ampak', 'v', 'bistvu', 'je', 'metrov', 'metra', 'metre'].includes(z)).length === 0) { const m = p.last; if (job.in.some(q => q.k === m)) best = job.in.find(q => q.k === m); }
    if (best) { jd.vals[best.k] = comma(x); if (bd) lab.add(bd[1]); used.add(n); set(best.k, best.l, comma(x), best.u); }
  });
  const no = / (brez|ne|odstrani|izpusti|brisi|zbrisi) /.exec(pl), after = no ? pl.slice(no.index) : ''; let done = false;
  const known = x => job.in.some(q => q.t === 'b' && ((EN ? TOGE : TOG)[q.k] || labS(q.l)).some(k => x.startsWith(plain(k).split(' ')[0])));
  const negAt = (t, at) => { const a = t.trim().split(' '), i = a.findIndex(x => (' ' + x).startsWith(at.split(' ').slice(0, 2).join(' '))); return i === 1 || (i === 2 && !known(a[1])); };
  for (const q of job.in) if (q.t === 'b') {
    const ks = (EN ? TOGE : TOG)[q.k] || labS(q.l), own = ['plo', 'opr', 'obl', 'dob'].includes(q.k), dem = q.k === 'demo';
    for (const k of ks) { const at = wordsOf(k).trimEnd(); if (!pl.includes(at)) continue; const neg = no && no[1] !== 'odstrani' && after.includes(at) && negAt(after, at); if (neg) { jd.vals[q.k] = false; set(q.k, q.l, 'ne', ''); done = true; break; } if (own && !/ (moj|dobavim|vkljuc|kupim|prinesem|z nov|s nov)/.test(pl)) continue; if (own && / (demont|odstran|star)/.test(pl)) continue; if (dem && k === 'star' && !/ star\w* (plosc|oblog|bar|kopal|oprem|vrat|okn|kritin|bojler|klim|radiat|parket|lamin)/.test(pl) && !/ (demont|odstran)/.test(pl)) continue; jd.vals[q.k] = true; set(q.k, q.l, 'da', ''); break; }
  } else if (q.t === 'c') q.o.forEach((o, n) => { if (stems(X(o)).some(k => pl.includes(' ' + k))) { jd.vals[q.k] = n; set(q.k, q.l, o, ''); } });
  if (/ brez material/.test(pl) || / material\w* (dobavi |kupi|ima|prinese) stranka/.test(pl)) { jd.mat = false; set('mat', 'Material', 'ne', ''); return; } if (/ (z|vkljucno z) material/.test(pl)) { jd.mat = true; set('mat', 'Material', 'da', ''); }
  if (no && !done && no[1] !== 'ne') { const it = findItem(S, job, after, true); if (it && !(no[1] === 'odstrani' && / star/.test(pl))) { p.rm.add(it.id); set('x' + it.id, it.n, 'izpuščeno', ''); } }
}
function parseDictation(S, text) {
  const out = { parts: [], client: {}, note: '' }, start = t => { const p = { text: '', cl: [], job: null, jd: null, hit: new Map(), rm: new Set(), extra: new Map(), price: new Map(), forced: t }; out.parts.push(p); return p; };
  let cur = start(''), src = String(EN ? enNorm(text) : text).replace(/\s+/g, ' ').trim();
  // podatki stranke in opomba se izločijo, preden se iščejo mere
  const take = (re, f) => { src = src.replace(re, (...m) => { f(m); return ' . '; }); };
  take(/\bopomba:?\s+([^.;]+)/gi, m => { out.note += (out.note ? ' ' : '') + m[1].trim().replace(/^./, c => c.toUpperCase()) + '.'; });
  take(/\b(?:telefon|telefonska(?: številka)?|gsm|številka)\s*(?:je\s*)?(\+?\d[\d\s/-]{6,16}\d)/gi, m => { out.client.phone = m[1].replace(/[/-]/g, ' ').replace(/\s+/g, ' ').trim(); });
  take(/\b(?:e-?mail|mail|e-?pošta|elektronska pošta)\s*(?:je\s*)?([\wčšž.\s-]+?\s*(?:@|afna)\s*[\w-]+(?:\s*(?:\.|pika)\s*[a-z]{2,10})+)/gi, m => { out.client.email = m[1].toLowerCase().replace(/\s*afna\s*/g, '@').replace(/\s*pika\s*/g, '.').replace(/\s+/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); });
  take(/\bnaslov\s*(?:je\s*)?([A-ZČŠŽa-zčšž][^.;]*?\d+\s?[a-z]?(?:\s*,\s*\d{4}\s+[^\s,.;]+(?:\s+[A-ZČŠŽ][^\s,.;]+)?|\s*,?\s+(?:v\s+)?[A-ZČŠŽ][^\s,.;\d]+)?)(?=\s*(?:[,.;]|$)|\s(?:stranka|telefon|mail|popust|dodaj|naslednje|pripravi|konec)\b)/g, m => { out.client.addr = m[1].trim().replace(/\s+v\s+/, ', ').replace(/^./, c => c.toUpperCase()); });
  take(/\b(?:stranka|naročnik|naročnica|za gospoda|za gospo|gospa|gospod|podjetje)\s+(?:je\s+)?([^,.;\d]{2,50}?)(?=\s*(?:[,.;\d]|$|\s(?:telefon|gsm|naslov|mail|e-?pošta|popust|ddv|velja|opomba|dodaj|brez|naslednje|novo|še|odstranim|višina|širina|dolžina|krat|konec|pripravi)(?=\s|$)))/gi, m => { out.client.name = cap(m[1]); });
  take(/\bpopust\w*\s*(?:je\s*)?(\S+(?:\s+cel\S*\s+\S+)?)\s*(?:%|procent\w*|odstotk\w*)?/gi, m => { const n = numbers(m[1])[0]; if (typeof n === 'number') out.disc = Math.min(100, n); });
  take(/\b(?:ddv|davek)\s*(?:je\s*|po\s*)?(obrnjen\w*|22|dvaindvajset|dvajset dva|9[.,]5|devet cel\S* pet|devet in pol)\s*(?:%|procent\w*|odstotk\w*)?/gi, m => { out.vat = /^obr/i.test(m[1]) ? 'r' : /^(22|dva)/i.test(m[1]) ? 'b' : 'a'; });
  take(/\bobrnjena davčna[^,.;]*/gi, () => { out.vat = 'r'; });
  take(/\bvelja(?:vnost)?\s*(\S+)\s*dni\b/gi, m => { const n = numbers(m[1])[0]; if (n > 0) out.days = n; });
  // brez premorov brskalnik ločil ne vpiše, zato ključne besede same začnejo nov stavek
  src = src.replace(/\s+(?=(?:dodaj|brez|naslednje delo|še eno delo|novo delo|pripravi (?:predračun|pdf))(?:\s|$))/gi, ' . ').replace(/\b(evrov|evre|evra|evri|procentov|odstotkov)\b\s+(?=\S)/gi, '$1 . ').replace(/\s+(?=(?:konec|končaj|to je vse)\s*[.!]?\s*$)/i, ' . ');
  const cls = src.split(/(?:,(?!\d)|(?<!\d),|[.;!?](?!\d)|(?<!\d)[.;!?]|\n)+/).map(x => x.trim()).filter(Boolean), end = /^(konec|končaj|to je vse|to je to|pripravi (predračun|pdf))$/i;
  for (let c of cls) {
    if (end.test(c)) { out.end = true; continue; }
    const m = c.match(/^(?:in\s+)?(?:(?:zdaj|potem|nato)\s+)?(?:še eno|naslednje|novo|drugo|tretje) delo\b:?\s*(.*)$/i); if (m) { if (cur.cl.length) cur = start(1); c = m[1]; if (!c) continue; }
    else { const a = c.match(/^(?:in\s+)?(?:potem|nato|poleg tega|dodaj|zraven)\s+(?:še\s+|tudi\s+)*(.+)$/i); if (a && cur.cl.some(t => numbers(t).some(x => typeof x === 'number'))) { const r = rankJobs(S, a[1])[0], was = rankJobs(S, cur.text)[0]; if (r && r.p >= 7 && r.j !== was?.j && numbers(a[1]).some((x, n, w) => typeof x === 'number' && /^(krat|kvadr|m2|met)/.test(String(w[n + 1] || '')))) { cur = start(1); c = a[1]; } } }
    cur.cl.push(c); if (!/^(dodaj|brez|odstrani|izpusti)\b/i.test(c) || !cur.cl.slice(0, -1).some(t => numbers(t).some(x => typeof x === 'number'))) cur.text += ' ' + c;
  }
  out.parts = out.parts.filter(p => p.cl.length);
  for (const p of out.parts) {
    const r = rankJobs(S, p.text); p.alts = r.slice(0, 4).map(x => x.j); p.job = p.alts[0]; if (!p.job) continue; setJob(S, p, p.job);
  }
  return out;
}
/* Delo lahko mojster zamenja z dotikom, zato se stavki preberejo na novo */
function setJob(S, p, job) {
  const l = S.last[job.id] || {}; p.job = job; p.hit = new Map(); p.rm = new Set(); p.extra = new Map(); p.price = new Map(); p.last = null; p.fixNext = false;
  p.jd = { job: job.id, rooms: job.room ? [{ d: '', s: '', v: job.room === 'tla' ? '' : raw(2.5), o: job.room === 'tla' ? '' : '2' }] : [], vals: { ...(l.vals || {}) }, mat: l.mat ?? S.matDef, km: '' };
  for (const c of p.cl) {
    const pl = wordsOf(c), w = numbers(c);
    if (/ (evr|eur)/.test(pl) || /€/.test(c)) { const n = w.findIndex((x, k) => typeof x === 'number' && (/^(evr|eur|€)/.test(String(w[k + 1] || '')))), v = n >= 0 ? w[n] : w.find(x => typeof x === 'number'); const pm = plain(c).match(/((?:\S+\s+){0,4}?)((?:so\s+|je\s+|stane\w*\s+|cena\s+)*(?:po\s+)?\S+\s*(?:evr\w*|eur\w*|€))/), it = (pm && findItem(S, job, pm[1].split(' ').filter(x => !/\d/.test(x)).slice(-4).join(' '))) || findItem(S, job, c); if (it && v > 0) { for (const q of job.in) if (q.t === 'b' && ['plo', 'opr', 'obl', 'dob'].includes(q.k) && it.t === 'm' && !/ brez/.test(pl) && (TOG[q.k] || []).some(k => pl.includes(' ' + k))) { p.jd.vals[q.k] = true; p.hit.set(q.k, [q.l, 'da', '']); } p.price.set(it.id, v); p.hit.set('p' + it.id, [it.n, comma(v), '€']); if (/^\s*dodaj/i.test(c)) p.extra.set(it.id, 1); else if (/ (krat|kvadr|metr)/.test(pl)) clause(S, p, c.replace(/(?:so\s+|je\s+|stane\S*\s+)*(?:po\s+)?\S+\s*(?:evr\S*|eur\S*|€)/i, ' ')); continue; } }
    const add = c.match(/^(?:in\s+)?(?:dodaj|dodatno|zraven|plus)\s+(?:še\s+|tudi\s+)*(.+)$/i);
    if (add) { const it = findItem(S, job, add[1]), aw = numbers(add[1]), ni = aw.slice(0, 2).findIndex((x, k) => typeof x === 'number' && aw[k + 1] !== 'krat'), n = ni >= 0 ? aw[ni] : 1, dims = aw.some((x, k) => x === 'krat' && typeof aw[k - 1] === 'number'); const tog = job.in.find(q => q.t === 'b' && ((EN ? TOGE : TOG)[q.k] || labS(q.l)).some(k => pl.includes(' ' + k))); if (tog && !(it && job.r.some(x => x[0] === it.id))) { p.jd.vals[tog.k] = true; p.hit.set(tog.k, [tog.l, 'da', '']); continue; } if (it) { p.rm.delete(it.id); p.extra.set(it.id, n > 0 ? n : 1); p.hit.set('x' + it.id, [it.n, comma(n > 0 ? n : 1), it.u]); if (dims) clause(S, p, add[1]); continue; } p.miss = add[1]; continue; }
    clause(S, p, c); p.fixNext = / (ne|pardon|popravek|narobe) /.test(pl);
  }
}
/* Postavke enega dela, z dodatki, izpuščenim in povedanimi cenami */
function partLines(S, p, g) {
  let l = build(S, p.jd, g).filter(x => !p.rm.has(x.item)); const have = new Set(l.map(x => x.item));
  for (const [id, n] of p.extra) { if (have.has(id)) { const x = l.find(y => y.item === id); if (n > 1) { x.q = n; x.ed = 1; } } else { const x = mkLine(S, id, n, g); if (x) l.push({ ...x, man: 1 }); } }
  for (const [id, v] of p.price) for (const x of l) if (x.item === id) { x.p = v; x.ed = 1; } return l;
}
