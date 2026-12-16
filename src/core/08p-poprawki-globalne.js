/* =====================================================================
   POPRAWKI GLOBALNE — korekty położenia nakładane w jednym miejscu, po złożeniu danych zabiegów (ANAT.PROCS), przed modułami 09+
   (sesja techniczna „Poprawki globalne”, docs/TECHNICAL.md „Poprawki globalne”).

   1. Górne piętro jamy brzusznej o jeden krąg wyżej (decyzja autora 12.12.2026, ANAT.UPPER).
      Narządy górnego piętra w plikach kategorii (01, 02, 05, 06, 07, 07g, 07w) są zapisane w „układzie modelu”: tak jak przed poprawką.
      Tu każdy punkt zabiegów z listy ANAT.UPPER.procs przechodzi przez pole przesunięcia p → ANAT.UPPER.p(p): y + dy · w(x, y).
      w = 1 w obrębie górnego piętra (żołądek bez dna, dwunastnica, trzustka, śledziona, pień trzewny i jego gałęzie, początek jelita czczego),
      ku górze maleje do 0 (dno żołądka tylko ok. 0,4 j. wyżej, przełyk piersiowy i szyja zostają), po prawej stronie
      (wnęka wątroby, pęcherzyk) wygasa niżej — wątroba (ANAT.LIVER), nerki i nadnercza (ANAT.ADRENAL) się nie ruszają;
      ku dołowi też wygasa (lo): pętle jelita w miednicy, kątnica, odbytnica i krocze zostają, pole jest ciągłe (narządy nie rozrywają się).
      Okrężnica poprzeczna przy krzywiźnie większej i zagięcia idą w górę razem z żołądkiem.
      Kierunki (styczne, osie staplera) liczone z pochodnej pola; przesunięcia w czasie (offset) bez zmian.
      Nie przesuwa się: obiekty z listy fixed (klatka piersiowa: tchawica, oskrzela, aorta, serce, żyła nieparzysta, ŻGG — leżą
      w całości poza polem albo stykają się z nim tylko na jego brzegu), aorta brzuszna z drzewa naczyń (ao) oraz w zabiegach z listy pin — miejsca przytwierdzone do powłok
      (gastrostomia, jejunostomia: punkty bliżej niż ok. 1,3 j. pod skórą zostają, głębiej przesunięcie rośnie do pełnego).
      Nowe dane: współrzędne górnego piętra wpisuje się w układzie modelu (jak dotąd); punkt zmierzony w gotowym widoku
      przelicza się z powrotem: ANAT.UPPER.inv(p). Nowe pole z położeniem w danych zabiegu — dopisać klucz do KEYS (test ui_75 to sprawdza).
   ===================================================================== */
(function (root) {
  'use strict';
  var A = root.ANAT; if (!A || !A.PROCS) return;
  var B = A.BODY;

  /* ---------- pole przesunięcia ---------- */
  var U = {
    dy: 2.8,   // pełne przesunięcie ku górze (j. układu powłok; 1 krąg ≈ 2,8 j.)
    // wygaszanie ku górze: pełne do y0, zero od y1 (rampa z łagodnymi końcami, k — udział zaokrągleń);
    // po lewej i w linii pośrodkowej (x ≥ xL) — L, po prawej (x ≤ xR: wnęka wątroby, pęcherzyk) — R, pomiędzy płynnie
    L: [2.5, 9.0], R: [0.0, 7.0], xL: -1.0, xR: -5.0, k: 0.25,
    lo: [-16.0, -6.0],   // wygaszanie ku dołowi: 0 poniżej lo[0] (miednica, krocze), pełne powyżej lo[1]
    procs: ['esoph', 'dg', 'gebp', 'gstom', 'sleeve', 'rygb', 'ds', 'whip', 'dp', 'hj', 'drain', 'witzel'],
    fixed: { trach: 1, brR: 1, brL: 1, aorta: 1, heart: 1, azy: 1, svc: 1, ao: 1 },
    pin: { 'gstom-peg': 1, 'gstom-stamm': 1, witzel: 1 }, pinD: [1.3, 2.0]
  };
  function ramp(u, k) {   // 0 → 1, środek liniowy, końce zaokrąglone (ciągła pochodna)
    if (u <= 0) return 0; if (u >= 1) return 1;
    if (u < k) return u * u / (2 * k * (1 - k));
    if (u > 1 - k) return 1 - (1 - u) * (1 - u) / (2 * k * (1 - k));
    return (u - k / 2) / (1 - k);
  }
  function lerp(a, b, s) { return a + (b - a) * s; }
  function w(x, y) {
    var s = ramp((U.xL - x) / (U.xL - U.xR), 0.3), y0 = lerp(U.L[0], U.R[0], s), y1 = lerp(U.L[1], U.R[1], s);
    return (1 - ramp((y - y0) / (y1 - y0), U.k)) * ramp((y - U.lo[0]) / (U.lo[1] - U.lo[0]), U.k);
  }
  function pinG(p) {   // 0 przy powłokach, 1 głębiej (tylko zabiegi z listy pin)
    var d = B.z(p[0], p[1]) - p[2];
    return ramp((d - U.pinD[0]) / (U.pinD[1] - U.pinD[0]), 0.5);
  }
  function P(p, pin) { var g = pin ? pinG(p) : 1; return [p[0], p[1] + U.dy * w(p[0], p[1]) * g, p[2]]; }
  function D(d, at, pin) {   // kierunek w punkcie at: pochodna pola, długość bez zmian
    if (!at) return d.slice();
    var e = 0.05, a = P([at[0] - e * d[0], at[1] - e * d[1], at[2] - e * d[2]], pin), b = P([at[0] + e * d[0], at[1] + e * d[1], at[2] + e * d[2]], pin);
    var v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l0 = Math.hypot(d[0], d[1], d[2]), l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l * l0, v[1] / l * l0, v[2] / l * l0];
  }
  U.w = w; U.p = function (p) { return P(p, false); };
  U.inv = function (q) {   // punkt z gotowego widoku → układ modelu (odwrotność pola; pole rośnie monotonicznie w y)
    var y = q[1]; for (var i = 0; i < 30; i++) { var f = y + U.dy * w(q[0], y) - q[1]; if (Math.abs(f) < 1e-6) break; var h = 1e-3, df = 1 + U.dy * (w(q[0], y + h) - w(q[0], y - h)) / (2 * h); y -= f / df; }
    return [q[0], y, q[2]];
  };

  /* ---------- rodzaje pól w danych zabiegu (trójki liczb) ---------- */
  // punkty i listy punktów; kierunki; pominięte (przesunięcia w czasie). Inne klucze z trójkami liczb — błąd w teście ui_75.
  var KEYS = U.KEYS = {
    point: ['path', 'pts', 'rows', 'segs', 'segsPost', 'endoPts', 'pos', 'at', 'near', 'from', 'to', 'target', 'center', 'anchor', 'p', 'c', 't', 'tp', 'pre', 'post', 'face'],
    dir: ['tan', 'dir', 'j', 's', 'n', 'out'],   // face / out — stapler okrężny w przełyku (e2sEea: czoło głowicy, kierunek do operatora)
    skip: ['offset']
  };
  var KP = {}, KD = {}, KS = {};
  KEYS.point.forEach(function (k) { KP[k] = 1; }); KEYS.dir.forEach(function (k) { KD[k] = 1; }); KEYS.skip.forEach(function (k) { KS[k] = 1; });
  function isP(a) { return Array.isArray(a) && a.length === 3 && typeof a[0] === 'number' && typeof a[1] === 'number' && typeof a[2] === 'number'; }
  // kopia danych z przesuniętymi punktami (dane wspólne z innymi zabiegami zostają nietknięte); at — punkt dla kierunków z tego samego obiektu
  function xf(v, key, ctx) {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) {
      if (isP(v)) {
        if (ctx.fixed || KS[key]) return v.slice();
        if (KD[key]) return D(v, ctx.at, ctx.pin);
        return KP[key] ? P(v, ctx.pin) : v.slice();
      }
      return v.map(function (x) { return xf(x, key, ctx); });
    }
    var pr = Object.getPrototypeOf(v); if (pr && Object.getPrototypeOf(pr) !== null) return v;   // obiekty klas (three.js) — bez zmian; zwykłe obiekty — kopia
    var o = {}, c = ctx;
    if ((key === 'objects' || key === 'vessels') && U.fixed[v.id]) c = { fixed: true, pin: ctx.pin };
    var at = isP(v.pos) ? v.pos : isP(v.at) ? v.at : isP(v.near) ? v.near : null;   // punkt odniesienia kierunków (pierścień, stapler, brodawka)
    if (at || c !== ctx) c = { fixed: c.fixed, pin: c.pin, at: at || c.at };
    Object.keys(v).forEach(function (k) { o[k] = xf(v[k], k, c); });
    return o;
  }
  // kierunki bez własnego punktu (np. sideSut.n, lift.dir): w środku obiektu nadrzędnego
  function variantXf(an) {
    var pin = !!U.pin[an.id], out = {};
    Object.keys(an).forEach(function (k) {
      var v = an[k];
      if (k === 'objects') out[k] = v.map(function (o) { var mid = o.pre && o.pre.path ? o.pre.path[o.pre.path.length >> 1] : null; return xf(o, 'objects', { pin: pin, at: mid }); });
      else out[k] = xf(v, k, { pin: pin, at: null });
    });
    return out;
  }

  /* ---------- zastosowanie ---------- */
  var IN = {}; U.procs.forEach(function (id) { IN[id] = 1; });
  var accDone = {};
  U.src = {};   // dane wariantów w układzie modelu (przed przesunięciem), klucz „zabieg/wariant” — dla testu ui_75 i narzędzi pomiarowych
  A.PROCS.forEach(function (p) {
    if (!IN[p.id]) return;
    p.variants = p.variants.map(function (an) {
      var a2 = variantXf(an); U.src[p.id + '/' + an.id] = an;
      // slajd „Dostęp”: punkt, w który celują narzędzia (pole operacyjne) — razem z narządami; skóra, trokary, cięcia i kamera bez zmian
      var k = an.access; if (k && A.ACCESS[k] && !accDone[k] && isP(A.ACCESS[k].target)) { A.ACCESS[k].target = P(A.ACCESS[k].target, false); accDone[k] = 1; }
      return a2;
    });
  });
  // trzustka tła w TK (17-tk.js: zabiegi bez własnej trzustki)
  if (A.PANC) A.PANC = A.PANC.map(function (q) { return P(q, false); });
  U.stomachT = P([1.8, 3.0, 0.5], false);   // kadr „żołądek” (rękaw) w 07-kamera-endoskop.js
  A.UPPER = U;
})(typeof window !== 'undefined' ? window : globalThis);
