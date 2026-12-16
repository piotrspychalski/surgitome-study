/* =====================================================================
   GCM (General CT Model) — OGÓLNY MODEL TK: WSPÓLNE NARZĘDZIE PRZEKROJÓW POPRZECZNYCH (schemat) dla wszystkich zabiegów z kadrem „TK” (ANAT.CT; rysowanie i obsługa: src/app/03-tk.js,
   opis: docs/TECHNICAL.md „GCM — ogólny model TK”).
   Jeden układ — układ powłok ANAT.BODY: x+ lewa strona chorego, y+ dogłowowo, z+ do przodu, 1 j. ≈ 1,45 cm. Modele w innym układzie są przenoszone
   (jelito cienkie: ACCESS.sb.xf; wątroba i przestrzeń zaotrzewnowa: skala 1,45 jak na slajdzie „Dostęp” wątroby i nadnerczy).
   Przekrój na poziomie y to siatka etykiet (komórka CELL j.): każda komórka należy do jednej struktury, więc nic nie wychodzi poza powłoki i nic na siebie
   nie zachodzi. Struktury zajmują komórki w kolejności pierwszeństwa; każda zostawia wokół siebie wąski pas tłuszczu, w który kolejne nie wchodzą:
     1. narządy z modelu zabiegu (próbki rur: ściana i światło, narządy lite) — stomie i zgłębniki mogą przechodzić przez powłoki,
     2. kości: kręgosłup z łukami, kość krzyżowa, żebra i chrząstki żebrowe, mostek, kości miednicy i głowy kości udowych,
     3. serce i naczynia: aorta, żyła główna dolna, naczynia biodrowe, żyła nieparzysta; na szyi tętnice szyjne, żyły szyjne, tarczyca, mięśnie MOS,
     4. narządy miąższowe tła: nerki z zatoką, nadnercza, śledziona, wątroba z pęcherzykiem żółciowym, trzustka, pęcherz moczowy,
     5. mięśnie: przykręgosłupowe, lędźwiowe, pośladkowe i ud (miednica, krocze), obręczy barkowej poza klatką, szyi,
     6. płuca — wolne miejsce w klatce piersiowej nad przeponą (dwie kopuły; zachyłki sięgają niżej z tyłu), z pasem tłuszczu wokół narządów śródpiersia.
   Narząd tła, który w modelu zabiegu jest osobnym obiektem (np. śledziona, trzustka, aorta, serce, pęcherzyk), nie jest rysowany drugi raz.
   Źródła kształtów — te same modele co w widokach 3D: obrys tułowia — model tułowia z dostępu w esofagektomii (06b; w jamie brzusznej przód jak ANAT.BODY),
   wątroba — ANAT.LIVER.sdf, nerki, nadnercza, śledziona — ANAT.ADRENAL, naczynia biodrowe, mięsień lędźwiowy, pęcherz i kości miednicy — ANAT.KTX,
   serce i aorta piersiowa — model esofagektomii, żebra, mostek, obojczyki — model tułowia. Kręgosłup („kolumna”: trzon, łuk, wyrostki, mięśnie
   przykręgosłupowe; aorta i żyła główna dolna przed nim) leży za narządami modelu; tył tułowia jest tak głęboki, by kolumna się zmieściła.
   Narządy tła są dopasowywane do zabiegu (przesunięcie wątroby, śledziony, nerek, pęcherza o kilka jednostek), tak by jak najmniej nachodziły na narządy
   modelu; resztę rozstrzyga kolejność pierwszeństwa. Ściana: skóra i tkanka podskórna jak ANAT.BODY.T, mięśnie; gdy narząd modelu dochodzi do ściany,
   najpierw cieńsza jest tkanka podskórna, potem mięśnie, a dopiero na końcu skóra się uwypukla (ściana zostaje ciągła).
   ===================================================================== */
(function (root) {
  'use strict';
  var A = root.ANAT, THREE = root.THREE;
  function sm(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function tab(T, y) { if (y >= T[0][0]) return T[0][1]; for (var i = 1; i < T.length; i++) if (y >= T[i][0]) { var a = T[i - 1], b = T[i], u = (y - b[0]) / (a[0] - b[0]); u = u * u * (3 - 2 * u); return b[1] + (a[1] - b[1]) * u; } return T[T.length - 1][1]; }
  var CELL = 0.07, NA = 240, TAU = Math.PI * 2, M_ = Math, sqrt = M_.sqrt, atan2 = M_.atan2, floor = M_.floor, mn = M_.min, mx = M_.max, abs = M_.abs;

  /* ---------- układ wątroby i przestrzeni zaotrzewnowej (10-watroba, 14b-nadnercza; 1 j. ≈ 1 cm) → układ powłok: p = (q − d) / s ---------- */
  var LXF = { s: 1.45, d: [0, -10.115, -0.8] };
  function L2B(q) { return [(q[0] - LXF.d[0]) / LXF.s, (q[1] - LXF.d[1]) / LXF.s, (q[2] - LXF.d[2]) / LXF.s]; }

  /* ---------- etykiety (kod komórki → nazwa, gęstość w j. Hounsfielda, rodzaj); kody 64+ — obiekty modelu zabiegu (ściana, światło) ---------- */
  var LEG = [], K = {};
  function def(id, name, hu, kind) { K[id] = LEG.length; LEG.push({ id: id, name: name, hu: hu, kind: kind }); }
  def('air', '', -1000, 'out'); def('skin', '', 40, 'wall'); def('subfat', '', -105, 'wall'); def('muscle', '', 55, 'wall'); def('fat', '', -85, 'cav');
  def('bone', '', 650, 'bone'); def('marrow', '', 170, 'bone'); def('cart', '', 140, 'bone'); def('csf', '', 10, 'bone');
  def('bmus', '', 55, 'mus'); def('psoas', 'mięsień lędźwiowy', 55, 'mus');
  def('lung', 'płuco', -870, 'bg'); def('heart', 'serce', 110, 'bg'); def('aorta', 'Ao', 190, 'bg'); def('ivc', 'IVC', 150, 'bg'); def('art', '', 190, 'bg'); def('vein', '', 150, 'bg');
  def('liver', 'wątroba', 95, 'bg'); def('gb', 'pęcherzyk żółciowy', 8, 'bg'); def('spleen', 'śledziona', 105, 'bg'); def('kidney', 'nerka', 175, 'bg'); def('sinus', '', -30, 'bg');
  def('adrenal', 'nadnercze', 60, 'bg'); def('thyr', 'tarczyca', 120, 'bg'); def('panc', 'trzustka', 105, 'bg'); def('bladder', 'pęcherz moczowy', 8, 'bg'); def('azy', '', 150, 'bg');
  // herniologia (przednia ściana brzucha z modelu powłok — 12-przepukliny.js): powięź (pochewka, kresa biała), worek przepuklinowy, pętle jelita w worku
  def('fasc', '', 72, 'wall'); def('hsac', 'worek przepuklinowy', -85, 'wall'); def('hbw', '', 95, 'wall'); def('hlum', '', 420, 'lumen'); LEG[K.hlum].content = 'contrast';
  var MODEL0 = 64;
  function isFree(c) { return c === K.fat; }

  /* ---------- poziomy kręgów (dla podpisu przekroju): głowy żeber tułowia GAM (ANAT.GAM.trunk.ribHeadY — Th1–Th12), niżej co 2,8 j.; w układzie powłok ---------- */
  var VERT = (function () {
    var TR = A.GAM.trunk, V = [];
    [[29.3, 'C3'], [28, 'C4'], [26.7, 'C5'], [25.4, 'C6'], [24.0, 'C7']].forEach(function (q) { V.push(q); });
    for (var k = 1; k <= 12; k++) V.push([TR.ribHeadY(k), 'Th' + k]);
    [[3.4, 'L1'], [0.6, 'L2'], [-2.2, 'L3'], [-5.0, 'L4'], [-7.8, 'L5'], [-10.4, 'S1'], [-12.0, 'S2'], [-13.6, 'S3'], [-15.0, 'S4'], [-16.2, 'S5'], [-17.4, 'kość guziczna'], [-19.0, 'krocze']].forEach(function (q) { V.push(q); });
    return V;
  })();
  function vert(y) { var best = VERT[0]; VERT.forEach(function (v) { if (M_.abs(v[0] - y) < M_.abs(best[0] - y)) best = v; }); return best[1]; }

  /* ---------- kolumna: środek trzonu kręgu z(y) (lordoza lędźwiowa, kifoza piersiowa, kość krzyżowa ku tyłowi) i wymiary ---------- */
  var ZS = [[31, -3.3], [26, -3.5], [23, -4.3], [20, -5.4], [16, -6.0], [10, -6.1], [5, -6.0], [2, -5.8], [-1, -5.0], [-3.5, -4.1], [-6, -3.4], [-8.5, -3.5],
    [-10.5, -3.9], [-12.5, -4.6], [-14.5, -5.1], [-16.5, -5.2], [-18, -4.9]];
  function zsRef(y) { return tab(ZS, y); }
  function vb(y) {   // półosie trzonu (rx, rz), promień kanału, długość wyrostka kolczystego, mięśnie przykręgosłupowe (rx, rz)
    var c = sm((y - 22.5) / 2), l = 1 - sm((y - 4.5) / 3);
    return { rx: 1.02 + 0.3 * l - 0.25 * c, rz: 0.86 + 0.14 * l - 0.24 * c, can: 0.42 + 0.06 * c, sp: 0.75 + 0.1 * l, mx: 1.3 + 0.35 * l, mz: 0.95 + 0.3 * l };
  }
  // tył kolumny (z): za mięśniami przykręgosłupowymi
  function colBack(y, zs) { var v = vb(y); return M_.min(zs - v.rz - 0.44 - 2 * v.can - 1.8 * v.sp - 0.15, zs - v.rz - 0.55 - 1.35 * v.mz); }   // koniec wyrostka kolczystego / tył mięśni przykręgosłupowych

  /* klatka piersiowa: połowa szerokości żeber (u góry węższa niż barki — poza nią mięśnie obręczy barkowej i dół pachowy); niżej bez ograniczenia */
  var CAGE = [[24.4, 3.3], [23.5, 4.7], [22.5, 6.5], [21.4, 8.5], [19.5, 10.3], [17.2, 11.2], [16.2, 40]];
  function cageW(y) { return y > 16.2 ? tab(CAGE, y) : 40; }
  // współczynnik zwężenia klatki: wewnętrzny obrys mięśni ściany (r1) ściśnięty w poprzek do szerokości żeber (1 — bez zwężenia)
  function cageK(Tr, y) {
    if (Tr.ck != null) return Tr.ck;
    var hw = 0; for (var i = 0; i < NA; i++) hw = M_.max(hw, M_.abs(Tr.r1[i] * M_.cos(i / NA * TAU)));
    return (Tr.ck = M_.min(1, cageW(y) / M_.max(hw, 1e-3)));
  }
  // odległość ze znakiem od wnętrza klatki (ujemna = wewnątrz), margines m od wewnętrznego brzegu mięśni
  function cageIn(Tr, k, x, z, m) { var xx = x / k, dz = z - Tr.zc, a = M_.atan2(dz, xx); return (M_.sqrt(xx * xx + dz * dz) - (rAt(Tr.r1, a) - m)) * k; }
  /* ---------- obrys tułowia: tułów GAM (ANAT.GAM.trunk, 03zt-tulow.js) — szyja, klatka piersiowa, w jamie brzusznej przód ANAT.GAM ---------- */
  // jedno źródło obrysu i poziomów Th (VERT): tułów GAM jest w core przed 17-tk, więc zawsze jest (zapas z samej ANAT.GAM usunięty świadomie — przegląd GCM 13.12.2026)
  function torso() { return A.GAM.trunk; }
  // grubości warstw ściany: kąt al od przodu (0 — linia pośrodkowa przednia, π — tył), poziom y
  function layers(al, y) {
    var fr = 1 - sm((al - 0.7) / 0.9), bk = sm((al - 1.9) / 0.8);
    var ch = sm((y - 8.5) / 3), nk = sm((y - 22.5) / 2), pv = sm((-9 - y) / 3);
    var fatA = 1.05 * fr + 0.85 * (1 - fr) * (1 - bk) + 0.6 * bk, fatC = 0.55 * fr + 0.6 * (1 - fr) * (1 - bk) + 0.5 * bk;
    var fat = fatA + (fatC - fatA) * ch; fat += (0.3 - fat) * nk; fat += 0.35 * bk * pv;
    var musA = 0.75 * fr + 0.7 * (1 - fr) * (1 - bk) + 0.55 * bk, musC = 0.65 * fr + 0.6 * (1 - fr) * (1 - bk) + 0.9 * bk;
    var mus = musA + (musC - musA) * ch; mus += (0.5 - mus) * nk;
    return { skin: A.BODY.T.skin, fat: fat, mus: mus };
  }

  /* ---------- przygotowanie zabiegu: próbki modelu (w układzie powłok), dopasowanie narządów tła, kolumna, kadr ---------- */
  // o: { objs: [{ id, name, organ, hu, content ('air' | 'contrast' | 'fluid' | 'organ'), col, arr: [[x, y, z, r], …] }], holes: [{ x, y, rx, ry }],
  //      has: { spleen, panc, heart, aorta, gb, … } (obiekty modelu zastępujące narządy tła), y0, y1 (zakres poziomów w układzie powłok), bowel, cat }
  /* ---------- przepona: dwie kopuły (prawa wyżej — nad wątrobą), pod sercem obniżona do jego dolnego brzegu (na lewo od serca — koniuszek —
     nie wyżej niż ten brzeg). Nad dnem żołądka (obiekty żołądka modelu, DOME_IDS) kopuła przechodzi z marginesem DOME_M (przepona + cienka
     warstwa tłuszczu) — żołądek zostaje w jamie brzusznej, płuco nad przeponą (decyzja autora 13.12.2026). Przewód żołądkowy w klatce
     (esofagektomia: sięga > 2 j. ponad kopułę) przechodzi przez rozwór — bez uniesienia. Uniesiona kopuła jest szeroka (jak naturalna, spadek
     DOME_K na j.²), więc płuco nie owija dna żołądka, tylko schodzi po bokach kopuły. Uniesienie dotyczy tylko płuc: wątroba i pęcherzyk
     zostają pod kopułą bez niego (base), więc nad dnem żołądka nie pojawia się wątroba.
     dome(P) → { lT, base(x, z), at(y) → dia(x, z), caps, objs }: wysokość kopuły nad punktem (x, z); at(y) wybiera kule, które sięgają poziomu y ---------- */
  var DOME_IDS = /^(stom|rem|sleeve|pouch|gspec)$/, DOME_M = 0.35, DOME_K = 0.08;
  function dome(P) {
    var lT = (P.fit.liver ? 11.55 + P.fit.liver[1] : 11.55), hb = P.heart, dep = 0;
    function dia0(x, z) { var kz = (z > -0.5 ? 0.06 : 0.12) * (z + 0.5) * (z + 0.5); return M_.max(lT + 0.1 - 0.045 * (x + 4.5) * (x + 4.5) - kz, lT - 1.5 - 0.045 * (x - 4.5) * (x - 4.5) - kz); }
    if (hb) dep = M_.max(0, dia0(hb.x, hb.z) - hb.y + 0.2);
    function dia1(x, z) {
      var h = dia0(x, z); if (dep <= 0) return h;
      return h - dep * M_.exp(-((x > hb.x ? 0 : (x - hb.x) * (x - hb.x) / 14) + (z - hb.z) * (z - hb.z) / 12));
    }
    var caps = [], inc = [];   // inc: obiekty pod kopułą i ich najwyższy punkt (test ui_71)
    P.objs.forEach(function (ob) {
      if (!DOME_IDS.test(ob.id)) return;
      var hi = -1e9, S = [], top = null;
      for (var j = 0; j < ob.n; j++) {
        var x = ob.F[j * 4], y = ob.F[j * 4 + 1], z = ob.F[j * 4 + 2], r = ob.F[j * 4 + 3];
        hi = M_.max(hi, y + r - dia0(x, z)); if (!top || y + r > top[1]) top = [x, y + r, z];
        if (y + r + DOME_M > dia1(x, z)) S.push([x, y, z, r + DOME_M, M_.min(DOME_K, 0.5 / (r + DOME_M))]);
      }
      if (hi <= 2) { caps = caps.concat(S); inc.push({ id: ob.id, top: top }); }
    });
    return { lT: lT, base: dia1, caps: caps, objs: inc, at: function (y) {
      var C = caps.filter(function (q) { return q[1] + q[3] > y; });
      if (!C.length) return dia1;
      return function (x, z) {
        var h = dia1(x, z);
        // nad każdą kulą żołądka szeroka kopuła (spadek DOME_K·d², łagodniejszy niż 1/(2R) — zawsze nad kulą), nie wyżej niż naturalna kopuła
        // bez obniżenia pod sercem (dia0); sama kula zawsze przykryta
        for (var i = 0; i < C.length; i++) {
          var q = C[i], dx = x - q[0], dz = z - q[2], d2 = dx * dx + dz * dz, hc = M_.min(q[1] + q[3] - q[4] * d2, dia0(x, z));
          if (d2 < q[3] * q[3]) hc = M_.max(hc, q[1] + M_.sqrt(q[3] * q[3] - d2));
          if (hc > h) h = hc;
        }
        return h;
      };
    } };
  }
  function prepare(o) {
    var P = { o: o, objs: [], codes: LEG.slice(), y0: o.y0, y1: o.y1, cache: {}, has: o.has || {}, wall: o.wall || null };
    o.objs.forEach(function (ob, i) {
      if (i >= 90) return;
      var n = ob.arr.length, F = new Float32Array(n * 4);
      ob.arr.forEach(function (q, j) { F[j * 4] = q[0]; F[j * 4 + 1] = q[1]; F[j * 4 + 2] = q[2]; F[j * 4 + 3] = q[3]; });
      var thru = new Uint8Array(n);
      // stomie i zgłębniki: odcinek rury przy otworze w skórze (albo cały zgłębnik) przechodzi przez powłoki
      for (var j = 0; j < n; j++) {
        if (ob.id === 'tube') { thru[j] = 1; continue; }
        (o.holes || []).forEach(function (h) { if (M_.abs(F[j * 4] - h.x) < h.rx + 1.4 && M_.abs(F[j * 4 + 1] - h.y) < h.ry + 1.4) thru[j] = 1; });
      }
      var wc = MODEL0 + 2 * P.objs.length;
      P.codes[wc] = { id: ob.id, name: ob.name, hu: ob.organ ? (ob.hu || 105) : 95, kind: 'model', col: ob.col, organ: !!ob.organ };
      P.codes[wc + 1] = { id: ob.id, name: ob.name, hu: ob.content === 'air' ? -950 : ob.content === 'contrast' ? 420 : 8, kind: 'lumen', content: ob.content, col: ob.col };
      P.objs.push({ id: ob.id, name: ob.name, organ: !!ob.organ, content: ob.content, F: F, thru: thru, n: n, wc: wc });
    });
    P.col = column(P);
    // dolny brzeg serca (model zabiegu albo serce tła z modelu esofagektomii): przepona pod sercem
    var hs = null, HS = [];
    P.objs.forEach(function (ob) { if (ob.id !== 'heart') return; for (var j = 0; j < ob.n; j++) HS.push([ob.F[j * 4], ob.F[j * 4 + 1], ob.F[j * 4 + 2], ob.F[j * 4 + 3]]); });
    var BH = bgBase().heart; if (!HS.length && BH) HS = BH.S;
    HS.forEach(function (q) { if (!hs || q[1] - q[3] < hs.y) hs = { y: q[1] - q[3], x: q[0], z: q[2] }; });
    P.heart = hs;
    P.fit = fitAll(P);
    P.dome = dome(P);
    P.box = frameBox(P);
    return P;
  }

  // krążki modelu na poziomie y: { x, z, ro, ri, ob, thru }
  function discs(P, y) {
    var D = [];
    P.objs.forEach(function (ob) {
      var F = ob.F, last = null;
      for (var j = 0; j < ob.n; j++) {
        var dy = F[j * 4 + 1] - y, r = F[j * 4 + 3];
        if (M_.abs(dy) >= r) { if (last && !last.kept) D.push(last.d); last = null; continue; }
        var ro = M_.sqrt(r * r - dy * dy), wl = M_.min(0.24, r * 0.4), ri2 = (r - wl) * (r - wl) - dy * dy;
        var d = { x: F[j * 4], z: F[j * 4 + 2], ro: ro, ri: ri2 > 0 ? M_.sqrt(ri2) : 0, ob: ob, thru: !!ob.thru[j], j: j };
        // krążki kolejnych próbek prawie się pokrywają: zostaje pierwszy, ostatni i te, które przesunęły się lub zmieniły promień
        if (!last || d.thru !== last.k.thru || hyp(d.x - last.k.x, d.z - last.k.z) > 0.3 * M_.min(ro, last.k.ro) || M_.abs(ro - last.k.ro) > 0.04) { D.push(d); last = { k: d, d: d, kept: true }; }
        else { last.d = d; last.kept = false; }
      }
      if (last && !last.kept) D.push(last.d);
    });
    return D;
  }

  /* kolumna zabiegu: z(y) trzonu nie płycej niż zsRef i za narządami modelu leżącymi przy linii pośrodkowej (z odstępem na aortę i żyłę główną) */
  function column(P) {
    var Y0 = M_.min(P.y0, -19) - 2, Y1 = M_.max(P.y1, 13) + 2, st = 0.25, n = M_.round((Y1 - Y0) / st) + 1, req = new Float32Array(n);
    for (var i = 0; i < n; i++) req[i] = zsRef(Y0 + i * st);
    P.objs.forEach(function (ob) {
      var F = ob.F;
      for (var j = 0; j < ob.n; j++) {
        var x = F[j * 4], y = F[j * 4 + 1], z = F[j * 4 + 2], r = F[j * 4 + 3], ax = M_.abs(x);
        if (ax > 3.2 + r || ob.thru[j]) continue;
        // aorta przed trzonem po lewej (x ≈ 0,7), żyła główna po prawej — przed nimi miejsce 1,4 j.; dalej bocznie wystarczy trzon i wyrostki
        var v = vb(y), lat = ax - r, gap = lat < 2.6 ? 1.45 : 0.25, lim = z - r - gap - v.rz;
        if (lat > v.rx + 0.3) lim = z - r - 0.3 - (lat < 3.0 ? 0.2 : 0);   // obok trzonu: wyrostki poprzeczne i mięsień lędźwiowy
        var i0 = M_.max(0, M_.floor((y - r - Y0) / st)), i1 = M_.min(n - 1, M_.ceil((y + r - Y0) / st));
        for (var k = i0; k <= i1; k++) if (lim < req[k]) req[k] = lim;
      }
    });
    // gładko: minimum w oknie ±2 j., potem średnia ±1,5 j. (kręgosłup nie ma ostrych załamań)
    var w = M_.round(2 / st), m = new Float32Array(n), zs = new Float32Array(n);
    for (i = 0; i < n; i++) { var v0 = req[i]; for (var d = -w; d <= w; d++) { var q = i + d; if (q >= 0 && q < n && req[q] < v0) v0 = req[q]; } m[i] = v0; }
    var w2 = M_.round(1.5 / st);
    for (i = 0; i < n; i++) { var s = 0, c = 0; for (d = -w2; d <= w2; d++) { q = i + d; if (q >= 0 && q < n) { s += m[q]; c++; } } zs[i] = M_.min(s / c, m[i] + 0.15); }
    return { Y0: Y0, st: st, n: n, zs: zs };
  }
  function zsAt(P, y) { var C = P.col, f = (y - C.Y0) / C.st, i = M_.max(0, M_.min(C.n - 2, M_.floor(f))), u = M_.max(0, M_.min(1, f - i)); return C.zs[i] + (C.zs[i + 1] - C.zs[i]) * u; }

  /* ---------- narządy tła: funkcje odległości ze znakiem (ujemne = wnętrze) w układzie powłok ---------- */
  function ellSDF(c, ax, r) { // elipsoida (osie ax[0..2], półosie r), wynik przybliżony w jednostkach osi
    return function (x, y, z) { var v0 = x - c[0], v1 = y - c[1], v2 = z - c[2], s = 0, mn = M_.min(r[0], r[1], r[2]); for (var i = 0; i < 3; i++) { var q = (v0 * ax[i][0] + v1 * ax[i][1] + v2 * ax[i][2]) / r[i]; s += q * q; } return (M_.sqrt(s) - 1) * mn; };
  }
  // rura wzdłuż łamanej (punkty [x, y, z]) o promieniu rf(t)
  function tubeSDF(pts, rf, n) {
    var cv = A.curveOf(pts), S = [], N = n || 48;
    for (var i = 0; i <= N; i++) { var p = cv.getPointAt(i / N); S.push([p.x, p.y, p.z, typeof rf === 'function' ? rf(i / N) : rf]); }
    var y0 = 1e9, y1 = -1e9; S.forEach(function (q) { y0 = M_.min(y0, q[1] - q[3]); y1 = M_.max(y1, q[1] + q[3]); });
    var f = function (x, y, z) {
      var best = 1e9;
      for (var i = 0; i < S.length - 1; i++) {
        var a = S[i], b = S[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l2 = dx * dx + dy * dy + dz * dz;
        var t = l2 > 0 ? ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
        var px = a[0] + dx * t - x, py = a[1] + dy * t - y, pz = a[2] + dz * t - z, d = M_.sqrt(px * px + py * py + pz * pz) - (a[3] + (b[3] - a[3]) * t);
        if (d < best) best = d;
      }
      return best;
    };
    f.S = S; f.y0 = y0; f.y1 = y1; return f;
  }
  // przekrój rury na poziomie y: krążki (x, z, promień) — szybciej niż funkcja odległości w każdej komórce
  function tubeDiscs(f, y, dx, dz) {
    var out = []; if (y < f.y0 || y > f.y1) return out;
    var S = f.S;
    for (var i = 0; i < S.length - 1; i++) {
      var a = S[i], b = S[i + 1];
      for (var k = 0; k < 4; k++) {
        var t = k / 4, py = a[1] + (b[1] - a[1]) * t, r = a[3] + (b[3] - a[3]) * t, d = py - y;
        if (M_.abs(d) < r) {
          var q = [a[0] + (b[0] - a[0]) * t + (dx || 0), a[2] + (b[2] - a[2]) * t + (dz || 0), M_.sqrt(r * r - d * d)], l = out[out.length - 1];
          if (!l || hyp(q[0] - l[0], q[1] - l[1]) > 0.3 * M_.min(q[2], l[2]) || M_.abs(q[2] - l[2]) > 0.04) out.push(q);
        }
      }
    }
    return out;
  }
  // funkcja odległości próbkowana leniwie na siatce (krok h, ramka bb = [x0, x1, y0, y1, z0, z1]): płaszczyzna y liczona przy pierwszym użyciu,
  // w płaszczyźnie i między płaszczyznami — interpolacja liniowa; poza ramką — duża wartość dodatnia (ramka obejmuje narząd z zapasem)
  function gridSDF(f, bb, h) {
    var nx = M_.ceil((bb[1] - bb[0]) / h) + 1, ny = M_.ceil((bb[3] - bb[2]) / h) + 1, nz = M_.ceil((bb[5] - bb[4]) / h) + 1, PL = [];
    function plane(j) {
      var p = PL[j]; if (p) return p;
      p = new Float32Array(nx * nz); var y = bb[2] + j * h;
      for (var k = 0; k < nz; k++) for (var i = 0; i < nx; i++) p[k * nx + i] = f(bb[0] + i * h, y, bb[4] + k * h);
      PL[j] = p; return p;
    }
    return function (x, y, z) {
      var fx = (x - bb[0]) / h, fy = (y - bb[2]) / h, fz = (z - bb[4]) / h;
      if (fx < 0 || fy < 0 || fz < 0 || fx >= nx - 1 || fy >= ny - 1 || fz >= nz - 1) return 2 + M_.max(bb[0] - x, x - bb[1], bb[2] - y, y - bb[3], bb[4] - z, z - bb[5], 0);
      var i = fx | 0, j = fy | 0, k = fz | 0, u = fx - i, v = fy - j, t = fz - k, q = k * nx + i, Pa = plane(j), Pb = plane(j + 1);
      var a = (Pa[q] * (1 - u) + Pa[q + 1] * u) * (1 - t) + (Pa[q + nx] * (1 - u) + Pa[q + nx + 1] * u) * t;
      var b = (Pb[q] * (1 - u) + Pb[q + 1] * u) * (1 - t) + (Pb[q + nx] * (1 - u) + Pb[q + nx + 1] * u) * t;
      return a + (b - a) * v;
    };
  }
  var LIV0 = null;   // wątroba w układzie powłok (bez przesunięcia dopasowania) — siatka wspólna dla wszystkich zabiegów
  function liver0() {
    var L = A.LIVER; if (!L) return null;
    if (!LIV0) LIV0 = gridSDF(function (x, y, z) { return L.sdf(x * LXF.s + LXF.d[0], y * LXF.s + LXF.d[1], z * LXF.s + LXF.d[2]) / LXF.s; }, [-9.2, 9.4, 2.0, 12.8, -5.4, 6.0], 0.3);
    return LIV0;
  }
  function liverF(dy, dz) {   // wątroba (ANAT.LIVER) w układzie powłok, przesunięta o (dy, dz)
    var f0 = liver0(); if (!f0) return null;
    return function (x, y, z) { return f0(x, y - dy, z - dz); };
  }
  function adrF(sdf, dx, dy, dz) { return function (x, y, z) { return sdf((x - dx) * LXF.s + LXF.d[0], (y - dy) * LXF.s + LXF.d[1], (z - dz) * LXF.s + LXF.d[2]) / LXF.s; }; }
  var BG = null;
  function bgBase() {
    if (BG) return BG;
    BG = {};
    var AD = A.ADRENAL, KT = A.KTX;
    if (AD) {
      BG.kidR = AD.KID.R.sdf; BG.kidL = AD.KID.L.sdf; BG.kidC = { R: AD.KID.R.c, L: AD.KID.L.c };
      BG.adrR = AD.ADR.R.sdf; BG.adrL = AD.ADR.L.sdf;
      BG.spleen = AD.ellD(AD.SPLEEN.c, AD.SPLEEN.ax, AD.SPLEEN.r);
    }
    if (A.LIVER && A.LIVER.vessels && A.LIVER.vessels.gb) BG.gbPts = A.LIVER.vessels.gb.pts.map(L2B);
    if (A.PANC) BG.panc = tubeSDF(A.PANC, A.PANC_R, 64);
    // serce, aorta piersiowa, żyła nieparzysta — z modelu esofagektomii (06-przelyk), w układzie powłok
    var eso = (A.PROCS || []).filter(function (p) { return p.id === 'esoph'; })[0], ob = {};
    if (eso) eso.variants[0].objects.forEach(function (q) { ob[q.id] = q; });
    if (ob.heart) BG.heart = tubeSDF(ob.heart.pre.path, ob.heart.pre.r, 40);
    BG.aoT = ob.aorta ? ob.aorta.pre.path.map(function (p) { return p.slice(); }) : [[1.0, 11.4, 1.6], [2.3, 10, -4.0], [1.6, 6, -4.2]];
    if (ob.azy) BG.azy = tubeSDF(ob.azy.pre.path, 0.36, 24);
    if (KT) {
      BG.KT = KT;
      var mir = function (pts) { return pts.map(function (p) { return [-p[0], p[1], p[2]]; }); };
      BG.iliac = [];
      [['CIA', 'art'], ['EIA', 'art'], ['IIA', 'art'], ['CIV', 'vein'], ['EIV', 'vein'], ['IIV', 'vein']].forEach(function (q) {
        var V = KT[q[0]]; if (!V) return;
        var rf = function (t) { return V.r[0] + (V.r[1] - V.r[0]) * t; };
        BG.iliac.push({ f: tubeSDF(V.pts, rf, 24), code: q[1] }); BG.iliac.push({ f: tubeSDF(mir(V.pts), rf, 24), code: q[1] });
      });
      BG.blad = ellSDF(KT.BLAD.c, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], KT.BLAD.r);
    }
    return BG;
  }

  /* dopasowanie narządów tła do zabiegu: przesunięcie z listy kandydatów o najmniejszym nachodzeniu na narządy modelu (próbki osi z promieniem) */
  function penetration(P, f, box) {
    var s = 0;
    P.objs.forEach(function (ob) {
      var F = ob.F;
      for (var j = 0; j < ob.n; j += 2) {
        var x = F[j * 4], y = F[j * 4 + 1], z = F[j * 4 + 2], r = F[j * 4 + 3];
        if (x < box[0] - r || x > box[1] + r || y < box[2] - r || y > box[3] + r || z < box[4] - r || z > box[5] + r) continue;
        var d = f(x, y, z) - r - 0.15; if (d < 0) s += -d;
      }
    });
    return s;
  }
  function fitAll(P) {
    var B = bgBase(), fit = {};
    function best(make, cands, box) {
      var bestV = 1e9, bestC = cands[0];
      cands.forEach(function (c) { var f = make(c), v = penetration(P, f, box(c)) + 0.02 * (M_.abs(c[0]) + M_.abs(c[1]) + M_.abs(c[2] || 0)); if (v < bestV - 1e-6) { bestV = v; bestC = c; } });
      return bestC;
    }
    var C = [];
    for (var dy = -0.5; dy <= 1.01; dy += 0.25) for (var dz = -0.5; dz <= 0.51; dz += 0.5) C.push([0, dy, dz]);
    if (A.LIVER && !P.has.liver) fit.liver = best(function (c) { return liverF(c[1], c[2]); }, C, function (c) { return [-9, 6, 1 + c[1], 13 + c[1], -6, 6]; });
    var CS = []; for (var sx = -1; sx <= 1.01; sx += 0.5) for (dy = -1; dy <= 1.01; dy += 0.5) for (dz = -1; dz <= 0.51; dz += 0.5) CS.push([sx, dy, dz]);
    if (B.spleen && !P.has.spleen) fit.spleen = best(function (c) { return adrF(B.spleen, c[0], c[1], c[2]); }, CS, function (c) { return [3, 11, 1 + c[1], 12 + c[1], -7, 1]; });
    var CK = []; for (dy = -1; dy <= 1.01; dy += 0.5) for (dz = -1; dz <= 0.51; dz += 0.5) CK.push([0, dy, dz]);
    if (B.kidR) { fit.kidR = best(function (c) { return adrF(B.kidR, c[0], c[1], c[2]); }, CK, function () { return [-7, -1, -4, 6, -7, -2]; });
      fit.kidL = best(function (c) { return adrF(B.kidL, c[0], c[1], c[2]); }, CK, function () { return [1, 7, -4, 6, -7, -2]; }); }
    var CB = []; for (dy = -1; dy <= 1.01; dy += 0.5) for (dz = -1.5; dz <= 1.01; dz += 0.5) CB.push([0, dy, dz]);
    if (B.blad) fit.blad = best(function (c) { return function (x, y, z) { return B.blad(x, y - c[1], z - c[2]); }; }, CB, function () { return [-3, 3, -15, -10, -2, 4]; });
    return fit;
  }

  /* ---------- obrys na poziomie y: promienie skóry r0, dna tkanki podskórnej r1 i jamy r2 w kierunkach φ = 2πk/NA wokół (0, zc) ---------- */
  function trunk(P, y) {
    var key = 't' + y.toFixed(3); if (P.cache[key]) return P.cache[key];
    var T = torso(), zc = T.c(y), b0 = T.b(y), zs = zsAt(P, y), need = zc - colBack(y, zs) + 0.92, bk = M_.max(b0, need), kb = bk / b0;
    var pol = [];
    for (var th = -180; th < 180; th += 1.5) {
      var p = T.at(th, y), x = p.x, z = p.z;
      if (z < zc) z = zc + (z - zc) * kb;
      var a = M_.atan2(z - zc, x); if (a < 0) a += TAU;
      pol.push([a, hyp(x, z - zc)]);
    }
    pol.sort(function (u, v) { return u[0] - v[0]; });
    var r0 = new Float32Array(NA), r1 = new Float32Array(NA), r2 = new Float32Array(NA), fat = new Float32Array(NA), mus = new Float32Array(NA), m = pol.length, j = 0, k;
    for (k = 0; k < NA; k++) {
      var t = TAU * k / NA; while (j < m && pol[j][0] < t) j++;
      var a0 = pol[(j - 1 + m) % m], b1 = pol[j % m], ta = a0[0] - (j === 0 ? TAU : 0), tb = b1[0] + (j === m ? TAU : 0);
      r0[k] = a0[1] + (b1[1] - a0[1]) * (tb > ta ? (t - ta) / (tb - ta) : 0);
      var al = M_.abs(((t - M_.PI / 2) + 3 * M_.PI) % TAU - M_.PI), L = layers(al, y);
      fat[k] = L.fat; mus[k] = L.mus;
    }
    // herniologia: przód skóry z uwypukleniem przepukliny (wall.skin — punkty od prawej do lewej strony) — obrys sięga do niego
    if (P.wall) {
      var pa = P.wall.skin(y).map(function (p) { var a = M_.atan2(p[1] - zc, p[0]); return [a < 0 ? a + TAU : a, hyp(p[0], p[1] - zc)]; });
      for (var ip = 1; ip < pa.length; ip++) {
        var u0 = pa[ip - 1], u1 = pa[ip], lo = M_.min(u0[0], u1[0]), hi = M_.max(u0[0], u1[0]);
        if (hi - lo > M_.PI || hi - lo < 1e-9) continue;
        for (var kk = M_.ceil(lo / TAU * NA); kk <= M_.floor(hi / TAU * NA); kk++) {
          var rr = u0[1] + (u1[1] - u0[1]) * (TAU * kk / NA - u0[0]) / (u1[0] - u0[0]), q3 = ((kk % NA) + NA) % NA;
          if (rr > r0[q3]) r0[q3] = rr;
        }
      }
    }
    // narządy modelu (bez stomii) muszą się zmieścić w jamie: najpierw cieńsza tkanka podskórna (do 0,25), potem uwypuklenie skóry
    var by = {}, cut = new Float32Array(NA), cutM = new Float32Array(NA), bul = new Float32Array(NA), D = discs(P, y);
    D.forEach(function (d) {
      if (d.thru) return;
      var R = d.ro + 0.1, dz = d.z - zc, rho = hyp(d.x, dz), phi = M_.atan2(dz, d.x);
      if (rho < R + 2) return;   // krążek przy środku tułowia nie sięga ściany
      var hw = M_.asin(M_.min(1, R / rho)), q0 = M_.floor((phi - hw) / TAU * NA), q1 = M_.ceil((phi + hw) / TAU * NA);
      for (var qq = q0; qq <= q1; qq++) {
        var q = ((qq % NA) + NA) % NA, Dl = TAU * qq / NA - phi, sn = rho * M_.sin(Dl); if (M_.abs(sn) >= R) continue;
        var nd = rho * M_.cos(Dl) + M_.sqrt(R * R - sn * sn), cav = r0[q] - A.BODY.T.skin - fat[q] - mus[q], def = nd - cav;
        if (def <= 0) continue;
        var c1 = M_.min(def, M_.max(0, fat[q] - 0.25)); if (c1 > cut[q]) cut[q] = c1;
        var c2 = M_.min(def - c1, M_.max(0, mus[q] - 0.35)); if (c2 > cutM[q]) cutM[q] = c2;
        if (def - c1 - c2 > bul[q]) bul[q] = def - c1 - c2;
        if (def - c1 - c2 > (by[d.ob.id] || 0)) by[d.ob.id] = def - c1 - c2;
      }
    });
    var cs = new Float32Array(NA), cm = new Float32Array(NA), bs = new Float32Array(NA), W = 10;
    for (k = 0; k < NA; k++) for (var dk = -W; dk <= W; dk++) { var ww = M_.cos(M_.PI / 2 * dk / (W + 1)); ww *= ww; var q2 = (k + dk + NA) % NA; cs[k] = M_.max(cs[k], cut[q2] * ww); cm[k] = M_.max(cm[k], cutM[q2] * ww); bs[k] = M_.max(bs[k], bul[q2] * ww); }
    var bulge = 0;
    for (k = 0; k < NA; k++) {
      var f2 = M_.max(0.25, fat[k] - cs[k]);
      r0[k] += bs[k]; bulge = M_.max(bulge, bs[k]);
      r1[k] = r0[k] - A.BODY.T.skin - f2; r2[k] = r1[k] - M_.max(0.35, mus[k] - cm[k]);
    }
    var res = { y: y, zc: zc, zs: zs, r0: r0, r1: r1, r2: r2, bulge: bulge, bulgeBy: by, D: D };
    P.cache[key] = res; return res;
  }
  // promień w kierunku (x, z) — interpolacja tablicy r
  function hyp(a, b) { return sqrt(a * a + b * b); }
  function rAt(r, a) { var f = (a < 0 ? a + TAU : a) / TAU * NA, i = M_.floor(f) % NA, u = f - M_.floor(f); return r[i] + (r[(i + 1) % NA] - r[i]) * u; }

  /* kadr: stała skala dla zabiegu — obrys na wszystkich poziomach (bez skoków przy przewijaniu) */
  function frameBox(P) {
    var hw = 4, top = 2, bot = 2;
    for (var y = P.y1; y >= P.y0 - 0.01; y -= 1) {
      var Tr = trunk(P, y);
      for (var k = 0; k < NA; k++) { var t = TAU * k / NA, x = Tr.r0[k] * M_.cos(t), z = Tr.zc + Tr.r0[k] * M_.sin(t); hw = M_.max(hw, M_.abs(x)); top = M_.max(top, z); bot = M_.min(bot, z); }
      Tr.D.forEach(function (d) { if (d.thru) { hw = M_.max(hw, M_.abs(d.x) + d.ro); top = M_.max(top, d.z + d.ro); bot = M_.min(bot, d.z - d.ro); } });
    }
    P.cache = {};
    return { x0: -hw - 0.5, x1: hw + 0.5, z0: bot - 0.5, z1: top + 0.5 };
  }

  /* ---------- siatka etykiet: warstwy ściany i malowanie kształtów (osobne funkcje — szybsze niż domknięcia w slice) ---------- */
  function fillWalls(lab, w, h, x0, z1, zc, r0, r1, r2, skin) {
    var rIn = 1e9, rOut = 0, cFat = K.fat, cAir = K.air, cMus = K.muscle, cSub = K.subfat, cSkin = K.skin;
    for (var ka = 0; ka < NA; ka++) { if (r2[ka] < rIn) rIn = r2[ka]; if (r0[ka] > rOut) rOut = r0[ka]; }
    rIn -= 0.05; rOut += 0.05;
    for (var j = 0; j < h; j++) {
      var dz = z1 - (j + 0.5) * CELL - zc, row = j * w;
      for (var i = 0; i < w; i++) {
        var x = x0 + (i + 0.5) * CELL, r = sqrt(x * x + dz * dz), c = cAir;
        if (r < rIn) c = cFat;
        else if (r <= rOut) {
          var a = atan2(dz, x), fa = (a < 0 ? a + TAU : a) / TAU * NA, ia = fa | 0, ua = fa - ia, ib = ia + 1; if (ia >= NA) ia -= NA; if (ib >= NA) ib -= NA;
          var R0 = r0[ia] + (r0[ib] - r0[ia]) * ua;
          if (r < R0) { var R2 = r2[ia] + (r2[ib] - r2[ia]) * ua, R1 = r1[ia] + (r1[ib] - r1[ia]) * ua; c = r < R2 ? cFat : r < R1 ? cMus : r < R0 - skin ? cSub : cSkin; }
        }
        lab[row + i] = c;
      }
    }
  }
  // malowanie kształtu: sdf(x, z) — odległość ze znakiem (ujemna = wnętrze); gap — pas tłuszczu rezerwowany wokół (res = pierwszeństwo); allow(c) — na jakich etykietach
  // wolno malować; bloki 4 × 4 komórki: odległość w środku bloku rozstrzyga cały blok, gdy jest daleko od brzegu (funkcje odległości są 1-lipschitzowskie)
  function paintG(G, code, bb, sdf, gap, allow, prio, owner) {
    var lab = G.lab, res = G.res, own = G.own, w = G.w, h = G.h, x0 = G.x0, z1 = G.z1, cFat = K.fat;
    var i0 = mx(0, floor((bb[0] - gap - x0) / CELL)), i1 = mn(w - 1, M_.ceil((bb[1] + gap - x0) / CELL));
    var j0 = mx(0, floor((z1 - bb[3] - gap) / CELL)), j1 = mn(h - 1, M_.ceil((z1 - bb[2] + gap) / CELL));
    var n = 0, BS = 4, hd = BS * CELL * 0.7072 * 1.5;
    for (var jb = j0; jb <= j1; jb += BS) {
      var je = mn(j1, jb + BS - 1);
      for (var ib = i0; ib <= i1; ib += BS) {
        var ie = mn(i1, ib + BS - 1), dc = sdf(x0 + ((ib + ie) / 2 + 0.5) * CELL, z1 - ((jb + je) / 2 + 0.5) * CELL);
        if (dc > gap + hd) continue;
        var all = dc < -hd;
        for (var jj = jb; jj <= je; jj++) {
          var zz = z1 - (jj + 0.5) * CELL;
          for (var ii = ib; ii <= ie; ii++) {
            var q = jj * w + ii, d = all ? -1 : sdf(x0 + (ii + 0.5) * CELL, zz), rq = res[q];
            if (d < 0) { if ((rq === 0 || rq >= prio) && allow(lab[q])) { lab[q] = code; n++; if (owner) own[q] = owner; } }
            else if (d < gap && (rq === 0 || rq > prio) && lab[q] === cFat) { res[q] = prio; if (owner) own[q] = owner; }
          }
        }
      }
    }
    return n;
  }

  // wielokąt [[x, z], …] wypełniany wierszami siatki (reguła parzystości); allow(c) — na jakich etykietach wolno malować
  function polyFill(G, code, pts, allow) {
    var lab = G.lab, w = G.w, h = G.h, x0 = G.x0, z1 = G.z1, n = pts.length, zmin = 1e9, zmax = -1e9, xs = [];
    if (n < 3) return;
    for (var i = 0; i < n; i++) { zmin = mn(zmin, pts[i][1]); zmax = mx(zmax, pts[i][1]); }
    var j0 = mx(0, floor((z1 - zmax) / CELL)), j1 = mn(h - 1, M_.ceil((z1 - zmin) / CELL));
    for (var j = j0; j <= j1; j++) {
      var z = z1 - (j + 0.5) * CELL; xs.length = 0;
      for (var a = 0, b = n - 1; a < n; b = a++) { var za = pts[a][1], zb = pts[b][1]; if ((za > z) !== (zb > z)) xs.push(pts[a][0] + (z - za) / (zb - za) * (pts[b][0] - pts[a][0])); }
      xs.sort(function (u, v) { return u - v; });
      for (var k = 0; k + 1 < xs.length; k += 2) {
        var i0 = mx(0, M_.ceil((xs[k] - x0) / CELL - 0.5)), i1 = mn(w - 1, floor((xs[k + 1] - x0) / CELL - 0.5));
        for (var ii = i0; ii <= i1; ii++) { var q = j * w + ii; if (allow(lab[q])) lab[q] = code; }
      }
    }
  }

  /* ---------- przekrój: siatka etykiet ---------- */
  function slice(P, y) {
    var Bx = P.box, w = M_.ceil((Bx.x1 - Bx.x0) / CELL), h = M_.ceil((Bx.z1 - Bx.z0) / CELL), N = w * h;
    var lab = new Uint8Array(N), res = new Uint8Array(N), own = new Uint8Array(N), Tr = trunk(P, y), zc = Tr.zc, B = bgBase(), tags = {};
    function X(i) { return Bx.x0 + (i + 0.5) * CELL; }
    function Z(j) { return Bx.z1 - (j + 0.5) * CELL; }
    // 1) warstwy ściany
    fillWalls(lab, w, h, Bx.x0, Bx.z1, zc, Tr.r0, Tr.r1, Tr.r2, A.BODY.T.skin);
    // malowanie kształtu: inside(x, z) → odległość ze znakiem (ujemna = wnętrze); gap — pas tłuszczu rezerwowany wokół; allow(c) — na jakich etykietach wolno malować
    var G = { lab: lab, res: res, own: own, w: w, h: h, x0: Bx.x0, z1: Bx.z1 };
    function paint(code, bb, sdf, gap, allow, prio, owner) { return paintG(G, code, bb, sdf, gap, allow, prio, owner); }
    // 1b) herniologia: przednia ściana z modelu powłok — warstwy { code, pts, over } malowane kolejno (skóra zostaje), zanim kości i narządy tła zajmą jamę
    if (P.wall) P.wall.layers(y).forEach(function (L) {
      var ok = L.over ? L.over.map(function (nm) { return K[nm]; }) : null;
      polyFill(G, K[L.code], L.pts, function (c) { return ok ? ok.indexOf(c) >= 0 : c !== K.air && c !== K.skin; });
    });
    // suma krążków [x, z, r]: każdy malowany osobno (szybciej niż minimum odległości po całej liście w każdej komórce)
    function paintL(code, L, gap, allow, prio) { var n = 0; L.forEach(function (q) { var cx = q[0], cz = q[1], r = q[2]; n += paint(code, [cx - r, cx + r, cz - r, cz + r], function (x, z) { return hyp(x - cx, z - cz) - r; }, gap, allow, prio); }); return n; }
    function bbOf(L) { var b = [1e9, -1e9, 1e9, -1e9]; L.forEach(function (q) { b[0] = M_.min(b[0], q[0] - q[2]); b[1] = M_.max(b[1], q[0] + q[2]); b[2] = M_.min(b[2], q[1] - q[2]); b[3] = M_.max(b[3], q[1] + q[2]); }); return b; }
    function bbF(f, bb, step) {   // ramka kształtu (funkcja odległości) w ramce poszukiwań bb — z rzadkiej siatki
      var b = [1e9, -1e9, 1e9, -1e9], st = step || 0.3;
      for (var zz = bb[2]; zz <= bb[3]; zz += st) for (var xx = bb[0]; xx <= bb[1]; xx += st) if (f(xx, zz) < st) { b[0] = M_.min(b[0], xx - st); b[1] = M_.max(b[1], xx + st); b[2] = M_.min(b[2], zz - st); b[3] = M_.max(b[3], zz + st); }
      return b[0] < b[1] ? b : null;
    }
    function anyCav(c) { return c === K.fat; }
    function inWall(c) { return c === K.fat || c === K.muscle || c === K.subfat; }
    function tag(id, x, z) { if (!tags[id]) tags[id] = [x, z]; }
    // 2) narządy modelu: rezerwa (pas tłuszczu), lite, ściany, światło; stomie przez powłoki
    var D = Tr.D;
    function dAllow(d) { return d.thru ? function (c) { return c < MODEL0 && c !== K.bone; } : function (c) { return c === K.fat || c >= MODEL0; }; }
    D.forEach(function (d) { var oi = P.objs.indexOf(d.ob) + 1; paint(K.fat, [d.x - d.ro, d.x + d.ro, d.z - d.ro, d.z + d.ro], function (x, z) { return hyp(x - d.x, z - d.z) - d.ro; }, 0.12, function () { return false; }, 1, oi); });
    D.forEach(function (d) { if (d.ob.organ) paint(d.ob.wc, [d.x - d.ro, d.x + d.ro, d.z - d.ro, d.z + d.ro], function (x, z) { return hyp(x - d.x, z - d.z) - d.ro; }, 0, dAllow(d), 1); });
    D.forEach(function (d) { if (!d.ob.organ) paint(d.ob.wc, [d.x - d.ro, d.x + d.ro, d.z - d.ro, d.z + d.ro], function (x, z) { return hyp(x - d.x, z - d.z) - d.ro; }, 0, dAllow(d), 1); });
    D.forEach(function (d) { if (!d.ob.organ && d.ri > 0) paint(d.ob.wc + 1, [d.x - d.ri, d.x + d.ri, d.z - d.ri, d.z + d.ri], function (x, z) { return hyp(x - d.x, z - d.z) - d.ri; }, 0, function (c) { return c >= MODEL0 || c === K.fat || (d.thru && c < MODEL0 && c !== K.bone); }, 1); });
    // 3) kości
    var zs = Tr.zs, V = vb(y), sacr = y < -9.6, cx = 0;
    function E(ex, ez, rx, rz) { return function (x, z) { var u = (x - ex) / rx, v = (z - ez) / rz; return (M_.sqrt(u * u + v * v) - 1) * M_.min(rx, rz); }; }
    function bbE(ex, ez, rx, rz) { return [ex - rx, ex + rx, ez - rz, ez + rz]; }
    function bone(ex, ez, rx, rz, inner, prio) { paint(K.bone, bbE(ex, ez, rx, rz), E(ex, ez, rx, rz), 0, inWall, prio || 2); if (inner > 0) paint(K.marrow, bbE(ex, ez, rx * inner, rz * inner), E(ex, ez, rx * inner, rz * inner), 0, function (c) { return c === K.bone; }, 2); }
    if (!sacr) {
      bone(cx, zs, V.rx, V.rz, 0.72);
      var zc0 = zs - V.rz - 0.18 - V.can, ring = V.can + 0.26;
      paint(K.bone, bbE(cx, zc0, ring, ring), function (x, z) { var d = hyp(x - cx, z - zc0); return M_.max(d - ring, V.can - d); }, 0, inWall, 2);
      paint(K.csf, bbE(cx, zc0, V.can, V.can), E(cx, zc0, V.can, V.can), 0, inWall, 2);
      bone(cx, zc0 - ring - V.sp * 0.8, 0.2, V.sp, 0, 2);   // wyrostek kolczysty
      var tp = y < 6.2 ? 1.0 : 0.55; [-1, 1].forEach(function (s) { bone(s * (V.rx * 0.5 + 0.75 * tp + 0.35), zc0 + 0.1, 0.55 + 0.3 * tp, 0.2, 0, 2); });   // wyrostki poprzeczne
    } else if (y > -17.8) {   // kość krzyżowa i guziczna: szeroka ku górze, wąska ku dołowi
      var u = sm((-9.6 - y) / 7.5), hwS = 3.4 - 2.4 * u, rzS = 1.0 - 0.45 * u;
      paint(K.bone, [-hwS, hwS, zs - rzS, zs + rzS], function (x, z) { var q = x / hwS, k2 = z - zs + 0.35 * q * q * hwS * 0.6; return (M_.sqrt(q * q + (k2 / rzS) * (k2 / rzS)) - 1) * rzS; }, 0, inWall, 2);
      paint(K.marrow, [-hwS, hwS, zs - rzS, zs + rzS], function (x, z) { var q = x / (hwS * 0.82), k2 = z - zs + 0.35 * q * q * hwS * 0.6; return (M_.sqrt(q * q + (k2 / (rzS * 0.55)) * (k2 / (rzS * 0.55))) - 1) * rzS * 0.55; }, 0, function (c) { return c === K.bone; }, 2);
    }
    // żebra i chrząstki żebrowe, mostek (model tułowia)
    var T = torso();
    if (T.ribY && y > -3 && y < 23.5) {
      for (var kR = 1; kR <= 12; kR++) {
        [-1, 1].forEach(function (s) {
          var path = T.ribPath(kR); if (!path || path.length < 2) return;
          for (var pi = 0; pi < path.length - 1; pi++) {
            var pa = path[pi], pb = path[pi + 1];
            if ((pa[1] - y) * (pb[1] - y) > 0) continue;
            var uu = (y - pa[1]) / ((pb[1] - pa[1]) || 1e-6), th = pa[0] + (pb[0] - pa[0]) * uu, thS = s < 0 ? th : -th;
            var pr = ribPos(Tr, thS, y, zs, V, T);
            bone(pr[0], pr[1], 0.3, 0.22, 0.45, 2);
          }
        });
      }
      for (kR = 2; kR <= 6; kR++) {
        var cp = T.cartPath(kR); if (!cp) continue;
        [-1, 1].forEach(function (s) {
          for (var pi = 0; pi < cp.length - 1; pi++) {
            var pa = cp[pi], pb = cp[pi + 1]; if ((pa[1] - y) * (pb[1] - y) > 0) continue;
            var uu = (y - pa[1]) / ((pb[1] - pa[1]) || 1e-6), th = pa[0] + (pb[0] - pa[0]) * uu, pr = ribPos(Tr, s < 0 ? th : -th, y, zs, V, T);
            paint(K.cart, bbE(pr[0], pr[1], 0.32, 0.22), E(pr[0], pr[1], 0.32, 0.22), 0, inWall, 2);
          }
        });
      }
    }
    if (T.STERN && y > T.STERN.tip && y < T.STERN.notch) {
      var rF = rAt(Tr.r1, M_.PI / 2), zst = zc + rF - 0.38, wst = T.sternW(y);
      bone(0, zst, wst, 0.36, 0.6, 2); tag('mostek', 0, zst);
    }
    // obojczyki (model tułowia) — na wysokości obręczy barkowej
    if (T.LM && T.LM.clavR && y > 21.5 && y < 23.2) [T.LM.clavR, T.LM.clavL].forEach(function (cl) {
      for (var ci = 0; ci < cl.length - 1; ci++) for (var cu = 0; cu < 1; cu += 0.03) {
        var th = cl[ci][0] + (cl[ci + 1][0] - cl[ci][0]) * cu, yy = cl[ci][1] + (cl[ci + 1][1] - cl[ci][1]) * cu;
        if (M_.abs(yy - y) < 0.4) { var pr = ribPos(Tr, th, y, zs, V, T, 0.5, true); bone(pr[0], pr[1], 0.42, 0.36, 0.5, 2); }
      }
    });
    // miednica: talerze biodrowe (od stawu krzyżowo-biodrowego do grzebienia, niżej ku panewce), głowy kości udowych, gałęzie kości łonowej
    var glut = [];
    if (y < -7.6) pelvis(paint, paintL, y, zs, Tr, inWall, tag, glut);
    // 4) serce, naczynia
    var lv = 3;
    if (B.heart && !P.has.heart && y > B.heart.y0 && y < B.heart.y1) { var Lh = tubeDiscs(B.heart, y); if (Lh.length) { var bh = bbOf(Lh); paintL(K.heart, Lh, 0.15, anyCav, lv); tag('heart', (bh[0] + bh[1]) / 2, (bh[2] + bh[3]) / 2); } }
    var ao = aortaAt(P, y, zs, V), aoM = P.has.aorta && P.has.aorta(y);
    if (ao && !aoM) { paint(K.aorta, bbE(ao[0], ao[1], ao[2], ao[2]), E(ao[0], ao[1], ao[2], ao[2]), 0.08, anyCav, lv); tag('aorta', ao[0], ao[1]); }
    var iv = ivcAt(P, y, zs, V);
    if (iv) { paint(K.ivc, bbE(iv[0], iv[1], iv[2], iv[3]), E(iv[0], iv[1], iv[2], iv[3]), 0.08, anyCav, lv); }
    if (B.azy && !P.has.azy && y > B.azy.y0 && y < B.azy.y1) { var La = tubeDiscs(B.azy, y); if (La.length) paintL(K.azy, La, 0.06, anyCav, lv); }
    if (B.iliac && y < -4.8) B.iliac.forEach(function (v) { var Lv = tubeDiscs(v.f, y, 0, zs - zsRef(y)); if (Lv.length) paintL(K[v.code], Lv, 0.06, anyCav, lv); });
    // przepona (dome, liczona raz dla zabiegu): wątroba pod nią, płuca nad nią
    var lT = P.dome.lT, dia = P.dome.at(y), diaB = P.dome.base;
    // szyja: tętnice szyjne wspólne, żyły szyjne wewnętrzne, płaty tarczycy (obok tchawicy z modelu, jeśli jest), mięśnie mostkowo-obojczykowo-sutkowe
    if (y > 22.8 && y < 30) {
      var tq = null; Tr.D.forEach(function (d) { if (d.ob.id === 'trach' && (!tq || d.ro > tq.ro)) tq = d; });
      var tx = tq ? tq.x : 0, tz = tq ? tq.z : zs + 2.6, trr = tq ? tq.ro : 0.6;
      [-1, 1].forEach(function (s) {
        var ax = tx + s * (trr + 1.05), az = tz - 0.35, vxx = tx + s * (trr + 1.85), vzz = tz + 0.05;
        paint(K.art, bbE(ax, az, 0.42, 0.42), E(ax, az, 0.42, 0.42), 0.06, anyCav, 3);
        paint(K.vein, bbE(vxx, vzz, 0.55, 0.45), E(vxx, vzz, 0.55, 0.45), 0.06, anyCav, 3);
        if (y > 23.6 && y < 26.6) { var th2 = sm((y - 23.6) / 0.6) * sm((26.6 - y) / 0.8), gx = tx + s * (trr + 0.42), gz = tz + 0.2; if (th2 > 0.2) paint(K.thyr, bbE(gx, gz, 0.5 * th2, 0.75 * th2), E(gx, gz, 0.5 * th2, 0.75 * th2), 0.05, anyCav, 4); }
        if (T.LM && T.LM.scmAnt) {
          var th0 = null, th1 = null, A0 = T.LM.scmAnt, A1 = T.LM.scmPost;
          for (var ii = 0; ii < A0.length - 1; ii++) if ((A0[ii][1] - y) * (A0[ii + 1][1] - y) <= 0) { var uu = (y - A0[ii][1]) / ((A0[ii + 1][1] - A0[ii][1]) || 1e-6); th0 = A0[ii][0] + (A0[ii + 1][0] - A0[ii][0]) * uu; }
          for (ii = 0; ii < A1.length - 1; ii++) if ((A1[ii][1] - y) * (A1[ii + 1][1] - y) <= 0) { uu = (y - A1[ii][1]) / ((A1[ii + 1][1] - A1[ii][1]) || 1e-6); th1 = A1[ii][0] + (A1[ii + 1][0] - A1[ii][0]) * uu; }
          if (th0 != null && th1 != null) { var pm = ribPos(Tr, s * (th0 + th1) / 2, y, zs, V, T, 0.5, true); paint(K.muscle, bbE(pm[0], pm[1], 0.95, 0.45), E(pm[0], pm[1], 0.95, 0.45), 0.05, inWall, 4); }
        }
      });
    }
    // 5) narządy miąższowe
    lv = 4;
    var F = P.fit;
    function organ3(code, f3, bb, gap, name) { var f2 = function (x, z) { return f3(x, y, z); }, b = bbF(f2, bb); if (!b) return 0; var n = paint(code, b, f2, gap, anyCav, lv); if (n && name) tag(name, (b[0] + b[1]) / 2, (b[2] + b[3]) / 2); return n; }
    if (B.kidR) [['R', -1], ['L', 1]].forEach(function (q) {
      var c = F['kid' + q[0]], f = adrF(B['kid' + q[0]], c[0], c[1], c[2]), cc = L2B(B.kidC[q[0]]), cx2 = cc[0] + c[0], s = q[1];
      var bb = [cx2 - 3, cx2 + 3, cc[2] + c[2] - 2.5, cc[2] + c[2] + 2.5];
      if (organ3(K.kidney, f, bb, 0.1, 'kidney' + q[0])) {
        var czK = cc[2] + c[2], cyK = cc[1] + c[1], hx = cx2 - s * 0.6, rS = 0.75 * M_.sqrt(M_.max(0, 1 - (y - cyK) * (y - cyK) / 2.6));
        // zatoka nerkowa: krążek przy brzegu przyśrodkowym w środkowej części nerki — wnęka otwarta przyśrodkowo, bieguny bez zatoki
        if (rS > 0.2) paint(K.sinus, bb, function (x, z) { return M_.max(f(x, y, z), hyp(x - hx, z - czK) - rS); }, 0, function (cd) { return cd === K.kidney; }, lv);
      }
      var fa = adrF(B['adr' + q[0]], c[0], c[1], c[2]); organ3(K.adrenal, fa, [cx2 - 3, cx2 + 3, cc[2] - 3, cc[2] + 3], 0.08, null);
    });
    if (B.spleen && !P.has.spleen && F.spleen) organ3(K.spleen, adrF(B.spleen, F.spleen[0], F.spleen[1], F.spleen[2]), [2, 12, -8, 3], 0.1, 'spleen');
    if (F.liver) {
      var lf = liverF(F.liver[1], F.liver[2]);
      if (B.gbPts && !P.has.gb) { var gbf = tubeSDF(B.gbPts.map(function (p) { return [p[0], p[1] + F.liver[1], p[2] + F.liver[2]]; }), function (t) { return A.LIVER.gbR(t) / LXF.s; }, 24), Lg = tubeDiscs(gbf, y).filter(function (q) { return y < diaB(q[0], q[1]) - 0.5; }); if (Lg.length) paintL(K.gb, Lg, 0.06, anyCav, lv); }
      organ3(K.liver, function (x, yy, z) { return M_.max(lf(x, yy, z), (yy - diaB(x, z) + 0.12) * 0.5); }, [-12, 8, -7, 7], 0.1, 'liver');
    }
    if (B.panc && !P.has.panc) { var Lp = tubeDiscs(B.panc, y); if (Lp.length) { var bp = bbOf(Lp); if (paintL(K.panc, Lp, 0.08, anyCav, lv)) tag('panc', (bp[0] + bp[1]) / 2, (bp[2] + bp[3]) / 2); } }
    if (B.blad && F.blad) organ3(K.bladder, function (x, yy, z) { return B.blad(x, yy - F.blad[1], z - F.blad[2]); }, [-4, 4, -3, 5], 0.1, 'bladder');
    // 6) mięśnie tylnej ściany
    lv = 5;
    if (!sacr) [-1, 1].forEach(function (s) { var mx = s * (0.35 + V.mx), mz = zs - V.rz - 0.55 - V.mz * 0.35; paint(K.bmus, bbE(mx, mz, V.mx, V.mz), E(mx, mz, V.mx, V.mz), 0, inWall, lv); });
    psoas(paint, y, zs, V, anyCav, lv, P);
    glut.forEach(function (f) { f(); });
    // obręcz barkowa i dół pachowy (poza klatką piersiową), szyja: mięśnie poza przedziałem trzewnym (tchawica, przełyk, naczynia, tarczyca)
    var fat1 = function (c) { return c === K.fat; }, ck = cageK(Tr, y);
    if (ck < 0.999) paint(K.bmus, [Bx.x0, Bx.x1, Bx.z0, Bx.z1], function (x, z) { return -cageIn(Tr, ck, x, z, 0.1); }, 0, fat1, lv);
    if (y > 22.2) {
      var zf = zc + rAt(Tr.r2, M_.PI / 2), nk = sm((y - 22.2) / 2), vx = 0, vz = zf - 1.7, ex = 2.4 + 2 * (1 - nk), ez = 1.6 + 0.8 * (1 - nk);
      paint(K.bmus, [Bx.x0, Bx.x1, Bx.z0, Bx.z1], function (x, z) { var u = (x - vx) / ex, v = (z - vz) / ez; return M_.min((1 - M_.sqrt(u * u + v * v)) * ez, zs + 1.2 - z + 3 * (1 - nk)); }, 0, fat1, lv);
    }
    // 7) płuca: wolne miejsce w jamie nad przeponą i wewnątrz klatki; od narządów śródpiersia (serce, naczynia, tchawica, przełyk, obiekty modelu)
    //    odsunięte o pas tłuszczu 0,3 j. — płuca obejmują śródpiersie; z przodu i przed kręgosłupem wąskie pasmo łączące
    if (y > lT - 6.5 && y < 24.4) {
      var med = new Uint8Array(N), isMed = new Uint8Array(256), dl = M_.round(0.3 / CELL);
      LEG.forEach(function (L, c) { if (L.kind === 'bg' && c !== K.lung) isMed[c] = 1; }); for (var cm = MODEL0; cm < 256; cm++) isMed[cm] = 1;
      for (var q0 = 0; q0 < N; q0++) med[q0] = isMed[lab[q0]];
      var tmp = new Uint8Array(N);   // poszerzenie maski: najpierw w poziomie, potem w pionie
      for (var jr = 0; jr < h; jr++) { var o = jr * w, run = -1e9; for (var ir = 0; ir < w; ir++) { if (med[o + ir]) run = ir; if (ir - run <= dl) tmp[o + ir] = 1; } run = 1e9; for (ir = w - 1; ir >= 0; ir--) { if (med[o + ir]) run = ir; if (run - ir <= dl) tmp[o + ir] = 1; } }
      med.fill(0);
      for (var ic = 0; ic < w; ic++) { var run2 = -1e9; for (var jc = 0; jc < h; jc++) { if (tmp[jc * w + ic]) run2 = jc; if (jc - run2 <= dl) med[jc * w + ic] = 1; } run2 = 1e9; for (jc = h - 1; jc >= 0; jc--) { if (tmp[jc * w + ic]) run2 = jc; if (run2 - jc <= dl) med[jc * w + ic] = 1; } }
      var ckL = cageK(Tr, y);
      var lung = function (x, z) {
        if (y < dia(x, z) || cageIn(Tr, ckL, x, z, 0.4) > 0) return 1;
        if (z > zs - 0.5 && M_.abs(x - 0.3) < 0.3 + 0.35 * sm((zs + 1.5 - z) / 1.5)) return 1;   // pasmo łączące przednie i okołokręgowe
        return -1;
      };
      var nl = 0;
      for (var q2 = 0; q2 < N; q2++) if (lab[q2] === K.fat && res[q2] === 0 && !med[q2]) { var ii2 = q2 % w, jj2 = (q2 - ii2) / w; if (lung(X(ii2), Z(jj2)) < 0) { lab[q2] = K.lung; nl++; } }
      if (nl > 30) tag('lung', -rAt(Tr.r2, M_.PI) * 0.6, zc + 0.5);
    }
    return { lab: lab, own: own, w: w, h: h, x0: Bx.x0, z1: Bx.z1, cell: CELL, codes: P.codes, tags: tags, trunk: Tr };
  }
  // położenie żebra / obojczyka w ścianie: punkt modelu tułowia pod kątem θ (stopnie) — w warstwie mięśni; przy kręgosłupie ku wyrostkowi poprzecznemu
  function ribPos(Tr, th, y, zs, V, T, depth, free) {
    var p = T.at(th, y), zc = Tr.zc, a = M_.atan2(p.z - zc, p.x), r1 = rAt(Tr.r1, a), dep = depth == null ? 0.22 : depth;
    var x = (r1 - dep) * M_.cos(a), z = zc + (r1 - dep) * M_.sin(a), at = M_.abs(th);
    if (!free) x *= cageK(Tr, y);
    if (at > 140) { var u = sm((at - 140) / 32), sx = th < 0 ? -1 : 1, tx = sx * (V.rx * 0.5 + 1.4), tz = zs - V.rz - 0.25; x += (tx - x) * u; z += (tz - z) * u; }
    return [x, z];
  }
  // aorta: piersiowa z modelu esofagektomii, brzuszna przed trzonem (lekko w lewo); rozwidlenie na wysokości L4 (y −5,5)
  function aortaAt(P, y, zs, V) {
    var B = bgBase(), T = B.aoT, top = T[T.length - 1];
    if (y > top[1] + 0.01) {   // piersiowa: punkty łuku malejące w y — tylko część zstępująca (od najwyższego punktu w dół)
      var desc = [], hi = -1; T.forEach(function (p, i) { if (hi < 0 || p[1] > T[hi][1]) hi = i; });
      desc = T.slice(hi);
      for (var i = 0; i < desc.length - 1; i++) { var a = desc[i], b = desc[i + 1]; if ((a[1] - y) * (b[1] - y) <= 0) { var u = (y - a[1]) / ((b[1] - a[1]) || 1e-6); return [a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u, 0.8]; } }
      return null;
    }
    if (y < -5.5) return null;
    var k = sm((y - 2) / 4), r = 0.62 + 0.13 * k, x = 0.7 + (top[0] - 0.7) * k, z = zs + V.rz + 0.12 + r;
    z = z + (top[2] - z) * sm((y - 4.5) / 1.5);
    return [x, z, r];
  }
  // żyła główna dolna: przed trzonem po prawej, wyżej w rowku wątroby (ANAT.LIVER.IVC), do prawego przedsionka
  function ivcAt(P, y, zs, V) {
    if (y < -6.2 || y > 12.0) return null;
    var L = A.LIVER, dy = P.fit.liver ? P.fit.liver[1] : 0, dz = P.fit.liver ? P.fit.liver[2] : 0, g = L ? L2B([L.IVC[0], 0, L.IVC[1]]) : [-1.1, 0, -2.6];
    var low = [-1.25, zs + V.rz + 0.1 + 0.72], k = sm((y - 2.5 - dy) / 3), x = low[0] + (g[0] - low[0]) * k, z = low[1] + (g[2] + dz - low[1]) * k;
    return [x, z, 0.78, 0.66];
  }
  // mięsień lędźwiowy (ANAT.KTX.PSOAS po prawej, odbicie po lewej; powyżej — wzdłuż trzonów do L1) i biodrowy
  function psoas(paint, y, zs, V, allow, lv, P) {
    var KT = A.KTX; if (y > 3.6 || y < -14.2) return;
    [-1, 1].forEach(function (s) {
      var x, z, r;
      if (KT && y < -3.6) {
        var pts = KT.PSOAS.pts; for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1]; if ((a[1] - y) * (b[1] - y) <= 0) { var u = (y - a[1]) / ((b[1] - a[1]) || 1e-6); x = -(a[0] + (b[0] - a[0]) * u) * s * -1; z = a[2] + (b[2] - a[2]) * u + (zs - zsRef(y)); r = KT.PSOAS.r[0] + (KT.PSOAS.r[1] - KT.PSOAS.r[0]) * (i + u) / (pts.length - 1); x = s * M_.abs(x); break; } }
      } else { var k = sm((3.6 - y) / 7.2); r = 0.35 + 0.9 * k; x = s * (V.rx + 0.2 + r * 0.8); z = zs + 0.15; }
      if (x == null) return;
      var rx = r * 1.05, rz = r * 0.9;
      paint(K.psoas, [x - rx, x + rx, z - rz, z + rz], function (xx, zz) { var uu = (xx - x) / rx, vv = (zz - z) / rz; return (M_.sqrt(uu * uu + vv * vv) - 1) * M_.min(rx, rz); }, 0.05, allow, lv);
    });
  }
  // kości miednicy w układzie powłok (grzebień i kolec biodrowy przedni górny, spojenie, gałęzie łonowe — ANAT.KTX), głowy kości udowych
  function pelvis(paint, paintL, y, zs, Tr, allow, tag, glut) {
    var KT = A.KTX, crest = KT ? KT.CREST : [[-11.4, -7.6, 2.4], [-8.75, -10.35, 3.3]], asis = crest[crest.length - 1];
    function E(ex, ez, rx, rz) { return function (x, z) { var u = (x - ex) / rx, v = (z - ez) / rz; return (M_.sqrt(u * u + v * v) - 1) * M_.min(rx, rz); }; }
    [-1, 1].forEach(function (s) {
      // talerz: łuk od stawu krzyżowo-biodrowego (x ≈ 3) do punktu przedniego — na grzebieniu (y > ASIS) albo ku panewce (niżej)
      var front;
      if (y >= asis[1]) { for (var i = 0; i < crest.length - 1; i++) { var a = crest[i], b = crest[i + 1]; if ((a[1] - y) * (b[1] - y) <= 0) { var u = (y - a[1]) / ((b[1] - a[1]) || 1e-6); front = [M_.abs(a[0] + (b[0] - a[0]) * u), a[2] + (b[2] - a[2]) * u]; break; } } if (!front) front = [M_.abs(crest[0][0]) * 0.95, crest[0][2] - 1.5]; }
      else { var u2 = sm((asis[1] - y) / 3.8); front = [M_.abs(asis[0]) + (5.9 - M_.abs(asis[0])) * u2, asis[2] + (0.9 - asis[2]) * u2]; }
      if (y < -14.6) return;
      var si = [2.9, zs + 0.2 + 0.4 * sm((-10 - y) / 3)], ctrl = [M_.min(front[0] + 1.4, 10.4), (si[1] + front[1]) / 2 - 1.2];
      // grzebień biodrowy najwyżej z boku (ANAT.KTX.CREST[0]); ku tyłowi opada do kolca biodrowego tylnego górnego (ok. S1): wyżej widać tylko boczny odcinek talerza
      var uc = M_.max(0, M_.min(1, (crest[0][1] - y) / 2.8)), tA = 0.85 * (1 - M_.sqrt(uc));
      var th = 0.28 + 0.25 * sm((-11.5 - y) / 2.5), Lb = [], Lm = [], prev = null;
      for (var t = tA; t <= 1.0001; t += 0.01) {
        var mt = 1 - t, px = s * (mt * mt * si[0] + 2 * mt * t * ctrl[0] + t * t * front[0]), pz = mt * mt * si[1] + 2 * mt * t * ctrl[1] + t * t * front[1];
        if (prev && hyp(px - prev[0], pz - prev[1]) < th * 0.45 && t < 1) continue;
        prev = [px, pz]; Lb.push([px, pz, th]); Lm.push([px, pz, th * 0.5]);
      }
      paintL(K.bone, Lb, 0, allow, 2);
      paintL(K.marrow, Lm, 0, function (c) { return c === K.bone; }, 2);
      // mięśnie pośladkowe: wolna tkanka jamy na zewnątrz talerza i za kością krzyżową (dalej od środka miednicy niż talerz); malowane po narządach tła
      var pc = [0, zs + 2.2], pts = Lb.map(function (q) { return [M_.atan2(q[1] - pc[1], s * q[0]), hyp(q[0], q[1] - pc[1])]; });
      if (y < -9.6) { var uS = sm((-9.6 - y) / 7.5), rzS = 1.0 - 0.45 * uS, hwS = 3.4 - 2.4 * uS; [[hwS * 0.6, zs - rzS - 0.1], [0.05, zs - rzS - 0.15], [-0.4, zs - rzS - 0.15]].forEach(function (q) { pts.push([M_.atan2(q[1] - pc[1], q[0]), hyp(q[0], q[1] - pc[1])]); }); }   // punkt za linią pośrodkową (x −0,4): obie strony zachodzą na siebie
      pts.sort(function (a, b) { return a[0] - b[0]; });
      var a0 = pts[0][0], a1 = pts[pts.length - 1][0], thG = th;
      glut.push(function () {
        paint(K.bmus, s > 0 ? [-0.2, 16, zs - 8, zs + 12] : [-16, 0.2, zs - 8, zs + 12], function (x, z) {
          if (s * x < -0.15) return 1;   // obie strony zachodzą na siebie w linii pośrodkowej (bez szwu za kością krzyżową)
          var ph = M_.atan2(z - pc[1], s * x), rr = hyp(x, z - pc[1]);
          if (ph > a1) return rr * M_.sin(M_.min(ph - a1, 1.5)) + 0.01;
          if (ph < a0) return rr * M_.sin(M_.min(a0 - ph, 1.5)) + 0.01;
          for (var k = 1; k < pts.length; k++) if (pts[k][0] >= ph) { var u = (ph - pts[k - 1][0]) / ((pts[k][0] - pts[k - 1][0]) || 1e-6); return pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u + thG + 0.08 - rr; }
          return 1;
        }, 0, function (c) { return c === K.fat; }, 5);
      });
    });
    // poniżej talerzy: mięśnie wokół głów kości udowych i za miednicą (poza miednicą mniejszą — elipsa wokół narządów miednicy)
    if (y < -14.6) glut.push(function () {
      // niżej (krocze, y < −17): elipsa dołów kulszowo-odbytniczych zwęża się, z przodu mięśnie ud po bokach (przyśrodkowo tkanka podskórna krocza)
      var uP = sm((-17 - y) / 2.5), ex = 4.4 - 1.9 * uP, ez = 3.4 - 0.9 * uP, cz = zs + 2.8 + 0.4 * uP, zf = 1.9;
      paint(K.bmus, [-16, 16, zs - 9, 12], function (x, z) { var u = x / ex, v = (z - cz) / ez, fr = z - zf; if (uP > 0) fr = M_.min(fr, (2.4 + 3 * (1 - uP)) - M_.abs(x)); return M_.max((1 - M_.sqrt(u * u + v * v)) * 3.4, fr); }, 0, function (c) { return c === K.fat; }, 5);
    });
    // głowy kości udowych i panewki
    var fy = -15.0, fr = 1.55;
    if (M_.abs(y - fy) < fr) { var rr = M_.sqrt(fr * fr - (y - fy) * (y - fy)); [-1, 1].forEach(function (s) { var cxF = s * 5.7, czF = 0.7; paint(K.bone, [cxF - rr, cxF + rr, czF - rr, czF + rr], E(cxF, czF, rr, rr), 0, allow, 2); if (rr > 0.5) paint(K.marrow, [cxF - rr, cxF + rr, czF - rr, czF + rr], E(cxF, czF, rr * 0.72, rr * 0.72), 0, function (c) { return c === K.bone; }, 2); }); }
    if (y < -16.5) [-1, 1].forEach(function (s) { var cxF = s * M_.min(7.2, 6.4 + 0.4 * (-16.5 - y)), czF = 0.4; paint(K.bone, [cxF - 1, cxF + 1, czF - 1, czF + 1], E(cxF, czF, 0.95, 0.9), 0, allow, 2); paint(K.marrow, [cxF - 1, cxF + 1, czF - 1, czF + 1], E(cxF, czF, 0.55, 0.5), 0, function (c) { return c === K.bone; }, 2); });
    // gałęzie łonowe i spojenie (ANAT.KTX.PUBIS, odbicie po lewej), guzy kulszowe
    if (KT && y < -13.6 && y > -16.2) {
      var Pp = KT.PUBIS; [-1, 1].forEach(function (s) {
        for (var i = 0; i < Pp.length - 1; i++) { var a = Pp[i], b = Pp[i + 1]; if ((a[1] - y) * (b[1] - y) <= 0) { var u = (y - a[1]) / ((b[1] - a[1]) || 1e-6), px = s * M_.abs(a[0] + (b[0] - a[0]) * u), pz = a[2] + (b[2] - a[2]) * u; paint(K.bone, [px - 0.6, px + 0.6, pz - 0.6, pz + 0.6], E(px, pz, 0.5, 0.42), 0, allow, 2); } }
        if (y < -15.0) { var px2 = s * 0.75, pz2 = 3.6; paint(K.bone, [px2 - 0.6, px2 + 0.6, pz2 - 0.7, pz2 + 0.7], E(px2, pz2, 0.48, 0.62), 0, allow, 2); }
      });
    }
    if (y < -15.6 && y > -19.5) [-1, 1].forEach(function (s) { var ix = s * 3.4, iz = zs + 1.0; paint(K.bone, [ix - 1, ix + 1, iz - 1, iz + 1], E(ix, iz, 0.75, 0.95), 0, allow, 2); });
  }

  A.CT = { DOME_IDS: DOME_IDS, DOME_M: DOME_M, CELL: CELL, NA: NA, LEG: LEG, K: K, MODEL0: MODEL0, vert: vert, VERT: VERT, zsRef: zsRef, prepare: prepare, trunk: trunk, slice: slice, discs: discs, rAt: rAt, LXF: LXF };
})(typeof window !== 'undefined' ? window : globalThis);
