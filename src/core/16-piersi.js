/* =====================================================================
   PIERŚ — leczenie oszczędzające, mastektomie, natychmiastowa rekonstrukcja, endoskopowa NSM, biopsja węzła wartowniczego, TAD, limfadenektomia
   pachowa. Model ANAT.BREAST: pierś prawa, chora na plecach, ramię prawe odwiedzione do ok. 90°. Narzędzie TOOL_EXT.breast (src/app/12-piersi.js).
   Układ: x+ lewa strona chorej, y+ dogłowowo, z+ do przodu (ku górze przy chorej na plecach); 1 j. ≈ 1 cm. Ściana klatki piersiowej (zewnętrzna
   powierzchnia żeber i mięśni międzyżebrowych) — walec eliptyczny o osi y: x = 17 sin φ, z = −10 + 10 cos φ (φ < 0 — strona prawa).
   Punkty opisane we współrzędnych ściany (s, y, h): s — długość łuku od linii pośrodkowej (ujemna po prawej; s ≈ −2 brzeg mostka, ≈ −10,9
   linia środkowo-obojczykowa i brodawka, ≈ −21,6 linia pachowa środkowa, ≈ −43 kręgosłup), y — wysokość, h — odległość od ściany wzdłuż normalnej.
   Funkcja P(s, y, h) → [x, y, z]; walec jest rozwijalny, więc (s, y) to wierne rozwinięcie ściany. Żebra: ribY(k, s) — najniżej przy połączeniu
   żebrowo-chrzęstnym, chrząstki wznoszą się ku mostkowi (wcięcie szyjne y 13,3, kąt mostka y 8, wyrostek mieczykowaty y −6). Brodawka w IV przestrzeni
   międzyżebrowej (s −10,9, y 0,2); fałd podpiersiowy y ≈ −6,6. Warstwy nad ścianą: mięsień piersiowy większy do h ≈ 1,3, gruczoł (grubość gland()),
   tkanka podskórna ok. 1 cm. Pacha: żyła pachowa (granica górna), mięsień najszerszy grzbietu (s ≈ −25, boczna), mięsień zębaty przedni z nerwem
   piersiowym długim (s ≈ −21, przyśrodkowa); węzły poziomów I–III względem mięśnia piersiowego mniejszego. Ramię: walec od głowy kości ramiennej
   ku −x. Podbrzusze (DIEP): ten sam walec, y −26…−42; pępek, spojenie, kolce biodrowe, mięśnie proste, naczynia nabrzuszne dolne głębokie
   i perforator ze wspólnego modelu ściany ANAT.BODY (ABD).
   Oś czasu m: fazy OPS[op].T (np. acc — dostęp, loc — lokalizacja guza, exc — wycięcie, clip — klipsy, close — zamknięcie; flap — płaty skórne,
   gland — gruczoł, alnd — pacha; pocket, adm, imp — kieszeń, macierz, implant; harv, tun, inset, rec, anast — płaty; lymph, probe, count — węzeł
   wartowniczy; loc, sln, xray — TAD; lat, vein, med, rem — limfadenektomia).
   Źródła: Moran i wsp. 2014 (SSO–ASTRO, „no ink on tumour”); Clough i wsp. 2010 (onkoplastyka); Veronesi i wsp. 2002; Fisher i wsp. 2002;
   Halsted 1894; Patey i Dyson 1948; Madden 1965; Stewart 1915; Toth i Lappert 1991; Galimberti i wsp. 2017; Allen i Treece 1994; Dupin i wsp. 1996;
   Krag i wsp. 1993; Giuliano i wsp. 1994, 2011; Martin i wsp. 2000 (reguła 10%); Caudle i wsp. 2016 (TAD); Boughey i wsp. 2013 (Z1071);
   Berg 1955 (poziomy węzłów); Kiricuta i Tausch 1992 (≥ 10 węzłów); Abdullah i wsp. 1998 (nerw międzyżebrowo-ramienny).
   ===================================================================== */
(function (root) {
  'use strict';
  var A = root.ANAT;
  function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  /* ---------- ściana klatki piersiowej: walec eliptyczny, rozwinięcie po długości łuku ---------- */
  var AX = 17, BZ = 10, NT = 2880, PHI = new Float64Array(NT + 1), ST = new Float64Array(NT + 1);
  (function () {
    var acc = 0, prev = 0, i0 = NT / 2;
    for (var i = 0; i <= NT; i++) {
      var f = -Math.PI + 2 * Math.PI * i / NT, d = Math.sqrt(AX * AX * Math.cos(f) * Math.cos(f) + BZ * BZ * Math.sin(f) * Math.sin(f));
      if (i > 0) acc += (d + prev) / 2 * (2 * Math.PI / NT);
      PHI[i] = f; ST[i] = acc; prev = d;
    }
    var s0 = ST[i0]; for (i = 0; i <= NT; i++) ST[i] -= s0;
  })();
  function phiOf(s) {
    var lo = 0, hi = NT; if (s <= ST[0]) return PHI[0]; if (s >= ST[NT]) return PHI[NT];
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (ST[mid] > s) hi = mid; else lo = mid; }
    var t = (s - ST[lo]) / (ST[hi] - ST[lo]); return PHI[lo] + (PHI[hi] - PHI[lo]) * t;
  }
  function frame(s) { var f = phiOf(s), sf = Math.sin(f), cf = Math.cos(f), nx = sf / AX, nz = cf / BZ, l = Math.hypot(nx, nz); return { x: AX * sf, z: -BZ + BZ * cf, nx: nx / l, nz: nz / l }; }
  function P(s, y, h) { var F = frame(s); h = h || 0; return [F.x + F.nx * h, y, F.z + F.nz * h]; }
  function N(s) { var F = frame(s); return [F.nx, 0, F.nz]; }
  // punkt kartezjański → (s, y, h) (najbliższy punkt ściany)
  function toSYH(p) {
    var best = 1e9, bi = 0;
    for (var i = 0; i <= NT; i += 4) { var f = PHI[i], dx = p[0] - AX * Math.sin(f), dz = p[2] - (-BZ + BZ * Math.cos(f)), d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; } }
    for (i = Math.max(0, bi - 4); i <= Math.min(NT, bi + 4); i++) { f = PHI[i]; dx = p[0] - AX * Math.sin(f); dz = p[2] - (-BZ + BZ * Math.cos(f)); d = dx * dx + dz * dz; if (d <= best) { best = d; bi = i; } }
    var F = frame(ST[bi]); return [ST[bi], p[1], (p[0] - F.x) * F.nx + (p[2] - F.z) * F.nz];
  }
  // żebra: oś (y) żebra k w punkcie s (strona prawa i lewa symetrycznie); chrząstki żebrowe od mostka do połączenia żebrowo-chrzęstnego
  function ribY(k, s) {
    var a = Math.abs(s), y0 = k <= 7 ? 13.3 - 2.65 * k : 13.3 - 2.65 * 7 - 2.3 * (k - 7);
    return y0 - 1.5 * Math.sin(Math.PI / 2 * Math.min(1, Math.max(0, a - 2) / 8)) + 0.17 * Math.max(0, a - 10);
  }
  var RIB = { n: 9, s0: [0, 1.7, 1.7, 1.7, 1.7, 1.7, 1.7, 1.7, 9.8, 12.6], cc: [0, 3.2, 4.6, 5.8, 6.8, 7.8, 8.8, 9.8, 10.8, 12.6], s1: -33 };

  /* ---------- pierś: grubość gruczołu nad mięśniem piersiowym większym (pole wysokości w (s, y)), ogon pachowy (Spence’a) ---------- */
  var M_PEC = 1.3, F_SUB = 1.0;
  var BR = { c: [-10.9, 0.2], rl: 8.2, rm: 8.6, rs: 8.0, ri: 6.8, H: 3.8, sag: 0.8, tail: [-19.0, 7.6], tw: 1.7, th: 1.5, areola: 2.0 };
  function glandH(s, y, B) {
    B = B || BR;
    // kształt łezki: szczyt (największe uwypuklenie) o „sag” poniżej brodawki, obrys bez zmian; biegun górny łagodnie opadający (wykładnik pu),
    // boki miękko przechodzące w ścianę (ps), biegun dolny pełny z wyraźnym fałdem podpiersiowym (pl)
    var sag = B.sag == null ? 0.8 : B.sag, ds = s - B.c[0], dy = y - (B.c[1] - sag), rx = (ds < 0) === (B.c[0] < 0) ? B.rl : B.rm, ry = dy > 0 ? B.rs + sag : B.ri - sag;
    var u = ds / rx, v = dy / ry, q2 = u * u + v * v, h = 0;
    if (q2 < 1) { var q = Math.sqrt(q2), sn = q > 1e-6 ? v / q : 0, pl = B.pl || 0.45, ps = B.ps || 1.05, pu = B.pu || 2.0, pp = sn < 0 ? ps + (pl - ps) * Math.pow(-sn, 0.8) : ps + (pu - ps) * Math.pow(sn, 1.2); h = B.H * Math.pow(1 - q2, pp); }
    if (B.tail) {
      var tx = B.tail[0] - B.c[0], ty = B.tail[1] - B.c[1], L = Math.hypot(tx, ty), v = (ds * tx + dy * ty) / (L * L), w = Math.abs(ds * ty - dy * tx) / L;
      var t = B.th * Math.exp(-(w / B.tw) * (w / B.tw)) * sm((v - 0.25) / 0.3) * (1 - sm((v - 0.85) / 0.2));
      if (t > h) h = h + (t - h) * sm((t - h) / 0.6 + 0.5);
    }
    return h;
  }
  function fSub(s, y, B) { B = B || BR; var r = Math.hypot(s - B.c[0], y - B.c[1]); return F_SUB - 0.55 * Math.exp(-(r / (B.areola * 0.95)) * (r / (B.areola * 0.95))); }
  var BRL = { c: [10.9, 0.2], rl: 8.2, rm: 8.6, rs: 8.0, ri: 6.8, H: 3.8, sag: 0.8, tail: [19.0, 7.6], tw: 1.7, th: 1.5, areola: 2.0 };   // pierś lewa (tylko skóra)

  /* ---------- górna część tułowia: barki i podstawa szyi (tylko skóra; punkt kartezjański → punkt z barkami i szyją) ---------- */
  var NECK = { z: -8.6, a: 5.6, b: 5.2, top: 24.5 };
  function topW(al, y) {   // 0 — przekrój ściany, 1 — szyja; z przodu wcięcie szyjne tuż nad obojczykami, z boku łuk barku i stok mięśnia czworobocznego
    var lat = Math.pow(Math.abs(Math.sin(al)), 1.5), fr = Math.cos(al);
    var y0 = (fr > 0 ? 14.0 : 13.8) * (1 - lat) + 16.0 * lat, y1 = (fr > 0 ? 17.4 : 19.2) * (1 - lat) + 21.0 * lat;
    return sm((y - y0) / (y1 - y0));
  }
  function topMorph(p) {
    if (p[1] < 13.5) return p;
    var dz = p[2] - NECK.z, r = Math.hypot(p[0], dz), al = Math.atan2(p[0], dz), sa = Math.sin(al), ca = Math.cos(al), rn = 1 / Math.sqrt(sa * sa / (NECK.a * NECK.a) + ca * ca / (NECK.b * NECK.b));
    var w = topW(al, p[1]); if (w <= 0 || r <= rn) return p;
    var r2 = r + (rn - r) * w; return [sa * r2, p[1], NECK.z + ca * r2];
  }

  /* ---------- ramię odwiedzione, kość ramienna ---------- */
  var ARM = { a0: [-18.6, 13.2, -7.4], a1: [-50, 13.2, -5.0], r0: 4.1, r1: 3.4, head: [-18.8, 13.4, -7.6] };

  /* ---------- przebiegi (kartezjańsko; punkty ściany przez P) ---------- */
  function L(arr) { return arr.map(function (q) { return q.length === 4 ? [q[0], q[1], q[2]] : P(q[0], q[1], q[2]); }); }   // [s, y, h] lub [x, y, z, 'c']
  var PATH = {
    axv: L([[-36, 10.3, -8.0, 'c'], [-29, 10.4, -7.9, 'c'], [-23.5, 10.8, -7.6, 'c'], [-20.2, 11.3, 2.0], [-17.6, 12.4, 1.25], [-14.8, 13.3, 0.95], [-11.5, 13.9, 0.9], [-7.5, 14.2, 1.0]]),
    axa: L([[-36, 11.3, -7.4, 'c'], [-29, 11.4, -7.3, 'c'], [-23.5, 11.8, -7.1, 'c'], [-20.0, 12.3, 1.7], [-17.4, 13.3, 1.0], [-14.6, 14.1, 0.65], [-11.3, 14.6, 0.6], [-7.5, 14.9, 0.7]]),
    plex: [L([[-34, 12.2, -7.8, 'c'], [-23.5, 12.6, -7.6, 'c'], [-19.8, 13.2, 1.3], [-16.8, 14.1, 0.7], [-12.5, 15.0, 0.5]]), L([[-34, 11.9, -6.9, 'c'], [-23.5, 12.4, -6.7, 'c'], [-19.6, 13.0, 2.2], [-16.4, 13.9, 1.2], [-12.4, 14.9, 0.7]])],
    ltn: L([[-16.8, 13.6, 0.72], [-18.9, 10.2, 0.68], [-20.6, 6.0, 0.64], [-21.3, 1.0, 0.62], [-21.6, -4.0, 0.6], [-21.8, -10, 0.58]]),
    tdA: L([[-20.9, 10.9, 3.4], [-22.2, 8.6, 2.9], [-23.4, 5.6, 2.3], [-24.2, 2.2, 1.85], [-24.7, -1.2, 1.5]]),
    tdV: L([[-21.2, 10.6, 3.6], [-22.5, 8.4, 3.1], [-23.7, 5.4, 2.5], [-24.5, 2.0, 2.0], [-25.0, -1.3, 1.65]]),
    tdN: L([[-20.6, 11.8, 2.3], [-21.9, 8.8, 2.55], [-23.1, 5.7, 2.15], [-23.9, 2.3, 1.75], [-24.4, -1.1, 1.4]]),
    icbn: L([[-19.6, 8.0, 0.6], [-20.2, 8.2, 1.7], [-20.8, 8.6, 3.0], [-24.5, 9.3, -8.8, 'c'], [-31, 9.5, -8.9, 'c']]),
    icbn2: L([[-19.9, 4.8, 0.6], [-20.6, 5.2, 2.0], [-21.2, 6.0, 3.2], [-24.8, 7.6, -9.6, 'c'], [-30, 8.2, -9.9, 'c']]),
    mpn: L([[-15.6, 13.4, 0.8], [-15.6, 11.4, 1.8], [-14.6, 9.8, 2.5], [-13.4, 8.8, 2.75]]),
    ima: L([[-3.4, 13.6, -1.2], [-3.45, 8, -1.25], [-3.5, 3.6, -1.25], [-3.6, -2, -1.2], [-3.8, -8.5, -1.15]]),
    imv: L([[-2.75, 13.6, -1.3], [-2.8, 8, -1.35], [-2.85, 3.6, -1.35], [-2.95, -2, -1.3], [-3.1, -8.5, -1.25]]),
    clav: L([[-1.9, 13.6, 0.9], [-6, 13.9, 1.3], [-11, 13.8, 1.5], [-15.5, 14.3, 1.6], [-18.5, 14.9, 2.4], [-20.5, 15.3, 3.6]]),
    coracoid: P(-16.0, 14.5, 2.55)
  };
  // mięsień piersiowy mniejszy: przyczepy na żebrach III–V przy chrząstkach, wyrostek kruczy; oś do pola wysokości
  var PMIN = { o: [[-8.4, ribY(3, -8.4)], [-9.5, ribY(4, -9.5)], [-10.6, ribY(5, -10.6)]], c: [-16.0, 14.5], th: 0.7 };
  // mięsień piersiowy większy: przyczep początkowy (obojczyk → mostek → chrząstki VI i pochewka mięśnia prostego), przyczep końcowy (grzebień guzka
  // większego kości ramiennej, kartezjańsko) — włókna obojczykowe przyczepiają się najniżej, dolne mostkowo-żebrowe najwyżej (skręcenie ścięgna)
  var PMAJ = { o: [[-9.5, 13.7], [-2.1, 13.4], [-2.0, 8.0], [-2.1, 2.0], [-2.3, -4.6], [-5.0, -6.6], [-9.8, -7.6]], ot: [0, 0.22, 0.42, 0.6, 0.8, 0.9, 1],
    i0: [-28.0, 13.6, -4.6], i1: [-23.0, 13.4, -5.6], th: 1.2 };
  // mięsień najszerszy grzbietu: przyczep początkowy na grzbiecie (wyrostki kolczyste Th7–L5, powięź piersiowo-lędźwiowa, talerz biodrowy, dolne żebra —
  // tu linia od s −42 do −33), przyczep końcowy w bruździe międzyguzkowej (kartezjańsko); brzeg przedni ogranicza pachę bocznie
  var LD = { o: [[-42, 3.0], [-42.5, -8], [-40, -18], [-33.5, -20]], i0: [-23.5, 12.0, -8.6], i1: [-25.0, 12.3, -8.0], th: 0.9 };
  // mięsień zębaty przedni: brzeg przedni z zębami na żebrach I–VIII
  var SERR = { s0: -12.8, s1: -33, y0: -11.5, y1: 13.0, th: 0.55 };

  /* ---------- węzły chłonne pachy (s, y, h, promień); poziom wg mięśnia piersiowego mniejszego (Berg) ---------- */
  var NODES = [
    [-18.4, 6.3, 2.05, 0.42, 'I'], [-19.8, 8.0, 2.45, 0.36, 'I'], [-17.1, 8.7, 1.85, 0.33, 'I'], [-21.0, 5.2, 2.25, 0.4, 'I'], [-20.4, 9.8, 2.7, 0.3, 'I'],
    [-16.5, 4.9, 1.6, 0.3, 'I'], [-22.4, 7.3, 2.5, 0.34, 'I'], [-18.0, 3.5, 1.6, 0.3, 'I'], [-15.9, 7.3, 2.3, 0.28, 'I'], [-21.7, 9.4, 3.15, 0.3, 'I'],
    [-14.7, 10.9, 1.0, 0.3, 'II'], [-13.6, 9.1, 0.95, 0.28, 'II'], [-15.3, 12.3, 1.05, 0.27, 'II'], [-12.9, 11.6, 0.9, 0.26, 'II'],
    [-10.3, 13.1, 0.95, 0.27, 'III'], [-8.9, 12.9, 0.9, 0.25, 'III'], [-9.7, 12.0, 0.85, 0.24, 'III']
  ];
  var SLN = [0, 1], CLIPN = 3;   // węzły wartownicze (0 — najgorętszy, 1 — ≥ 10% jego aktywności); węzeł z klipsem (TAD)
  var CPS = [1250, 180, 40];      // aktywność ex vivo (imp./10 s): węzeł 0, 1, sąsiedni węzeł 2 (poniżej 10%)
  // tkanka tłuszczowa pachy (blok poziomów I–II): płat (s, y) z grubością; poziom II pod mięśniem piersiowym mniejszym
  var AXFAT = [{ c: [-19.0, 7.0], r: [5.4, 4.7], h0: 0.72, H: 2.95 }, { c: [-14.2, 10.6], r: [2.6, 2.6], h0: 0.7, H: 0.75 }];

  /* ---------- podbrzusze (DIEP) — anatomia ze wspólnego modelu ściany ANAT.BODY (03z-powloki.js; decyzja autora 2026-12-08): pępek, spojenie
     łonowe, kolce biodrowe przednie górne, brzegi mięśni prostych (kresa półksiężycowata zwęża się ku spojeniu), naczynia nabrzuszne dolne i perforator
     okołopępkowy przeniesione do układu piersi: y — od wyrostka mieczykowatego (BODY y 8,7 → y −6,2), s — długość łuku skóry BODY od linii
     pośrodkowej (gładka elipsa W, D); 1 j. BODY ≈ 1,45 cm. Głębokość naczyń: h = 0 — tylna powierzchnia mięśnia prostego (jak ściana tułowia
     w modelu piersi), głębiej o różnicę kotwic BODY. Kształt skóry podbrzusza i grubość tkanki podskórnej płata (fat) — własne, jak dotąd.
     Wyspa płata: górny brzeg tuż pod pępkiem, dolny w fałdzie nadłonowym (linia cięcia Pfannenstiela, 1,55 j. BODY nad spojeniem),
     bocznie ok. 2 cm za kolce biodrowe przednie górne. ---------- */
  var ABD = (function () {
    var BD = A.BODY, K = 1.45, XY = -6.2, BH = ['post', 0, -0.03];
    function yB(y) { return XY + (y - BD.LM.xiph[1]) * K; }             // y BODY → y piersi
    function yInv(y) { return BD.LM.xiph[1] + (y - XY) / K; }           // y piersi → y BODY
    function sB(x, y) {                                                  // x BODY (x+ lewa) → s piersi: długość łuku skóry od linii pośrodkowej
      var w = BD.W(y), d = BD.D(y), n = Math.max(4, Math.ceil(Math.abs(x) / 0.05)), dx = x / n, acc = 0, z0 = d;
      for (var i = 1; i <= n; i++) { var u = dx * i / w, z1 = d * Math.sqrt(Math.max(0, 1 - u * u)); acc += Math.hypot(dx, z1 - z0); z0 = z1; }
      return (x < 0 ? -1 : 1) * acc * K;
    }
    var umb = [0, yB(BD.LM.umb[1])], pub = [0, yB(BD.LM.pubis[1])], asis = [sB(BD.LM.asisR[0], BD.LM.asisR[1]), yB(BD.LM.asisR[1])];
    var top = umb[1] - 0.2, bot = yB(BD.LM.pubis[1] + 1.55);
    var flap = { c: [0, (top + bot) / 2], a: -asis[0] + 2.0, b: (top - bot) / 2 };
    var rect = { med: BD.RECT_MED * K, th: BD.T.rect * K, y0: yB(BD.RY[0]), lat: function (y) { var yb = yInv(y); return -sB(-BD.rectLat(yb), yb); } };
    // naczynia nabrzuszne dolne głębokie (prawa strona: odbicie przebiegu BODY), [s, y, h]
    var epi = BD.VESSELS.filter(function (v) { return v.id === 'epiInf'; })[0].pts;
    var dS = epi.map(function (q) { return [sB(-q[0], q[1]), yB(q[1]), -0.25 - K * Math.max(0, BD.depth(q[2], q[0], q[1]) - BD.depth(BH, q[0], q[1]))]; });
    // perforator: okołopępkowy z BODY.PERF leżący w wyspie płata; od pnia (za mięśniem) przyśrodkowo przez mięsień prosty do tkanki podskórnej
    var pf = BD.PERF.map(function (q) { return [sB(-q[0], q[1]), yB(q[1])]; }).filter(function (q) { return Math.hypot(q[0] / flap.a, (q[1] - flap.c[1]) / flap.b) < 0.85; })[0];
    var tr = (function () { for (var i = 1; i < dS.length; i++) if (dS[i][1] >= pf[1]) { var a = dS[i - 1], b = dS[i], u = (pf[1] - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u]; } return [dS[0][0], dS[0][2]]; })();
    var perf = [[tr[0], pf[1], tr[1]], [tr[0] + (pf[0] - tr[0]) * 0.55, pf[1] - 0.1, 0.4], [pf[0], pf[1], 1.05], [pf[0], pf[1], 1.6]];
    return { umb: umb, pubis: pub, asis: asis, fat: 3.2, flap: flap, rect: rect, perfS: pf, diea: L(dS), perf: L(perf), yB: yB, sB: sB };
  })();

  /* ---------- guzy (s, y, promień), cięcia (łamane na skórze w (s, y)) ---------- */
  function arcPts(c, r, a0, a1, n) { var P0 = []; for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; P0.push([c[0] - r * Math.cos(a), c[1] + r * Math.sin(a)]); } return P0; }   // a — kąt od kierunku bocznego, przeciwnie do wskazówek zegara
  var TUM = { uoq: [-14.7, 3.4, 0.9], rb: [-10.0, 4.1, 0.75], low: [-10.9, -3.9, 1.05], mast: [-14.4, 2.7, 1.15] };
  var INC = {
    arc: { pts: arcPts(BR.c, 5.0, 18, 64, 12), w: 1.6, name: 'Cięcie łukowate nad guzem', sub: 'równolegle do brzegu otoczki' },
    rb: { pts: arcPts(BR.c, 3.6, 30, 150, 16), w: 1.1, ring: [2.0, 3.6], name: 'Dwa koncentryczne cięcia wokół otoczki', sub: 'pierścień deepitelializowany' },
    wise: { pts: arcPts(BR.c, 3.2, 20, 160, 16), w: 1.6, name: 'Wzór Wise’a', sub: 'otwór na otoczkę, ramiona pionowe, cięcie w fałdzie podpiersiowym' },
    stewart: { ell: { c: [-11.3, 0.4], a: 8.4, b: 3.4, rot: 9 }, name: 'Cięcie eliptyczne poprzeczne (Stewart)', sub: 'z otoczką i brodawką' },
    stewartAx: { ell: { c: [-12.2, 1.0], a: 9.2, b: 3.4, rot: 16 }, name: 'Cięcie eliptyczne skośne ku pasze', sub: 'z otoczką i brodawką' },
    ssm: { circ: 2.3, ext: [[-13.2, 0.55], [-16.4, 1.3]], name: 'Cięcie wokół otoczki', sub: 'z bocznym przedłużeniem (rakieta)' },
    imf: { pts: [[-6.6, -5.6], [-8.6, -6.35], [-10.9, -6.65], [-13.2, -6.4], [-15.4, -5.6]], w: 1.4, name: 'Cięcie w fałdzie podpiersiowym', sub: 'otoczka z brodawką zachowane' },
    axV: { pts: [[-20.6, 2.6], [-20.9, 4.6], [-21.0, 6.6]], w: 1.0, name: 'Cięcie w linii pachowej', sub: 'ok. 4 cm' },
    axS: { pts: [[-17.6, 5.6], [-19.0, 6.05], [-20.5, 6.15], [-21.9, 5.9]], w: 1.2, name: 'Cięcie w pasze', sub: 'ok. 3–4 cm, poniżej linii owłosienia' },
    axL: { pts: [[-15.6, 5.2], [-17.6, 6.0], [-19.8, 6.35], [-22.0, 6.2], [-24.2, 5.5]], w: 2.3, name: 'Cięcie poprzeczne w pasze', sub: 'od mięśnia piersiowego większego do najszerszego grzbietu' }
  };
  // wzór Wise’a: nowe położenie brodawki (y), linie wzoru (do rysowania), obszar wycinany (dolny biegun) i deepitelializowany (szypuła górno-przyśrodkowa)
  var WISE = { nc: [-10.9, 2.6], key: 2.1, vl: 5.0, imfY: -6.6, med: [-4.6, -5.4], lat: [-17.4, -5.0] };
  // wyspa skórna płata LD (grzbiet, linia stanika), płat DIEP
  var LDISL = { c: [-34.5, -3.5], a: 3.4, b: 2.4 };

  /* ---------- zabiegi: fazy osi czasu ---------- */
  var OPS = {
    'bcs-wle': { T: { acc: [0, 1], loc: [1, 2], exc: [2, 3], clip: [3, 4], mmg: [4, 5], close: [5, 6] }, end: 6, inc: 'arc', tum: 'uoq', kind: 'bcs' },
    'bcs-rb': { T: { acc: [0, 1], loc: [1, 2], exc: [2, 3], clip: [3, 4], mmg: [4, 5], close: [5, 6] }, end: 6, inc: 'rb', tum: 'rb', kind: 'bcs' },
    'bcs-wise': { T: { acc: [0, 1], loc: [1, 2], exc: [2, 3], clip: [3, 4], mmg: [4, 5], close: [5, 6] }, end: 6, inc: 'wise', tum: 'low', kind: 'bcs' },
    'mast-simple': { T: { acc: [0, 1], flap: [1, 2], gland: [2, 3], close: [3, 4] }, end: 4, inc: 'stewart', tum: 'mast', kind: 'mast', flat: true },
    'mast-ssm': { T: { acc: [0, 1], flap: [1, 2], gland: [2, 3], close: [3, 4] }, end: 4, inc: 'ssm', tum: 'mast', kind: 'mast', env: true },
    'mast-nsm': { T: { acc: [0, 1], flap: [1, 2], nac: [2, 3], gland: [3, 4], close: [4, 5] }, end: 5, inc: 'imf', tum: 'mast', kind: 'mast', env: true, nsm: true },
    'mast-mrm': { T: { acc: [0, 1], flap: [1, 2], gland: [2, 3], alnd: [3, 4], close: [4, 5] }, end: 5, inc: 'stewartAx', tum: 'mast', kind: 'mast', flat: true, alnd: true },
    'ibr-pre': { T: { acc: [0, 1], pocket: [1, 2], adm: [2, 3], imp: [3, 4], close: [4, 5] }, end: 5, inc: 'imf', kind: 'imp', plane: 'pre', nsm: true },
    'ibr-sub': { T: { acc: [0, 1], pocket: [1, 2], adm: [2, 3], imp: [3, 4], close: [4, 5] }, end: 5, inc: 'imf', kind: 'imp', plane: 'sub', nsm: true },
    'ibr-te': { T: { acc: [0, 1], pocket: [1, 2], te: [2, 3], fill: [3, 4], exch: [4, 5] }, end: 5, inc: 'imf', kind: 'imp', plane: 'sub', nsm: true, te: true },
    'ibr-ld': { T: { acc: [0, 1], harv: [1, 2], tun: [2, 3], inset: [3, 4] }, end: 4, inc: 'ssm', kind: 'ld' },
    'ibr-diep': { T: { acc: [0, 1], harv: [1, 2], rec: [2, 3], anast: [3, 4], inset: [4, 5] }, end: 5, inc: 'ssm', kind: 'diep' },
    'ensm': { T: { acc: [0, 1], retro: [1, 2], sc: [2, 3], nac: [3, 4], spec: [4, 5], imp: [5, 6] }, end: 6, inc: 'axV', tum: 'mast', kind: 'ensm', nsm: true, plane: 'pre' },
    'slnb': { T: { acc: [0, 1], lymph: [1, 2], probe: [2, 3], exc: [3, 4], count: [4, 5] }, end: 5, inc: 'axS', tum: 'uoq', kind: 'sln' },
    'tad': { T: { acc: [0, 1], loc: [1, 2], sln: [2, 3], exc: [3, 4], xray: [4, 5] }, end: 5, inc: 'axS', tum: 'uoq', kind: 'tad' },
    'alnd': { T: { acc: [0, 1], lat: [1, 2], vein: [2, 3], med: [3, 4], rem: [4, 5] }, end: 5, inc: 'axL', tum: 'uoq', kind: 'alnd' }
  };

  A.BREAST = { AX: AX, BZ: BZ, P: P, N: N, phiOf: phiOf, toSYH: toSYH, ribY: ribY, RIB: RIB, BR: BR, BRL: BRL, glandH: glandH, fSub: fSub, M_PEC: M_PEC, F_SUB: F_SUB, NECK: NECK, topMorph: topMorph,
    ARM: ARM, PATH: PATH, PMIN: PMIN, PMAJ: PMAJ, LD: LD, SERR: SERR, NODES: NODES, SLN: SLN, CLIPN: CLIPN, CPS: CPS, AXFAT: AXFAT, ABD: ABD,
    TUM: TUM, INC: INC, WISE: WISE, LDISL: LDISL, OPS: OPS, box: [[-30, -14, -16], [8, 16, 8]] };

  /* ---------- kadry ---------- */
  var CAM = {
    br: { t: [-11.6, 1.2, 1.6], az: -28, el: 10, k: 0.72, kp: 0.52 },
    brW: { t: [-13.5, 2.5, 0.2], az: -34, el: 12, k: 0.87, kp: 0.63 },
    brL: { t: [-12.2, -1.2, 1.2], az: -24, el: -8, k: 0.72, kp: 0.52 },
    ax: { t: [-18.6, 7.4, -6.2], az: -64, el: 10, k: 0.58, kp: 0.44, tp: [-19.6, 6.4, -6.0] },
    axD: { t: [-18.0, 8.6, -5.6], az: -58, el: 16, k: 0.49, kp: 0.37 },
    axW: { t: [-15.5, 5.0, -3.2], az: -48, el: 12, k: 0.81, kp: 0.6 },
    im: { t: [-3.4, 3.9, -1.0], az: -34, el: 30, k: 0.3, kp: 0.24 },
    abd: { t: [-1.0, -33.5, 2.0], az: -8, el: 26, k: 0.87, kp: 0.74 },
    tr: { t: [-2.5, -17.5, 1.0], az: -12, el: 12, k: 1.55, kp: 0.84 },
    back: { t: [-24.0, -2.5, -13.5], az: -122, el: 10, k: 0.90, kp: 0.66 },
    spec: { t: [-14.5, 3.2, 3.0], az: -26, el: 14, k: 0.56, kp: 0.44 },
    xray: { t: [-25.6, 5.4, -1.2], az: -64, el: 10, k: 0.3, kp: 0.26 },
    mmg: { t: [-37.4, 4.6, 2.8], az: -12, el: 14, k: 0.76, kp: 0.56, tp: [-33.9, 5.6, 4.0] }
  };
  function fr(k, m0, m1, cam, short, title, cap, dur, caps) { var f = { k: k, kind: 'orbit', m0: m0, m1: m1, cam: 'custom', camP: CAM[cam], short: short, title: title, cap: cap }; if (dur) f.dur = dur; if (caps) f.caps = caps; return f; }

  /* ---------- leczenie oszczędzające ---------- */
  var BCS_ACC = {
    'bcs-wle': ['Dostęp: cięcie łukowate nad guzem', 'Guz niewyczuwalny oznaczono przed operacją pod kontrolą USG lub mammografii — tu drutem z haczykiem (inne znaczniki: radioizotopowy, magnetyczny, radarowy). Cięcie łukowate, równoległe do brzegu otoczki (wzdłuż linii napięcia skóry), bezpośrednio nad guzem — w razie reoperacji lub mastektomii łatwo je wyciąć razem z blizną.'],
    'bcs-rb': ['Dostęp: dwa koncentryczne cięcia wokół otoczki', 'Dwa okręgi: wewnętrzny — nowy brzeg otoczki (średnica ok. 4 cm), zewnętrzny — ok. 1,5 cm dalej. Naskórek pierścienia między nimi usunięty (deepitelializacja); skóra właściwa nacięta wzdłuż zewnętrznego okręgu od strony guza — dostęp do każdego kwadrantu z blizną wokół otoczki.'],
    'bcs-wise': ['Dostęp: wzór Wise’a (odwrócone T)', 'Wzór wyznaczony przed operacją u stojącej chorej: nowe położenie brodawki (na wysokości fałdu podpiersiowego), otwór „dziurki od klucza” na otoczkę, ramiona pionowe ok. 5 cm i linia w fałdzie podpiersiowym. Otoczka zostaje na szypule górno-przyśrodkowej (jej skóra deepitelializowana); guz w dolnym biegunie usuwany w bloku z nadmiarem skóry i gruczołu.']
  };
  var BCS_LOC = {
    'bcs-wle': 'Drut z haczykiem prowadzi do guza. Płaty skórne uniesione nad gruczołem w zasięgu wycięcia; granice guza ocenia się palpacyjnie i USG śródoperacyjnym — wycięcie planowane z marginesem prawidłowej tkanki w każdym kierunku.',
    'bcs-rb': 'Guz w kwadrancie górnym, ok. 4 cm od brodawki. Skóra odpreparowana od gruczołu nad guzem (tuż pod skórą, z zachowaniem splotu podskórnego); granice guza oceniane palpacyjnie i USG.',
    'bcs-wise': 'Guz w dolnym biegunie (godz. 6). Skóra szypuły wokół otoczki deepitelializowana; dolny biegun z guzem, skórą i gruczołem wyznaczonym wzorem przeznaczony do wycięcia w bloku.'
  };
  var BCS_EXC = {
    'bcs-wle': ['Wycięcie z marginesem', 'Guz wycięty w bloku z marginesem prawidłowej tkanki — od tkanki podskórnej do powięzi mięśnia piersiowego większego. W raku inwazyjnym margines jest wystarczający, gdy komórki nowotworu nie sięgają tuszu na powierzchni preparatu („no ink on tumour”, SSO–ASTRO 2014); w DCIS — 2 mm.'],
    'bcs-rb': ['Wycięcie z marginesem', 'Segment gruczołu z guzem wycięty z marginesem, od skóry do powięzi mięśnia piersiowego większego. Onkoplastyka I stopnia (Clough): wycięcie poniżej ok. 20% objętości piersi, kształt odtwarzany przesunięciem gruczołu, bez wycinania skóry.'],
    'bcs-wise': ['Wycięcie dolnego bieguna z guzem', 'Dolny biegun — skóra, gruczoł i guz z marginesem — wycięty w bloku. Mammoplastyka terapeutyczna (onkoplastyka II stopnia, Clough) pozwala wyciąć ok. 20–50% objętości piersi z szerokim marginesem i zachować kształt piersi.']
  };
  // nici orientacyjne: 1 — brzeg górny, 2 — przyśrodkowy, 3 — dolny; mammografia preparatu jako osobny kadr (uwaga autora z formularza, 2026-12-11)
  var CLIP_CAP = 'Preparat oznaczony nićmi wg konwencji ośrodka — tu 1 nić: brzeg górny, 2 nici: brzeg przyśrodkowy, 3 nici: brzeg dolny — i wysłany z opisem; z nici patolog odtwarza położenie każdego marginesu. Loże oznaczone klipsami tytanowymi — po jednym na górnym, dolnym, przyśrodkowym i bocznym brzegu oraz na dnie (powięź) — do zaplanowania dodatkowej dawki radioterapii (boost) na loże.';
  var MMG_CAP = 'Zorientowany preparat włożony do mammografu w sali operacyjnej. Na ekranie szary preparat, w jego części środkowej biały guz, a w centrum guza znacznik — sprężynka zatopiona w żelu, założona przy biopsji gruboigłowej';
  var MMG_WIRE = ' — oraz drut z haczykiem usunięty razem z preparatem';
  var MMG_END = '. Obraz potwierdza usunięcie guza i znacznika i pokazuje odległość guza od brzegów preparatu: gdy guz sięga blisko brzegu, od razu poszerza się wycięcie tej ściany loży, którą wskazują nici.';
  var CLIP_ONC = ' Po onkoplastyce gruczoł zostaje przemieszczony, więc bez klipsów loża nie da się odnaleźć.';
  var BCS_CLOSE = {
    'bcs-wle': ['Zamknięcie', 'Hemostaza. Gruczoł zbliżony szwami tylko przy większym ubytku (po odpreparowaniu od skóry i powięzi), by uniknąć wciągnięcia skóry; skóra zszyta warstwowo, szew śródskórny.'],
    'bcs-rb': ['Remodelowanie i szew okrężny (round block)', 'Gruczoł odpreparowany wokół ubytku od skóry i powięzi; jego płaty przesunięte i zszyte — ubytek zamknięty bez zniekształcenia. Zewnętrzny okrąg zmarszczony okrężnym szwem niewchłanialnym do średnicy otoczki (Benelli 1990), potem szew śródskórny wokół otoczki.'],
    'bcs-wise': ['Remodelowanie: przemieszczenie otoczki, zbliżenie filarów', 'Otoczka z brodawką przesunięta ku górze na szypule górno-przyśrodkowej do otworu „dziurki od klucza”; filary gruczołu — przyśrodkowy i boczny — zszyte, skóra zamknięta w kształt odwróconego T. Pierś mniejsza i uniesiona; zwykle symetryzacja piersi przeciwnej (w tym samym lub w kolejnym zabiegu).']
  };
  var BCS_POST = {
    'bcs-wle': ['Stan po szerokim miejscowym wycięciu', 'Blizna łukowata nad lożą, kształt piersi zachowany. Leczenie oszczędzające to wycięcie i radioterapia całej piersi (± boost na loże oznaczone klipsami). Tusz na komórkach nowotworu w marginesie — poszerzenie wycięcia albo mastektomia.'],
    'bcs-rb': ['Stan po onkoplastyce I stopnia (round block)', 'Jedyna blizna — wokół otoczki; pierś nieco mniejsza, bez wciągnięć. Dalej radioterapia całej piersi z boostem na loże wyznaczone klipsami.'],
    'bcs-wise': ['Stan po mammoplastyce terapeutycznej', 'Blizny: wokół otoczki, pionowa do fałdu i w fałdzie podpiersiowym (odwrócone T). Pierś mniejsza, uniesiona, brodawka wyżej; radioterapia z boostem na loże oznaczone klipsami; symetryzacja piersi przeciwnej.']
  };
  function bcsFrames(op) {
    return [
      fr('acc', 0, 1, 'br', 'Dostęp', BCS_ACC[op][0], BCS_ACC[op][1], 7),
      fr('loc', 1, 2, 'br', 'Lokalizacja guza', op === 'bcs-wle' ? 'Lokalizacja guza: drut i USG śródoperacyjne' : 'Lokalizacja guza', BCS_LOC[op], 5),
      fr('exc', 2, 3, op === 'bcs-wise' ? 'brL' : 'br', 'Wycięcie', BCS_EXC[op][0], BCS_EXC[op][1], 6),
      fr('clip', 3, 4, 'spec', 'Orientacja i klipsy', 'Orientacja preparatu i klipsy w lożu', CLIP_CAP + (op === 'bcs-wle' ? '' : CLIP_ONC), 7),
      fr('mmg', 4, 5, 'mmg', 'Mammografia preparatu', 'Mammografia śródoperacyjna preparatu', MMG_CAP + (op === 'bcs-wle' ? MMG_WIRE : '') + MMG_END, 8),
      fr('close', 5, 6, 'br', op === 'bcs-wle' ? 'Zamknięcie' : 'Remodelowanie', BCS_CLOSE[op][0], BCS_CLOSE[op][1], 7),
      fr('post', 6, 6, 'brW', 'Po operacji', BCS_POST[op][0], BCS_POST[op][1])
    ];
  }

  /* ---------- mastektomia ---------- */
  var FLAP_CAP = 'Płaty skórne preparowane w płaszczyźnie powięzi powierzchownej — między tkanką podskórną a gruczołem — z zachowaniem warstwy podskórnej i jej splotu naczyniowego (ukrwienie płata). Granice: obojczyk, brzeg mostka, ok. 2 cm poniżej fałdu podpiersiowego (pochewka mięśnia prostego), przedni brzeg mięśnia najszerszego grzbietu.';
  var GLAND_CAP = 'Gruczoł z powięzią mięśnia piersiowego większego odpreparowany od mięśnia od strony przyśrodkowej ku bocznej; gałęzie przeszywające z naczyń piersiowych wewnętrznych przy mostku zamknięte. Przy brzegu bocznym — ogon pachowy (Spence’a).';
  var MAST = {
    'mast-simple': { acc: ['Dostęp: cięcie eliptyczne poprzeczne (Stewart)', 'Wrzecionowate cięcie poprzeczne obejmujące otoczkę z brodawką (i bliznę po biopsji); długość i szerokość dobrane tak, by płaty zeszły się bez napięcia i bez nadmiaru skóry. Linie cięcia prostopadłe do skóry.'],
      gland: GLAND_CAP + ' Mastektomia prosta — bez węzłów pachowych (o pasze decyduje biopsja węzła wartowniczego).',
      close: ['Drenaż i zamknięcie', 'Dren ssący pod płatami, wyprowadzony osobnym nacięciem; płaty przyłożone do ściany klatki piersiowej, skóra zszyta warstwowo — bez nadmiaru skóry w kątach cięcia („psie uszy”).'],
      post: ['Stan po mastektomii prostej', 'Blizna poprzeczna; mięśnie piersiowe i węzły pachowe zachowane. Ewentualna rekonstrukcja odroczona — ekspander, implant lub płat (zakładka „Rekonstrukcja”).'] },
    'mast-ssm': { acc: ['Dostęp: cięcie wokół otoczki z bocznym przedłużeniem', 'Mastektomia oszczędzająca skórę (SSM, Toth i Lappert 1991): wycięta otoczka z brodawką (i blizna po biopsji); boczne przedłużenie („rakieta tenisowa”) ułatwia dostęp do górnego bocznego kwadrantu i pachy. Koperta skórna zostaje do natychmiastowej rekonstrukcji.'],
      gland: GLAND_CAP + ' Przy małym cięciu gruczoł usuwany w całości — bez pozostawienia tkanki pod płatami (granice piersi sprawdzane palpacyjnie).',
      close: ['Koperta skórna do rekonstrukcji', 'Koperta skórna zachowana; ukrwienie płatów ocenione klinicznie (lub angiografią fluorescencyjną ICG). Natychmiastowa rekonstrukcja — implant, ekspander albo płat (zakładka „Rekonstrukcja”); dren pod płatami.'],
      post: ['Stan po mastektomii oszczędzającej skórę', 'Zachowana koperta skórna z blizną wokół dawnej otoczki, wypełniona rekonstrukcją (tu schematycznie). Rekonstrukcję otoczki i brodawki wykonuje się później (płat miejscowy, tatuaż).'] },
    'mast-nsm': { acc: ['Dostęp: cięcie w fałdzie podpiersiowym', 'Mastektomia oszczędzająca brodawkę (NSM): skóra z otoczką i brodawką zostaje; cięcie w bocznej części fałdu podpiersiowego (inne: promieniste boczne, wokół części otoczki). Wskazania: rak bez naciekania skóry i brodawki (zwykle guz w odległości co najmniej ok. 2 cm od brodawki), mastektomia zmniejszająca ryzyko.'],
      nac: ['Margines zabrodawkowy', 'Tkanka tuż za brodawką (z przewodami wyprowadzającymi) odcięta od skóry i wysłana osobno jako margines zabrodawkowy — śródoperacyjnie lub w badaniu ostatecznym. Nowotwór w marginesie oznacza konieczność usunięcia otoczki z brodawką (Galimberti i wsp. 2017).'],
      gland: GLAND_CAP + ' Cały gruczoł wydobyty przez cięcie w fałdzie podpiersiowym.',
      close: ['Koperta skórna z brodawką do rekonstrukcji', 'Koperta skórna z otoczką i brodawką zachowana; ukrwienie płatów i brodawki ocenione (klinicznie lub angiografią ICG) — martwica brodawki to główne powikłanie NSM. Natychmiastowa rekonstrukcja (zakładka „Rekonstrukcja”); dren pod płatami.'],
      post: ['Stan po mastektomii oszczędzającej brodawkę', 'Zachowane skóra, otoczka i brodawka; blizna w fałdzie podpiersiowym. Pierś odtworzona natychmiastową rekonstrukcją (tu schematycznie).'] },
    'mast-mrm': { acc: ['Dostęp: cięcie eliptyczne skośne ku pasze', 'Zmodyfikowana mastektomia radykalna: wrzecionowate cięcie z otoczką i brodawką, skierowane bocznie ku pasze — z tego samego cięcia limfadenektomia pachowa.'],
      gland: GLAND_CAP + ' Preparat zostaje połączony z tkanką pachy — gruczoł i węzły usuwane w bloku.',
      alnd: ['Limfadenektomia pachowa I–II w bloku', 'Tkanka tłuszczowo-chłonna poziomów I–II odpreparowana od żyły pachowej (granica górna), mięśnia najszerszego grzbietu (boczna) i zębatego przedniego (przyśrodkowa) i usunięta w bloku z gruczołem. Nerw piersiowy długi i pęczek piersiowo-grzbietowy zachowane; mięsień piersiowy mniejszy odciągnięty przyśrodkowo (sposób Maddena — oba mięśnie piersiowe zostają, Madden 1965; sposób Pateya — mięsień piersiowy mniejszy usuwany, co ułatwia dostęp do poziomu III, Patey i Dyson 1948).'],
      close: ['Drenaż i zamknięcie', 'Dreny ssące pod płatami i w pasze, wyprowadzone osobnymi nacięciami; płaty przyłożone do ściany klatki piersiowej, skóra zszyta bez nadmiaru w kątach cięcia.'],
      post: ['Stan po zmodyfikowanej mastektomii radykalnej', 'Mięśnie piersiowy większy i mniejszy zachowane (Madden), żyła pachowa, nerw piersiowy długi i pęczek piersiowo-grzbietowy nienaruszone; dreny w pasze i pod płatami. W odróżnieniu od mastektomii radykalnej Halsteda mięśnie piersiowe zostają.'] }
  };
  function mastFrames(op) {
    var O = OPS[op], X = MAST[op], F = [fr('acc', 0, 1, 'br', 'Dostęp', X.acc[0], X.acc[1], 7),
      fr('flap', 1, 2, 'brW', 'Płaty skórne', 'Płaty skórne w płaszczyźnie powięzi powierzchownej', FLAP_CAP, 6)];
    if (O.T.nac) F.push(fr('nac', 2, 3, 'br', 'Margines zabrodawkowy', X.nac[0], X.nac[1], 5));
    F.push(fr('gland', O.T.gland[0], O.T.gland[1], 'brW', 'Gruczoł z powięzią', 'Odpreparowanie gruczołu z powięzią mięśnia piersiowego większego', X.gland, 6));
    if (O.T.alnd) F.push(fr('alnd', 3, 4, 'axW', 'Pacha I–II', X.alnd[0], X.alnd[1], 7));
    F.push(fr('close', O.T.close[0], O.T.close[1], 'brW', O.env ? 'Do rekonstrukcji' : 'Zamknięcie', X.close[0], X.close[1], 5));
    F.push(fr('post', O.end, O.end, 'brW', 'Po operacji', X.post[0], X.post[1]));
    return F;
  }

  /* ---------- natychmiastowa rekonstrukcja ---------- */
  var IBR_ACC = 'Po mastektomii oszczędzającej brodawkę (cięcie w fałdzie podpiersiowym) zostaje koperta skórna z otoczką. Rekonstrukcja implantem wymaga dobrze ukrwionych płatów o odpowiedniej grubości (ocena kliniczna, ew. angiografia ICG); ryzyko powikłań zwiększają palenie, otyłość, cukrzyca i radioterapia.';
  var IBR = {
    'ibr-pre': [
      fr('acc', 0, 1, 'brW', 'Dostęp', 'Stan po NSM: koperta skórna', IBR_ACC, 5),
      fr('pocket', 1, 2, 'brW', 'Kieszeń przedmięśniowa', 'Kieszeń przed mięśniem piersiowym większym', 'Implant leży między płatem skórnym a powięzią mięśnia piersiowego większego — mięsień nie jest unoszony (bez deformacji przy jego skurczu, mniej bólu). Granice kieszeni: fałd podpiersiowy, brzeg mostka, przednia linia pachowa; rozmiar dobrany przymiarem (sizerem).', 5),
      fr('adm', 2, 3, 'br', 'Macierz', 'Implant w macierzy (ADM) lub siatce', 'Implant owinięty od przodu (lub w całości) bezkomórkową macierzą skórną (ADM) albo siatką syntetyczną — macierz oddziela implant od płata, stabilizuje go i zmniejsza ryzyko przesunięcia (Vidya i wsp. 2019).', 5),
      fr('imp', 3, 4, 'brW', 'Implant', 'Wprowadzenie i umocowanie', 'Implant w macierzy wprowadzony przez cięcie w fałdzie podpiersiowym; brzegi macierzy przyszyte do powięzi mięśnia piersiowego większego i w fałdzie podpiersiowym — określają położenie implantu i fałd.', 5),
      fr('close', 4, 5, 'brW', 'Zamknięcie', 'Drenaż i zamknięcie', 'Dren ssący w kieszeni (wyprowadzony bocznie), zamknięcie warstwowe cięcia w fałdzie; kontrola ukrwienia płatów i brodawki.', 4),
      fr('post', 5, 5, 'brW', 'Po operacji', 'Stan po rekonstrukcji przedmięśniowej', 'Implant przed mięśniem piersiowym większym, okryty macierzą i płatem skórnym; mięsień nienaruszony. Wobec rekonstrukcji podmięśniowej: mniej przykurczów torebki i brak deformacji przy skurczu mięśnia, przy podobnej liczbie powikłań (Ostapenko i wsp. 2023); widoczne fałdowanie implantu przy cienkim płacie.')],
    'ibr-sub': [
      fr('acc', 0, 1, 'brW', 'Dostęp', 'Stan po NSM: koperta skórna', IBR_ACC, 5),
      fr('pocket', 1, 2, 'brW', 'Kieszeń podmięśniowa', 'Kieszeń podmięśniowa (dual-plane)', 'Mięsień piersiowy większy uniesiony od jego brzegu bocznego; dolne przyczepy mięśnia wzdłuż fałdu podpiersiowego przecięte (przyczepy przymostkowe zostają) — mięsień cofa się ku górze. Górny biegun implantu leży pod mięśniem, dolny — pod płatem i macierzą (dual-plane; Tebbetts 2001).', 6),
      fr('adm', 2, 3, 'brW', 'Macierz', 'Macierz (ADM) jako „temblak” dolnego bieguna', 'Macierz przyszyta od dolnego brzegu mięśnia piersiowego większego do fałdu podpiersiowego i bocznie (Breuing i Warren 2005) — okrywa dolny biegun implantu, odtwarza fałd i odciąża płat.', 5),
      fr('imp', 3, 4, 'brW', 'Implant', 'Implant pod mięśniem i macierzą', 'Implant wprowadzony do kieszeni; górny biegun okryty mięśniem, dolny — macierzą; brzeg mięśnia zszyty z macierzą.', 5),
      fr('close', 4, 5, 'brW', 'Zamknięcie', 'Drenaż i zamknięcie', 'Dren ssący w kieszeni, zamknięcie cięcia w fałdzie podpiersiowym; kontrola ukrwienia płatów i brodawki.', 4),
      fr('post', 5, 5, 'brW', 'Po operacji', 'Stan po rekonstrukcji podmięśniowej (dual-plane)', 'Górny biegun implantu pod mięśniem piersiowym większym (dodatkowa warstwa tkanek, mniej widoczne fałdowanie), dolny pod macierzą. Wady: ból, deformacja przy skurczu mięśnia (animation deformity), częstsze przykurcze torebki niż w rekonstrukcji przedmięśniowej.')],
    'ibr-te': [
      fr('acc', 0, 1, 'brW', 'Dostęp', 'Stan po NSM: koperta skórna', IBR_ACC + ' Ekspander wybiera się m.in. przy płatach wątpliwie ukrwionych, planowanej radioterapii lub gdy docelowa objętość jest niepewna.', 5),
      fr('pocket', 1, 2, 'brW', 'Kieszeń', 'Kieszeń podmięśniowa dla ekspandera', 'Mięsień piersiowy większy uniesiony, dolne przyczepy wzdłuż fałdu podpiersiowego przecięte; dolny biegun okryty macierzą (ekspander można też umieścić przed mięśniem).', 5),
      fr('te', 2, 3, 'brW', 'Ekspander', 'Ekspander tkankowy', 'Ekspander z wbudowanym zaworem wprowadzony do kieszeni i częściowo wypełniony solą fizjologiczną — tyle, by płaty nie były napięte (Radovan 1982). Dren, zamknięcie.', 5),
      fr('fill', 3, 4, 'brW', 'Wypełnianie', 'Wypełnianie ekspandera (tygodnie)', 'Po wygojeniu ekspander wypełnia się ambulatoryjnie co 1–2 tygodnie: zawór odnaleziony magnesem, wkłucie przez skórę, każdorazowo kilkadziesiąt ml soli fizjologicznej — do objętości docelowej.', 6),
      fr('exch', 4, 5, 'brW', 'Etap II', 'Etap II: wymiana na implant', 'Po kilku miesiącach (po radioterapii — później) przez dawne cięcie: ekspander usunięty, torebka w razie potrzeby nacięta (kapsulotomia) lub zszyta (kształtowanie fałdu), wprowadzony implant docelowy.', 6),
      fr('post', 5, 5, 'brW', 'Po operacji', 'Stan po rekonstrukcji dwuetapowej', 'Implant docelowy w kieszeni po ekspanderze. Rekonstrukcja dwuetapowa wymaga dwóch zabiegów i wielu wizyt, ale pozwala dostosować objętość i ocenić ukrwienie płatów przed implantem docelowym.')],
    'ibr-ld': [
      fr('acc', 0, 1, 'brW', 'Dostęp', 'Dostęp: SSM i wyspa skórna na grzbiecie', 'Mastektomia oszczędzająca skórę (cięcie wokół otoczki z bocznym przedłużeniem). Na grzbiecie nad mięśniem najszerszym grzbietu wyznaczona eliptyczna wyspa skórna — zwykle poprzecznie, w linii stanika; zastąpi skórę otoczki.', 6),
      fr('harv', 1, 2, 'back', 'Pobranie płata', 'Pobranie płata mięśnia najszerszego grzbietu', 'Chora na boku. Mięsień z wyspą skórną odpreparowany od ściany klatki piersiowej i odcięty od przyczepów (wyrostki kolczyste, powięź piersiowo-lędźwiowa, talerz biodrowy, dolne żebra). Szypuła — naczynia piersiowo-grzbietowe — zachowana; ścięgno przy kości ramiennej zwykle zostaje lub jest częściowo przecięte.', 6),
      fr('tun', 2, 3, 'axW', 'Tunel w pasze', 'Tunel w pasze i przemieszczenie płata', 'Płat przeprowadzony tunelem wysoko w pasze na przednią ścianę klatki piersiowej, obrócony wokół szypuły — bez napięcia i skręcenia naczyń piersiowo-grzbietowych.', 6),
      fr('inset', 3, 4, 'brW', 'Wszycie płata', 'Wszycie płata (± implant)', 'Mięsień rozpostarty w kieszeni i przyszyty do jej brzegów (fałd podpiersiowy, mostek, brzeg mięśnia piersiowego większego); wyspa skórna wszyta w miejsce otoczki. Objętość samego mięśnia zwykle nie wystarcza — pod płatem implant (albo płat poszerzony o tkankę tłuszczową). Nerw piersiowo-grzbietowy bywa przecinany, by ograniczyć skurcze płata.', 6),
      fr('post', 4, 4, 'brW', 'Po operacji', 'Stan po rekonstrukcji płatem LD', 'Pierś odtworzona mięśniem najszerszym grzbietu z wyspą skórną (i implantem). Na grzbiecie blizna poprzeczna; częsty płyn w miejscu pobrania (seroma); osłabienie wyprostu i przywodzenia ramienia zwykle niewielkie (Olivari 1976).')],
    'ibr-diep': [
      fr('acc', 0, 1, 'tr', 'Dostęp', 'Dostęp: SSM i projekt płata na podbrzuszu', 'Mastektomia oszczędzająca skórę (cięcie wokół otoczki). Na podbrzuszu wyznaczona eliptyczna wyspa skórno-tłuszczowa — od okolicy nad pępkiem do fałdu nadłonowego, bocznie ku kolcom biodrowym przednim górnym; perforatory zaznaczone przed operacją (angio-TK, doppler).', 7),
      fr('harv', 1, 2, 'abd', 'Pobranie płata', 'Pobranie płata DIEP', 'Płat skórno-tłuszczowy uniesiony od powięzi od boku ku środkowi. Wybrany perforator tętnicy nabrzusznej dolnej głębokiej odpreparowany przez mięsień prosty brzucha — włókna rozsunięte, nie przecinane, nerwy ruchowe zachowane — do naczyń nabrzusznych dolnych głębokich za mięśniem (Allen i Treece 1994). Mięsień i powięź zostają.', 7),
      fr('rec', 2, 3, 'im', 'Naczynia biorcze', 'Naczynia biorcze: tętnica i żyła piersiowa wewnętrzna', 'Mięsień piersiowy większy rozsunięty nad III przestrzenią międzyżebrową; mięśnie międzyżebrowe (albo fragment chrząstki żebra III) usunięte — tętnica i żyła piersiowa wewnętrzna odsłonięte ok. 1–2 cm od brzegu mostka (Dupin i wsp. 1996).', 6),
      fr('anast', 3, 4, 'tr', 'Zespolenia', 'Przeniesienie płata i zespolenia mikronaczyniowe', 'Szypuła przecięta przy naczyniach biodrowych zewnętrznych; płat przeniesiony na klatkę piersiową.', 8,
        [[3, 'Szypuła przecięta przy naczyniach biodrowych zewnętrznych; płat przeniesiony na klatkę piersiową.'], [3.55, 'Pod mikroskopem: tętnica koniec-do-końca z tętnicą piersiową wewnętrzną (szwy pojedyncze, np. 9-0), żyła — szwem lub sprzęgaczem (coupler) z żyłą piersiową wewnętrzną. Kontrola przepływu i ukrwienia płata.']]),
      fr('inset', 4, 5, 'br', 'Ukształtowanie', 'Ukształtowanie piersi', 'Płat ułożony i przyszyty do ściany klatki piersiowej tak, by odtworzyć kształt i fałd podpiersiowy; wyspa skórna w miejscu otoczki służy do monitorowania ukrwienia (kolor, ucieplenie, doppler). Na brzuchu — zamknięcie jak w plastyce powłok, pępek przemieszczony.', 6),
      fr('post', 5, 5, 'tr', 'Po operacji', 'Stan po rekonstrukcji płatem DIEP', 'Pierś z własnej tkanki podbrzusza, ukrwiona przez naczynia piersiowe wewnętrzne. Mięsień prosty i powięź zachowane (mniej przepuklin i osłabienia powłok niż po płacie TRAM); blizna poprzeczna na podbrzuszu i wokół pępka.')]
  };

  /* ---------- endoskopowa NSM ---------- */
  var ENSM_FR = [
    fr('acc', 0, 1, 'axW', 'Dostęp', 'Dostęp: cięcie w linii pachowej', 'Jedno cięcie ok. 3–5 cm w linii pachowej środkowej lub przedniej — ukryte przy opuszczonym ramieniu; z niego także biopsja węzła wartowniczego. Wskazania jak w NSM: rak bez naciekania skóry i brodawki, mastektomia zmniejszająca ryzyko.', 6),
    fr('retro', 1, 2, 'brW', 'Przestrzeń zagruczołowa', 'Przestrzeń zagruczołowa', 'Przez cięcie — pod kontrolą wzroku (haki z oświetleniem) lub endoskopu — gruczoł oddzielony od powięzi mięśnia piersiowego większego aż do granic piersi.', 5),
    fr('sc', 2, 3, 'brW', 'Płaszczyzna podskórna', 'Płaszczyzna podskórna — endoskopowo', 'W cięciu port jednodostępowy, insuflacja CO₂; pod kontrolą optyki gruczoł odpreparowany od płata skórnego w płaszczyźnie powięzi powierzchownej narzędziem energetycznym — od pachy ku przyśrodkowo (Sakamoto i wsp. 2009; Mok i Lai 2019).', 6),
    fr('nac', 3, 4, 'br', 'Margines zabrodawkowy', 'Margines zabrodawkowy', 'Tkanka za brodawką odcięta przy skórze i wysłana osobno jako margines zabrodawkowy; otoczka z brodawką zostaje na płacie.', 5),
    fr('spec', 4, 5, 'axW', 'Wydobycie gruczołu', 'Wydobycie gruczołu przez cięcie pachowe', 'Gruczoł wydobyty przez cięcie w pasze (w osłonie rany); hemostaza skontrolowana optyką.', 5),
    fr('imp', 5, 6, 'brW', 'Implant', 'Implant — natychmiastowa rekonstrukcja', 'Przez to samo cięcie implant przed mięśniem piersiowym większym (z macierzą lub siatką) albo pod nim; dren, zamknięcie cięcia pachowego.', 5),
    fr('post', 6, 6, 'brW', 'Po operacji', 'Stan po endoskopowej NSM z implantem', 'Skóra, otoczka i brodawka zachowane, bez blizny na piersi — jedyna blizna w pasze. Wyniki onkologiczne podobne jak po klasycznej NSM w wybranych grupach chorych; martwica brodawki i płata — jak po NSM (Mok i Lai 2019).')];

  /* ---------- węzeł wartowniczy, TAD, limfadenektomia ---------- */
  var SLN_FR = [
    fr('acc', 0, 1, 'brW', 'Dostęp', 'Znaczniki i cięcie w pasze', '', 10,
      [[0, 'Koloid znakowany technetem-99m wstrzyknięty śródskórnie lub podskórnie w skórę nad guzem — na godzinie, na której leży guz (tu ok. godz. 10), dzień przed operacją lub w jej dniu; po znieczuleniu w to samo miejsce barwnik niebieski i masaż piersi przez kilka minut. Naczynia chłonne skóry nad guzem prowadzą do tych samych węzłów co guz.'],
        [0.5, 'Sonda gamma przyłożona do skóry wskazuje miejsce największej aktywności w pasze. Cięcie ok. 3–4 cm poniżej linii owłosienia, między brzegami mięśni piersiowego większego i najszerszego grzbietu; powięź pachowa nacięta.']]),
    fr('lymph', 1, 2, 'ax', 'Naczynie chłonne', 'Niebieskie naczynie chłonne', 'W tkance tłuszczowej pachy odszukane niebiesko zabarwione naczynie chłonne — prowadzi do niebieskiego węzła wartowniczego, zwykle w dolnej części poziomu I, w pobliżu nerwu międzyżebrowo-ramiennego.', 5),
    fr('probe', 2, 3, 'ax', 'Sonda gamma', 'Sonda gamma: węzeł „gorący”', 'Sonda gamma kierowana w ranę wskazuje węzeł „gorący”. Węzłem wartowniczym jest każdy węzeł gorący, niebieski lub podejrzany w badaniu palpacyjnym.', 5),
    fr('exc', 3, 4, 'ax', 'Wycięcie węzła', 'Wycięcie węzła wartowniczego', 'Węzeł wycięty z otaczającą tkanką tłuszczową; naczynia chłonne doprowadzające podwiązane lub zamknięte klipsem (mniej chłonkotoku).', 5),
    fr('count', 4, 5, 'ax', 'Reguła 10%', 'Pomiar ex vivo i reguła 10%', 'Aktywność każdego węzła zmierzona poza raną (ex vivo). Usuwa się wszystkie węzły niebieskie i każdy o aktywności ≥ 10% najgorętszego (Martin i wsp. 2000); sondą sprawdza się loże — aktywność poniżej 10% najgorętszego węzła kończy biopsję. Zwykle 1–3 węzły.', 7),
    fr('post', 5, 5, 'ax', 'Po operacji', 'Stan po biopsji węzła wartowniczego', 'Węzły wartownicze do badania histopatologicznego; nerwy i żyła pachowa nienaruszone, drenu zwykle się nie zakłada (Mansel i wsp. 2006). Przy przerzutach w 1–2 węzłach u chorych leczonych oszczędzająco z radioterapią zwykle bez limfadenektomii (ACOSOG Z0011); alternatywą limfadenektomii jest radioterapia pachy (AMAROS).')];
  var TAD_FR = [
    fr('acc', 0, 1, 'brW', 'Dostęp', 'Węzeł oznaczony przed leczeniem; znaczniki i cięcie', '', 10,
      [[0, 'Przy rozpoznaniu do węzła z przerzutem potwierdzonym biopsją wprowadzono klips. Po leczeniu przedoperacyjnym węzeł z klipsem oznaczony pod kontrolą USG znacznikiem — ziarnem jodu-125, znacznikiem magnetycznym lub drutem.'],
        [0.45, 'Koloid technetu-99m i barwnik niebieski — jak w biopsji węzła wartowniczego; dwa znaczniki zmniejszają odsetek wyników fałszywie ujemnych (ACOSOG Z1071: 10,8% wobec 20,3% przy jednym).'],
        [0.72, 'Cięcie w pasze nad węzłem oznaczonym, poniżej linii owłosienia.']]),
    fr('loc', 1, 2, 'ax', 'Węzeł z klipsem', 'Odnalezienie węzła z klipsem', 'Detektor znacznika (sonda gamma ustawiona na jod-125, sonda magnetyczna) prowadzi do węzła z klipsem. Po leczeniu bywa mały i włóknisty; w około 1/4 przypadków nie jest węzłem wartowniczym (Caudle i wsp. 2016) — dlatego oznacza się go osobno.', 6),
    fr('sln', 2, 3, 'ax', 'Węzły wartownicze', 'Węzły wartownicze', 'Węzły gorące (Tc-99m) i niebieskie odszukane i wycięte jak w biopsji węzła wartowniczego.', 5),
    fr('exc', 3, 4, 'ax', 'Co najmniej 3 węzły', 'Wycięcie: węzeł z klipsem i węzły wartownicze (≥ 3)', 'Usuwa się węzeł z klipsem i wszystkie węzły wartownicze — łącznie co najmniej 3. W ACOSOG Z1071 przy ≥ 3 węzłach wartowniczych wyniki fałszywie ujemne stanowiły 9,1%, przy 2 — 21,1% (Boughey i wsp. 2013); po dołączeniu węzła z klipsem (TAD) — ok. 2% (Caudle i wsp. 2016).', 6),
    fr('xray', 4, 5, 'xray', 'RTG preparatu', 'RTG preparatu: klips w wyciętym węźle', 'Zdjęcie preparatu potwierdza klips i znacznik w wyciętym węźle — dopiero wtedy wiadomo, że usunięto węzeł z przerzutem sprzed leczenia. Brak klipsa w preparacie — dalsze poszukiwanie (sonda, USG śródoperacyjne).', 6),
    fr('post', 5, 5, 'ax', 'Po operacji', 'Stan po celowanej limfadenektomii pachowej', 'Węzeł z klipsem i węzły wartownicze do badania. Bez przerzutów (ypN0) — zwykle bez limfadenektomii; przerzuty pozostałe po leczeniu — limfadenektomia pachowa (lub radioterapia pachy w badaniach klinicznych).')];
  var ALND_FR = [
    fr('acc', 0, 1, 'axW', 'Dostęp', 'Dostęp: cięcie poprzeczne w pasze', 'Cięcie łukowate poniżej linii owłosienia, od brzegu mięśnia piersiowego większego do brzegu mięśnia najszerszego grzbietu (ok. 6–8 cm). Płaty skórne uniesione — ku górze do żyły pachowej, ku dołowi do ogona pachowego piersi.', 7),
    fr('anat', 1, 1, 'ax', 'Granice', 'Granice limfadenektomii pachowej', 'Górna — żyła pachowa; boczna — mięsień najszerszy grzbietu; przyśrodkowa — mięsień zębaty przedni z nerwem piersiowym długim; przednia — mięśnie piersiowe. Poziom I — bocznie od mięśnia piersiowego mniejszego, II — za nim, III — przyśrodkowo od niego, pod obojczykiem (Berg 1955).'),
    fr('lat', 1, 2, 'ax', 'Najszerszy grzbietu', 'Brzeg mięśnia najszerszego grzbietu, pęczek piersiowo-grzbietowy', 'Przedni brzeg mięśnia najszerszego grzbietu odsłonięty od dołu ku górze, aż do miejsca, gdzie krzyżuje go żyła pachowa. Pęczek piersiowo-grzbietowy (nerw, tętnica, żyła) przy przyśrodkowej powierzchni mięśnia odnaleziony i zachowany.', 5),
    fr('vein', 2, 3, 'axD', 'Żyła pachowa', 'Żyła pachowa i nerw międzyżebrowo-ramienny', 'Powięź obojczykowo-piersiowa nacięta wzdłuż brzegu mięśnia piersiowego mniejszego; tkanka odpreparowana od dolnej ściany żyły pachowej — bez obnażania żyły i bez preparowania powyżej niej (splot ramienny); gałęzie żylne podwiązane. Nerw międzyżebrowo-ramienny przechodzi przez pachę poprzecznie — zachowany, gdy to możliwe (mniej zaburzeń czucia; Abdullah i wsp. 1998).', 6),
    fr('med', 3, 4, 'axD', 'Nerw piersiowy długi', 'Nerw piersiowy długi i poziom II', 'Nerw piersiowy długi na mięśniu zębatym przednim (linia pachowa środkowa) odnaleziony i zachowany — jego uszkodzenie daje łopatkę skrzydłowatą. Mięsień piersiowy mniejszy odciągnięty przyśrodkowo; tkanka poziomu II spod niego dołączona do bloku, pęczek piersiowy przyśrodkowy zachowany.', 6),
    fr('rem', 4, 5, 'ax', 'Blok I–II', 'Usunięcie bloku poziomów I–II', 'Tkanka tłuszczowo-chłonna poziomów I–II zdjęta w bloku z mięśnia zębatego przedniego, z oszczędzeniem nerwu piersiowego długiego i pęczka piersiowo-grzbietowego. Preparat powinien zawierać co najmniej 10 węzłów (Kiricuta i Tausch 1992). Poziom III usuwa się tylko przy jawnych przerzutach w tej okolicy.', 6),
    fr('post', 5, 5, 'ax', 'Po operacji', 'Stan po limfadenektomii pachowej', 'Żyła pachowa, nerw piersiowy długi, pęczek piersiowo-grzbietowy i nerw międzyżebrowo-ramienny zachowane; dren ssący w pasze. Powikłania: obrzęk chłonny kończyny, chłonkotok (seroma), zaburzenia czucia po przyśrodkowej stronie ramienia, ograniczenie ruchomości barku.')];

  /* ---------- opisy ---------- */
  var COMMON = 'Schemat: pierś prawa, chora na plecach z ramieniem odwiedzionym do ok. 90°; proporcje uproszczone, węzły i grubość warstw powiększone dla czytelności. Rozmieszczenie węzłów i przebieg nerwów pachy są zmienne.';
  var N_BCS = [
    'Leczenie oszczędzające = wycięcie guza z marginesem i radioterapia całej piersi; w badaniach z randomizacją przeżycie jak po mastektomii (Veronesi i wsp. 2002; Fisher i wsp. 2002). Przeciwwskazania m.in.: rak zapalny, rozległe mikrozwapnienia o cechach złośliwości, przeciwwskazania do radioterapii, niekorzystny stosunek wielkości guza do piersi (jeśli onkoplastyka nie wystarcza).',
    'Margines: w raku inwazyjnym leczonym radioterapią całej piersi wystarcza brak komórek nowotworu na tuszu (SSO–ASTRO 2014; szerszy margines nie zmniejsza ryzyka wznowy); w DCIS zalecany margines 2 mm (SSO–ASTRO–ASCO 2016).',
    'Zmianę niewyczuwalną lokalizuje się przed operacją: drut z haczykiem (Frank i wsp. 1976), znacznik radioizotopowy, magnetyczny lub radarowy; RTG lub USG preparatu potwierdza wycięcie zmiany i znacznika.',
    'Klipsy tytanowe w ścianach loży (Coles i wsp. 2009) wyznaczają cel dodatkowej dawki radioterapii — zwłaszcza po onkoplastyce, gdy gruczoł zostaje przemieszczony.'
  ];
  var V_BCS = {
    'bcs-wle': 'Szeroka miejscowa resekcja (WLE, lumpektomia): wycięcie guza z marginesem przez cięcie nad guzem; dla guzów małych w stosunku do piersi. Ubytek zwykle nie wymaga przemieszczania gruczołu.',
    'bcs-rb': 'Onkoplastyka I stopnia (Clough i wsp. 2010): wycięcie do ok. 20% objętości piersi, kształt odtworzony przesunięciem gruczołu, bez wycinania skóry. Round block (Benelli 1990): dostęp z dwóch koncentrycznych cięć wokół otoczki — dobry dla guzów w każdym kwadrancie bliżej otoczki; okrężny szew niewchłanialny zapobiega poszerzaniu otoczki.',
    'bcs-wise': 'Mammoplastyka terapeutyczna (onkoplastyka II stopnia; Clough i wsp. 2010): wycięcie ok. 20–50% objętości piersi z redukcją skóry; wzór Wise’a (1956), szypuła dobrana do położenia guza (tu górno-przyśrodkowa przy guzie w dolnym biegunie). Wskazania: duża lub opadająca pierś, guz duży w stosunku do piersi. Zwykle symetryzacja piersi przeciwnej.'
  };
  var N_MAST = [
    'Rodzaje mastektomii: radykalna Halsteda (1894; gruczoł, oba mięśnie piersiowe i węzły I–III — dziś wyjątkowo, przy naciekaniu mięśnia), zmodyfikowana radykalna — Patey i Dyson (1948): z mięśniem piersiowym mniejszym; Madden (1965): oba mięśnie zachowane — prosta (bez węzłów), oszczędzająca skórę (SSM) i brodawkę (NSM).',
    'Cięcie poprzeczne (Stewart 1915) pozwala zamknąć ranę bez napięcia i ułatwia późniejszą rekonstrukcję; w SSM i NSM cięcie zależy od położenia guza, blizny po biopsji i planowanej rekonstrukcji (Toth i Lappert 1991).',
    'Płaty: płaszczyzna powięzi powierzchownej rozdziela tkankę podskórną od gruczołu; zbyt cienki płat — martwica, zbyt gruby — pozostawiona tkanka gruczołu. Granice: obojczyk, brzeg mostka, pochewka mięśnia prostego, mięsień najszerszy grzbietu.',
    'NSM — wskazania: rak bez klinicznego naciekania skóry i brodawki, bez wydzieliny krwistej z brodawki i bez rozległych mikrozwapnień przy otoczce; margines zabrodawkowy oceniany obowiązkowo, dodatni — usunięcie otoczki z brodawką (Galimberti i wsp. 2017). Także mastektomia zmniejszająca ryzyko.'
  ];
  var V_MAST = {
    'mast-simple': 'Mastektomia prosta (całkowita): gruczoł z otoczką, brodawką i powięzią mięśnia piersiowego większego, bez węzłów pachowych; o pasze decyduje biopsja węzła wartowniczego.',
    'mast-ssm': 'Mastektomia oszczędzająca skórę (SSM): usuwa się otoczkę z brodawką i gruczoł, koperta skórna zostaje do natychmiastowej rekonstrukcji — lepszy kształt i fałd podpiersiowy niż w rekonstrukcji odroczonej.',
    'mast-nsm': 'Mastektomia oszczędzająca brodawkę (NSM): zachowane skóra, otoczka i brodawka; margines zabrodawkowy oceniany osobno. Wznowy w obrębie otoczki rzadkie w dobranych grupach chorych (0–3,7% wg Galimberti i wsp. 2017).',
    'mast-mrm': 'Zmodyfikowana mastektomia radykalna: mastektomia z limfadenektomią pachową I–II w bloku (Madden — oba mięśnie piersiowe zachowane; Patey — mięsień piersiowy mniejszy usuwany, łatwiejszy dostęp do poziomu III). Wskazania: przerzuty w węzłach pachowych wymagające limfadenektomii, gdy leczenie oszczędzające nie jest możliwe.'
  };
  var N_IBR = [
    'Rekonstrukcja natychmiastowa (w czasie mastektomii, zwykle SSM lub NSM) zachowuje kopertę skórną i fałd podpiersiowy; nie opóźnia leczenia uzupełniającego, gdy przebiega bez powikłań. Plan rekonstrukcji uwzględnia planowaną radioterapię.',
    'Rekonstrukcja implantem: przedmięśniowa (z macierzą lub siatką) — zależna od grubości i ukrwienia płatów; podmięśniowa (dual-plane) — dodatkowe okrycie górnego bieguna kosztem deformacji przy skurczu mięśnia; dwuetapowa z ekspanderem — przy niepewnych płatach lub planowanej radioterapii.',
    'Rekonstrukcja tkankami własnymi: płat mięśnia najszerszego grzbietu (szypułowy, naczynia piersiowo-grzbietowe; Olivari 1976) — zwykle z implantem; płat DIEP (wolny, perforator tętnicy nabrzusznej dolnej głębokiej; Allen i Treece 1994) — bez implantu i z zachowaniem mięśnia prostego; zespolenie najczęściej z naczyniami piersiowymi wewnętrznymi.'
  ];
  var V_IBR = {
    'ibr-pre': 'Implant przedmięśniowy z macierzą (ADM) lub siatką: bez unoszenia mięśnia piersiowego większego — mniej bólu, brak deformacji przy skurczu mięśnia; wymaga płatów o dobrej grubości i ukrwieniu (konsensus: Vidya i wsp. 2019; metaanaliza: Ostapenko i wsp. 2023).',
    'ibr-sub': 'Implant podmięśniowy dual-plane: górny biegun pod mięśniem piersiowym większym (po przecięciu jego dolnych przyczepów), dolny pod macierzą (Breuing i Warren 2005). Dodatkowe okrycie przy cienkim płacie; wady — deformacja przy skurczu mięśnia, ból.',
    'ibr-te': 'Rekonstrukcja dwuetapowa (Radovan 1982): ekspander rozciąga płaty przez kilka tygodni, potem wymiana na implant docelowy. Częsta przy niepewnych płatach i planowanej radioterapii.',
    'ibr-ld': 'Płat mięśnia najszerszego grzbietu: szypułowy (naczynia piersiowo-grzbietowe), przemieszczony przez pachę; zwykle z implantem. Rozwiązanie także po radioterapii i po niepowodzeniu rekonstrukcji implantem. Wymaga zachowanego pęczka piersiowo-grzbietowego (uwaga po limfadenektomii pachowej).',
    'ibr-diep': 'Płat DIEP: wolny płat skórno-tłuszczowy podbrzusza na perforatorach tętnicy nabrzusznej dolnej głębokiej, bez mięśnia (Allen i Treece 1994); zespolenia z naczyniami piersiowymi wewnętrznymi (Dupin i wsp. 1996). Naturalny kształt i trwałość, brak implantu; dłuższa operacja, ryzyko zakrzepicy zespolenia i utraty płata.'
  };
  var N_ENSM = [
    'Endoskopowa mastektomia oszczędzająca brodawkę (E-NSM): jedno cięcie w pasze, przez które wykonuje się mastektomię, biopsję węzła wartowniczego i rekonstrukcję implantem — bez blizny na piersi (Sakamoto i wsp. 2009).',
    'Wskazania jak w NSM (rak wczesny bez naciekania skóry i brodawki, mastektomia zmniejszająca ryzyko); najlepiej pierś mała lub średnia, bez dużego opadania. Wymaga doświadczenia w chirurgii endoskopowej i onkoplastycznej (Mok i Lai 2019).',
    'Ryzyka jak w NSM: martwica płata i brodawki, pozostawiona tkanka gruczołu przy granicach piersi — granice sprawdzane optyką i palpacyjnie.'
  ];
  var N_AX = [
    'Węzeł wartowniczy — pierwszy węzeł na drodze odpływu chłonki z guza (Krag i wsp. 1993 — radioizotop i sonda gamma; Giuliano i wsp. 1994 — barwnik). U chorych bez przerzutów w węźle wartowniczym biopsja zastępuje limfadenektomię (NSABP B-32: przeżycie bez różnic).',
    'Przerzuty w 1–2 węzłach wartowniczych przy leczeniu oszczędzającym z radioterapią: bez limfadenektomii (ACOSOG Z0011: przeżycie 10-letnie bez różnic); radioterapia pachy jest alternatywą limfadenektomii z mniejszym ryzykiem obrzęku chłonnego (AMAROS).',
    'Małe guzy z prawidłowym USG pachy: rezygnacja z biopsji węzła wartowniczego nie pogorszyła przeżycia w badaniach SOUND (guzy do 2 cm) i INSEMA (cT1–2, leczenie oszczędzające) — decyzja zależy od tego, czy stan węzłów zmieni leczenie uzupełniające.'
  ];
  var N_TAD = [
    'Po leczeniu przedoperacyjnym u chorych z przerzutami w węzłach (cN1) sama biopsja węzła wartowniczego daje dużo wyników fałszywie ujemnych (ACOSOG Z1071: 12,6%; SENTINA, SN FNAC); zmniejszają je dwa znaczniki, co najmniej 3 węzły wartownicze i usunięcie węzła oznaczonego klipsem.',
    'TAD (Caudle i wsp. 2016): biopsja węzła wartowniczego i celowane usunięcie węzła z klipsem (znacznik I-125) — 2% wyników fałszywie ujemnych. Podobnie RISAS — ziarno jodu-125 w węźle z przerzutem i biopsja węzła wartowniczego: 3,5% (Simons i wsp. 2022).',
    'Węzeł z klipsem może nie być węzłem wartowniczym (ok. 23%); RTG preparatu potwierdza usunięcie klipsa.'
  ];
  var N_ALND = [
    'Limfadenektomia pachowa (poziomy I–II; Berg 1955) — przy przerzutach w węzłach, gdy nie wystarczy biopsja węzła wartowniczego ani radioterapia pachy. Przy 1–2 węzłach z przerzutem, leczeniu oszczędzającym i napromienianiu całej piersi limfadenektomii się nie wykonuje (ACOSOG Z0011; Giuliano i wsp. 2017); alternatywą jest radioterapia pachy (AMAROS; Donker i wsp. 2014). Co najmniej 10 węzłów w preparacie (Kiricuta i Tausch 1992).',
    'Struktury do zachowania: żyła pachowa, nerw piersiowy długi (mięsień zębaty przedni — łopatka skrzydłowata), pęczek piersiowo-grzbietowy (mięsień najszerszy grzbietu, przyszła rekonstrukcja płatem LD), pęczek piersiowy przyśrodkowy (zanik mięśnia piersiowego większego), nerw międzyżebrowo-ramienny, gdy to możliwe (Abdullah i wsp. 1998).',
    'Poziom III (podobojczykowy, przyśrodkowo od mięśnia piersiowego mniejszego) usuwa się tylko przy jawnych przerzutach w tej okolicy — po odciągnięciu lub (sposób Pateya; Patey i Dyson 1948) wycięciu mięśnia piersiowego mniejszego.'
  ];

  function V(proc, op, vshort, title, sub, notes, frames) {
    return { cat: 'breast', id: op, vshort: vshort, short: PRS[proc], title: title, sub: sub, notes: notes, objects: [], marks: [], cutTools: [{ type: 'breast', op: op }],
      anastTools: [], commonCuts: 0, mEnd: OPS[op].end, single: true, box: A.BREAST.box, singleFrames: frames };
  }
  var PRS = { bcs: 'Leczenie oszczędzające', mast: 'Mastektomia', ibr: 'Rekonstrukcja natychmiastowa', ensm: 'E-NSM', slnb: 'Węzeł wartowniczy', tad: 'TAD', alnd: 'Limfadenektomia pachowa', axilla: 'Operacje w pasze' };
  // położenie wariantu na osiach karty; base — klucz piśmiennictwa wspólnego dla dawnej karty (karta z refsByVariant: pozycje base i wariantu)
  function onAx(v, ax, base) { v.ax = ax; if (base) v.base = base; return v; }
  var PR_BCS = { cat: 'breast', id: 'bcs', short: PRS.bcs, title: 'Leczenie oszczędzające (BCS) — warianty', variants: [
    V('bcs', 'bcs-wle', 'Szeroka miejscowa resekcja', 'Szeroka miejscowa resekcja (WLE)', 'Drut lokalizacyjny, cięcie łukowate nad guzem, wycięcie z marginesem, klipsy w lożu', [V_BCS['bcs-wle']].concat(N_BCS, [COMMON]), bcsFrames('bcs-wle')),
    V('bcs', 'bcs-rb', 'Onkoplastyka I stopnia (round block)', 'Onkoplastyka I stopnia — round block', 'Dwa koncentryczne cięcia wokół otoczki, przesunięcie gruczołu, okrężny szew Benellego', [V_BCS['bcs-rb']].concat(N_BCS, [COMMON]), bcsFrames('bcs-rb')),
    V('bcs', 'bcs-wise', 'Mammoplastyka terapeutyczna (Wise)', 'Mammoplastyka terapeutyczna (onkoplastyka II stopnia) — wzór Wise’a', 'Guz w dolnym biegunie, szypuła górno-przyśrodkowa, blizna w kształcie odwróconego T', [V_BCS['bcs-wise']].concat(N_BCS, [COMMON]), bcsFrames('bcs-wise'))] };
  // mastektomia: jedna oś „Rodzaj” (E-NSM przeniesiona z „Rekonstrukcji”); układ zatwierdzony przez autora 7.12.2026
  var AX_MAST = [{ id: 'rodzaj', name: 'Rodzaj', vals: [{ id: 'prosta', name: 'Prosta', title: 'Cięcie Stewarta' }, { id: 'ssm', name: 'SSM', title: 'Oszczędzająca skórę' },
    { id: 'nsm', name: 'NSM', title: 'Oszczędzająca brodawkę' }, { id: 'ensm', name: 'E-NSM', title: 'Endoskopowa, oszczędzająca brodawkę' }, { id: 'mrm', name: 'Zmodyfikowana radykalna', title: 'Z limfadenektomią pachową I–II' }] }];
  var PR_MAST = { cat: 'breast', id: 'mast', short: PRS.mast, title: 'Mastektomia — rodzaje', axes: AX_MAST, refsByVariant: true, variants: [
    onAx(V('mast', 'mast-simple', 'Prosta', 'Mastektomia prosta (cięcie Stewarta)', 'Cięcie eliptyczne poprzeczne z otoczką, płaty skórne, gruczoł z powięzią, dren', [V_MAST['mast-simple']].concat(N_MAST, [COMMON]), mastFrames('mast-simple')), { rodzaj: 'prosta' }, 'mast'),
    onAx(V('mast', 'mast-ssm', 'Oszczędzająca skórę (SSM)', 'Mastektomia oszczędzająca skórę (SSM)', 'Cięcie wokół otoczki z bocznym przedłużeniem; koperta skórna do natychmiastowej rekonstrukcji', [V_MAST['mast-ssm']].concat(N_MAST, [COMMON]), mastFrames('mast-ssm')), { rodzaj: 'ssm' }, 'mast'),
    onAx(V('mast', 'mast-nsm', 'Oszczędzająca brodawkę (NSM)', 'Mastektomia oszczędzająca brodawkę (NSM)', 'Cięcie w fałdzie podpiersiowym, margines zabrodawkowy, otoczka z brodawką zachowane', [V_MAST['mast-nsm']].concat(N_MAST, [COMMON]), mastFrames('mast-nsm')), { rodzaj: 'nsm' }, 'mast'),
    onAx(V('mast', 'ensm', 'Endoskopowa oszczędzająca brodawkę (E-NSM)', 'Endoskopowa mastektomia oszczędzająca brodawkę (E-NSM)', 'Cięcie w linii pachowej, port jednodostępowy, margines zabrodawkowy, implant', N_ENSM.concat([COMMON]), ENSM_FR), { rodzaj: 'ensm' }),
    onAx(V('mast', 'mast-mrm', 'Zmodyfikowana radykalna', 'Zmodyfikowana mastektomia radykalna (Madden)', 'Mastektomia z limfadenektomią pachową I–II w bloku, oba mięśnie piersiowe zachowane', [V_MAST['mast-mrm']].concat(N_MAST, [COMMON]), mastFrames('mast-mrm')), { rodzaj: 'mrm' }, 'mast')] };
  var PR_IBR = { cat: 'breast', id: 'ibr', short: PRS.ibr, title: 'Natychmiastowa rekonstrukcja piersi (IBR) — warianty', variants: [
    V('ibr', 'ibr-pre', 'Implant przedmięśniowy', 'Rekonstrukcja implantem przedmięśniowym z macierzą', 'Po NSM: kieszeń przed mięśniem piersiowym większym, implant w macierzy (ADM) lub siatce', [V_IBR['ibr-pre']].concat(N_IBR, [COMMON]), IBR['ibr-pre']),
    V('ibr', 'ibr-sub', 'Implant podmięśniowy (dual-plane)', 'Rekonstrukcja implantem podmięśniowym (dual-plane)', 'Po NSM: mięsień piersiowy większy nad górnym biegunem, macierz nad dolnym', [V_IBR['ibr-sub']].concat(N_IBR, [COMMON]), IBR['ibr-sub']),
    V('ibr', 'ibr-te', 'Ekspander (dwuetapowa)', 'Rekonstrukcja dwuetapowa: ekspander, potem implant', 'Ekspander tkankowy, wypełnianie przez zawór, wymiana na implant docelowy', [V_IBR['ibr-te']].concat(N_IBR, [COMMON]), IBR['ibr-te']),
    V('ibr', 'ibr-ld', 'Płat LD', 'Rekonstrukcja płatem mięśnia najszerszego grzbietu (LD)', 'Płat szypułowy z wyspą skórną, tunel w pasze, wszycie z implantem', [V_IBR['ibr-ld']].concat(N_IBR, [COMMON]), IBR['ibr-ld']),
    V('ibr', 'ibr-diep', 'DIEP', 'Rekonstrukcja wolnym płatem DIEP', 'Płat z podbrzusza na perforatorze, zespolenie z naczyniami piersiowymi wewnętrznymi w III przestrzeni międzyżebrowej', [V_IBR['ibr-diep']].concat(N_IBR, [COMMON]), IBR['ibr-diep'])] };
  // operacje w pasze: jedna karta, oś „Zakres” (dawne karty slnb, tad, alnd — id wariantów bez zmian)
  var AX_AXL = [{ id: 'zakres', name: 'Zakres', vals: [{ id: 'slnb', name: 'Węzeł wartowniczy', title: 'Biopsja węzła wartowniczego (SLNB)' },
    { id: 'tad', name: 'TAD', title: 'Celowana limfadenektomia pachowa po leczeniu przedoperacyjnym' }, { id: 'alnd', name: 'Limfadenektomia', title: 'Limfadenektomia pachowa poziomów I–II (ALND)' }] }];
  var PR_AXL = { cat: 'breast', id: 'axilla', short: PRS.axilla, title: 'Operacje w pasze — zakres', axes: AX_AXL, refsByVariant: true, variants: [
    onAx(V('slnb', 'slnb', 'Węzeł wartowniczy', 'Biopsja węzła wartowniczego (SLNB)', 'Technet-99m i barwnik niebieski, sonda gamma, reguła 10%', N_AX.concat([COMMON]), SLN_FR), { zakres: 'slnb' }),
    onAx(V('tad', 'tad', 'TAD', 'Celowana limfadenektomia pachowa (TAD)', 'Po leczeniu przedoperacyjnym: węzeł z klipsem i węzły wartownicze (≥ 3), RTG preparatu', N_TAD.concat([COMMON]), TAD_FR), { zakres: 'tad' }),
    onAx(V('alnd', 'alnd', 'Limfadenektomia pachowa', 'Limfadenektomia pachowa (ALND) poziomów I–II', 'Granice: żyła pachowa, mięsień najszerszy grzbietu, mięsień zębaty przedni; ≥ 10 węzłów', N_ALND.concat([COMMON]), ALND_FR), { zakres: 'alnd' })] };
  [PR_MAST, PR_AXL].forEach(A.checkAxes);
  /* okno „Operacja węzłowa?” na kadrze „Po operacji” resekcji piersi (decyzja autora 2026-12-11): przejście na kartę „Operacje w pasze” do wybranego
     wariantu, od kadru „Dostęp”; „Bez operacji węzłowej” zamyka okno. Nie w zmodyfikowanej mastektomii radykalnej (pacha usunięta w bloku).
     v.next: { at — klucz kadru, to — id karty, title, text, btn — przycisk ponownego otwarcia, opts — [{ v — id wariantu, name, sub }], none } (src/app/12-kolejna-operacja.js) */
  var NEXT_AX = { at: 'post', to: 'axilla', title: 'Operacja węzłowa?', text: 'Wybierz operację w pasze — przejdziesz do karty „Operacje w pasze”.', btn: 'Operacja węzłowa',
    opts: [{ v: 'slnb', name: 'Węzeł wartowniczy', sub: 'Biopsja węzła wartowniczego (SLNB)' }, { v: 'tad', name: 'TAD', sub: 'Celowana limfadenektomia pachowa po leczeniu przedoperacyjnym' },
      { v: 'alnd', name: 'Limfadenektomia', sub: 'Limfadenektomia pachowa poziomów I–II (ALND)' }],
    none: { name: 'Bez operacji węzłowej', sub: 'zostań na tym kadrze' } };
  PR_BCS.variants.concat(PR_MAST.variants).forEach(function (v) { if (v.id !== 'mast-mrm') v.next = NEXT_AX; });

  // kategoria „Pierś” po „Endokrynologii” (przed „Transplantologią” i badaniami); 4 karty w podgrupach: Pierś, Rekonstrukcja, Pacha
  var at = A.PROCS.length; A.PROCS.forEach(function (p, i) { if ((p.cat === 'tx' || p.cat === 'trials') && at === A.PROCS.length) at = i; });
  A.PROCS.splice(at, 0, PR_BCS, PR_MAST, PR_IBR, PR_AXL);
  var ci = A.CATS.length; A.CATS.forEach(function (c, i) { if ((c.id === 'tx' || c.id === 'trials') && ci === A.CATS.length) ci = i; });
  A.CATS.splice(ci, 0, { id: 'breast', name: 'Pierś' });
  A.SUBS.breast = [{ name: 'Pierś', ids: ['bcs', 'mast'] }, { name: 'Rekonstrukcja', ids: ['ibr'] }, { name: 'Pacha', ids: ['axilla'] }];
})(typeof window !== 'undefined' ? window : globalThis);
