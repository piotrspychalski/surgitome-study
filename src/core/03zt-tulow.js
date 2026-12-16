  /* =====================================================================
     GAM — TUŁÓW (ANAT.GAM.trunk; etap 2 GAM, 13.12.2026 — wcześniej TORSO w 06b-przelyk-dostep.js): przedłużenie wspólnego modelu powłok
     w górę i dookoła ciała — szyja, klatka piersiowa, nadbrzusze i podbrzusze. Ten sam układ co ANAT.GAM (x+ lewa strona chorego, y+ dogłowowo,
     z+ do przodu). Skóra: przekroje poprzeczne o połowie szerokości a(y), głębokości przodu f(y) i tyłu b(y) od środka c(y), lekko „kanciaste”
     w klatce piersiowej (r(θ) = 1 + e·sin²2θ); poniżej y 9 przód z ANAT.GAM (W, D, ZC, pępek, kresa biała, uniesienie przy odmie — lift).
     Punkty na skórze: [θ, y] — θ w stopniach wokół osi ciała: 0 — linia pośrodkowa przednia, −90 — prawa linia pachowa środkowa, +90 — lewa,
     ±180 — tył; at(θ, y, off, k) — punkt (off — w głąb, k — odma), nrm, fx(x, y) — θ dla punktu przedniej ściany o współrzędnej x, F(pts) — [x, y] → [θ, y].
     Szkielet i punkty orientacyjne: żebra II–XII obustronnie (ribPath, cartPath — chrząstki II–VI, ribY, ribHeadY — głowa żebra = poziom Th),
     przestrzenie międzyżebrowe (ics, icsLine), mostek (STERN, sternW), obojczyki, łopatka prawa, mięśnie mostkowo-obojczykowo-sutkowe, linie pachowe (LM).
     Rysowanie: 12-powloki.js (gamTrunk); TK (GCM, 17-tk.js): obrys tułowia, żebra i mostek z tego modelu.
     ===================================================================== */
  BODY.trunk = (function () {
    var B = BODY, D2R = Math.PI / 180;
    function tab(T, y) { if (y >= T[0][0]) return T[0][1]; for (var i = 1; i < T.length; i++) if (y >= T[i][0]) { var a = T[i - 1], b = T[i], u = (y - b[0]) / (a[0] - b[0]); u = u * u * (3 - 2 * u); return b[1] + (a[1] - b[1]) * u; } return T[T.length - 1][1]; }
    var Y0 = B.Y0, Y1 = 30.6;   // od dołu jak skóra GAM (ANAT.GAM.Y0), do góry — szyja
    // szyja (y > 24,5), barki (ok. 21,5), klatka piersiowa, nadbrzusze (y < 8,5 — jak ANAT.BODY)
    var TA = [[31, 4.7], [27, 4.9], [25.2, 5.3], [24.3, 6.4], [23.4, 9.4], [22.4, 12.6], [21.4, 13.6], [19.5, 13.1], [16, 12.4], [12, 11.6], [9, 11.28]];
    var TF = [[31, 3.7], [25.2, 3.8], [23.8, 4.3], [22.4, 5.1], [20.5, 6.2], [17, 7.1], [13, 7.25], [10.5, 6.5], [8.5, 5.3]];
    var TC = [[31, -1.7], [25.2, -1.7], [23.6, -1.3], [22, -0.8], [19, -0.35], [14, 0.1], [9, 0.3]];
    var TB = [[31, 4.4], [25.2, 4.5], [23.6, 5.4], [22, 6.6], [19, 7.3], [14, 7.3], [9, 6.8], [2, 6.2], [-11, 6.0]];
    var TE = [[31, 0], [25.5, 0], [23.5, 0.05], [21, 0.08], [11, 0.08], [9, 0]];
    function a(y) { return y < 9 ? B.W(y) : tab(TA, y); }
    function f(y) { return y < 8.5 ? B.D(y) : tab(TF, y); }
    function c(y) { return y < 9 ? B.ZC : tab(TC, y); }
    function b(y) { return tab(TB, y); }
    function e(y) { return tab(TE, y); }
    function base(th, y) { var t = th * D2R, s = Math.sin(t), cs = Math.cos(t), r = 1 + e(y) * Math.pow(Math.sin(2 * t), 2); return [a(y) * s * r, c(y) + (cs >= 0 ? f(y) : b(y)) * cs * r, cs]; }
    function z0(th, y, k) {   // z skóry z detalami nadbrzusza (pępek, kresa biała) i odmą
      var p = base(th, y), z = p[1];
      if (p[2] > 0 && y < 9.5) {
        var w = sm01((9.5 - y) / 1.5) * sm01(p[2] / 0.3), x = p[0], W = B.W(y), q = Math.max(0, 1 - (x / W) * (x / W));
        z += w * (B.z(x, y, 0) - (B.ZC + B.D(y) * Math.sqrt(q)));
        if (k) z += k * w * B.lift(x, y);
      }
      return [p[0], z];
    }
    function pt(th, y, k) { var q = z0(th, y, k); return new THREE.Vector3(q[0], y, q[1]); }
    function nrm(th, y, k) {
      var d = 0.25, dy = 0.03, pa = pt(th + d, y, k).sub(pt(th - d, y, k)), pb = pt(th, y + dy, k).sub(pt(th, y - dy, k));
      return new THREE.Vector3().crossVectors(pa, pb).normalize();
    }
    function at(th, y, off, k) { var p = pt(th, y, k); if (off) p.addScaledVector(nrm(th, y, k), -off); return p; }
    // θ dla punktu przedniej ściany o współrzędnej x (bisekcja; |θ| ≤ 90)
    function fx(x, y) { var lo = -90, hi = 90; for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (base(m, y)[0] < x) lo = m; else hi = m; } return (lo + hi) / 2; }
    function F(pts) { return pts.map(function (p) { return [fx(p[0], p[1]), p[1]]; }); }
    // ---------- żebra (strona prawa, θ < 0; lewa — odbicie) ----------
    // H — głowa żebra przy kręgosłupie; dalej kąt żebra, linia pachowa tylna, środkowa, przednia; koniec przedni [x, y]; chrząstka do mostka (y) — II–VI
    var H = [0, 22.6, 21.2, 19.8, 18.4, 17.1, 15.8, 14.4, 12.9, 11.4, 9.9, 8.0, 6.2];
    var ANT = { 2: [5.8, 18.0, 19.7], 3: [7.0, 16.2, 18.2], 4: [7.8, 14.3, 16.7], 5: [8.3, 12.3, 15.1], 6: [8.4, 10.6, 13.3], 7: [5.0, 5.8], 8: [7.2, 3.6], 9: [8.8, 1.6], 10: [10.2, -0.4] };
    var LAT = [[-172, 0], [-150, 0.15], [-120, -0.8], [-90, -2.0], [-65, -3.2]];
    function ribLat(k) {   // część boczna i tylna: [θ, y]
      if (k === 11) return [[-172, H[11]], [-150, H[11] - 0.1], [-120, H[11] - 0.8], [-90, H[11] - 2.4], [-72, H[11] - 3.3]];
      if (k === 12) return [[-172, H[12]], [-150, H[12] - 0.2], [-128, H[12] - 0.9], [-114, H[12] - 1.3]];
      return LAT.map(function (q) { return [q[0], H[k] + q[1]]; });
    }
    function ribPath(k) {   // cała kość żebra [θ, y] (bez chrząstki)
      var p = ribLat(k), A = ANT[k];
      if (A) { if (k === 7) p.push([fx(8.6, 9.4), 9.4]); p.push([fx(A[0], A[1]), A[1]]); }
      return p;
    }
    function cartPath(k) {   // chrząstka żebrowa II–VI: od końca przedniego do brzegu mostka
      var A = ANT[k]; if (!A || A[2] == null) return null;
      return [[fx(A[0], A[1]), A[1]], [fx((A[0] + 1.3) / 2, (A[1] + A[2]) / 2 + 0.15), (A[1] + A[2]) / 2 + 0.15], [fx(1.35, A[2]), A[2]]];
    }
    function interp(p, th) { for (var i = 1; i < p.length; i++) if (th <= Math.max(p[i - 1][0], p[i][0]) && th >= Math.min(p[i - 1][0], p[i][0])) { var u = (th - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u; } return p[p.length - 1][1]; }
    function ribY(k, th) { return interp(ribLat(k).concat(k <= 10 && ANT[k] ? [[fx(ANT[k][0], ANT[k][1]), ANT[k][1]]] : []), th); }
    // przestrzeń międzyżebrowa k (między żebrem k i k+1) w punkcie θ (strona prawa)
    function ics(k, th) { return [th, (ribY(k, th) + ribY(k + 1, th)) / 2]; }
    function icsLine(k, th0, th1, n) { var out = []; n = n || 10; for (var i = 0; i <= n; i++) out.push(ics(k, th0 + (th1 - th0) * i / n)); return out; }
    function mirror(p) { return p.map(function (q) { return [-q[0], q[1]]; }); }
    // ---------- punkty orientacyjne ----------
    var STERN = { notch: 21.7, angle: 19.7, xs: 10.0, tip: 8.7 };
    function sternW(y) { return y > STERN.angle ? 1.6 + 0.6 * (y - STERN.angle) / (STERN.notch - STERN.angle) : y > STERN.xs ? 1.2 + 0.4 * (y - STERN.xs) / (STERN.angle - STERN.xs) : 0.35 + 0.85 * (y - STERN.tip) / (STERN.xs - STERN.tip); }
    var LM = {
      notch: [0, STERN.notch], xiph: [0, STERN.tip], umb: [0, -5.5],
      clavR: F([[-1.9, 22.05], [-4.6, 22.55], [-8.0, 22.35], [-11.6, 22.7]]),
      costalR: F(B.LM.costalR),
      // łopatka prawa (zarys), kąt dolny na wysokości ok. Th7, grzebień łopatki do wyrostka barkowego
      scapR: [[-158, 21.3], [-160.5, 18.6], [-155, 15.6], [-146, 14.2], [-136, 15.4], [-124, 17.6], [-113, 19.7], [-118, 21.1], [-140, 21.5], [-158, 21.3]],
      scapSpine: [[-160, 20.1], [-140, 20.7], [-120, 21.4], [-106, 21.9]],
      scapTip: [-146, 14.2],
      // mięsień mostkowo-obojczykowo-sutkowy (lewy; prawy — odbicie): brzeg przedni i tylny, od wyrostka sutkowatego do mostka i obojczyka
      scmAnt: [[112, 30.4], [84, 28.6], [56, 26.6], [34, 24.4], [16, 23.0], [8, 22.3]],
      scmPost: [[124, 30.4], [104, 28.6], [78, 26.6], [56, 24.4], [32, 23.0], [19, 22.4]],
      // linie pachowe po prawej stronie (θ)
      axAnt: -62, axMid: -90, axPost: -118
    };
    LM.clavL = mirror(LM.clavR); LM.costalL = mirror(LM.costalR);
    function ribHeadY(k) { return H[k]; }   // głowa żebra k przy kręgosłupie (poziom Th k; TK — podpis przekroju)
    return { id: 'GAM.trunk', Y0: Y0, Y1: Y1, a: a, f: f, c: c, b: b, at: at, nrm: nrm, fx: fx, F: F, ribPath: ribPath, cartPath: cartPath, ribY: ribY, ribHeadY: ribHeadY,
      ics: ics, icsLine: icsLine, mirror: mirror, STERN: STERN, sternW: sternW, LM: LM, lift: B.lift };
  })();
