// SURGITOME — (c) 2026 Piotr Spychalski, MD, PhD, Medical University of Gdańsk · piotr.spychalski@gumed.edu.pl · ORCID 0000-0001-7111-4660 · MIT License
// Poprawki globalne — górne piętro o jeden krąg wyżej (decyzja autora 12.12.2026; src/core/08p-poprawki-globalne.js, ANAT.UPPER):
// 1) każda trójka liczb w danych zabiegów górnego piętra ma znany rodzaj (punkt, kierunek, pominięta) — nowe pole z położeniem trzeba dopisać do ANAT.UPPER.KEYS;
// 2) punkty orientacyjne na wysokości kręgów z TK (L1 ≈ y 3,4, L2 ≈ 0,6, Th12 ≈ 6,2, Th11 ≈ 8,0; 1 krąg ≈ 2,8 j.): odźwiernik ≈ L1, pień trzewny Th12–L1,
//    trzustka (szyja–ogon) L1–L2, wnęka śledziony ≈ L1, wpust ≈ Th11; trzustka tła w TK (ANAT.PANC) przesunięta;
// 3) nerki i nadnercza (ANAT.ADRENAL, bez zmian) — narządy górnego piętra nie nachodzą na nie bardziej niż przed poprawką (≤ 0,5 j.);
// 3b) pary narządów w każdym wariancie nie nachodzą na siebie wyraźnie bardziej niż w układzie modelu (ANAT.UPPER.src);
// 3c) ciągłość: stykające się końce obiektów (przecięcia, zespolenia) nie rozchodzą się;
// 4) dane wspólne z innymi zabiegami nietknięte (jelito cienkie: żołądek w swoim układzie), odwrotność pola, pole zerowe w klatce piersiowej.
globalThis.THREE = require('three'); require(process.env.CORE || require('path').join(__dirname, '../dist/core.js'));
const A = ANAT, U = A.UPPER, errs = [];
function ok(c, m) { if (!c) errs.push(m); }
ok(U && typeof U.p === 'function', 'brak ANAT.UPPER');
if (U) {
  const IN = new Set(U.procs), KP = new Set(U.KEYS.point), KD = new Set(U.KEYS.dir), KS = new Set(U.KEYS.skip), bad = new Set();
  const isP = a => Array.isArray(a) && a.length === 3 && a.every(x => typeof x === 'number');
  function walk(v, key, where) {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) { if (isP(v)) { if (!KP.has(key) && !KD.has(key) && !KS.has(key)) bad.add(where + '.' + key); return; } v.forEach(x => walk(x, key, where)); return; }
    const pr = Object.getPrototypeOf(v); if (pr && Object.getPrototypeOf(pr) !== null) return;
    Object.keys(v).forEach(k => walk(v[k], k, where));
  }
  const procs = A.PROCS.filter(p => IN.has(p.id));
  ok(procs.length === U.procs.length, 'nie wszystkie zabiegi z ANAT.UPPER.procs istnieją: ' + U.procs.filter(id => !procs.some(p => p.id === id)));
  procs.forEach(p => p.variants.forEach(v => walk(v, '', v.id)));
  ok(!bad.size, 'pola z trójkami liczb bez rodzaju w ANAT.UPPER.KEYS (dopisać do point / dir / skip): ' + [...bad].slice(0, 8).join(', '));

  // 2) wysokości
  const V = (pid, vid) => { const p = A.PROCS.find(q => q.id === pid); return vid ? p.variants.find(v => v.id === vid) : p.variants[0]; };
  const obj = (an, id) => an.objects.find(o => o.id === id);
  const vessel = (an, id) => { for (const t of an.cutTools || []) for (const v of t.vessels || []) if (v.id === id) return v.pts; return null; };
  const between = (y, a, b, m) => ok(y >= a && y <= b, m + ': y ' + y.toFixed(2) + ' poza ' + a + '…' + b);
  const slv = V('sleeve'), whip = V('whip', 'whip-pj'), hj = V('hj', 'hj'), tg = V('dg', 'tg');
  between(obj(slv, 'duo').pre.path[0][1], 2.0, 4.8, 'odźwiernik (L1)');
  const ct = vessel(whip, 'ct'); between(ct[ct.length - 1][1], 2.0, 7.0, 'pień trzewny (Th12–L1)');
  const pa = obj(hj, 'pancAll').pre.path; pa.slice(2).forEach((q, i) => between(q[1], -0.8, 4.8, 'trzustka, punkt ' + (i + 2) + ' (L1–L2)'));
  const spa = vessel(whip, 'spa'); between(spa[spa.length - 1][1], 2.0, 4.8, 'wnęka śledziony (L1)');
  const eso = obj(tg, 'eso').pre.path; between(eso[eso.length - 1][1], 7.0, 9.0, 'wpust (Th11)');
  ok(Math.abs(A.PANC[0][1] - U.p([-2.6, -4.6, -0.9])[1]) < 1e-9, 'ANAT.PANC (trzustka tła w TK) nieprzesunięta');

  // 3) nerki, nadnercza — w układzie wątroby (×1,45), bez zmian
  const S = 1.45, D = [0, -10.115, -0.8], AD = A.ADRENAL, F = {};
  const toL = f => (x, y, z) => f(x * S + D[0], y * S + D[1], z * S + D[2]) / S;
  F['nerka prawa'] = toL(AD.KID.R.sdf); F['nerka lewa'] = toL(AD.KID.L.sdf); F['nadnercze prawe'] = toL(AD.ADR.R.sdf); F['nadnercze lewe'] = toL(AD.ADR.L.sdf);
  procs.forEach(p => p.variants.forEach(an => an.objects.forEach(o => {
    if (U.fixed[o.id]) return;
    ['pre', 'post'].forEach(w => {
      if (!o[w]) return; const c = A.curveOf(o[w].path);
      for (let i = 0; i <= 40; i++) { const q = c.getPointAt(i / 40), r = o[w].r(i / 40);
        for (const k in F) { const g = F[k](q.x, q.y, q.z) - r; if (g < -0.5) { errs.push(k + ' × ' + an.id + '/' + o.id + ' (' + w + '): nachodzi ' + (-g).toFixed(2) + ' j.'); return; } } }
    });
  })));

  // 3b) pary narządów modelu w każdym wariancie: po poprawce nie nachodzą na siebie wyraźnie bardziej niż w układzie modelu (ANAT.UPPER.src)
  //     — próg: nachodzenie > 0,1 j. i głębsze o > 0,15 j.; pary celowo złączone (w układzie modelu nachodzą > 0,3 j.) pominięte (np. opuszka dwunastnicy × pętla Roux przy zespoleniu żółciowym, dno żołądka × serce w esofagektomii)
  const smp = (o, w) => { const d = o[w] || o.pre, c = A.curveOf(d.path), out = []; for (let i = 0; i <= 80; i++) { const q = c.getPointAt(i / 80); out.push([q.x, q.y, q.z, d.r(i / 80)]); } return out; };
  const box = s => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; s.forEach(q => { for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], q[k] - q[3]); b[k + 3] = Math.max(b[k + 3], q[k] + q[3]); } }); return b; };
  const near = (a, b) => a[0] < b[3] + 0.5 && b[0] < a[3] + 0.5 && a[1] < b[4] + 0.5 && b[1] < a[4] + 0.5 && a[2] < b[5] + 0.5 && b[2] < a[5] + 0.5;
  const gap = (a, b) => { let m = 1e9; for (const p of a) for (const q of b) { const g = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - p[3] - q[3]; if (g < m) m = g; } return m; };
  procs.forEach(p => p.variants.forEach(an => {
    const an0 = U.src[p.id + '/' + an.id]; if (!an0) { errs.push('brak danych sprzed poprawki: ' + p.id + '/' + an.id); return; }
    ['pre', 'post'].forEach(w => {
      const os = an.objects.filter(o => !o.solid), S1 = os.map(o => smp(o, w)), B1 = S1.map(box);
      for (let i = 0; i < os.length; i++) for (let j = i + 1; j < os.length; j++) {
        if (!near(B1[i], B1[j])) continue;
        const g1 = gap(S1[i], S1[j]); if (g1 >= -0.1) continue;
        const o0 = an0.objects.find(o => o.id === os[i].id), q0 = an0.objects.find(o => o.id === os[j].id);
        const g0 = gap(smp(o0, w), smp(q0, w)); if (g0 > -0.3 && g1 < g0 - (g0 < 0 ? 0.3 : 0.15)) errs.push('nachodzenie ' + an.id + ' (' + w + '): ' + os[i].id + ' × ' + os[j].id + ' ' + g1.toFixed(2) + ' j. (w układzie modelu ' + g0.toFixed(2) + ')');
      }
    });
  }));

  // 3c) ciągłość: końce obiektów, które w układzie modelu stykały się z innym obiektem (odstęp < 0,05), dalej się z nim stykają (< 0,15) —
  //     np. przecięcia okrężnicy w interpozycji (obiekt nieruchomy obok przesuniętego), zespolenia
  procs.forEach(p => p.variants.forEach(an => {
    const an0 = U.src[p.id + '/' + an.id]; if (!an0) return;
    ['pre', 'post'].forEach(w => {
      const os = an.objects, P1 = os.map(o => (o[w] || o.pre).path), P0 = os.map(o => { const q = an0.objects.find(x => x.id === o.id); return (q[w] || q.pre).path; });
      for (let i = 0; i < os.length; i++) for (const e of [0, P1[i].length - 1]) for (let j = 0; j < os.length; j++) {
        if (i === j) continue; const a0 = P0[i][e], a1 = P1[i][e];
        P0[j].forEach((q0, k) => { if (Math.hypot(a0[0] - q0[0], a0[1] - q0[1], a0[2] - q0[2]) < 0.05) { const q1 = P1[j][k], d = Math.hypot(a1[0] - q1[0], a1[1] - q1[1], a1[2] - q1[2]);
          if (d > 0.15) errs.push('rozerwanie ' + an.id + ' (' + w + '): ' + os[i].id + ' — ' + os[j].id + ' o ' + d.toFixed(2) + ' j.'); } });
      }
    });
  }));

  // 4) dane wspólne, odwrotność, klatka piersiowa
  const sb = V('sb', 'sb-e2e'); ok(JSON.stringify(obj(sb, 'stom').pre.path[0]) === JSON.stringify([2.5, 8.2, -0.6]), 'żołądek w zabiegach jelita cienkiego zmieniony (dane wspólne)');
  [[0, 0.2, 1], [-3, 7.6, -1.4], [4, 6.2, -0.3], [2, -9, 1]].forEach(q => { const r = U.inv(U.p(q)); ok(Math.abs(r[1] - q[1]) < 1e-4, 'odwrotność pola w ' + q); });
  ok(U.w(0, 12) === 0 && U.w(0, -5) === 1 && U.w(0, -17) === 0, 'pole: w = 0 w klatce piersiowej i w miednicy, 1 na górnym piętrze');
}
console.log('errors', JSON.stringify(errs));
