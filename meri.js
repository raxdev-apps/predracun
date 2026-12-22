/* Merjenje na sliki: znan pravokotnik na isti ravnini -> homografija -> dejanske mere. */
function homography(p, w, h) {
  const q = [[0, 0], [w, 0], [w, h], [0, h]], A = [];
  for (let i = 0; i < 4; i++) { const [x, y] = p[i], [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
  for (let c = 0; c < 8; c++) {
    let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    if (Math.abs(A[m][c]) < 1e-12) return null; [A[c], A[m]] = [A[m], A[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((r, i) => r[8] / r[i]);
}
const convex = p => { let s = 0; for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4], c = p[(i + 2) % 4], z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(z) < 1e-6 || (s && Math.sign(z) !== s)) return false; s = Math.sign(z); } return true; };
/* Koordinate se najprej normalizirajo zaradi numerične stabilnosti. Vrne mere v metrih. */
function measureQuad(ref, area, wcm, hcm, size = 1000) {
  if (!convex(ref) || !convex(area) || !(wcm > 0) || !(hcm > 0)) return null;
  const n = p => p.map(([x, y]) => [x / size, y / size]), H = homography(n(ref), wcm / 100, hcm / 100); if (!H) return null;
  const den = p => H[6] * p[0] + H[7] * p[1] + 1, sg = Math.sign(den(n(ref)[0])), a = n(area);
  if (a.some(p => den(p) * sg < 0.05)) return null;
  const P = a.map(p => { const d = den(p); return [(H[0] * p[0] + H[1] * p[1] + H[2]) / d, (H[3] * p[0] + H[4] * p[1] + H[5]) / d]; });
  const D = (i, j) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); let s = 0;
  P.forEach((q, i) => { const r = P[(i + 1) % 4]; s += q[0] * r[1] - r[0] * q[1]; });
  return { w: (D(0, 1) + D(2, 3)) / 2, h: (D(1, 2) + D(3, 0)) / 2, a: Math.abs(s) / 2 };
}
const REFS = [['List A4', 21, 29.7], ['Vrata 80 × 200', 80, 200], ['Ploščica 60 × 60', 60, 60], ['Po meri', 100, 100]];
function openMeasure(src, targets, done) {
  const D = document.getElementById('meri'), im = new Image();
  im.onload = () => {
    const W = im.naturalWidth, H = im.naturalHeight, box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => [a * W, b * H]);
    let st = 0, ref = 0, rw = 21, rh = 29.7, R = box(.42, .4, .16, .2), A = box(.12, .15, .76, .7), drag = null, cv, g, k = 1, ox = 0, oy = 0;
    const dlgHtml = () => {
      const m = st ? measureQuad(R, A, rw, rh, Math.max(W, H)) : null;
      return st === 0 ? `<p><b>Označi znan predmet.</b> Povleci štiri točke na vogale predmeta, ki leži na isti ploskvi kot površina.</p>
        <div class="seg">${REFS.map((r, i) => `<button type="button" data-ref="${i}" aria-pressed="${i === ref}">${r[0]}</button>`).join('')}</div>
        <div class="row"><label>Širina <input id="m-w" inputmode="decimal" value="${raw(rw)}"> cm</label><label>Višina <input id="m-h" inputmode="decimal" value="${raw(rh)}"> cm</label><button type="button" class="txt" data-m="rot">Zavrti</button></div>
        <div class="row"><button type="button" class="sec grow" data-m="x">Prekliči</button><button type="button" class="go grow" data-m="next">Naprej</button></div>`
        : `<p><b>Označi površino.</b> Povleci točke na njene vogale. Mera je približna, zato jo preveri z metrom.</p>
        <p class="res">${m ? `${qty(m.w)} × ${qty(m.h)} m = ${qty(m.a)} m²` : 'Točke se križajo ali segajo predaleč'}</p>
        ${targets.length ? `<div class="row">${targets.map(t => `<button type="button" class="sec" data-t="${t.k}" ${m ? '' : 'disabled'}>${esc(t.l)}${t.has ? ' +' : ''}</button>`).join('')}</div><p>${targets.some(t => t.has) ? 'Kjer je znak +, se mera prišteje k že vpisani.' : 'Izberi, kam naj se mera vpiše.'}</p>` : ''}
        <div class="row"><button type="button" class="sec grow" data-m="back">Nazaj</button><button type="button" class="${targets.length ? 'sec' : 'go'} grow" data-m="save" ${m ? '' : 'disabled'}>Samo zapiši na sliko</button></div>`;
    };
    D.innerHTML = `<div><div class="cv"><canvas aria-label="Slika s točkami za merjenje"></canvas></div><div class="pan"></div></div>`;
    const pan = D.querySelector('.pan'), paint = () => { pan.innerHTML = dlgHtml(); };
    cv = D.querySelector('canvas'); g = cv.getContext('2d');
    const poly = (c, p, s, col, lw) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * s, y * s)); c.closePath(); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
    const draw = () => {
      const b = cv.parentElement.getBoundingClientRect(), dp = Math.min(devicePixelRatio || 1, 2); if (!b.width) return;
      cv.width = b.width * dp; cv.height = b.height * dp; g.setTransform(dp, 0, 0, dp, 0, 0);
      k = Math.min((b.width - 24) / W, (b.height - 24) / H); ox = (b.width - W * k) / 2; oy = (b.height - H * k) / 2;
      g.translate(ox, oy); g.drawImage(im, 0, 0, W * k, H * k);
      if (st) poly(g, R, k, '#ffffffaa', 1.5);
      const P = st ? A : R; poly(g, P, k, '#ffc42e', 3);
      P.forEach(([x, y], i) => { g.beginPath(); g.arc(x * k, y * k, drag === i ? 7 : 12, 0, 7); g.fillStyle = drag === i ? '#ffc42e55' : '#ffc42ecc'; g.fill(); g.strokeStyle = '#2b1d12'; g.lineWidth = 2; g.stroke(); });
      if (drag !== null) { // povečava pod prstom
        const [x, y] = P[drag], r = 58, z = 3 * k, lx = x * k > W * k / 2 ? r - ox + 10 : b.width - ox - r - 10, ly = r - oy + 10;
        g.save(); g.beginPath(); g.arc(lx, ly, r, 0, 7); g.fillStyle = '#000'; g.fill(); g.clip(); g.drawImage(im, lx - x * z, ly - y * z, W * z, H * z);
        g.strokeStyle = '#ffc42e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(lx - r, ly); g.lineTo(lx + r, ly); g.moveTo(lx, ly - r); g.lineTo(lx, ly + r); g.stroke(); g.restore();
        g.beginPath(); g.arc(lx, ly, r, 0, 7); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
      }
    };
    const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left - ox) / k, (e.clientY - b.top - oy) / k]; }; let off = [0, 0];
    cv.onpointerdown = e => { const p = pos(e), P = st ? A : R; let m = 1e9; P.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < m) { m = d; drag = i; } }); if (m * k > 70) { drag = null; return; } off = [P[drag][0] - p[0], P[drag][1] - p[1]]; try { cv.setPointerCapture(e.pointerId); } catch { } draw(); };
    cv.onpointermove = e => { if (drag === null) return; const p = pos(e); (st ? A : R)[drag] = [Math.max(0, Math.min(W, p[0] + off[0])), Math.max(0, Math.min(H, p[1] + off[1]))]; draw(); };
    cv.onpointerup = cv.onpointercancel = () => { if (drag === null) return; drag = null; draw(); if (st) paint(); };
    const annotate = m => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const u = Math.max(W, H) / 400; poly(x, A, 1, '#ffc42e', 2.2 * u); const tx = `${qty(m.w)} × ${qty(m.h)} m = ${qty(m.a)} m²`; x.font = `600 ${11 * u}px Figtree,sans-serif`; const w = x.measureText(tx).width + 12 * u, cx = Math.max(w / 2, Math.min(W - w / 2, A.reduce((s, p) => s + p[0], 0) / 4)), cy = A.reduce((s, p) => s + p[1], 0) / 4; x.fillStyle = '#ffc42e'; x.fillRect(cx - w / 2, cy - 9 * u, w, 18 * u); x.fillStyle = '#2b1d12'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tx, cx, cy); return c.toDataURL('image/jpeg', .8); };
    const ro = new ResizeObserver(draw), close = () => { ro.disconnect(); D.onclose = null; D.close(); D.innerHTML = ''; };
    pan.oninput = e => { if (e.target.id === 'm-w') rw = num(e.target.value); if (e.target.id === 'm-h') rh = num(e.target.value); };
    pan.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.m;
      if (b.dataset.ref) { ref = +b.dataset.ref; [, rw, rh] = REFS[ref]; paint(); }
      else if (a === 'rot') { [rw, rh] = [rh, rw]; paint(); }
      else if (a === 'x') close();
      else if (a === 'next') { if (!rw || !rh) return; st = 1; paint(); draw(); }
      else if (a === 'back') { st = 0; paint(); draw(); }
      else if (a === 'save' || b.dataset.t) { const m = measureQuad(R, A, rw, rh, Math.max(W, H)); if (!m) return; const img = annotate(m); close(); done(m, b.dataset.t, img); }
    };
    D.onclose = () => { ro.disconnect(); D.innerHTML = ''; };
    paint(); D.showModal(); ro.observe(cv.parentElement); draw();
  };
  im.src = src;
}
