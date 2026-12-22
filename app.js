/*! Predračun v minuti © 2026 RAXDEV. Vse pravice pridržane. Ni odprta koda. https://raxdev-apps.github.io/pravice.html */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (p, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  tap: '<path d="M9 12V5a2 2 0 0 1 4 0v6l5 1.200q2 .600 1.600 2.800L18.500 21H11l-4.500-6q1-1.800 2.500-.800z"/>', check: '<path d="M5 4h14v17H5zM9 2.500h6V6H9zM8.500 13l2.500 2.500 4.500-5"/>', copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>', home: '<path d="M3 11 12 4l9 7M6 9.500V20h12V9.500"/>', doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', tag: '<path d="M3 12V4h8l10 10-8 8zM7.500 8.500h.01"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', cam: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', find: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>', send: '<path d="M21 3 3 11l7 3 3 7z"/>', eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.500"/>', star: '<path d="m12 4 2.500 5 5.500.800-4 3.900 1 5.500-5-2.700-5 2.700 1-5.500-4-3.900 5.500-.800z"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>', down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', mic: '<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19zM13 20h7"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>', moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>', user: '<circle cx="12" cy="8" r="3.500"/><path d="M5 20c.500-4 3.500-6 7-6s6.500 2 7 6"/>'
};
const HOSTED = !!(window.claude && window.claude.use);   // predogled v Claudu: brez deljenja in tiskanja
let S = newState(), V = { v: 'home' }, PH = {}, DB = null, downloads = null, tradeF = '', find = '', stF = '';

/* ---------- shramba (IndexedDB) ---------- */
const openDB = () => new Promise(r => { try { const q = indexedDB.open('predracun-v-minuti', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => r(q.result); q.onerror = q.onblocked = () => r(null); } catch { r(null); } });
const tx = (m, f) => new Promise((r, j) => { if (!DB) return r(undefined); const t = DB.transaction('kv', m), q = f(t.objectStore('kv')); t.oncomplete = () => r(q && q.result); t.onerror = t.onabort = () => j(t.error); });
const get = k => tx('readonly', o => o.get(k)), put = (k, v) => tx('readwrite', o => o.put(v, k)), del = k => tx('readwrite', o => o.delete(k));
let tm, failed;
const flush = () => { clearTimeout(tm); tm = 0; stamp(S); mirror(S); return put('state', JSON.parse(JSON.stringify(S))).catch(() => { if (!failed) { failed = 1; toast('Shranjevanje ni uspelo. Naredi varnostno kopijo in sprosti prostor.'); } }); };
const save = () => { clearTimeout(tm); tm = setTimeout(flush, 200); };
addEventListener('visibilitychange', () => { if (document.hidden && tm) flush(); if (document.hidden && want) hearStop('Ustavljeno. Tapni za nadaljevanje.'); }); addEventListener('pagehide', () => { if (tm) flush(); });

/* ---------- pomožno ---------- */
let tt; function toast(m, lab, fn) { const t = $('#toast'); t.textContent = m; if (lab) { const b = document.createElement('button'); b.textContent = lab; b.onclick = () => { t.classList.remove('on'); fn(); }; t.append(b); } else t.append(' '); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), lab ? (m.length > 45 ? 10000 : 6000) : 3200); }
const Q = () => S.quotes.find(q => q.id === V.id);
const JB = id => JOBS.find(j => j.id === id);
const allItems = () => [...Object.keys(S.own), ...Object.keys(ITEMS)].map(i => item(S, i)).filter(x => x && !(S.cat[x.id] || {}).hide);
const tradeOf = {}; for (const j of JOBS) for (const [i] of j.l) (tradeOf[i] ||= new Set()).add(j.t);
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const match = (s, f) => norm(f).split(/\s+/).every(w => norm(s).includes(w));
const defVat = () => S.set.vat ? 'a' : 'n';
const sheet = html => { const d = $('#dlg'); d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; };
const closeSheet = () => $('#dlg').close();
const ask = (t, p, yes, fn) => { sheet(`<div><h2>${esc(t)}</h2><p>${esc(p)}</p><div class="row"><button class="sec grow" data-a="close">Prekliči</button><button class="go grow" id="ask-yes">${esc(yes)}</button></div></div>`); $('#ask-yes').onclick = () => { closeSheet(); fn(); }; };
async function loadPh(list) { for (const p of list || []) if (!PH[p.id]) PH[p.id] = await get('ph:' + p.id).catch(() => null); }
const go = (v, x = {}) => { if (want) hearStop(); V = { v, ...x }; render(); scrollTo(0, 0); };
const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
function setTheme(t) { try { t === 'auto' ? localStorage.removeItem('pvm_theme') : localStorage.setItem('pvm_theme', t); } catch { } THEME = t; if (t === 'auto') { if (T0) document.documentElement.dataset.theme = T0; else delete document.documentElement.dataset.theme; } else document.documentElement.dataset.theme = t; }
let T0 = window.__t0 || '', THEME = window.__t1 || 'auto';
/* Logotip: odreže prazne robove, pomanjša in poišče njegovo glavno barvo */
async function readLogo(file, keepBg) {
  const im = new Image(); im.src = await shrink(file, 1000, 1); await im.decode(); const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), W = c.width = im.naturalWidth, H = c.height = im.naturalHeight; x.drawImage(im, 0, 0);
  const I0 = x.getImageData(0, 0, W, H), cut = keepBg ? '' : cutBg(I0, W, H); if (cut === 'ok' || cut === 'light') x.putImageData(I0, 0, 0);
  const d = I0.data, bg = [d[0], d[1], d[2], d[3]], same = i => d[i + 3] < 12 || (bg[3] > 200 && Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) < 24), light = bg[3] < 200 || bg[0] + bg[1] + bg[2] > 690;
  let a = W, b = H, e = -1, f = -1, clear = false; const H1 = {};
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const i = (y * W + q) * 4; if (d[i + 3] < 250) clear = true; if (light && same(i)) continue; if (q < a) a = q; if (q > e) e = q; if (y < b) b = y; if (y > f) f = y; const M = Math.max(d[i], d[i + 1], d[i + 2]), m = Math.min(d[i], d[i + 1], d[i + 2]); if (d[i + 3] > 200 && M - m > 50 && M > 60) { const k = (d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4), o = H1[k] ||= [0, 0, 0, 0]; o[0]++; o[1] += d[i]; o[2] += d[i + 1]; o[3] += d[i + 2]; } }
  if (e < a) { a = b = 0; e = W - 1; f = H - 1; } const w = e - a + 1, h = f - b + 1, top = Object.values(H1).sort((p, q) => q[0] - p[0])[0]; let out, k = Math.min(1, 640 / Math.max(w, h));
  do { const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(w * k)); o.height = Math.max(1, Math.round(h * k)); o.getContext('2d').drawImage(c, a, b, w, h, 0, 0, o.width, o.height); out = o.toDataURL('image/png'); if (out.length > 130000 && !clear) out = o.toDataURL('image/jpeg', .88); k *= .8; } while (out.length > 130000 && k > .05);
  return { src: out, color: top && top[0] > w * h * .004 ? '#' + [1, 2, 3].map(i => Math.round(top[i] / top[0]).toString(16).padStart(2, '0')).join('') : '', cut, light: cut === 'light', bg: cutBg.c };
}
/* Odstrani enobarvno ozadje. Vsaka pika dobi prosojnost glede na razdaljo od barve ozadja, robovi zato ostanejo gladki. */
function cutBg(im, W, H) {
  const d = im.data, e = []; cutBg.c = ''; for (let x = 0; x < W; x += 2) e.push(x, (H - 1) * W + x); for (let y = 0; y < H; y += 2) e.push(y * W, y * W + W - 1);
  const med = k => e.map(p => d[p * 4 + k]).sort((a, b) => a - b)[e.length >> 1], light = () => { let n = 0, l = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { n++; if (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11 > 205) l++; } return n && l / n > .72; };
  if (med(3) < 12) return light() ? 'light' : 'has'; const b = [med(0), med(1), med(2)], far = i => Math.max(Math.abs(d[i] - b[0]), Math.abs(d[i + 1] - b[1]), Math.abs(d[i + 2] - b[2]));
  if (e.filter(p => far(p * 4) < 30).length / e.length < .86) return 'no';
  const o = d.slice(); let kept = 0; for (let i = 0; i < d.length; i += 4) { const a = Math.min(1, Math.max(0, (far(i) - 14) / 78)); if (a >= 1) { kept++; continue; } for (let k = 0; k < 3; k++) d[i + k] = a ? Math.max(0, Math.min(255, (d[i + k] - (1 - a) * b[k]) / a)) : 255; d[i + 3] = Math.round(a * d[i + 3]); }
  if (kept < W * H * .002) { d.set(o); return 'no'; } if (b[0] * .3 + b[1] * .59 + b[2] * .11 < 200) cutBg.c = '#' + b.map(v => v.toString(16).padStart(2, '0')).join('');
  return light() ? 'light' : 'ok';
}
const toBlob = u => { const [h, b] = u.split(','), t = atob(b), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return new Blob([a], { type: /:(.*?);/.exec(h)[1] }); };
/* Slika postavke: izreže sredino in jo pomanjša na 190 × 190 */
async function squarePic(file) { const u = URL.createObjectURL(file), im = new Image(); try { im.src = u; await im.decode(); const n = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 190; x.fillStyle = '#fff'; x.fillRect(0, 0, 190, 190); x.imageSmoothingQuality = 'high'; x.drawImage(im, (im.naturalWidth - n) / 2, (im.naturalHeight - n) / 2, n, n, 0, 0, 190, 190); return c.toDataURL('image/jpeg', .8); } finally { URL.revokeObjectURL(u); } }
async function setLogo(file, keepBg) {
  const was = { logo: S.set.logo, logoC: S.set.logoC, logoL: S.set.logoL, logoT: S.set.logoT, color: S.set.color }, l = await readLogo(file, keepBg), c = l.light && l.bg ? l.bg : l.color;
  Object.assign(S.set, { logo: l.src, logoC: c, logoL: l.light, logoT: l.cut !== 'no' && !keepBg }); if (c) S.set.color = c; save(); keep();
  if (l.cut === 'no') toast('Logotip je dodan. Ozadje ni enobarvno, zato je ostalo.'); else if (keepBg) toast('Logotip je dodan z ozadjem.'); else if (l.cut === 'has') toast('Logotip je na vseh predračunih.'); else toast('Ozadje je odstranjeno.', 'Pusti ozadje', () => file.keep ? (Object.assign(S.set, was), save(), keep()) : setLogo(file, 1));
}
function shrink(file, max = 1500, png) {
  return new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL(png ? 'image/png' : 'image/jpeg', .78)); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('slika')); }; im.src = u; });
}

/* ---------- pogledi ---------- */
const METER0 = '<svg class="meter" viewBox="0 0 230 130" aria-hidden="true">' + [[8, 118, 62, 18], [62, 18, 112, 112], [112, 112, 164, 14], [164, 14, 216, 108]].map(([a, b, c, d], i) => { const L = Math.hypot(c - a, d - b), r = Math.atan2(d - b, c - a) * 180 / Math.PI; let t = ''; for (let x = 8; x < L - 4; x += 8) t += `<path d="M${x.toFixed(1)} -8v${(x / 8) % 5 ? 5 : 9}"/>`; return `<g transform="translate(${a} ${b}) rotate(${r.toFixed(1)})"><rect x="-8" y="-8" width="${(L + 16).toFixed(1)}" height="16" rx="8" fill="${i % 2 ? '#fff3d0' : '#fff'}" stroke="#2b1d12" stroke-width="2"/><g stroke="#2b1d12" stroke-width="1.300">${t}</g></g>`; }).join('') + [[62, 18], [112, 112], [164, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#b93a14" stroke="#2b1d12" stroke-width="1.500"/>`).join('') + '</svg>';
const SKINS = { meter: ['Meter', 'topla rumena', '#ffc42e', '#b93a14', '#fbf3e7'], jeklo: ['Jeklo', 'mirna modra', '#12324c', '#0b62b3', '#eef2f6'], smreka: ['Smreka', 'temna zelena', '#1f4a35', '#9a4a12', '#f3f5ee'] };
const skinOf = () => SKINS[S.set.skin] ? S.set.skin : 'meter';
/* Vsaka podoba ima svoje orodje v glavi: zložljivi meter, vodna tehtnica, kotnik s svinčnikom */
const ART = {
  meter: METER0,
  jeklo: `<svg class="meter" viewBox="0 0 230 130" aria-hidden="true"><g transform="rotate(-9 115 70)"><rect x="8" y="42" width="214" height="52" rx="8" fill="#dfe8f0" stroke="#0a2033" stroke-width="2"/><rect x="8" y="48" width="214" height="7" fill="#b4c5d4"/><rect x="8" y="81" width="214" height="7" fill="#b4c5d4"/><circle cx="38" cy="68" r="14" fill="#c8e64c" stroke="#0a2033" stroke-width="2"/><path d="M38 54v28M31 56v24M45 56v24" stroke="#0a2033" stroke-width="1.300"/><circle cx="192" cy="68" r="14" fill="#c8e64c" stroke="#0a2033" stroke-width="2"/><path d="M178 68h28M180 61h24M180 75h24" stroke="#0a2033" stroke-width="1.300"/><rect x="78" y="55" width="74" height="26" rx="13" fill="#c8e64c" stroke="#0a2033" stroke-width="2"/><ellipse cx="115" cy="66" rx="13" ry="7.500" fill="#f4ffc9" stroke="#0a2033" stroke-width="1.300"/><path d="M99 55v26M131 55v26" stroke="#0a2033" stroke-width="2"/></g></svg>`,
  smreka: `<svg class="meter" viewBox="0 0 230 130" aria-hidden="true"><path d="M30 14h22v78h140v22H30z" fill="#e8dfc6" stroke="#0f2a1d" stroke-width="2" stroke-linejoin="round"/><path d="${Array.from({ length: 13 }, (_, i) => `M${62 + i * 10} 92v${i % 5 ? 6 : 11}`).join('')}${Array.from({ length: 7 }, (_, i) => `M52 ${84 - i * 10}h-${i % 5 ? 6 : 11}`).join('')}" stroke="#0f2a1d" stroke-width="1.500"/><g transform="rotate(-38 140 50)"><path d="M84 41h104v18H84z" fill="#d9773a" stroke="#0f2a1d" stroke-width="2"/><path d="M84 47h104M84 53h104" stroke="#0f2a1d" stroke-width="1"/><path d="M84 41 60 50l24 9z" fill="#f1d9b0" stroke="#0f2a1d" stroke-width="2" stroke-linejoin="round"/><path d="M69 46.500 60 50l9 3.500z" fill="#0f2a1d"/><path d="M188 41h10q4 0 4 4v10q0 4-4 4h-10z" fill="#c9cfc6" stroke="#0f2a1d" stroke-width="2"/></g></svg>`
};
const applySkin = () => { const k = skinOf(), d = document.documentElement; if (d.dataset.skin !== k) d.dataset.skin = k; try { if (localStorage.getItem('pvm_skin') !== k) localStorage.setItem('pvm_skin', k); } catch { } const m = $('meta[name=theme-color]'); if (m) m.content = SKINS[k][2]; };
const skinHtml = () => `<div class="skins" role="group" aria-label="Podoba aplikacije">${Object.entries(SKINS).map(([k, [n, o, a, b, c]]) => `<button data-a="skin" data-k="${k}" aria-pressed="${skinOf() === k}"><span class="sk" style="background:${c}"><i style="background:${a}"></i><u style="background:${b}"></u></span><b>${n}</b><small>${o}</small></button>`).join('')}</div>`;
const head = (t, back, right = '', st = 0) => { $('#top').className = st ? 'flow' : ''; $('#top').innerHTML = `<div class="wrap">${back ? `<button data-a="${back}" aria-label="Nazaj">${ic(I.back)}</button>` : ''}<h2 class="t">${esc(t)}</h2>${right}</div>${st ? steps(st) : ''}`; };
const langBtn = () => `<button class="lg" data-a="lang" data-k="${EN ? 'sl' : 'en'}" aria-label="${EN ? 'Slovenščina' : 'English'}" title="${EN ? 'Slovenščina' : 'English'}">${EN ? 'SL' : 'EN'}</button>`;
const acts = () => `<div class="acts">${langBtn()}${canInst() ? `<button class="dl" data-a="install" aria-label="Namesti aplikacijo" title="Namesti aplikacijo">${ic(I.down)}</button>` : ''}<button data-a="theme" aria-label="${isDark() ? 'Svetel videz' : 'Temen videz'}">${ic(isDark() ? I.sun : I.moon)}</button>${HOSTED ? `<button data-a="fakeG" aria-label="Prijava z Google">${ic(I.user)}</button>` : '<span data-rx-slot></span>'}</div>`;
const steps = n => `<div class="wrap steps" aria-label="Korak ${n} od 3">${['Mere', 'Preveri', 'Pošlji'].map((x, i) => `<span class="${i + 1 < n ? 'done' : i + 1 === n ? 'now' : ''}"><i></i>${x}</span>`).join('')}</div>`;
const mini = (q = sampleQ()) => { try { return toSvg(layout(S, q, [], false)[0], 'Predogled predračuna'); } catch (e) { console.warn(e); return ''; } };
let _sq; const sampleQ = () => { if (!_sq) { const jd = { job: 'kopalnica', rooms: [{ d: raw(2.4), s: '2', v: raw(2.5), o: raw(2.5) }], vals: {}, km: '' }, g = { id: 'x', name: 'Kopalnica v celoti', jd }, t = newState(); _sq = { id: 's', no: 'P-2026-001', date: today(), status: 'osnutek', client: { name: 'Ana Primer', addr: 'Vzorčna ulica 1, 4000 Kranj', email: '', phone: '', tax: '' }, groups: [g], lines: build(t, jd, 'x').slice(0, 11), disc: 0, days: 15, photos: [], hours: true }; } return { ..._sq, vat: defVat(), days: num(S.set.days) || 15, note: S.set.note }; };
let mt; const miniLater = () => { clearTimeout(mt); mt = setTimeout(() => { const e = $('#mini'); if (e) e.innerHTML = mini(); }, 250); };
function roomSvg(rooms, flat) {
  const r = rooms.find(x => num(x.d) && num(x.s)), a = r ? num(r.d) : 4, b = r ? num(r.s) : 3, h = flat ? .12 : r ? num(r.v) || 2.5 : 2.5, P = (x, y, z) => [(x - y) * .866, (x + y) * .5 - z], all = [P(0, 0, h), P(a, 0, h), P(0, b, h), P(a, b, 0), P(0, b, 0), P(a, 0, 0)], x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])), k = Math.min(210 / (x1 - x0), 118 / (y1 - y0)), X = p => [(150 + (p[0] - (x0 + x1) / 2) * k).toFixed(1), (72 + (p[1] - (y0 + y1) / 2) * k).toFixed(1)], poly = (c, ...p) => `<path class="${c}" d="M${p.map(q => X(P(...q)).join(' ')).join('L')}Z"/>`, lab = (p, t, dx, dy, an) => { const [x, y] = X(P(...p)); return `<text x="${+x + dx}" y="${+y + dy}" text-anchor="${an}">${t}</text>`; };
  return `<svg class="room${r ? '' : ' ghost'}" viewBox="0 0 300 152" role="img" aria-label="Skica prostora">${poly('w1', [0, 0, 0], [a, 0, 0], [a, 0, h], [0, 0, h])}${poly('w2', [0, 0, 0], [0, b, 0], [0, b, h], [0, 0, h])}${poly('fl', [0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0])}${r ? lab([a, b / 2, 0], qty(b) + ' m', 8, 14, 'start') + lab([a / 2, b, 0], qty(a) + ' m', -8, 14, 'end') + (flat ? '' : lab([a, 0, h / 2], qty(h) + ' m', 6, 4, 'start')) + lab([a / 2, b / 2, 0], qty(a * b) + ' m²', 0, 5, 'middle') : ''}</svg>`;
}
const nav = on => { $('#nav').hidden = !on; if (on) $('#nav').innerHTML = [['home', 'Novo', I.home], ['list', 'Predračuni', I.doc], ['cat', 'Cenik', I.tag], ['set', 'Podjetje', I.gear]].map(([k, l, p]) => `<button data-a="nav" data-v="${k}" ${V.v === k ? 'aria-current="page"' : ''}>${ic(p)}${l}</button>`).join(''); };
const qRow = q => `<div class="li qr"><button class="op" data-a="open" data-id="${q.id}"><span class="m"><b>${esc(q.client.name || 'Brez stranke')}</b><span>${esc(q.no)} · ${fdate(q.date)}${q.status === 'poslan' && addDays(q.date, 5) < today() ? ' · čaka na odgovor' : ''}${q.groups[0] ? ' · ' + esc(q.groups[0].name) : ''}</span></span><span><span class="num">${eur(totals(q).all)}</span><br><span class="st ${q.status}">${q.queued ? 'čaka na pošiljanje' : q.ready ? 'za na objekt' : esc(q.status)}</span></span></button><button class="cp" data-a="copyQ" data-id="${q.id}" aria-label="Kopiraj predračun ${esc(q.no)}">${ic(I.copy)}</button></div>`;

const views = {
  start() {
    nav(0); $('#bar').innerHTML = S.pick?.length ? `<div><span class="sum"><span>Izbrano: ${S.pick.length}</span></span><button class="go" data-a="startGo">Začni</button></div>` : '';
    $('#top').className = 'big'; $('#top').innerHTML = `<div class="wrap"><div class="t"><div class="row sp">${brand()}${acts()}</div><h1>Kaj si po poklicu?</h1>${ART[skinOf()]}<p>Izberi enega ali več. Dela, material in normativi so že pripravljeni.</p></div></div>`;
    return helpBtn() + `<section class="col" style="gap:10px"><h2>Izberi podobo</h2>${skinHtml()}</section>` + TGROUPS.map(([g, ks]) => `<section class="col" style="gap:10px"><h2>${g}</h2><div class="jobs pick">${ks.map(k => `<button data-a="pick" data-k="${k}" aria-pressed="${!!S.pick?.includes(k)}">${ic(TRADES[k][1])}<b>${TRADES[k][0]}</b></button>`).join('')}</div></section>`).join('') + `<p class="mut legal">Z uporabo sprejemaš ${LEGAL[0]}. Kako ravnamo s podatki tvojih strank, piše v ${LEGAL[1]}.</p>`;
  },
  prep() {
    const st = V.step ||= 1, n = PREP.length, s = S.set, F = (k, l, x = '') => `<label class="f">${l}<input id="s-${k}" data-s="${k}" value="${esc(X(s[k]))}" ${x}></label>`; nav(0);
    $('#bar').innerHTML = `<div><button class="txt grow" data-a="prepNext">${st < n ? 'Preskoči' : ''}</button><button class="go" data-a="prepNext" data-ok="1">${st < n ? 'Naprej' : 'Začni delati'}</button></div>`;
    $('#top').className = 'flow'; $('#top').innerHTML = `<div class="wrap"><button data-a="prepBack" aria-label="Nazaj">${ic(I.back)}</button><h2 class="t">${PREP[st - 1][0]}</h2>${acts()}</div><div class="wrap steps" style="grid-template-columns:repeat(${n},1fr)" aria-label="Korak ${st} od ${n}">${PREP.map((x, i) => `<span class="${i + 1 < st ? 'done' : i + 1 === st ? 'now' : ''}"><i></i>${x[1]}</span>`).join('')}</div>`;
    if (st === 1) return `<p>To narediš enkrat in traja približno 5 minut. Potem program računa po tvoje. Karkoli lahko preskočiš in dopolniš pozneje.</p><div class="two"><section class="card">${logoHtml()}${F('name', 'Naziv podjetja', 'autocomplete="organization"')}${F('addr', 'Naslov', 'autocomplete="street-address"')}<div class="g2">${F('phone', 'Telefon', 'type="tel" autocomplete="tel"')}${F('email', 'E-pošta', 'type="email" autocomplete="email"')}</div><div class="g2">${F('tax', 'Davčna številka')}${F('iban', 'TRR')}</div></section><div class="sheet" id="mini">${mini()}</div></div>`;
    if (st === 2) return `<section class="card"><div><h3 style="margin-bottom:8px">Kako računaš delo?</h3><div class="seg"><button data-a="prepSet" data-k="urno" data-n="0" aria-pressed="${!s.urno}">Po m², metrih, kosih</button><button data-a="prepSet" data-k="urno" data-n="1" aria-pressed="${!!s.urno}">Po urah</button></div></div>
      <div class="g2 big"><label class="f">Tvoja ura (€)<input id="s-urna" data-s="urna" inputmode="decimal" value="${raw(num(s.urna))}"></label><label class="f">Pribitek na material (%)<input id="s-marza" data-s="marza" inputmode="decimal" value="${raw(num(s.marza))}" placeholder="0"></label></div>
      <label class="mera"><span class="lab">Sem zavezanec za DDV</span><input class="sw" type="checkbox" id="s-vat" ${s.vat ? 'checked' : ''}></label>
      <div><h3 style="margin-bottom:8px">Material običajno dobavi</h3><div class="seg"><button data-a="prepMat" data-n="1" aria-pressed="${S.matDef !== false}">Jaz</button><button data-a="prepMat" data-n="0" aria-pressed="${S.matDef === false}">Stranka</button></div></div></section>`;
    if (st === 3) { const l = topItems(); return `<p>Vpiši svoje cene brez DDV za postavke, ki jih največ uporabljaš. Kjer pustiš prazno, ostane vzorčna cena.</p>${['d', 'm'].map(t => { const a = l.filter(x => x.t === t); return a.length ? `<section class="list prices"><div class="lh"><h2>${t === 'd' ? 'Delo' : 'Material'}</h2></div>${a.map(x => { const own = S.own[x.id] ? x.p : S.cat[x.id]?.p; return `<label class="li ${own ? 'mine' : ''}"><span class="m"><b>${esc(x.n)}</b><span>na ${esc(x.u)}</span></span><input id="pr-${x.id}" data-price="${x.id}" inputmode="decimal" autocomplete="off" value="${own ? raw(own) : ''}" placeholder="${raw(item({ ...S, cat: {} }, x.id)?.p)}" aria-label="Cena: ${esc(x.n)}"><span class="u">€</span></label>`; }).join('')}</section>` : ''; }).join('')}`; }
    if (st === 4) return `<p>Označi dela, ki jih delaš najpogosteje. Vedno bodo na vrhu, program pa jih bo pri poslušanju hitreje prepoznal.</p><div class="jobs pick">${JOBS.filter(j => S.trades.includes(j.t)).map(j => `<button data-a="fav" data-id="${j.id}" aria-pressed="${!!S.fav[j.id]}">${ic(TRADES[j.t][1])}<b>${j.n}</b><span>${j.s}</span></button>`).join('')}</div>`;
    return `<div class="two"><div class="col"><section class="card"><h2>Program je pripravljen</h2><ul class="tips"><li><b>${esc(s.name || 'Naziv podjetja še manjka')}</b>${s.logo ? ' z logotipom' : ''}</li><li>Delo: <b>${s.urno ? eur(num(s.urna)) + ' na uro' : 'po m², metrih in kosih'}</b></li><li>Tvojih cen: <b>${Object.values(S.cat).filter(x => x.p !== undefined).length + Object.keys(S.own).length}</b></li><li>Najpogostejših del: <b>${Object.keys(S.fav).length}</b></li></ul></section><section class="opom"><b>Preizkusi na izmišljenem primeru</b><p>${esc(sayEx())}</p><button class="go" data-a="prepTry">${ic(canHear() ? I.mic : I.pen)}${canHear() ? 'Povej' : 'Napiši'}</button></section></div><div class="sheet" id="mini">${mini()}</div></div>`;
  },
  home() {
    nav(1); $('#bar').innerHTML = '';
    const add = V.add && S.quotes.find(q => q.id === V.add);
    if (add) head('Dodaj delo na ' + add.no, 'backQ'); else { $('#top').className = 'big'; $('#top').innerHTML = `<div class="wrap"><div class="t"><div class="row sp">${brand()}${acts()}</div><h1>Kaj boš delal?</h1>${ART[skinOf()]}<p>Povej, napiši ali poklikaj. Na objektu ali že doma vnaprej.</p></div></div>`; }
    if (add) nav(0);
    return `${add ? '' : (S.set.tour || S.quotes.length ? '' : helpBtn()) + readyHtml() + prepCard() + queueHtml() + waitHtml() + (S.quotes.length ? '' : instHtml())}<div class="find"><div class="srch">${ic(I.find)}<input id="find" type="search" placeholder="Poišči delo" aria-label="Poišči delo" value="${esc(find)}"></div><button class="go" data-a="voice" aria-label="${canHear() ? 'Povej delo' : 'Napiši delo'}">${ic(canHear() || !SRec ? I.mic : I.pen)}<span>${canHear() || !SRec ? 'Povej' : 'Napiši'}</span></button></div>
    <div class="chips" role="group" aria-label="Poklic"><button data-a="trade" data-k="" aria-pressed="${!tradeF}">Moja dela</button>${[...S.trades, ...Object.keys(TRADES).filter(k => !S.trades.includes(k))].map(k => `<button data-a="trade" data-k="${k}" aria-pressed="${tradeF === k}">${TRADES[k][0]}</button>`).join('')}</div>
    <div id="jobs">${jobsHtml()}</div>
    ${add ? '' : `<button class="sec" data-a="blank">${ic(I.plus)}Prazen predračun</button>
    ${S.quotes.length ? `<section class="col"><div class="row sp"><h2>Zadnji predračuni</h2><button class="txt" data-a="nav" data-v="list">Vsi</button></div><div class="list">${S.quotes.slice(0, 4).map(qRow).join('')}</div></section>` : `<div class="empty"><p>Tvoj prvi predračun bo tukaj.</p></div>`}
    ${S.quotes.length ? instHtml() : ''}<button class="txt" data-a="help">Navodila in primer</button>`}`;
  },
  job() {
    const j = JB(V.jd.job), jd = V.jd; nav(0); head(j.n, 'jobBack', '', 1);
    const two = j.room === 'tla', hasMat = j.l.some(l => ITEMS[l[0]][3] === 'm');
    setTimeout(live);
    return `${simHtml(jd)}<div class="two"><div class="col">
    <section class="card"><div class="cam"><button class="go" data-a="cam">${ic(I.cam)}Slikaj prostor</button><button class="sec" data-a="gal">Iz galerije</button></div>${photosHtml(jd.photos)}
    <p class="mut">${jd.photos.length ? 'Z »Izmeri« približno določiš m² iz slike, če je na steni list A4 ali drug predmet znane velikosti.' : 'Slika gre v predračun. Če na steno prilepiš list A4, lahko površino približno izmeriš kar na sliki.'}</p></section>
    ${j.room ? `<section class="card"><div id="room">${roomSvg(jd.rooms, two)}</div>${jd.rooms.map((r, i) => `<div class="${two ? 'g2' : 'g4'} big">${[['d', 'Dolžina'], ['s', 'Širina'], ...(two ? [] : [['v', 'Višina'], ['o', 'Odprtine']])].map(([k, l]) => `<label class="f"><span>${l} <span class="mut">${k === 'o' ? 'm²' : 'm'}</span></span><input id="r-${i}-${k}" data-room="${i}" data-k="${k}" inputmode="decimal" autocomplete="off" value="${esc(nv(r[k]))}"></label>`).join('')}</div>`).join('')}
      <div class="row"><button class="txt" data-a="roomAdd">${ic(I.plus)}Še en prostor</button>${jd.rooms.length > 1 ? '<button class="txt" data-a="roomDel">Odstrani zadnjega</button>' : ''}</div></section>` : ''}
    </div><div class="col">
    <section class="card">${j.in.map(i => inputHtml(i, jd)).join('')}
      ${hasMat ? `<label class="mera"><span class="lab">Material vključen v predračun</span><input class="sw" type="checkbox" id="i-mat" ${jd.mat !== false ? 'checked' : ''}></label>` : ''}
      ${j.id === 'a_teren' ? '' : `<div class="mera"><label class="lab" for="i-km">Prevoz<small>obe smeri skupaj</small></label><span class="in"><input id="i-km" inputmode="decimal" value="${esc(nv(jd.km || ''))}" placeholder="0"><span class="u">km</span></span></div>`}</section>
    <section class="card" id="live"></section><button class="txt" data-a="normEdit" data-id="${j.id}">Prilagodi normative za to delo</button></div></div>`;
  },
  quote() {
    const q = Q(); if (!q) { V = { v: 'home' }; return views.home(); } nav(0);
    head(q.no, 'qBack', `<button data-a="qMore" aria-label="Več možnosti">${ic(I.more)}</button>`, 2);
    const c = q.client, gs = groups(q), F = (k, l, x = '') => `<label class="f">${l}<input id="c-${k}" data-c="${k}" value="${esc(c[k])}" ${x}></label>`;
    for (const g of q.groups) if (!gs.some(x => x.id === g.id)) gs.push({ id: g.id, name: g.name, lines: [], sum: 0 });
    const sug = [...new Map(q.groups.flatMap(g => g.jd ? JB(g.jd.job).r.map(([i, n]) => [i, { i, g: g.id, n: n || Object.entries(values(JB(g.jd.job), g.jd)).filter(([k]) => JB(g.jd.job).in.some(x => x.k === k && x.t === 'm')).map(x => x[1])[0] || 1 }]) : [])).values()].filter(x => item(S, x.i) && !q.lines.some(l => l.item === x.i)).slice(0, 6);
    setTimeout(barQ);
    const ln = l => `<button data-a="line" data-id="${l.id}">${thumb(l)}<span class="m"><b>${esc(l.n)}</b><span>${qty(l.q)} ${esc(l.u)} × ${eur(l.p)}${packText(l) ? ' · ' + packText(l) : ''}${l.d ? ` · popust ${qty(l.d)} %` : ''}</span></span><span class="num">${money(lineNet(l))}</span></button>`;
    return `${q.alt ? `<div class="seg var">${[0, 1].map(i => `<button data-a="variant" data-n="${i}" aria-pressed="${(q.ai || 0) === i}"><b>${'AB'[i]} ${esc(vname(q, i))}</b><span>${eur(totals(variants(q)[i]).all)}</span></button>`).join('')}</div>` : ''}<div class="two q"><div class="col">
    <section class="card cust"><h2>Za koga je?</h2>${F('name', 'Ime ali podjetje', 'list="stranke" autocomplete="off" enterkeyhint="next"')}<div class="g2">${F('phone', 'Telefon', 'type="tel" autocomplete="off"')}${F('email', 'E-pošta', 'type="email" autocomplete="off"')}</div>
    <details id="d-cust" ${V.cust || c.addr || c.tax ? 'open' : ''}><summary>Naslov in davčna številka</summary><div class="col">${F('addr', 'Naslov', 'autocomplete="off"')}${F('tax', 'Davčna številka (za podjetja)', 'autocomplete="off"')}</div></details></section>
    <section class="card" id="d-ddv"><h2>DDV</h2><div class="seg">${(S.set.vat ? [['a', '9,5 %'], ['b', '22 %'], ['r', 'Obrnjena']] : [['n', 'Nisem zavezanec']]).map(([k, l]) => `<button data-a="vat" data-k="${k}" aria-pressed="${q.vat === k}">${l}</button>`).join('')}</div>
    <p class="mut">${{ a: 'Nižja stopnja velja za stanovanja in nekatera manjša popravila, če so izpolnjeni pogoji. Preveri pred pošiljanjem.', b: 'Splošna stopnja.', r: 'Gradbena dela za naročnika, ki je zavezanec za DDV (76.a člen).', n: 'DDV se ne obračuna. Status urediš pod Podjetje.' }[q.vat]}</p><div class="tot" id="tot"></div></section>
    <details class="card" id="d-more" ${V.more ? 'open' : ''}><summary>Popust, veljavnost, opomba in slike${q.photos.length ? ` (${q.photos.length})` : ''}</summary><div class="col"><div class="g2"><label class="f">Popust (%)<input id="q-disc" inputmode="decimal" value="${raw(q.disc)}" placeholder="0"></label><label class="f">Velja (dni)<input id="q-days" inputmode="numeric" value="${esc(q.days)}"></label></div><label class="f">Opomba<textarea id="q-note">${esc(X(q.note))}</textarea></label><label class="mera"><span class="lab">Pokaži stranki predvidene ure</span><input class="sw" type="checkbox" id="q-hours" ${q.hours ? 'checked' : ''}></label>${q.said ? `<div><h3>Povedano</h3><p class="mut" style="white-space:pre-line">${esc(q.said)}</p></div>` : ''}${photosHtml(q.photos)}<div class="cam"><button class="sec" data-a="cam">${ic(I.cam)}Slikaj</button><button class="sec" data-a="gal">Iz galerije</button></div></div></details>
    </div><div class="col">
    ${gs.map(g => { const G = q.groups.find(x => x.id === g.id); return `<section class="list"><div class="lh row sp"><div class="grow"><h2>${esc(g.name)}</h2><span class="mut">${esc(measuresText(G)) || 'brez mer'}</span></div>${G?.jd ? `<button class="sec" data-a="remeasure" data-g="${g.id}">Popravi mere</button>` : ''}</div>${[['d', 'Delo'], ['m', 'Material']].map(([k, n]) => { const l = g.lines.filter(x => x.t === k); return l.length ? `<div class="sub"><span class="tag ${k}"></span>${n}<b>${eur(r2(l.reduce((a, x) => a + lineNet(x), 0)))}</b></div>${l.map(ln).join('')}` : ''; }).join('') || '<p class="mut" style="padding:14px 16px">Ni postavk.</p>'}</section>`; }).join('') || '<div class="empty">Predračun je še prazen. Dodaj postavko ali pripravljeno delo.</div>'}
    <div class="row"><button class="sec grow" data-a="addLine">${ic(I.plus)}Postavka</button><button class="sec grow" data-a="addJob">${ic(I.plus)}Še eno delo</button></div>
    ${q.lines.length ? q.ready ? `<div class="opom row sp"><span><b>Pripravljeno za na objekt</b><br>${readyDay(q.ready.on)}</span><span class="row"><button class="txt" data-a="ready">Spremeni</button><button class="go" data-a="check" data-id="${q.id}">Preveri</button></span></div>` : `<button class="inst" data-a="ready">${ic(I.check)}<span><b>Shrani za na objekt</b><span>Pripravi vnaprej, na objektu samo preveriš</span></span></button>` : ''}
    ${q.alt ? `<div class="row"><button class="txt" data-a="altName">Preimenuj izvedbi</button><button class="txt" data-a="altDel">Odstrani to izvedbo</button></div>` : q.lines.length ? '<button class="txt" data-a="altAdd">Ponudi še boljšo izvedbo</button>' : ''}
    ${sug.length ? `<div class="opom"><b>Si na kaj pozabil?</b><div class="chips">${sug.map(x => `<button data-a="sug" data-i="${x.i}" data-g="${x.g}" data-n="${x.n}">+ ${esc(item(S, x.i).n)}</button>`).join('')}</div></div>` : ''}
    </div></div>`;
  },
  view() {
    const q = Q(); if (!q) { V = { v: 'home' }; return views.home(); } nav(0); head('Tako ga vidi stranka', 'toQuote', '', 3);
    $('#bar').innerHTML = `<div>${HOSTED ? '<button class="go grow" style="flex:1" data-a="pdf">Shrani PDF</button>' : `<button class="sec" data-a="pdf">PDF</button><button class="sec" data-a="print">Natisni</button><button class="go" style="flex:1" data-a="send">${ic(I.send)}Pošlji</button>`}</div>`;
    setTimeout(() => $('#main .doc')?.classList.add('on'));
    return `<div class="np col"><div class="seg"><button data-a="kind" data-k="" aria-pressed="${!V.nalog}">Predračun</button><button data-a="kind" data-k="1" aria-pressed="${!!V.nalog}">Delovni nalog</button></div>${V.nalog ? '' : `<div class="seg"><button data-a="detail" data-k="vse" aria-pressed="${q.detail !== 'skupaj'}">Vse postavke</button><button data-a="detail" data-k="skupaj" aria-pressed="${q.detail === 'skupaj'}">Samo skupne cene</button></div>`}${check(q).map(x => `<p class="warn">${x}</p>`).join('')}${signHtml(q)}<details class="card" id="d-look" ${V.look ? 'open' : ''}><summary>Spremeni izgled</summary><div class="col">${tplHtml()}${colHtml()}${picsHtml()}</div></details>${!HOSTED && !V.nalog && !q.queued && navigator.onLine ? '<button class="txt" data-a="later">Pošlji pozneje</button>' : ''}${HOSTED ? '<p class="mut">V tem predogledu PDF shraniš. Pošiljanje in tiskanje delujeta v nameščeni aplikaciji.</p>' : ''}</div>
    <div class="doc">${layout(S, q, freeze(q), V.nalog).map((p, i) => `<div class="sheet">${toSvg(p, `${V.nalog ? 'Delovni nalog' : 'Predračun'} ${q.no}, stran ${i + 1}, skupaj ${eur(totals(q).all)}`)}</div>`).join('')}</div>`;
  },
  list() {
    nav(1); $('#bar').innerHTML = ''; head('Predračuni', '', acts());
    return `<div class="srch">${ic(I.find)}<input id="findq" type="search" placeholder="Stranka, številka ali delo" aria-label="Poišči predračun" value="${esc(find)}"></div>
    <div class="chips">${['', 'osnutek', 'poslan', 'sprejet', 'zavrnjen'].map(k => `<button data-a="stf" data-k="${k}" aria-pressed="${stF === k}">${k ? k[0].toUpperCase() + k.slice(1) : 'Vsi'}${k ? ' ' + S.quotes.filter(q => q.status === k).length : ''}</button>`).join('')}</div>
    ${statHtml()}<div id="ql">${listHtml()}</div>`;
  },
  cat() {
    nav(1); $('#bar').innerHTML = ''; head('Moj cenik', '', `<button data-a="ownNew" aria-label="Dodaj postavko">${ic(I.plus)}</button>`);
    return `<p>Cene so vzorčne in brez DDV. Popravi svoje, naslednji predračun jih že uporabi.</p><div class="srch">${ic(I.find)}<input id="findc" type="search" placeholder="Poišči postavko" aria-label="Poišči postavko" value="${esc(find)}"></div>
    <div class="chips"><button data-a="tradeC" data-k="" aria-pressed="${!tradeF}">Moji poklici</button>${Object.keys(TRADES).map(k => `<button data-a="tradeC" data-k="${k}" aria-pressed="${tradeF === k}">${TRADES[k][0]}</button>`).join('')}</div><div id="cl">${catHtml()}</div>
    ${S.sets.length ? `<h2>Moje predloge</h2><div class="list">${S.sets.map(s => `<div class="li"><span class="m"><b>${esc(s.n)}</b><span>${s.lines.length} postavk</span></span><button class="txt" data-a="setDel" data-id="${s.id}">Izbriši</button></div>`).join('')}</div>` : ''}`;
  },
  set() {
    setTimeout(offState);
    nav(1); $('#bar').innerHTML = ''; head('Moje podjetje', '', acts()); const s = S.set, F = (k, l, x = '') => `<label class="f">${l}<input id="s-${k}" data-s="${k}" value="${esc(X(s[k]))}" ${x}></label>`;
    return `<div class="two"><div class="col"><section class="card"><h2>Izgled predračuna</h2>${logoHtml()}${tplHtml()}${colHtml()}${picsHtml()}</section><div class="sheet" id="mini">${mini()}</div></div>
    <div class="col"><section class="card"><h2>Moj račun</h2><p class="mut">Po prijavi z Google (zgoraj desno) so logotip, podatki podjetja, cenik s slikami postavk, predloge, stranke in predračuni v tvojem računu in na vseh tvojih napravah. Fotografije prostorov ostanejo v tej napravi.</p></section><section class="card"><h2>Podatki na predračunu</h2>${F('name', 'Naziv podjetja')}${F('addr', 'Naslov')}<div class="g2">${F('phone', 'Telefon', 'type="tel"')}${F('email', 'E-pošta', 'type="email"')}</div><div class="g2">${F('tax', 'Davčna številka')}${F('web', 'Spletna stran')}</div>${F('iban', 'TRR')}
</section>
    <section class="card"><h2>Privzeto za vsak predračun</h2>
    <label class="mera"><span class="lab">Sem zavezanec za DDV</span><input class="sw" type="checkbox" id="s-vat" ${s.vat ? 'checked' : ''}></label>
    <label class="mera"><span class="lab">Delo obračunam po urah<small>Izklopljeno: po m², metrih in kosih</small></span><input class="sw" type="checkbox" id="s-urno" ${s.urno ? 'checked' : ''}></label>
    <div class="g2"><label class="f">Moja urna postavka (€)<input id="s-urna" data-s="urna" inputmode="decimal" value="${raw(num(s.urna))}"></label><label class="f">Pribitek na material (%)<input id="s-marza" data-s="marza" inputmode="decimal" value="${raw(num(s.marza))}" placeholder="0"></label></div>
    <div class="g2"><label class="f">Veljavnost (dni)<input id="s-days" data-s="days" inputmode="numeric" value="${esc(s.days)}"></label>${F('prefix', 'Predpona številke', 'maxlength="8"')}</div>${F('pay', 'Plačilni pogoji')}<label class="f">Opomba<textarea id="s-note" data-s="note">${esc(X(s.note))}</textarea></label></section>
    <section class="card"><h2>Navodila</h2><p class="mut">Primer v eni minuti in kratki odgovori.</p><button class="sec" data-a="help">Odpri navodila</button></section>
    <section class="card"><h2>Priprava v 5 minutah</h2><p class="mut">Cene, urna postavka in najpogostejša dela na enem mestu.</p><button class="sec" data-a="prepAll">Odpri pripravo</button></section>
    <section class="card"><h2>Jezik / Language</h2><div class="seg">${[['sl', 'Slovenščina'], ['en', 'English']].map(([k, n]) => `<button data-a="lang" data-k="${k}" aria-pressed="${EN === (k === 'en')}">${n}</button>`).join('')}</div><h2>Podoba aplikacije</h2>${skinHtml()}<div class="seg">${[['auto', 'Samodejno'], ['light', 'Svetel'], ['dark', 'Temen']].map(([k, l]) => `<button data-a="themeSet" data-k="${k}" aria-pressed="${THEME === k}">${l}</button>`).join('')}</div></section>
    <section class="card"><h2>Poklici</h2><div class="chips" style="flex-wrap:wrap">${Object.entries(TRADES).map(([k, [n]]) => `<button data-a="tradeT" data-k="${k}" aria-pressed="${S.trades.includes(k)}">${n}</button>`).join('')}</div></section>
    ${HOSTED ? '' : `<section class="card"><h2>Delo brez interneta</h2><p id="offst" class="mut">Preverjam …</p>${canInst() ? `<button class="sec" data-a="install">${ic(I.down)}Namesti aplikacijo</button>` : ''}</section>`}
    <section class="card"><h2>Kje so podatki?</h2><p class="mut">Predračuni, podatki strank in fotografije so v tej napravi. Če se prijaviš z Google, se predračuni s podatki strank in podpisi shranijo tudi v tvoj RAXDEV račun (strežnik v EU). Fotografije prostorov se ne prenašajo, slike postavk iz cenika pa. Poslušanje opravi brskalnik in lahko zvok pošlje svojemu ponudniku, mi posnetka ne prejmemo. Povedano besedilo ostane pri predračunu.</p><p class="legal">${LEGAL[0].replace('pogoje', 'Pogoji')} · ${LEGAL[1].replace('politiki', 'Politika')}<br><span class="mut">© 2026 RAXDEV. Vse pravice pridržane.</span></p></section>
    <section class="card"><h2>Varnostna kopija</h2><p class="mut">Za vsak primer lahko vse, tudi fotografije, shraniš v datoteko. ${S.backup ? 'Zadnja kopija: ' + fdate(S.backup) + '.' : 'Kopije še nisi naredil.'}</p><div class="row"><button class="sec" data-a="export">Shrani kopijo</button><button class="sec" data-a="import">Obnovi iz kopije</button></div></section>
    <a class="rax" href="https://raxdev-apps.github.io/" target="_blank" rel="noopener"><i>RX</i><span><b>Predračun v minuti je izdelek RAXDEV</b><span>Oglej si še druge aplikacije</span></span></a></div></div>`;
  }
};
const logoHtml = () => { const s = S.set; return `<div class="logo"><button class="drop" data-a="logo" ${s.logo && s.logoL ? `style="background:${esc(s.color)}"` : ''}>${s.logo ? `<img src="${esc(s.logo)}" alt="Logotip podjetja">` : `${ic(I.plus)}<b>Dodaj logotip</b><span>JPG ali PNG. Ozadje odstranim sam.</span>`}</button>${s.logo ? '<div class="row"><button class="txt" data-a="logo">Zamenjaj</button><button class="txt" data-a="logoDel">Odstrani</button></div>' + (s.logoT ? '' : '<button class="sec" data-a="logoCut">Odstrani ozadje</button>') : ''}</div>`; };
const tplHtml = () => `<div><h3>Predloga</h3><div class="tpls">${Object.entries(TPL).map(([k, n]) => `<button data-a="tpl" data-k="${k}" aria-pressed="${S.set.tpl === k}"><svg viewBox="0 0 42 56" aria-hidden="true" style="--p:${esc(S.set.color)}"><rect width="42" height="56" fill="#fff"/>${{ moderen: '<path class="c" d="M0 0h42v11H0zM22 44h16v5H22z"/><path d="M4 16h14M4 19h9M24 15h14v6H24z"/>', klasik: '<path class="c" d="M4 11h34v1.500H4zM22 44h16v5H22z"/><path d="M4 5h9v4H4zM28 5h10M28 7.500h10M4 17h14M24 16h14v6H24z"/>', cist: '<path class="c" d="M25 5h13v2.500H25z"/><path d="M4 5h9v4H4zM4 12h34M4 17h12M24 17h12M22 46h16"/>' }[k]}<path d="M4 27h34M4 31h34M4 35h34M4 39h34"/></svg>${n}</button>`).join('')}</div></div>`;
const picsHtml = () => `<div><h3 style="margin-bottom:8px">Slike materiala na predračunu</h3><div class="seg">${[['1', 'S slikami'], ['0', 'Brez slik']].map(([k, n]) => `<button data-a="picsOn" data-k="${k}" aria-pressed="${(S.set.pics !== false) === (k === '1')}">${n}</button>`).join('')}</div></div>`;
const thumb = (x, any) => { const p = picSrc(S, x, any); return p ? `<img class="th" src="${p}" alt="">` : ''; };
/* Slika postavke v urejevalniku. picNew: undefined = brez spremembe, '' = odstranjena, sicer nova slika */
let picNew, picIt; const picField = x => { picNew = undefined; picIt = x; return `<div class="picf"><span id="pf-i"></span><div><b>Slika postavke</b><span class="mut">Velja za vse prihodnje predračune.</span><div class="row"><button type="button" class="sec" data-a="picAdd">${ic(I.cam)}Moja slika</button><button type="button" class="txt" id="pf-x" data-a="picDel">Odstrani</button></div></div></div>`; };
const picShow = () => { const e = $('#pf-i'); if (!e) return; const own = picNew === undefined ? S.pics[picIt.item] : picNew, p = own || PICS[drawOf(picIt)] || ''; e.innerHTML = p ? `<img src="${p}" alt="">` : ''; $('#pf-x').hidden = !own; };
const picSave = id => { if (picNew !== undefined && id) S.pics[id] = picNew; picNew = undefined; };
const PAL = [['#b93a14', 'opečnata'], ['#1f4e79', 'modra'], ['#2f6b3a', 'zelena'], ['#5b3a8c', 'vijolična'], ['#33291f', 'temna']];
const colHtml = () => `<div><h3>Barva</h3><div class="row sws">${[...(S.set.logoC ? [[S.set.logoC, 'iz logotipa']] : []), ...PAL].map(([c, n]) => `<button style="background:${esc(c)}" data-a="color" data-k="${esc(c)}" aria-label="Barva: ${n}" aria-pressed="${S.set.color === c}"></button>`).join('')}</div></div>`;
const instHtml = () => canInst() ? `<button class="inst" data-a="install"><img src="icons/icon-192.png" alt=""><span><b>Namesti na telefon ali računalnik</b><span>Svoja ikona, hitrejši zagon in delo brez interneta</span></span>${ic(I.down)}</button>` : '';
const offState = async () => { const e = $('#offst'); if (!e) return; let ok = false; try { ok = !!navigator.serviceWorker?.controller && (await caches.keys()).some(k => k.startsWith('pvm-')); } catch { } e.textContent = ok ? 'Pripravljeno. Mere, slike, izračun, podpis in PDF delujejo brez interneta. Pošlješ, ko je spet na voljo.' : 'Še ni pripravljeno. Z internetom osveži stran in počakaj nekaj sekund.'; };
const PREP = [['Tvoje podjetje', 'Podjetje'], ['Kako računaš', 'Obračun'], ['Tvoje cene', 'Cene'], ['Tvoja dela', 'Dela'], ['Vse je pripravljeno', 'Konec']];
/* Postavke, ki se v izbranih poklicih pojavijo največkrat */
const topItems = () => { const c = {}; for (const j of JOBS) if (S.trades.includes(j.t)) j.l.forEach(([i], n) => { if (ITEMS[i][4] || ITEMS[i][3] === 'm') c[i] = (c[i] || 0) + (S.fav[j.id] ? 2 : 1) + (S.use[j.id] || 0) + 1 / (n + 2); }); const per = S.trades.length > 1 ? 9 : 8, top = t => Object.keys(c).filter(i => ITEMS[i][3] === t && !['odvoz', 'zascita', 'drobni', 'ura'].includes(i)).sort((a, b) => c[b] - c[a]).slice(0, t === 'd' ? per : 6); return [...top('d'), ...top('m')].map(i => item(S, i)); };
const prepCard = () => S.prep?.done || S.prep?.hide ? '' : `<section class="opom"><div class="row sp" style="flex-wrap:nowrap"><b>${S.prep?.step > 1 ? `Dokončaj pripravo (${S.prep.step - 1} od ${PREP.length - 1})` : 'Vzemi si 5 minut za pripravo'}</b><button class="txt" data-a="prepHide">Skrij</button></div><p>Vpiši svoje cene, uro in najpogostejša dela. Potem program računa po tvoje.</p><button class="go" data-a="prepGo">${S.prep?.step > 1 ? 'Nadaljuj' : 'Začni'}</button></section>`;
const LEGAL = [['pravice.html', 'pogoje uporabe'], ['zasebnost.html', 'politiki zasebnosti']].map(([u, t]) => `<a href="https://raxdev-apps.github.io/${u}#predracun" target="_blank" rel="noopener">${t}</a>`);
const brand = () => '<div class="brand"><img src="icons/favicon.svg" alt=""><span>Predračun v minuti<small>by RAXDEV</small></span></div>';
function jobsHtml() {
  let js = JOBS.filter(j => find ? match(X(j.n) + ' ' + X(j.s) + ' ' + X(TRADES[j.t][0]), find) : tradeF ? j.t === tradeF : S.trades.includes(j.t));
  js = js.map((j, i) => [j, i]).sort((a, b) => (S.fav[b[0].id] || 0) - (S.fav[a[0].id] || 0) || (S.use[b[0].id] || 0) - (S.use[a[0].id] || 0) || a[1] - b[1]).map(x => x[0]);
  const st = S.sets.filter(s => find ? match(s.n, find) : !tradeF);
  return st.length + js.length ? `<div class="jobs">${st.map(s => `<button data-a="useSet" data-id="${s.id}">${ic(I.star)}<b>${esc(s.n)}</b><span>moja predloga</span></button>`).join('')}${js.map(j => `<button data-a="job" data-id="${j.id}">${ic(TRADES[j.t][1])}<b>${j.n}</b><span>${j.s}</span></button>`).join('')}</div>` : '<div class="empty">Tega dela ni med pripravljenimi. Začni s praznim predračunom in ga shrani kot svojo predlogo.</div>';
}
function listHtml() { const l = S.quotes.filter(q => (!stF || q.status === stF) && (!find || match([q.no, q.client.name, q.client.addr, ...q.groups.map(g => X(g.name))].join(' '), find))); return l.length ? `<div class="list">${l.map(qRow).join('')}</div>` : '<div class="empty">Ni predračunov za ta izbor.</div>'; }
function catHtml() {
  const l = allItems().filter(x => find ? match(X(x.n), find) : S.own[x.id] && !tradeF || [...(tradeOf[x.id] || [])].some(t => tradeF ? t === tradeF : S.trades.includes(t)));
  const row = x => `<button data-a="item" data-id="${x.id}">${thumb({ item: x.id, t: x.t, n: x.n }) || `<span class="tag ${x.t}"></span>`}<span class="m"><b>${esc(x.n)}</b><span>na ${esc(x.u)}${x.h ? ` · ${qty(x.h)} h` : ''}</span></span><span class="num">${eur(x.p)}</span></button>`;
  return ['d', 'm'].map(t => { const a = l.filter(x => x.t === t); return a.length ? `<h2 style="margin:6px 0 10px">${t === 'd' ? 'Delo' : 'Material'}</h2><div class="list" style="margin-bottom:18px">${a.map(row).join('')}</div>` : ''; }).join('') || '<div class="empty">Ni zadetkov.</div>';
}
function photosHtml(ps) { return ps.length ? `<div class="ph">${ps.map(p => `<figure>${PH[p.id] ? `<img src="${PH[p.id]}" alt="${esc(p.cap || 'Fotografija prostora')}">` : ''}<div class="ops"><button data-a="measure" data-id="${p.id}">Izmeri</button><button data-a="phEdit" data-id="${p.id}">Uredi</button></div></figure>`).join('')}</div>` : ''; }
function inputHtml(i, jd) {
  const id = 'i-' + i.k, v = values(JB(jd.job), jd)[i.k], man = jd.vals[i.k];
  if (i.t === 'b') return `<label class="mera"><span class="lab">${i.l}</span><input class="sw" type="checkbox" id="${id}" data-k="${i.k}" ${v ? 'checked' : ''}></label>`;
  if (i.t === 'c') return `<div><h3 style="margin-bottom:8px">${i.l}</h3><div class="seg">${i.o.map((o, n) => `<button data-a="choice" data-k="${i.k}" data-n="${n}" aria-pressed="${v === n}">${o}</button>`).join('')}</div></div>`;
  const step = i.t === 'n' && ['kos', 'h', 'os', 'oseb', 'sedež', '×', 'l', 'kpl'].includes(i.u);
  return `<div class="mera"><label class="lab" for="${id}">${i.l}${i.from ? '<small>samodejno iz mer</small>' : ''}</label><span class="in">${step ? `<button class="stp" data-a="step" data-k="${i.k}" data-n="-1" aria-label="Manj: ${i.l}">−</button>` : ''}<input id="${id}" data-k="${i.k}" inputmode="decimal" autocomplete="off" placeholder="0" ${step ? 'style="width:64px;text-align:center"' : ''} class="${i.from && (man === undefined || man === '') ? 'auto' : ''}" value="${esc(man !== undefined && man !== '' ? nv(man) : raw(v) || (i.t === 'n' ? '0' : ''))}">${step ? `<button class="stp" data-a="step" data-k="${i.k}" data-n="1" aria-label="Več: ${i.l}">+</button>` : ''}<span class="u">${i.u}</span></span></div>`;
}
/* sproten izračun med vnosom, brez ponovnega risanja polj */
function live() {
  if (V.v !== 'job') return; const jd = V.jd, job = JB(jd.job), v = values(job, jd);
  for (const i of job.in) if (i.from && (jd.vals[i.k] === undefined || jd.vals[i.k] === '')) { const e = $('#i-' + i.k); if (e && e !== document.activeElement) { e.value = raw(v[i.k]); e.classList.add('auto'); } }
  if ($('#room')) $('#room').innerHTML = roomSvg(jd.rooms, job.room === 'tla');
  const lines = build(S, jd, 'x'), t = totals({ lines, vat: defVat(), disc: 0 }), ok = lines.length;
  $('#live').innerHTML = ok ? `<h2>Pripravljeno za predračun</h2><div class="tot"><span class="row"><span class="tag"></span>Delo</span><b>${eur(t.delo)}</b><span class="row"><span class="tag m"></span>Material</span><b>${eur(t.mat)}</b><span>Ocena časa</span><b>${qty(t.h)} h${t.h > 8 ? ` (${qty(Math.ceil(t.h / 8))} dni)` : ''}</b></div><details><summary class="txt" style="min-height:44px;cursor:pointer">Pokaži ${lines.length} postavk</summary>${lines.map(l => `<p class="row sp" style="flex-wrap:nowrap;padding:4px 0"><span>${esc(l.n)}</span><span style="white-space:nowrap">${qty(l.q)} ${l.u}</span></p>`).join('')}</details>` : `<p class="mut">Vpiši mere in tu se pokažejo delo, material in ure.</p>`;
  $('#bar').innerHTML = `<div><span class="sum"><b>${eur(t.net)}</b><span>brez DDV</span></span><button class="go" data-a="prepare" ${ok ? '' : 'disabled'}>${jd.edit ? 'Posodobi' : 'Pripravi predračun'}</button></div>`;
}
function barQ() {
  const q = Q(); if (V.v !== 'quote' || !q) return; const t = totals(q);
  $('#bar').innerHTML = `<div><span class="sum"><b>${eur(t.all)}</b><span>${/[ab]/.test(q.vat) ? 'z DDV' : 'brez DDV'} · ${qty(t.h)} h dela</span></span><button class="go" data-a="preview" ${q.lines.length ? '' : 'disabled'}>${ic(I.eye)}Preglej</button></div>`;
  const e = $('#tot'); if (e) e.innerHTML = totRows(q, t);
}
const totRows = (q, t) => `${t.disc ? `<span>Skupaj postavke</span><span>${eur(t.gross)}</span><span>Popust ${qty(q.disc)} %</span><span>-${eur(t.disc)}</span>` : ''}${q.vat === 'n' ? '' : `<span>${q.vat === 'r' ? 'Skupaj' : 'Osnova brez DDV'}</span><span>${eur(t.net)}</span>`}${/[ab]/.test(q.vat) ? t.rates.map(r => `<span>DDV ${qty(r.k)} %</span><span>${eur(r.t)}</span>`).join('') : ''}<span class="all">Za plačilo</span><span class="all">${eur(t.all)}</span>`;
const check = q => [S.quotes.some(x => x !== q && x.no === q.no) && 'To številko ima že drug predračun. Popravi jo v meniju s tremi pikami.', !S.set.name && 'Manjka naziv tvojega podjetja (Podjetje).', !q.client.name && 'Manjka ime stranke.', q.lines.some(l => !l.p) && 'Ena od postavk ima ceno 0 €.', q.lines.some(l => !l.q) && 'Ena od postavk ima količino 0.'].filter(Boolean);
function render() { applySkin(); $('#main').innerHTML = views[V.v](); if (['home', 'list', 'cat', 'set'].includes(V.v)) $('#bar').innerHTML = ''; $('#stranke').innerHTML = S.clients.map(c => `<option value="${esc(c.name)}">${esc(c.addr || '')}</option>`).join(''); }

/* ---------- predračuni ---------- */
function newQuote() { const q = { id: uid(), no: nextNo(S), date: today(), status: 'osnutek', client: { name: '', addr: '', email: '', phone: '', tax: '' }, groups: [], lines: [], vat: defVat(), disc: 0, days: num(S.set.days) || 15, note: S.set.note, photos: [], detail: S.set.detail, hours: S.set.hours !== false }; S.quotes.unshift(q); return q; }
const photosNow = () => V.v === 'job' ? V.jd.photos : V.v === 'listen' ? V.li.photos : Q().photos;
function openJob(id, add) { const j = JB(id), l = S.last[id] || {}; const jd = { job: id, rooms: j.room ? [{ d: '', s: '', v: j.room === 'tla' ? '' : raw(2.5), o: j.room === 'tla' ? '' : '2' }] : [], vals: { ...(l.vals || {}) }, mat: l.mat ?? S.matDef, km: '', photos: [], add }; S.wip = jd; save(); go('job', { jd }); }
/* namestitev */
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const canInst = () => !HOSTED && !standalone();
addEventListener('pvm-install', () => { if (['home', 'start', 'set'].includes(V.v) && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) keep(); });
addEventListener('appinstalled', () => { window.__inst = null; toast('Nameščeno. Ikona je med tvojimi aplikacijami.'); keep(); });
/* internet */
const queued = () => S.quotes.filter(q => q.queued);
const badge = () => { try { const n = queued().length; n ? navigator.setAppBadge?.(n)?.catch?.(() => { }) : navigator.clearAppBadge?.()?.catch?.(() => { }); } catch { } };
const queueHtml = () => { const l = queued(); if (!l.length) return ''; const on = navigator.onLine; return `<section class="opom out"><b>${on ? 'Internet je na voljo. Pošlji pripravljene predračune' : 'Čaka na internet'}</b>${l.map(q => `<div class="wait"><button class="m" data-a="open" data-id="${q.id}"><b>${esc(q.client.name || q.no)}</b><span>${esc(q.no)} · ${eur(totals(q).all)}</span></button><button class="${on ? 'go' : 'sec'}" data-a="sendQ" data-id="${q.id}">${on ? 'Pošlji' : 'Odpri'}</button></div>`).join('')}</section>`; };
const net = () => { document.body.classList.toggle('off', !navigator.onLine); if (['home', 'list', 'set'].includes(V.v) && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && !$('#dlg').open) keep(); };
addEventListener('offline', () => { if (want) hearStop('Ni interneta. Nadaljuj s tipkanjem, vse ostalo deluje.'); net(); toast('Ni interneta. Delaš lahko naprej, pošlješ pa pozneje.'); });
addEventListener('online', () => { net(); const n = queued().length; if (n) { buzz(30); toast(n === 1 ? 'Internet je nazaj. En predračun čaka na pošiljanje.' : `Internet je nazaj. Na pošiljanje čakajo ${n}.`, 'Pokaži', () => go('home')); } });
function rememberClient(c) { if (!c.name.trim()) return; const k = norm(c.name.trim()), i = S.clients.findIndex(x => norm(x.name.trim()) === k); if (i >= 0) S.clients.splice(i, 1); S.clients.unshift({ ...c, name: c.name.trim() }); S.clients.length = Math.min(S.clients.length, 500); }
const freeze = q => q.photos.map(p => ({ ...p, src: PH[p.id] }));
const fname = (q, nalog) => `${nalog ? (EN ? 'Work_order' : 'Delovni_nalog') : EN ? 'Quote' : 'Predracun'}_${q.no}${q.client.name ? '_' + q.client.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^\w]+/g, '_').slice(0, 40) : ''}.pdf`.replace(/[^\w.\-]+/g, '_');
async function saveFile(blob, name) {
  if (HOSTED) { downloads ||= await window.claude.use('downloads').catch(() => null); if (!downloads) { toast('Shranjevanje datotek v tem predogledu ni na voljo.'); return false; } try { await downloads.save({ filename: name, data: blob }); return true; } catch { toast('Datoteka ni bila shranjena.'); return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true;
}
const pdfNow = () => { const q = Q(); try { return makePdf(S, q, freeze(q), V.nalog); } catch (e) { console.error(e); toast('PDF ni uspel. Poskusi z manj fotografijami.'); return null; } };
const sent = q => { if (q.status === 'osnutek' && !V.nalog) { q.status = 'poslan'; } if (!V.nalog) { q.sentAt = today(); delete q.nudge; delete q.queued; delete q.ready; delete q.ok; badge(); } rememberClient(q.client); save(); };

const A = {
  instNow: async () => { const p = window.__inst; if (!p) return; window.__inst = null; if ($('#dlg').open) closeSheet(); p.prompt(); await p.userChoice?.catch?.(() => { }); keep(); },
  install: async () => {
    const p = window.__inst, desk = !matchMedia('(pointer:coarse)').matches;
    if (desk) return sheet(`<div><h2>Na telefon in računalnik</h2><div class="qr"><img src="icons/qr.svg" alt="QR koda za odpiranje aplikacije na telefonu"><div><b>Na telefon</b><p>Skeniraj kodo s kamero telefona in izberi »Namesti«. Aplikacija nato deluje tudi brez interneta.</p></div></div>${p ? `<button class="go" data-a="instNow">${ic(I.down)}Namesti na ta računalnik</button>` : '<p class="mut">Na ta računalnik jo namestiš v Chromu ali Edgeu z ikono za namestitev v naslovni vrstici.</p>'}<button class="txt" data-a="close">Zapri</button></div>`);
    if (p) return A.instNow();
    const u = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1), and = /Android/.test(u);
    const st = ios ? ['Odpri to stran v brskalniku Safari.', 'Tapni gumb za deljenje (kvadrat s puščico navzgor).', 'Izberi »Dodaj na začetni zaslon« in potrdi z »Dodaj«.'] : and ? ['Odpri to stran v brskalniku Chrome.', 'Tapni meni s tremi pikami zgoraj desno.', 'Izberi »Dodaj na začetni zaslon« ali »Namesti aplikacijo«.'] : ['Odpri to stran v brskalniku Chrome ali Edge.', 'V naslovni vrstici klikni ikono za namestitev (zaslon s puščico).', 'Potrdi z »Namesti«.'];
    sheet(`<div><div class="row"><img src="icons/icon-192.png" alt="" width="64" height="64" style="border-radius:15px"><h2 class="grow">Namesti Predračun</h2></div><ol class="how">${st.map(x => `<li>${x}</li>`).join('')}</ol><p class="mut">Ikona bo med tvojimi aplikacijami. Enkrat jo odpri z internetom, potem dela tudi brez njega.</p><button class="go" data-a="close">Razumem</button></div>`);
  },
  laterOk: () => { closeSheet(); A.later(); },
  later: () => { const q = Q(); q.queued = today(); rememberClient(q.client); save(); badge(); go('home'); toast('Pripravljeno. Pošlješ, ko bo internet.'); },
  sendQ: async e => { const q = S.quotes.find(x => x.id === e.dataset.id); await loadPh(q.photos); go('view', { id: q.id }); if (navigator.onLine) A.send(); },
  close: closeSheet,
  nav: e => { find = ''; tradeF = ''; go(e.dataset.v); },
  pick: e => { S.pick ||= []; const k = e.dataset.k; S.pick = S.pick.includes(k) ? S.pick.filter(x => x !== k) : [...S.pick, k]; render(); },
  startGo: () => { S.trades = S.pick; delete S.pick; save(); S.prep?.done ? go('home') : go('prep', { step: 1 }); try { navigator.storage?.persist?.(); } catch { } },
  prepGo: () => go('prep', { step: Math.min(S.prep?.step || 1, PREP.length) }),
  prepAll: () => { S.prep ||= { step: 1 }; go('prep', { step: 1 }); },
  prepBack: () => { if (V.step > 1) go('prep', { step: V.step - 1 }); else go(S.prep ? 'home' : 'start'); },
  prepNext: () => { const n = V.step + 1; if (n > PREP.length) { S.prep = { step: PREP.length, done: true }; save(); return go('home'); } S.prep = { ...S.prep, step: Math.max(n, S.prep?.step || 1), done: S.prep?.done || n === PREP.length }; save(); go('prep', { step: n }); },
  prepHide: () => { S.prep = { ...S.prep, hide: true }; save(); keep(); toast('Pripravo najdeš pod Podjetje.'); }, prepTry: () => { S.prep = { step: PREP.length, done: true }; save(); A.voice(); },
  prepSet: e => { S.set[e.dataset.k] = e.dataset.n === '1'; save(); keep(); }, prepMat: e => { S.matDef = e.dataset.n === '1'; save(); keep(); },
  fav: e => { const i = e.dataset.id; S.fav[i] ? delete S.fav[i] : S.fav[i] = 1; save(); buzz(8); e.setAttribute('aria-pressed', !!S.fav[i]); },
  theme: () => { setTheme(isDark() ? 'light' : 'dark'); keep(); }, themeSet: e => { setTheme(e.dataset.k); keep(); },
  fakeG: () => sheet(`<div><h2>Prijava z Google</h2><p>Prijava deluje v objavljeni aplikaciji na naslovu RAXDEV. Takrat se logotip, podatki podjetja, cenik, stranke in predračuni shranijo v tvoj račun in so na voljo na vseh napravah.</p><button class="go" data-a="close">Razumem</button></div>`),
  tpl: e => { S.set.tpl = e.dataset.k; save(); keep(); },
  trade: e => { tradeF = e.dataset.k; find = ''; const y = scrollY, x = $('.chips').scrollLeft; render(); scrollTo(0, y); $('.chips').scrollLeft = x; },
  tradeC: e => A.trade(e),
  tradeT: e => { const k = e.dataset.k; S.trades = S.trades.includes(k) ? S.trades.filter(x => x !== k) : [...S.trades, k]; if (!S.trades.length) { S.trades = [k]; toast('Vsaj en poklic mora ostati izbran.'); } save(); keep(); },
  job: e => { const add = V.add; openJob(e.dataset.id, add); },
  blank: () => { const q = newQuote(); save(); go('quote', { id: q.id }); },
  demo: () => { const jd = { job: 'kopalnica', rooms: [{ d: raw(2.4), s: '2', v: raw(2.5), o: raw(2.5) }], vals: { plo: true }, km: '20', photos: [] }, q = newQuote(); Object.assign(q.client, { name: 'Ana Primer (vzorec)', addr: 'Vzorčna ulica 1, 4000 Kranj' }); const g = { id: uid(), name: 'Kopalnica v celoti', jd }; q.groups.push(g); q.lines = build(S, jd, g.id); save(); go('quote', { id: q.id }); },
  open: async e => { const q = S.quotes.find(x => x.id === e.dataset.id); await loadPh(q.photos); go('quote', { id: q.id }); },
  qBack: () => go('home'), toQuote: () => go('quote', { id: V.id }), backQ: () => { find = ''; backTo(S.quotes.find(q => q.id === V.add)); },
  jobBack: () => { const jd = V.jd; const fin = () => { S.wip = null; save(); jd.edit ? backTo(S.quotes.find(x => x.id === jd.edit.q)) : jd.add ? go('home', { add: jd.add }) : go('home'); };
    if (!jd.edit && (jd.photos.length || build(S, jd, 'x').length && JB(jd.job).in.some(i => i.t === 'm'))) ask('Zavržem vnesene mere?', 'Mere in fotografije tega dela še niso v predračunu.', 'Zavrzi', () => { jd.photos.forEach(p => del('ph:' + p.id).catch(() => { })); fin(); }); else fin(); },
  roomAdd: () => { const l = V.jd.rooms.at(-1); V.jd.rooms.push({ d: '', s: '', v: l.v, o: l.o }); save(); keep(); $(`#r-${V.jd.rooms.length - 1}-d`).focus(); },
  roomDel: () => { V.jd.rooms.pop(); save(); keep(); },
  step: e => { const k = e.dataset.k, v = values(JB(V.jd.job), V.jd)[k]; const n = Math.max(0, r2(v + +e.dataset.n)); V.jd.vals[k] = raw(n) || '0'; $('#i-' + k).value = raw(n) || '0'; save(); live(); },
  choice: e => { V.jd.vals[e.dataset.k] = +e.dataset.n; save(); keep(); },
  prepare: () => {
    buzz(12);
    const jd = V.jd, j = JB(jd.job), keepVals = {}; for (const i of j.in) if ((i.t === 'b' || i.t === 'c') && jd.vals[i.k] !== undefined) keepVals[i.k] = jd.vals[i.k];
    S.last[j.id] = { vals: keepVals, mat: jd.mat }; S.wip = null;
    if (jd.edit) { const q = S.quotes.find(x => x.id === jd.edit.q), g = q.groups.find(x => x.id === jd.edit.g); g.jd = strip(jd); q.photos = jd.photos; rebuild(S, q, g); save(); backTo(q); toast('Količine so posodobljene.'); return; }
    S.use[j.id] = (S.use[j.id] || 0) + 1;
    const q = S.quotes.find(x => x.id === jd.add) || newQuote(), g = { id: uid(), name: j.n, jd: strip(jd) };
    if (VAT22.has(j.t) && q.vat === 'a' && !q.groups.length) q.vat = 'b';
    if (jd.client && !q.client.name) q.client.name = jd.client;
    if (q.lines.some(l => l.item === 'zascita')) g.rm = ['zascita']; // skupni strošek le enkrat
    q.groups.push(g); q.lines.push(...build(S, jd, g.id).filter(l => !(g.rm || []).includes(l.item))); q.photos.push(...jd.photos); save(); backTo(q);
  },
  remeasure: e => { const q = Q(), g = q.groups.find(x => x.id === e.dataset.g), jd = JSON.parse(JSON.stringify(g.jd)); jd.photos = [...q.photos]; jd.edit = { q: q.id, g: g.id }; go('job', { jd }); },
  addJob: () => { find = ''; tradeF = ''; go('home', { add: V.id }); },
  addLine: () => { sheet(`<div><div class="row sp"><h2>Dodaj postavko</h2><button class="txt" data-a="close">Zapri</button></div><div class="srch">${ic(I.find)}<input id="findl" type="search" placeholder="Poišči v ceniku" aria-label="Poišči v ceniku"></div><div id="ll"></div><button class="sec" data-a="freeLine">Vpiši svojo postavko</button></div>`); addList(''); },
  addThis: e => { const q = Q(), last = q.groups.at(-1); q.lines.push({ ...mkLine(S, e.dataset.id, 1, last ? last.id : ''), man: 1 }); save(); keep(); A.line({ dataset: { id: q.lines.at(-1).id } }); },
  freeLine: () => { const q = Q(), last = q.groups.at(-1), l = { id: uid(), item: '', g: last ? last.id : '', n: '', u: 'kos', q: 1, p: 0, t: 'd', h: 0, d: 0, man: 1 }; lineSheet(l, 1); },
  sug: e => { const q = Q(), l = { ...mkLine(S, e.dataset.i, +e.dataset.n, e.dataset.g), man: 1 }; const i = q.lines.findLastIndex(x => x.g === l.g); q.lines.splice(i + 1, 0, l); save(); keep(); toast('Dodano: ' + l.n, 'Uredi', () => A.line({ dataset: { id: l.id } })); },
  line: e => lineSheet(Q().lines.find(l => l.id === e.dataset.id)),
  vat: e => { Q().vat = e.dataset.k; save(); keep(); },
  qMore: () => { const q = Q(); sheet(`<div><h2>${esc(q.no)}</h2><div><h3 style="margin-bottom:8px">Stanje</h3><div class="seg">${['osnutek', 'poslan', 'sprejet', 'zavrnjen'].map(k => `<button data-a="status" data-k="${k}" aria-pressed="${q.status === k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div></div><div class="g2"><label class="f">Številka<input id="q-no" value="${esc(q.no)}"></label><label class="f">Datum<input id="q-date" type="date" value="${q.date}"></label></div><div class="list"><button data-a="dup"><span class="m"><b>Kopiraj predračun</b><span>Iste postavke za novo stranko</span></span></button><button data-a="mkSet"><span class="m"><b>Shrani kot predlogo</b><span>Naslednjič popraviš samo mere in stranko</span></span></button><button data-a="delQ"><span class="m"><b class="warn">Izbriši predračun</b></span></button></div><button class="go" data-a="close">Končano</button></div>`); },
  status: e => { const q = Q(); q.status = e.dataset.k; if (q.status === 'poslan' && !q.sentAt) q.sentAt = today(); save(); $('#dlg').querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b === e)); },
  dup: () => copyQ(Q()), copyQ: e => copyQ(S.quotes.find(q => q.id === e.dataset.id)),
  copyJob: e => { const o = S.quotes.find(q => q.id === e.dataset.id), jd = V.jd, into = jd.add && S.quotes.find(q => q.id === jd.add); S.wip = null; if (!into) return copyQ(o, jd.photos); const c = cloneParts({ groups: o.groups.filter(g => g.id === e.dataset.g), lines: o.lines.filter(l => l.g === e.dataset.g) }); into.groups.push(...c.groups); into.lines.push(...c.lines); into.photos.push(...jd.photos); save(); go('quote', { id: into.id }); toast('Delo je kopirano. Popravi, kar je drugače.'); },
  mkSet: () => { const q = Q(); sheet(`<form id="fset"><h2>Shrani kot predlogo</h2><label class="f">Ime predloge<input id="set-n" value="${esc(X(q.groups[0]?.name || ''))}" required maxlength="60"></label><button class="go">Shrani</button></form>`); $('#fset').onsubmit = e => { e.preventDefault(); const n = $('#set-n').value.trim(); if (!n) return; S.sets.unshift({ id: uid(), n, ...cloneParts(q), vat: q.vat, disc: q.disc, note: q.note, detail: q.detail, hours: q.hours, at: today() }); save(); closeSheet(); toast('Predloga je na začetnem zaslonu.'); }; },
  useSet: e => {
    const s = S.sets.find(x => x.id === e.dataset.id), old = S.quotes.find(x => x.id === V.add), q = old || newQuote();
    if (s.groups) { const c = cloneParts(s); q.groups.push(...c.groups); q.lines.push(...c.lines); if (!old) Object.assign(q, { vat: S.set.vat ? s.vat === 'n' ? 'a' : s.vat || q.vat : 'n', disc: s.disc || 0, note: s.note ?? q.note, detail: s.detail || q.detail, hours: s.hours ?? q.hours }); }
    else { const g = { id: uid(), name: s.n }; q.groups.push(g); q.lines.push(...s.lines.map(l => ({ ...l, id: uid(), g: g.id }))); }
    save(); go('quote', { id: q.id }); toast(q.groups.some(g => g.jd) ? 'Predloga je odprta. Popravi mere in vpiši stranko.' : 'Predloga je odprta. Vpiši stranko.');
  },
  setDel: e => { const i = S.sets.findIndex(x => x.id === e.dataset.id), [s] = S.sets.splice(i, 1); S.dead[s.id] = Date.now(); save(); keep(); toast('Predloga je izbrisana.', 'Razveljavi', () => { delete S.dead[s.id]; S.sets.splice(i, 0, { ...s, id: uid() }); save(); keep(); }); },
  delQ: () => { const q = Q(), i = S.quotes.indexOf(q); S.quotes.splice(i, 1); S.dead[q.id] = Date.now(); closeSheet(); save(); go('home'); const t = setTimeout(() => q.photos.forEach(p => { if (!S.quotes.some(x => x.photos.some(y => y.id === p.id))) del('ph:' + p.id).catch(() => { }); }), 7000); toast('Predračun je izbrisan.', 'Razveljavi', () => { clearTimeout(t); delete S.dead[q.id]; delete snapJ['q' + q.id]; S.quotes.splice(i, 0, q); save(); render(); }); },
  preview: () => { rememberClient(Q().client); save(); go('view', { id: V.id }); },
  kind: e => { V.nalog = !!e.dataset.k; render(); }, detail: e => { Q().detail = S.set.detail = e.dataset.k; save(); render(); },
  pdf: async () => { const b = pdfNow(), q = Q(); if (b && await saveFile(b, fname(q, V.nalog))) { rememberClient(q.client); save(); toast('PDF je shranjen.'); } },
  print: () => { rememberClient(Q().client); const t = document.title; document.title = fname(Q(), V.nalog).replace('.pdf', ''); print(); document.title = t; },
  send: async () => {
    if (!navigator.onLine && !V.nalog) return sheet(`<div><h2>Trenutno ni interneta</h2><p>Predračun je pripravljen in shranjen. Ko bo internet spet na voljo, te aplikacija opomni in ga pošlješ z enim dotikom.</p><button class="go" data-a="laterOk">Pošlji, ko bo internet</button><button class="sec" data-a="pdf">Shrani PDF v telefon</button><button class="txt" data-a="close">Prekliči</button></div>`);
    const q = Q(), b = pdfNow(); if (!b) return; const n = fname(q, V.nalog), title = X(`${V.nalog ? 'Delovni nalog' : 'Predračun'} ${q.no}`), text = EN ? `Hello,\n\nplease find attached the ${V.nalog ? 'work order' : 'quote'} ${q.no}${V.nalog ? '' : ` for ${eur(totals(q).all)}. It is valid until ${fdate(addDays(q.date, num(q.days)))}`}.\n\nKind regards${S.set.name ? '\n' + S.set.name : ''}${S.set.phone ? '\n' + S.set.phone : ''}` : `Pozdravljeni,\n\nv priponki vam pošiljam ${V.nalog ? 'delovni nalog' : 'predračun'} ${q.no}${V.nalog ? '' : ` v znesku ${eur(totals(q).all)}. Velja do ${fdate(addDays(q.date, num(q.days)))}`}.\n\nLep pozdrav${S.set.name ? '\n' + S.set.name : ''}${S.set.phone ? '\n' + S.set.phone : ''}`;
    const f = new File([b], n, { type: 'application/pdf' }), touch = matchMedia('(pointer:coarse)').matches;
    if (touch && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title, text }); sent(q); toast('Označeno kot poslano.'); return; } catch (e) { if (e.name === 'AbortError') return; } }
    await saveFile(b, n); sent(q); location.href = `mailto:${encodeURIComponent(q.client.email || '').replace('%40', '@')}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`; toast('PDF je v prenosih. Pripni ga v odprto sporočilo.');
  },
  stf: e => { stF = e.dataset.k; keep(); },
  item: e => itemSheet(item(S, e.dataset.id)), ownNew: () => itemSheet({ id: '', n: '', u: 'kos', p: 0, t: 'd', h: 0 }),
  normEdit: e => {
    const j = JB(e.dataset.id), nm = S.norm[j.id] || {}; sheet(`<div><h2>${j.n}: normativi</h2><p class="mut">Izklopi, česar ne uporabljaš, in popravi porabo. Velja za vse naslednje predračune.</p><div class="list">${j.l.map(([id, , k = 1, o = {}]) => { const c = nm[id] || {}; return `<div class="li"><span class="m"><b>${esc(item(S, id).n)}</b>${o.per ? `<span class="row" style="gap:6px;margin-top:4px"><input data-nk="${id}" aria-label="Normativ" inputmode="decimal" value="${String(c.k ?? k).replace('.', ',')}" style="width:76px;min-height:44px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);padding:4px 8px"> ${o.u} na ${o.per}</span>` : ''}</span><input class="sw" type="checkbox" data-no="${id}" aria-label="Vključi: ${esc(item(S, id).n)}" ${c.off ? '' : 'checked'}></div>`; }).join('')}</div><button class="go" data-a="close">Končano</button></div>`);
    $('#dlg').oninput = x => { const d = x.target.dataset, id = d.nk || d.no; if (!id) return; const c = ((S.norm[j.id] ||= {})[id] ||= {}); if (d.no) c.off = !x.target.checked; else { const n = num(x.target.value); if (n > 0) c.k = n; else delete c.k; } save(); live(); };
  },
  cam: () => $('#f-cam').click(), gal: () => $('#f-gal').click(), logo: () => $('#f-logo').click(), import: () => $('#f-json').click(),
  logoDel: () => { Object.assign(S.set, { logo: '', logoC: '', logoL: false, logoT: false }); save(); keep(); }, color: e => { S.set.color = e.dataset.k; save(); keep(); },
  logoCut: async () => { const b = toBlob(S.set.logo); b.keep = 1; try { await setLogo(b); } catch { toast('Ozadja ni bilo mogoče odstraniti.'); } },
  lang: async e => { try { localStorage.setItem('pvm_lang', e.dataset.k); } catch { } await flush(); const t = V.v === 'tour'; if (HOSTED) location.reload(); else location.href = location.pathname + (t ? '?odpri=primer' : ''); },
  skin: e => { S.set.skin = e.dataset.k; save(); keep(); },
  picAdd: () => $('#f-pic').click(), picDel: () => { picNew = ''; picShow(); }, picsOn: e => { S.set.pics = e.dataset.k === '1'; save(); keep(); },
  measure: e => {
    const id = e.dataset.id; if (!PH[id]) return; const j = V.v === 'job' && JB(V.jd.job), targets = j ? j.in.filter(i => i.t === 'm').map(i => ({ k: i.k, l: i.l, u: i.u, has: num(V.jd.vals[i.k]) > 0 })) : [];
    openMeasure(PH[id], targets, (m, k, img) => { const p = photosNow().find(x => x.id === id), nid = uid(); PH[nid] = img; put('ph:' + nid, img).catch(() => { }); p.id = nid; p.cap ||= 'Približne mere s fotografije';
      if (k) { const t = targets.find(x => x.k === k), v = r2((t.has ? num(V.jd.vals[k]) : 0) + (t.u === 'm²' ? m.a : m.w)); V.jd.vals[k] = raw(v); toast(`${t.l}: ${qty(v)} ${t.u}`); } save(); keep(); });
  },
  phEdit: e => { const p = photosNow().find(x => x.id === e.dataset.id); sheet(`<div><h2>Fotografija</h2><label class="f">Opis<input id="ph-cap" list="capl" value="${esc(p.cap)}" maxlength="90"></label><datalist id="capl"><option>Stanje pred posegom</option><option>Merilno mesto</option><option>Poškodba</option><option>Po končanem delu</option></datalist><label class="mera"><span class="lab">Priloži k predračunu</span><input class="sw" type="checkbox" id="ph-in" ${p.hide ? '' : 'checked'}></label><div class="row"><button class="txt" id="ph-del">Odstrani</button><button class="go grow" id="ph-ok">Shrani</button></div></div>`);
    $('#ph-ok').onclick = () => { p.cap = $('#ph-cap').value.trim(); p.hide = !$('#ph-in').checked; save(); closeSheet(); keep(); }; $('#ph-del').onclick = () => { const l = photosNow(), i = l.indexOf(p); l.splice(i, 1); save(); closeSheet(); keep(); toast('Fotografija je odstranjena.', 'Razveljavi', () => { l.splice(i, 0, p); save(); keep(); }); }; },
  export: async () => { await flush(); const ph = {}; for (const p of [...S.quotes.flatMap(q => q.photos), ...(S.wip?.photos || [])]) { const d = PH[p.id] || await get('ph:' + p.id).catch(() => null); if (d) ph[p.id] = d; } if (await saveFile(new Blob([JSON.stringify({ app: 'predracun-v-minuti', state: S, photos: ph })], { type: 'application/json' }), `${EN ? 'Quotes_backup' : 'Predracuni_kopija'}_${today()}.json`)) { S.backup = today(); save(); keep(); toast('Varnostna kopija je shranjena.'); } }
};
/* Kopija del in postavk z novimi oznakami, da se izvirnik ne spremeni */
const cloneParts = o => { const c = JSON.parse(JSON.stringify({ groups: o.groups, lines: o.lines })), m = {}; c.groups.forEach(g => { const i = uid(); m[g.id] = i; g.id = i; }); c.lines.forEach(l => { l.id = uid(); l.g = m[l.g] || ''; }); return c; };
function copyQ(o, photos = []) { const q = newQuote(); Object.assign(q, cloneParts(o), { vat: o.vat, disc: o.disc, note: o.note, detail: o.detail, hours: o.hours, days: o.days }); if (o.alt) Object.assign(q, { alt: cloneParts(o.alt), ai: o.ai, vn: o.vn }); q.photos.push(...photos); if ($('#dlg').open) closeSheet(); save(); buzz(12); go('quote', { id: q.id }); toast('Predračun je kopiran. Vpiši stranko in popravi, kar je drugače.'); }
/* Podobno delo iz prejšnjih predračunov: kopija z enim dotikom */
const simHtml = jd => { if (jd.edit) return ''; const l = []; for (const q of S.quotes) { if (q.id === jd.add) continue; const g = q.groups.find(x => x.jd?.job === jd.job); if (g && q.lines.some(x => x.g === g.id)) l.push([q, g]); if (l.length === 2) break; } return l.length ? `<section class="opom"><b>Podobno si že pripravil</b>${l.map(([q, g]) => `<div class="wait"><span class="m" style="padding-left:14px"><b>${esc(q.client.name || q.no)} · ${eur(r2(q.lines.filter(x => x.g === g.id).reduce((a, x) => a + lineNet(x), 0)))}</b><span>${esc(measuresText(g).split('  ·  ').slice(0, 2).join(' · ').replace(/(\d) /g, '$1\u00a0') || fdate(q.date))}</span></span><button class="sec" data-a="copyJob" data-id="${q.id}" data-g="${g.id}">Kopiraj</button></div>`).join('')}</section>` : ''; };
const strip = ({ photos, edit, add, client, ...jd }) => JSON.parse(JSON.stringify(jd));
const keep = () => { const y = scrollY; render(); scrollTo(0, y); };
function addList(f) { const l = allItems().filter(x => f ? match(X(x.n), f) : S.own[x.id] || [...(tradeOf[x.id] || [])].some(t => S.trades.includes(t))).slice(0, 60); $('#ll').innerHTML = l.length ? `<div class="list">${l.map(x => `<button data-a="addThis" data-id="${x.id}">${thumb({ item: x.id, t: x.t, n: x.n }) || `<span class="tag ${x.t}"></span>`}<span class="m"><b>${esc(x.n)}</b><span>${eur(x.p)} na ${esc(x.u)}</span></span></button>`).join('')}</div>` : '<div class="empty">Ni v ceniku. Vpiši svojo postavko.</div>'; }
const UNITS = ['kos', 'h', 'm²', 'm', 'm³', 'kpl', 'kg', 'l', 'vreča', 'km', 'par', 'os', 'sedež'];
const unitSel = (id, u) => `<select id="${id}">${[...new Set([...UNITS, u])].map(x => `<option value="${esc(x)}" ${x === u ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
const typeSeg = t => `<div class="seg" id="l-t">${[['d', 'Delo'], ['m', 'Material']].map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div>`;
const segPick = el => { el.onclick = e => { const b = e.target.closest('button'); if (b) el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; };
const segVal = el => el.querySelector('[aria-pressed=true]').dataset.k;
function lineSheet(l, isNew) {
  const q = Q();
  sheet(`<form id="fl"><label class="f">Opis<textarea id="l-n" style="min-height:66px" required>${esc(X(l.n))}</textarea></label><div class="g3 big"><label class="f">Količina<input id="l-q" inputmode="decimal" value="${raw(l.q)}"></label><label class="f">Cena (€)<input id="l-p" inputmode="decimal" value="${raw(l.p)}"></label><label class="f">Popust (%)<input id="l-d" inputmode="decimal" value="${raw(l.d)}" placeholder="0"></label></div>
  <p class="row sp"><span>Znesek brez DDV</span><b class="num" id="l-s" style="font-size:22px"></b></p><div class="g2"><label class="f">Enota${unitSel('l-u', l.u)}</label><label class="f">DDV<select id="l-v" ${/[ab]/.test(q.vat) ? '' : 'disabled'}><option value="">Kot predračun</option><option value="a" ${l.dv === 'a' ? 'selected' : ''}>9,5 %</option><option value="b" ${l.dv === 'b' ? 'selected' : ''}>22 %</option></select></label></div>${typeSeg(l.t)}${picField(l)}
  <label class="mera"><span class="lab">${l.item ? 'Zapomni si to ceno v mojem ceniku' : 'Shrani postavko v moj cenik'}</span><input class="sw" type="checkbox" id="l-mem"></label><div class="row">${isNew ? '' : '<button type="button" class="txt" id="l-del">Odstrani</button>'}<button class="go grow">Shrani</button></div></form>`);
  picShow(); const sum = () => $('#l-s').textContent = eur(lineNet({ q: num($('#l-q').value), p: num($('#l-p').value), d: Math.min(100, num($('#l-d').value)) })); sum(); segPick($('#l-t'));
  ['l-q', 'l-p', 'l-d'].forEach(i => { const e = $('#' + i); e.oninput = sum; e.onfocus = () => e.select(); });
  $('#fl').onsubmit = e => {
    e.preventDefault(); let n = $('#l-n').value.trim(); if (!n) return; if (n === X(l.n)) n = l.n; const p = r2(num($('#l-p').value)), was = l.u, before = { p: l.p, q: l.q, u: l.u };
    Object.assign(l, { n, q: r2(num($('#l-q').value)), p, d: Math.min(100, num($('#l-d').value)), u: $('#l-u').value, dv: $('#l-v').value || undefined, t: segVal($('#l-t')), ed: 1 }); if (l.u === 'h' && l.t === 'd') l.h = 1; else if (was === 'h' && l.u !== 'h') l.h = 0; if (l.t === 'm') l.h = 0;
    if (picNew && !l.item) $('#l-mem').checked = true;
    if ($('#l-mem').checked) { const base = l.item && item(S, l.item); if (!l.item) { l.item = 'own' + uid(); S.own[l.item] = { n, u: l.u, p, t: l.t, h: l.h }; } else if (S.set.urno && l.u === 'h' && base.u !== 'h') S.set.urna = p; else { const np = l.t === 'm' && num(S.set.marza) ? r2(p / (1 + num(S.set.marza) / 100)) : p; if (S.own[l.item]) S.own[l.item].p = np; else (S.cat[l.item] ||= {}).p = np; } }
    picSave(l.item); const mem = $('#l-mem').checked; if (isNew) q.lines.push(l); save(); closeSheet(); keep(); if (!isNew && !mem) learnLine(q, l, before);
  };
  if (!isNew) $('#l-del').onclick = () => { const i = q.lines.indexOf(l); q.lines.splice(i, 1); const g = q.groups.find(x => x.id === l.g); if (g && l.item && !l.man) (g.rm ||= []).push(l.item); save(); closeSheet(); keep(); if (g?.jd && l.item && !l.man && learn('x|' + g.jd.job + '|' + l.item, 1, `»${l.n}« si odstranil že večkrat. Naj ga pri tem delu ne dodajam več?`, () => { ((S.norm[g.jd.job] ||= {})[l.item] ||= {}).off = true; })) return; toast('Postavka je odstranjena.', 'Razveljavi', () => { q.lines.splice(i, 0, l); if (g?.rm) g.rm = g.rm.filter(x => x !== l.item); save(); keep(); }); };
}
function itemSheet(x) {
  const own = !x.id || S.own[x.id], b = ITEMS[x.id];
  sheet(`<form id="fi"><h2>${x.id ? 'Uredi postavko' : 'Nova postavka'}</h2><label class="f">Naziv<textarea id="i-n" style="min-height:66px" required>${esc(X(x.n))}</textarea></label><div class="g2"><label class="f">Cena brez DDV (€)<input id="i-p" inputmode="decimal" value="${raw(x.p)}"></label><label class="f">Enota${own ? unitSel('i-u', x.u) : `<input value="${esc(EN ? un(x.u) : x.u)}" disabled>`}</label></div>${own ? typeSeg(x.t) + `<label class="f">Ure dela na enoto<input id="i-h" inputmode="decimal" value="${raw(x.h)}" placeholder="0"></label>` : ''}${picField({ item: x.id, t: x.t, n: x.n })}<div class="row">${x.id ? `<button type="button" class="txt" id="i-x">${own ? 'Izbriši' : 'Ponastavi'}</button>` : ''}<button class="go grow">Shrani</button></div></form>`);
  if (own) segPick($('#l-t')); picShow();
  $('#fi').onsubmit = e => { e.preventDefault(); let n = $('#i-n').value.trim(); const p = r2(num($('#i-p').value)); if (!n) return; if (n === X(x.n)) n = x.n; if (own) { const t = segVal($('#l-t')); const id = x.id || 'own' + uid(); picSave(id); S.own[id] = { n, u: $('#i-u').value, p, t, h: t === 'd' ? num($('#i-h').value) : 0 }; } else { picSave(x.id); S.cat[x.id] = { n: n === b[0] ? undefined : n, p }; } save(); closeSheet(); keep(); toast('Cenik je posodobljen.'); };
  if (x.id) $('#i-x').onclick = () => { delete (own ? S.own : S.cat)[x.id]; save(); closeSheet(); keep(); };
}

/* ---------- učenje: ob drugem enakem popravku predlaga, da si ga zapomni ---------- */
function learn(key, val, text, apply) {
  const r = S.learn[key], same = r && Math.abs(r.v - val) <= Math.abs(val) * .08 + 1e-9; S.learn[key] = same ? { v: val, n: r.n + 1 } : { v: val, n: 1 }; save();
  if (S.learn[key].n < 2) return false; delete S.learn[key]; toast(text, 'Zapomni si', () => { apply(); save(); keep(); toast('Zapomnjeno za naslednje predračune.'); }); return true;
}
function learnLine(q, l, b) {
  if (!l.item || l.u !== b.u) return; const g = q.groups.find(x => x.id === l.g), by = S.set.urno && l.u === 'h' && l.item !== 'ura';
  if (l.p !== b.p && l.p > 0) { const net = l.t === 'm' && num(S.set.marza) ? r2(l.p / (1 + num(S.set.marza) / 100)) : l.p; learn(by ? 'urna' : 'p|' + l.item, l.p, by ? `Urno postavko si že večkrat popravil na ${eur(l.p)}.` : `»${l.n}«: ceno si že večkrat popravil na ${eur(l.p)}.`, () => { if (by) S.set.urna = l.p; else if (S.own[l.item]) S.own[l.item].p = net; else (S.cat[l.item] ||= {}).p = net; }); return; }
  if (l.q !== b.q && l.q > 0 && l.q0 > 0 && !l.man && g?.jd) { const row = JB(g.jd.job).l.find(x => x[0] === l.item), k = l.q / l.q0; if (!row || Math.abs(k - 1) < .03) return; const c = S.norm[g.jd.job]?.[l.item]?.k ?? row[2] ?? 1, nk = Math.round(c * k * 1000) / 1000; learn('q|' + g.jd.job + '|' + l.item, nk, `»${l.n}«: vsakič popraviš količino. Naj jo prihodnjič računam po tvoje (${k > 1 ? '+' : '−'}${Math.round(Math.abs(k - 1) * 100)} %)?`, () => { ((S.norm[g.jd.job] ||= {})[l.item] ||= {}).k = nk; }); }
}

/* ---------- opomniki: poslani predračuni brez odgovora po petih dneh ---------- */
const waiting = () => S.quotes.filter(q => q.status === 'poslan' && addDays(q.sentAt || q.date, 5) <= today() && (!q.nudge || addDays(q.nudge, 5) <= today())).slice(0, 3);
const daysAgo = d => Math.round((new Date(today() + 'T12:00') - new Date(d + 'T12:00')) / 864e5);
const waitHtml = () => { const w = waiting(); return w.length ? `<section class="opom"><b>Čakajo na odgovor</b>${w.map(q => `<div class="wait"><button class="m" data-a="open" data-id="${q.id}"><b>${esc(q.client.name || q.no)}</b><span>${eur(totals(q).all)} · poslano pred ${daysAgo(q.sentAt || q.date)} dnevi</span></button><button class="go" data-a="nudge" data-id="${q.id}">Opomni</button></div>`).join('')}</section>` : ''; };
const telNo = t => { let d = String(t || '').replace(/[^\d+]/g, ''); if (d.startsWith('+')) return d.slice(1); if (d.startsWith('00')) return d.slice(2); return d.startsWith('0') ? '386' + d.slice(1) : d; };
const statHtml = () => { if (!S.quotes.length) return ''; const m = today().slice(0, 7), a = S.quotes.filter(q => q.date.startsWith(m)), ok = a.filter(q => q.status === 'sprejet'), done = S.quotes.filter(q => ['sprejet', 'zavrnjen'].includes(q.status)), s = l => l.reduce((x, q) => x + totals(q).all, 0); return `<div class="stats"><div><b>${a.length}</b><span>predračunov ta mesec</span></div><div><b>${euro(group(String(Math.round(s(ok)))))}</b><span>sprejeto ta mesec</span></div><div><b>${done.length ? Math.round(done.filter(q => q.status === 'sprejet').length / done.length * 100) + ' %' : '–'}</b><span>uspešnost</span></div></div>`; };

/* ---------- podpis ---------- */
const signHtml = q => { const k = V.nalog ? 'n' : 'q', s = signed(q, V.nalog), old = q.signs?.[k] && !s; return s ? `<div class="opom row sp"><span><b>Podpisano</b><br>${esc(s.name)}, ${esc(s.at)}</span><button class="txt" data-a="signDel">Odstrani</button></div>` : `${old ? '<p class="warn">Predračun je bil po podpisu spremenjen, zato stari podpis ni več na njem.</p>' : ''}<button class="sec big-b" data-a="sign">${ic(I.pen)}${V.nalog ? 'Stranka potrdi opravljeno delo' : 'Stranka podpiše zdaj'}</button>`; };
function signSheet() {
  const q = Q(), nal = V.nalog; let pick = q.ai || 0, ink = false, last = null;
  sheet(`<div><h2>${nal ? 'Potrditev opravljenega dela' : 'Potrditev naročila'}</h2>${q.alt && !nal ? `<div class="seg" id="sg-v">${[0, 1].map(i => `<button type="button" data-k="${i}" aria-pressed="${i === pick}">${'AB'[i]} ${esc(vname(q, i))}<br>${eur(totals(variants(q)[i]).all)}</button>`).join('')}</div>` : `<p>${esc(q.no)}${nal ? '' : ' · <b>' + eur(totals(q).all) + '</b>'}</p>`}<label class="f">Ime in priimek<input id="sg-n" value="${esc(q.client.name)}" autocomplete="off"></label><div class="pad"><canvas id="sg-c" aria-label="Prostor za podpis"></canvas><span>Podpis s prstom</span></div><p class="mut">Podpis je potrditev na predračunu, ne kvalificiran elektronski podpis.</p><div class="row"><button class="txt" id="sg-x">Počisti</button><button class="sec" data-a="close">Prekliči</button><button class="go grow" id="sg-ok" disabled>Potrjujem</button></div></div>`);
  const c = $('#sg-c'), x = c.getContext('2d'), b = c.getBoundingClientRect(), dp = 2; c.width = b.width * dp; c.height = b.height * dp; x.scale(dp, dp); x.lineWidth = 2.6; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#1a2a5e'; const box = [1e9, 1e9, 0, 0];
  const P = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, mark = p => { box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]); };
  c.onpointerdown = e => { last = P(e); mark(last); try { c.setPointerCapture(e.pointerId); } catch { } }; c.onpointermove = e => { if (!last) return; for (const v of (e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e])) { const p = P(v); x.beginPath(); x.moveTo(...last); x.lineTo(...p); x.stroke(); mark(p); last = p; } if (box[2] - box[0] + box[3] - box[1] > 40) { ink = true; $('#sg-ok').disabled = false; c.parentElement.classList.add('has'); } }; c.onpointerup = c.onpointercancel = () => { last = null; };
  $('#sg-x').onclick = () => { x.clearRect(0, 0, b.width, b.height); ink = false; box[0] = box[1] = 1e9; box[2] = box[3] = 0; $('#sg-ok').disabled = true; c.parentElement.classList.remove('has'); };
  if ($('#sg-v')) $('#sg-v').onclick = e => { const t = e.target.closest('button'); if (!t) return; pick = +t.dataset.k; $('#sg-v').querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z === t)); };
  $('#sg-ok').onclick = () => {
    const n = $('#sg-n').value.trim(); if (!n) { $('#sg-n').focus(); return; } if (!ink) return; const x0 = Math.max(0, box[0] - 5), y0 = Math.max(0, box[1] - 5), w = Math.min(b.width, box[2] + 5) - x0, h = Math.min(b.height, box[3] + 5) - y0, o = document.createElement('canvas'), k = Math.min(1, 340 / w); o.width = w * k; o.height = h * k; o.getContext('2d').drawImage(c, x0 * dp, y0 * dp, w * dp, h * dp, 0, 0, o.width, o.height);
    if (!q.client.name) q.client.name = n; if (q.alt && !nal && pick !== (q.ai || 0)) swapAlt(q); const d = new Date(); (q.signs ||= {})[nal ? 'n' : 'q'] = { src: o.toDataURL('image/png'), name: n, at: `${fdate(today())} ${EN ? 'at' : 'ob'} ${d.getHours()}${EN ? ':' : '.'}${String(d.getMinutes()).padStart(2, '0')}`, key: hashStr(signKey(q)) }; if (!nal) { q.status = 'sprejet'; delete q.ready; delete q.ok; } rememberClient(q.client); save(); closeSheet(); render(); buzz(30); toast(nal ? 'Delo je potrjeno.' : 'Podpisano. Predračun je sprejet.');
  };
}
const buzz = n => { try { navigator.vibrate?.(n); } catch { } };

/* ---------- narekovanje: program samo posluša; besedilo spreminja v predračun v napravi ---------- */
const SRec = HOSTED ? null : (window.SpeechRecognition || window.webkitSpeechRecognition);
let rec = null, want = false, base = '', heard = '', fails = 0, quiet = 0, wake = null, D = null;
const canHear = () => !!SRec && navigator.onLine;
const micSay = m => { const e = $('#li-s'); if (e) e.textContent = m; };
const micOn = v => { document.body.classList.toggle('hear', v); const b = $('#li-m'); if (b) { b.setAttribute('aria-pressed', v); b.querySelector('.wave').innerHTML = ic(v || canHear() ? I.mic : I.pen); b.querySelector('b').textContent = v ? 'Poslušam' : canHear() ? 'Začni poslušati' : 'Napiši'; } };
function hearStop(msg) { want = false; try { rec?.stop(); } catch { } try { wake?.release?.(); } catch { } wake = null; micOn(false); if (msg) micSay(msg); }
function hearStart() {
  if (!canHear()) { micSay(navigator.onLine ? 'Ta brskalnik ne pozna poslušanja. Napiši ali uporabi mikrofon na tipkovnici.' : 'Ni interneta. Napiši, vse ostalo deluje enako.'); $('#li-t')?.focus(); return; }
  want = true; fails = 0; quiet = Date.now(); hearRun(); try { navigator.wakeLock?.request('screen').then(w => { if (want) wake = w; else w.release(); }).catch(() => { }); } catch { }
}
/* Ena seja poslušanja; ko jo brskalnik konča, se začne nova, dokler mojster ne ustavi */
function hearRun() {
  if (rec || !want || V.v !== 'listen') return; const and = /Android/.test(navigator.userAgent), r = rec = new SRec(); r.lang = EN ? 'en-GB' : 'sl-SI'; r.interimResults = true; r.continuous = !and; r.maxAlternatives = 1; heard = '';
  r.onresult = e => { if (rec !== r) return; const l = [...e.results]; heard = (and ? [l.at(-1)] : l).map(x => x[0].transcript.trim()).filter(Boolean).join('. '); quiet = Date.now(); fails = 0; const T = $('#li-t'); if (T) { T.value = join(base, heard); T.scrollTop = T.scrollHeight; } understand(); };
  r.onerror = e => { if (['not-allowed', 'service-not-allowed'].includes(e.error)) hearStop('Mikrofon ni dovoljen. Dovoli ga v nastavitvah brskalnika ali napiši.'); else if (e.error === 'network') hearStop('Povezava je prešibka za poslušanje. Napiši, vse ostalo deluje.'); else if (['language-not-supported', 'audio-capture'].includes(e.error)) hearStop('Poslušanje v slovenščini tu ne deluje. Uporabi mikrofon na tipkovnici ali napiši.'); else if (e.error !== 'no-speech') fails++; };
  r.onend = () => { if (rec !== r) return; rec = null; if (heard) { base = join(base, heard) + '.'; heard = ''; keepText(); } if (!want) return micOn(false); if (Date.now() - quiet > 60000) return hearStop('Ustavil sem se, ker minuto ni bilo govora. Tapni za nadaljevanje.'); if (++fails > 40) return hearStop('Poslušanje se je prekinilo. Tapni za nadaljevanje.'); setTimeout(hearRun, fails > 5 ? 900 : 150); };
  try { r.start(); micOn(true); micSay('Govori naravno. Popraviš se tako, da poveš še enkrat.'); } catch { rec = null; hearStop('Poslušanja ni bilo mogoče začeti. Napiši ali poskusi znova.'); }
}
const join = (a, b) => !b ? a : !a ? b.replace(/^./, c => c.toUpperCase()) : (/[.!?]$/.test(a.trim()) && (b = b.replace(/^./, c => c.toUpperCase())), a).replace(/\s+$/, '') + (/[.,;!?:]$/.test(a.trim()) ? ' ' : '. ') + b;
const keepText = () => { if (V.v === 'listen') { V.li.text = join(base, heard); S.wip = V.li; save(); } };
const partJob = (p, i) => { const f = V.li.pick?.[i]; if (f && JB(f) && p.job?.id !== f) setJob(S, p, JB(f)); return p; };
function understand() {
  const text = $('#li-t')?.value ?? V.li.text; D = parseDictation(S, text); D.parts.forEach(partJob); const ps = D.parts.filter(p => p.job); keepText();
  let lines = []; const html = ps.map((p, i) => {
    const l = partLines(S, p, 'g' + i); lines.push(...l); const v = values(p.job, p.jd), need = !measured(p.job, v) ? (p.job.room ? 'mere prostora' : p.job.in.filter(x => x.t === 'm').map(x => x.l.toLowerCase())[0]) : '';
    return `<section class="card heard"><div class="row sp"><h2>${esc(p.job.n)}</h2><b class="num">${l.length ? eur(r2(l.reduce((a, x) => a + lineNet(x), 0))) : ''}</b></div>${p.hit.size || need ? `<ul>${[...p.hit.values()].map(([a, b, u]) => `<li><span>${esc(a)}</span><b>${esc(b)} ${esc(u)}</b></li>`).join('')}${need ? `<li class="need"><span>Manjka</span><b>${esc(need)}</b></li>` : ''}</ul>` : ''}${p.alts.length > 1 ? `<div class="chips">${p.alts.filter(j => j !== p.job).slice(0, 3).map(j => `<button data-a="liJob" data-i="${i}" data-id="${j.id}">Raje ${esc(j.n.toLowerCase())}</button>`).join('')}</div>` : ''}</section>`; });
  const c = D.client, ex = [c.name && ['Stranka', c.name], c.phone && ['Telefon', c.phone], c.addr && ['Naslov', c.addr], c.email && ['E-pošta', c.email], D.disc && ['Popust', qty(D.disc) + ' %'], D.vat && S.set.vat && ['DDV', { a: '9,5 %', b: '22 %', r: 'obrnjena' }[D.vat]], D.days && ['Velja', D.days + ' dni'], D.note && ['Opomba', D.note]].filter(Boolean);
  if (ex.length) html.push(`<section class="card heard"><ul>${ex.map(([a, b]) => `<li><span>${a}</span><b>${esc(b)}</b></li>`).join('')}</ul></section>`);
  const o = $('#li-o'); if (o) o.innerHTML = html.join('') || (text.trim() ? '<div class="empty">Dela še nisem prepoznal. Povej vrsto dela, na primer »kopalnica« ali »beljenje sobe«.</div>' : `<div class="opom"><b>Na primer</b><p>${esc(sayEx())}</p></div>`);
  const t = totals({ lines, vat: defVat(), disc: D.disc || 0 }); $('#bar').innerHTML = `<div><span class="sum"><b>${eur(t.net)}</b><span>${lines.length ? `${lines.length} postavk · ${qty(t.h)} h` : 'brez DDV'}</span></span><button class="go" data-a="liDone" ${lines.length ? '' : 'disabled'}>${ic(I.doc)}Pripravi PDF</button></div>`;
  if (D.end && lines.length) { clearTimeout(understand.t); understand.t = setTimeout(() => V.v === 'listen' && A.liDone(), 700); }
}
const sayEx = () => { const k = S.trades.find(x => SAY[x]); if (k) return SAY[k]; const j = JOBS.find(x => S.trades.includes(x.t)) || JOBS[0], m = j.in.find(x => x.t === 'm' || x.t === 'n'); return `${j.n}${m ? `, ${m.l.toLowerCase()} ${m.t === 'm' ? 20 : 4}` : ''}. Stranka Ana Novak.`; };
views.listen = () => {
  const li = V.li, ear = canHear(); nav(0); head('Povej delo', 'liBack', '', 1); base = li.text || ''; heard = ''; setTimeout(() => { if (V.v !== 'listen') return; understand(); micOn(want && !!rec); if (V.auto) { V.auto = 0; hearStart(); } });
  return `<div class="two"><div class="col"><section class="card">${SRec ? `<button class="ear" id="li-m" data-a="liMic" aria-pressed="false"><span class="wave">${ic(ear ? I.mic : I.pen)}</span><b>${ear ? 'Začni poslušati' : 'Napiši'}</b></button>` : ''}<p class="mut" id="li-s" role="status">${want ? 'Govori naravno. Popraviš se tako, da poveš še enkrat.' : ear ? 'Tapni in povej delo, mere, posebnosti in stranko.' : navigator.onLine ? 'Napiši ali uporabi mikrofon na tipkovnici.' : 'Ni interneta, zato napiši. Slike, izračun in PDF delujejo.'}</p><label class="f">Povedano<textarea id="li-t" placeholder="${esc(sayEx())}" autocomplete="off">${esc(base)}</textarea></label><div class="row"><button class="sec grow" data-a="cam">${ic(I.cam)}Slikaj</button><button class="sec grow" data-a="gal">Iz galerije</button>${li.text ? '<button class="txt" data-a="liClear">Počisti</button>' : ''}</div>${photosHtml(li.photos)}</section>
  <details class="card"><summary>Kaj vse lahko povem?</summary><ul class="tips"><li><b>Mere:</b> 2,4 krat 2 krat 2,5 · stene 20 kvadratov</li><li><b>Popravek:</b> ne, širina je 2,2</li><li><b>Posebnosti:</b> odstranim stare ploščice · brez odvoza</li><li><b>Dodatek:</b> dodaj nišo · dodaj 2 uri popravil</li><li><b>Cena:</b> ploščice so po 32 evrov · popust 5 procentov</li><li><b>Stranka:</b> stranka Ana Novak, telefon 040 …</li><li><b>Več del:</b> naslednje delo, beljenje sobe 5 krat 4</li><li><b>Konec:</b> pripravi PDF</li></ul></details></div><div class="col" id="li-o" aria-live="polite"></div></div>`;
};
/* Povedano -> predračun */
function dictated(d, li) {
  const old = li.add && S.quotes.find(x => x.id === li.add), q = old || newQuote(), ps = d.parts.filter(p => p.job && partLines(S, p, 'x').length);
  for (const p of ps) { const g = { id: uid(), name: p.job.n, jd: JSON.parse(JSON.stringify(p.jd)) }; if (p.rm.size) g.rm = [...p.rm]; let l = partLines(S, p, g.id); if (q.lines.some(x => x.item === 'zascita')) { (g.rm ||= []).push('zascita'); l = l.filter(x => x.item !== 'zascita'); } if (!q.groups.length && VAT22.has(p.job.t) && q.vat === 'a') q.vat = 'b'; q.groups.push(g); q.lines.push(...l); S.use[p.job.id] = (S.use[p.job.id] || 0) + 1; }
  if (d.client.name) { const known = S.clients.find(c => norm(c.name) === norm(d.client.name)); if (known) Object.assign(q.client, known); } for (const k in d.client) if (d.client[k]) q.client[k] = d.client[k];
  if (d.disc) q.disc = d.disc; if (d.days) q.days = d.days; if (d.vat && S.set.vat) q.vat = d.vat; if (d.note) q.note = d.note + (q.note ? '\n' + q.note : ''); q.photos.push(...li.photos); q.said = (q.said ? q.said + '\n' : '') + li.text; return q;
}

Object.assign(views, TOUR_V, checkView); Object.assign(A, TOUR_A, CHECK_A);
Object.assign(A, {
  voice: () => { const li = { listen: 1, text: '', photos: [], add: V.add || '' }; V = { v: 'listen', li, auto: canHear() }; render(); scrollTo(0, 0); },
  liMic: () => { want ? hearStop('Ustavljeno. Tapni za nadaljevanje.') : hearStart(); }, liJob: e => { (V.li.pick ||= {})[e.dataset.i] = e.dataset.id; keepText(); understand(); },
  liClear: () => { const o = { text: V.li.text, pick: V.li.pick }; hearStop(); V.li.text = ''; delete V.li.pick; save(); keep(); toast('Besedilo je počiščeno.', 'Razveljavi', () => { Object.assign(V.li, o); save(); keep(); }); },
  liBack: () => { const li = V.li, out = () => { S.wip = null; save(); li.add ? go('quote', { id: li.add }) : go('home'); }; hearStop(); if (li.text.trim() || li.photos.length) ask('Zavržem povedano?', 'Besedilo in slike še niso v predračunu.', 'Zavrzi', () => { li.photos.forEach(p => del('ph:' + p.id).catch(() => { })); out(); }); else out(); },
  liDone: () => { if (V.v !== 'listen') return; clearTimeout(understand.t); base = $('#li-t').value; heard = ''; V.li.text = base; understand(); clearTimeout(understand.t); if (!D.parts.some(p => p.job && partLines(S, p, 'x').length)) return; const li = V.li; want = false; try { rec?.abort(); } catch { } rec = null; hearStop(); const q = dictated(D, li); S.wip = null; save(); buzz(20); go('view', { id: q.id }); toast('Predračun je pripravljen. Preglej ga pred pošiljanjem.'); },
  toQuote2: () => go('quote', { id: V.id }), sign: () => { if (!Q().lines.length) return; signSheet(); }, signDel: () => { const q = Q(), k = V.nalog ? 'n' : 'q', s = q.signs[k], st = q.status; delete q.signs[k]; if (!V.nalog && st === 'sprejet') q.status = q.sentAt ? 'poslan' : 'osnutek'; save(); keep(); toast('Podpis je odstranjen.', 'Razveljavi', () => { q.signs[k] = s; q.status = st; save(); keep(); }); },
  altAdd: () => { const q = Q(), m = {}, c = JSON.parse(JSON.stringify({ lines: q.lines, groups: q.groups })); c.groups.forEach(g => { const i = uid(); m[g.id] = i; g.id = i; }); c.lines.forEach(l => { l.id = uid(); l.g = m[l.g] || ''; }); q.ai = 0; q.alt = c; swapAlt(q); save(); render(); scrollTo(0, 0); toast('To je kopija za boljšo izvedbo. Popravi postavke in cene.'); },
  variant: e => { const q = Q(); if ((q.ai || 0) !== +e.dataset.n) { swapAlt(q); save(); keep(); } },
  altDel: () => { const q = Q(), old = { lines: q.lines, groups: q.groups, alt: q.alt, ai: q.ai }; q.lines = q.alt.lines; q.groups = q.alt.groups; delete q.alt; q.ai = 0; save(); keep(); toast('Izvedba je odstranjena.', 'Razveljavi', () => { Object.assign(q, old); save(); keep(); }); },
  altName: () => { const q = Q(); sheet(`<form id="fv"><h2>Imeni izvedb</h2><label class="f">A<input id="vn0" maxlength="40" value="${esc(vname(q, 0))}"></label><label class="f">B<input id="vn1" maxlength="40" value="${esc(vname(q, 1))}"></label><button class="go">Shrani</button></form>`); $('#fv').onsubmit = e => { e.preventDefault(); q.vn = [0, 1].map(i => $('#vn' + i).value.trim() || ['Osnovna izvedba', 'Boljša izvedba'][i]); save(); closeSheet(); keep(); }; },
  nudge: e => {
    const q = S.quotes.find(x => x.id === e.dataset.id), c = q.client, d = q.sentAt || q.date, end = addDays(q.date, num(q.days));
    sheet(`<div><h2>Opomni: ${esc(c.name || q.no)}</h2><label class="f">Sporočilo<textarea id="nu-t" style="min-height:170px">${esc(EN ? `Hello,\n\non ${fdate(d)} I sent you the quote ${q.no} for ${eur(totals(q).all)}. Have you had a chance to decide, or do you have any questions?${end >= today() ? ` The quote is valid until ${fdate(end)}.` : ''}\n\nKind regards${S.set.name ? '\n' + S.set.name : ''}${S.set.phone ? '\n' + S.set.phone : ''}` : `Pozdravljeni,\n\n${fdate(d)} sem vam poslal predračun ${q.no} v znesku ${eur(totals(q).all)}. Zanima me, ali ste se že odločili oziroma imate kakšno vprašanje.${end >= today() ? ` Predračun velja do ${fdate(end)}.` : ''}\n\nLep pozdrav${S.set.name ? '\n' + S.set.name : ''}${S.set.phone ? '\n' + S.set.phone : ''}`)}</textarea></label><div class="g2">${c.phone ? '<a class="go" id="nu-w" target="_blank" rel="noopener">WhatsApp</a><a class="sec" id="nu-s">SMS</a>' : ''}${c.email ? '<a class="sec" id="nu-e">E-pošta</a>' : ''}<button class="sec" id="nu-c">Kopiraj</button></div>${c.phone ? `<a class="txt" href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ''))}">Pokliči ${esc(c.phone)}</a>` : ''}<h3>Ali je že odgovoril?</h3><div class="g2"><button class="sec" id="nu-y">Sprejel</button><button class="sec" id="nu-n">Zavrnil</button></div><button class="txt" id="nu-l">Spomni me čez pet dni</button></div>`);
    const T = $('#nu-t'), up = () => { const t = encodeURIComponent(T.value); if ($('#nu-w')) { $('#nu-w').href = `https://wa.me/${telNo(c.phone)}?text=${t}`; $('#nu-s').href = `sms:+${telNo(c.phone)}?&body=${t}`; } if ($('#nu-e')) $('#nu-e').href = `mailto:${encodeURIComponent(c.email).replace('%40', '@')}?subject=${encodeURIComponent(X('Predračun ' + q.no))}&body=${t}`; }; up(); T.oninput = up;
    const done = (st, m) => { if (st) q.status = st; else q.nudge = today(); save(); closeSheet(); keep(); toast(m); };
    for (const i of ['nu-w', 'nu-s', 'nu-e']) if ($('#' + i)) $('#' + i).onclick = () => setTimeout(() => done('', 'Sporočilo je pripravljeno. Pošlješ ga sam.'), 300);
    $('#nu-c').onclick = async () => { try { await navigator.clipboard.writeText(T.value); done('', 'Kopirano.'); } catch { T.select(); } }; $('#nu-y').onclick = () => done('sprejet', 'Odlično, predračun je sprejet.'); $('#nu-n').onclick = () => done('zavrnjen', 'Označeno kot zavrnjeno.'); $('#nu-l').onclick = () => done('', 'Prav, spomnim te čez pet dni.');
  }
});

/* ---------- vrstica za računanje nad tipkovnico ---------- */
const ops = document.createElement('div'); ops.id = 'ops'; ops.hidden = true; ops.innerHTML = ['+', '−', '×', ':', '(', ')'].map(c => `<button type="button" tabindex="-1" data-op="${c}">${c}</button>`).join('') + '<output></output><button type="button" tabindex="-1" class="nx" data-op="next">Naprej</button>'; document.body.append(ops);
let opE = null; const opsPos = () => { const v = window.visualViewport; if (!ops.hidden && v) ops.style.bottom = Math.max(0, innerHeight - v.height - v.offsetTop) + 'px'; }, opsVal = () => { ops.querySelector('output').textContent = opE && isExpr(opE.value) ? '= ' + qty(num(opE.value)) : ''; };
window.visualViewport?.addEventListener('resize', opsPos); window.visualViewport?.addEventListener('scroll', opsPos);
document.addEventListener('focusin', e => { const ok = e.target.matches('main input[inputmode=decimal]') && matchMedia('(pointer:coarse)').matches; opE = ok ? e.target : null; ops.hidden = !ok; document.body.classList.toggle('typing', ok); if (ok) { opsPos(); opsVal(); } });
document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches?.('main input[inputmode=decimal]')) { ops.hidden = true; opE = null; document.body.classList.remove('typing'); } }, 60));
document.addEventListener('input', e => { if (e.target === opE) opsVal(); });
ops.addEventListener('pointerdown', e => { e.preventDefault(); const b = e.target.closest('button'); if (!b || !opE) return; const c = b.dataset.op; if (c === 'next') { const l = [...document.querySelectorAll('main input[inputmode=decimal]')], n = l[l.indexOf(opE) + 1]; n ? n.focus() : opE.blur(); n?.scrollIntoView({ block: 'center' }); return; } const a = opE.selectionStart ?? opE.value.length, z = opE.selectionEnd ?? a, all = a === 0 && z === opE.value.length && z > 0, p = all ? z : a; opE.value = opE.value.slice(0, p) + c + opE.value.slice(all ? z : z); opE.setSelectionRange(p + 1, p + 1); opE.dispatchEvent(new Event('input', { bubbles: true })); });


/* ---------- dogodki ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b); else if (e.target === $('#dlg')) closeSheet(); });
$('#dlg').addEventListener('close', () => { $('#dlg').oninput = null; $('#dlg').innerHTML = ''; });
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset, id = t.id, q = V.id && Q();
  if (id === 'find') { find = t.value; $('#jobs').innerHTML = jobsHtml(); } else if (id === 'findq') { find = t.value; $('#ql').innerHTML = listHtml(); } else if (id === 'findc') { find = t.value; $('#cl').innerHTML = catHtml(); } else if (id === 'findl') addList(t.value);
  else if (id === 'li-t') { base = t.value; heard = ''; if (rec) { const o = rec; rec = null; try { o.abort(); } catch { } if (want) setTimeout(hearRun, 1200); } understand(); }
  else if (d.price) { const it = d.price, v = num(t.value); if (S.own[it]) S.own[it].p = v; else if (t.value.trim()) (S.cat[it] ||= {}).p = r2(v); else if (S.cat[it]) delete S.cat[it].p; t.closest('.li')?.classList.toggle('mine', !!t.value.trim()); save(); }
  else if (d.ck) checkInput(t);
  else if (V.v === 'job' && !t.closest('dialog')) {
    const jd = V.jd; if (d.room) jd.rooms[d.room][d.k] = t.value; else if (id === 'i-mat') jd.mat = t.checked; else if (id === 'i-km') jd.km = t.value; else if (d.k) { if (t.type === 'checkbox') jd.vals[d.k] = t.checked; else if (t.value.trim() === '' && JB(jd.job).in.find(i => i.k === d.k).t === 'm') delete jd.vals[d.k]; else jd.vals[d.k] = t.value; t.classList.remove('auto'); } else return; save(); live();
  } else if (d.s) { S.set[d.s] = t.value; save(); miniLater(); } else if (id === 's-vat') { S.set.vat = t.checked; save(); miniLater(); } else if (id === 's-urno') { S.set.urno = t.checked; save(); }
  else if (q) {
    if (d.c) { q.client[d.c] = t.value; if (d.c === 'name') { const c = S.clients.find(c => c.name === t.value); if (c) for (const k of ['addr', 'email', 'phone', 'tax']) if (!q.client[k]) $('#c-' + k).value = q.client[k] = c[k] || ''; } }
    else if (id === 'q-disc') q.disc = Math.min(100, num(t.value)); else if (id === 'q-days') q.days = num(t.value); else if (id === 'q-note') q.note = t.value; else if (id === 'q-hours') q.hours = S.set.hours = t.checked; else if (id === 'q-no') { if (t.value.trim()) q.no = t.value.trim(); } else if (id === 'q-date') { if (t.value) q.date = t.value; } else return; save(); barQ();
  }
});
document.addEventListener('toggle', e => { const k = { 'd-more': 'more', 'd-cust': 'cust', 'd-look': 'look' }[e.target.id]; if (k) V[k] = e.target.open; }, true);
document.addEventListener('focusin', e => { if (V.v === 'job' && e.target.matches('main input[inputmode]')) e.target.select(); });
if (EN) document.addEventListener('focusout', e => { const t = e.target; if (t.matches?.('input[inputmode=decimal]') && /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t.value)) { t.value = t.value.replace(/,/g, ''); t.dispatchEvent(new Event('input', { bubbles: true })); } }, true);
document.addEventListener('focusout', () => setTimeout(live));
document.addEventListener('focusout', e => { if (e.target.matches?.('input[inputmode=decimal]') && isExpr(e.target.value)) { e.target.value = raw(num(e.target.value)); e.target.dispatchEvent(new Event('input', { bubbles: true })); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && V.v === 'job' && e.target.matches('main input[inputmode]')) { const l = [...document.querySelectorAll('main input[inputmode]')], n = l[l.indexOf(e.target) + 1]; e.preventDefault(); n ? n.focus() : e.target.blur(); } });
async function takePhotos(files) { const l = photosNow(); for (const f of [...files]) { if (l.length >= 12) { toast('Največ 12 fotografij na predračun.'); break; } try { const d = await shrink(f), id = uid(); PH[id] = d; await put('ph:' + id, d).catch(() => toast('Fotografije ni bilo mogoče trajno shraniti.')); l.push({ id, cap: '' }); } catch { toast('Te slike ni mogoče odpreti. Uporabi JPG ali PNG.'); } } save(); keep(); }
for (const i of ['f-cam', 'f-gal']) $('#' + i).onchange = async e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) await takePhotos(f); };
$('#f-logo').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) try { await setLogo(f); } catch { toast('Logotipa ni mogoče odpreti. Uporabi PNG ali JPG.'); } };
$('#f-pic').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) try { const d = await squarePic(f), used = Object.values(S.pics).reduce((a, x) => a + x.length, 0); if (used > 7e5) return toast('Prostor za slike postavk je poln. Odstrani kakšno, ki je ne rabiš.'); picNew = d; picShow(); } catch { toast('Te slike ni mogoče odpreti. Uporabi JPG ali PNG.'); } };
$('#f-json').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; let o; try { o = JSON.parse(await f.text()); } catch { } const s = o?.state;
  if (o?.app !== 'predracun-v-minuti' || !Array.isArray(s?.quotes) || !s.set) return toast('To ni varnostna kopija te aplikacije.');
  ask('Obnovim iz kopije?', `Kopija vsebuje ${s.quotes.length} predračunov. Zamenjala bo vse trenutne podatke v tej napravi.`, 'Obnovi', async () => { PH = {}; for (const [k, d] of Object.entries(o.photos || {})) if (OKID.test(k) && IMG.test(d)) { PH[k] = d; await put('ph:' + k, d).catch(() => { }); } const uid = S.uid; S = fix(s); S.uid = uid; S.at = {}; S.dead = {}; prime({ ...newState(), quotes: [] }); await flush(); go('home'); toast('Podatki so obnovljeni.'); });
};
const IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, HEX = /^#[0-9a-f]{6}$/i, OKID = /^[\w-]{1,40}$/;
/* Prečisti stanje iz kopije ali oblaka in dopolni manjkajoča polja */
const fix = s => {
  const n = newState(), o = { ...n, ...s, set: { ...n.set, ...s.set }, at: { ...s.at }, dead: { ...s.dead } };
  if (o.set.logo && !IMG.test(o.set.logo)) o.set.logo = ''; if (!HEX.test(o.set.color)) o.set.color = '#b93a14'; if (!HEX.test(o.set.logoC || '')) o.set.logoC = ''; if (!TPL[o.set.tpl]) o.set.tpl = 'moderen';
  o.trades = (o.trades || []).filter(k => TRADES[k]); o.quotes = (o.quotes || []).filter(q => OKID.test(q?.id) && Array.isArray(q.lines) && Array.isArray(q.groups));
  for (const q of o.quotes) { if (q.ready) q.ready = { on: /^\d{4}-\d\d-\d\d$/.test(q.ready.on) ? q.ready.on : '', was: +q.ready.was || 0 }; if (q.ok && typeof q.ok !== 'object') delete q.ok; q.photos = (q.photos || []).filter(p => OKID.test(p.id)); q.no = String(q.no); if (!['osnutek', 'poslan', 'sprejet', 'zavrnjen'].includes(q.status)) q.status = 'osnutek'; if (!/^\d{4}-\d\d-\d\d$/.test(q.date)) q.date = today(); if (!(q.vat in VAT)) q.vat = 'b'; q.lines = q.lines.filter(l => OKID.test(l.id)); q.groups = q.groups.filter(g => OKID.test(g.id)); for (const g of q.groups) if (g.jd && !JB(g.jd.job)) delete g.jd; for (const l of q.lines) { l.q = +l.q || 0; l.p = +l.p || 0; l.t = l.t === 'm' ? 'm' : 'd'; if (!OKID.test(l.g)) l.g = ''; } }
  for (const [k, x] of Object.entries(o.own = { ...o.own })) if (!OKID.test(k) || !x) delete o.own[k]; o.sets = (o.sets || []).filter(x => OKID.test(x?.id) && Array.isArray(x.lines)); for (const x of o.sets) { if (x.groups && !Array.isArray(x.groups)) delete x.groups; if (x.groups) { x.groups = x.groups.filter(g => OKID.test(g.id)); for (const g of x.groups) if (g.jd && !JB(g.jd.job)) delete g.jd; } } o.pics = Object.fromEntries(Object.entries(o.pics || {}).filter(([k, v]) => (OKID.test(k) || ITEMS[k]) && (v === '' || IMG.test(v) && v.length < 6e4))); if (!SKINS[o.set.skin]) o.set.skin = 'meter'; o.clients = (o.clients || []).filter(c => c?.name);
  for (const q of o.quotes) { if (q.alt && !(Array.isArray(q.alt.lines) && Array.isArray(q.alt.groups))) delete q.alt; if (q.alt) { q.ai = q.ai ? 1 : 0; q.alt.lines = q.alt.lines.filter(l => OKID.test(l.id)); q.alt.groups = q.alt.groups.filter(g => OKID.test(g.id)); for (const g of q.alt.groups) if (g.jd && !JB(g.jd.job)) delete g.jd; for (const l of q.alt.lines) { l.q = +l.q || 0; l.p = +l.p || 0; l.t = l.t === 'm' ? 'm' : 'd'; if (!OKID.test(l.g)) l.g = ''; } } for (const k in q.signs || {}) if (!IMG.test(q.signs[k]?.src || '')) delete q.signs[k]; }
  const old = Date.now() - 180 * 864e5; for (const k in o.dead) if (!(o.dead[k] > old)) delete o.dead[k]; return o;
};

/* ---------- račun ---------- */
const afterSync = () => { if (V.v === 'start' && S.trades.length) V = { v: 'home' }; if (V.id && !Q()) V = { v: 'home' }; if (V.v !== 'job' && V.v !== 'listen' && V.v !== 'prep' && V.v !== 'tour' && V.v !== 'check' && !$('#dlg').open && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) keep(); };
const cloud = {
  /* prijavljen uporabnik: prvič prevzame podatke naprave, ob drugem računu se podatki zamenjajo in ne pomešajo */
  async user(id) {
    if (S.uid && S.uid !== id) { await put('state:' + S.uid, JSON.parse(JSON.stringify(S))); const o = await get('state:' + id).catch(() => null); S = fix(o || {}); prime(S); V = { v: S.trades.length ? 'home' : 'start' }; PH = {}; closeSheet(); render(); }
    if (!S.uid) cloud.first = true; S.uid = id; await flush();
  },
  async restore(json) {
    const id = window.RXCloud.user()?.id; if (!id) return; if (S.uid !== id) await cloud.user(id);
    let c = null; try { c = json && JSON.parse(json); } catch { } if (!c) { cloud.first = false; mirror(S); return; }
    stamp(S); const wip = V.v === 'job' ? V.jd : V.v === 'listen' ? V.li : S.wip; S = merge(S, fix(c), cloud.first); cloud.first = false; S.wip = V.v === 'job' && V.jd.edit ? null : wip; S.uid = id; prime(S); await flush(); afterSync();
  }
};

/* ---------- zagon ---------- */
(async () => {
  DB = await openDB(); let s = await get('state').catch(() => null); if (!s) try { s = JSON.parse(localStorage.getItem(CK)); } catch { } if (s) S = fix(s); else if (SKINS[window.__skin]) S.set.skin = window.__skin; prime(S);
  let gone = false; try { gone = !!localStorage.getItem('rx_cloud_deleted'); } catch { } if (gone) S.uid = '';
  for (const [w, k] of [['400', 'r'], ['700', 'b']]) try { const f = new FontFace('PDFSans', `url(data:font/ttf;base64,${PDF_FONT[k]})`, { weight: w }); document.fonts.add(await f.load()); } catch { }
  if (S.wip?.listen && Array.isArray(S.wip.photos)) { await loadPh(S.wip.photos); V = { v: 'listen', li: S.wip }; } else if (S.wip && JB(S.wip.job)) { await loadPh(S.wip.photos); V = { v: 'job', jd: S.wip }; } else V = { v: S.trades.length ? 'home' : 'start' };
  render(); if (HOSTED) window.claude.use('downloads').then(d => downloads = d).catch(() => { });
  if (S.trades.length && S.quotes.length >= 5 && !S.uid && (!S.backup || addDays(S.backup, 21) < today())) toast('Čas je za varnostno kopijo.', 'Odpri', () => go('set'));
  if (gone) setTimeout(() => toast('Račun je izbrisan. Predračuni so še v tej napravi.', 'Izbriši tudi te', () => ask('Izbrišem vse v tej napravi?', 'Izbrisani bodo vsi predračuni, stranke in fotografije. Tega ni mogoče razveljaviti.', 'Izbriši', async () => { await tx('readwrite', o => o.clear()); location.reload(); })), 900);
  if (!HOSTED) startCloud(cloud);
  if (!HOSTED && 'serviceWorker' in navigator && location.protocol === 'https:') { const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => had ? toast('Na voljo je nova različica.', 'Osveži', async () => { await flush(); location.reload(); }) : (toast('Aplikacija zdaj deluje tudi brez interneta.'), offState())); navigator.serviceWorker.register('sw.js').catch(() => { }); }
  picsReady.then(() => { if (['cat', 'quote', 'view', 'set', 'prep', 'tour'].includes(V.v) && !$('#dlg').open && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) keep(); });
  net(); badge(); const go1 = new URLSearchParams(location.search).get('odpri'); if (go1 === 'primer' && ['home', 'start'].includes(V.v)) { history.replaceState(null, '', location.pathname); A.tour(); } else if (go1 && S.trades.length && V.v === 'home') { history.replaceState(null, '', location.pathname); if (go1 === 'povej') A.voice(); if (go1 === 'seznam') go('list'); }
})();
