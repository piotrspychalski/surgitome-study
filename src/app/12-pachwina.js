  /* ---------- HERNIOLOGIA — PACHWINA (TOOL_EXT.groin): okolica pachwinowa prawa (ANAT.GROIN) w dwóch widokach.
     Lichtenstein — od przodu: skóra z tkanką podskórną (bryła rozcięta w linii cięcia), rozcięgno m. skośnego zewnętrznego (dwa płaty rozdzielone
     wzdłuż włókien; pierścień powierzchowny = stała szczelina między odnogami), m. skośny wewnętrzny (łuk nad powrózkiem), powięź poprzeczna, powrózek
     z nasieniowodem i naczyniami, worek skośny, nerwy, siatka i szwy. TAPP / TEP — od tyłu (model obrócony: przód u góry, stopy w głąb): powierzchnia
     wewnętrzna IS(s, t, odsunięcie) — ściana (t ≥ 0) przechodzi zaokrąglonym zagięciem w dno pachwiny (t < 0); otrzewna z fałdami, wrota przepukliny,
     naczynia nabrzuszne dolne i biodrowe zewnętrzne, nasieniowód, naczynia jądrowe, więzadło Coopera, pasmo biodrowo-łonowe, nerwy trójkąta bólu, siatka.
     Stan z osi czasu m (stateAt). Etykiety w układzie modelu, przeliczane przez macierz grupy. ---------- */
  // kolory warstw, naczyń, nerwów i siatki — ze wspólnego modelu ściany (ANAT.BODY.COL); w pachwinie m. skośny zewnętrzny to rozcięgno, otrzewna od strony jamy
  var GR_COL = Object.assign({}, A.BODY.COL, { eo: '#cbbfa6', per: A.BODY.COL.perLap, floor: '#dcb96a', psoas: '#a8554b', bone: '#efe3c8', bladder: '#e8b4aa', lig: '#f6f2e8',
    cord: '#d98c7a', vas: '#f4f1ea', sac: '#c4d3df', doom: '#e53935', pain: '#fbc02d', hole: '#2a1616', sacD: '#7fa3cc' });
  function makeGroin(d) {
    // op: lich, shou (widok przedni), tapp, tep (od tyłu), anat — slajd anatomii (m < −1): ten sam model od przodu i od środka, bez obrotu;
    // d.typ 'pros' — przepuklina prosta (wrota G.DIR, przyśrodkowo od naczyń nabrzusznych dolnych) zamiast skośnej
    var G = A.GROIN, B = A.BODY, D = G.D, op = d.op, AN = op === 'anat', LAP = op === 'tapp' || op === 'tep', PR = d.typ === 'pros', L = G.L, S0 = G.S[0], S1 = G.S[1];
    var grp = new THREE.Group(), labels = [], V = function () { return new V3(); };
    if (LAP) grp.rotation.set(-Math.PI / 2, Math.PI, 0, 'YXZ');   // (x, y, z) → (−x, z, y): przód ku górze ekranu, stopy w głąb
    grp.updateMatrixWorld(true);
    function mat(col, o) { o = o || {}; var m = track(new THREE.MeshStandardMaterial({ color: o.vc ? '#ffffff' : col, vertexColors: !!o.vc, roughness: o.rough == null ? 0.7 : o.rough, metalness: 0, side: THREE.DoubleSide,
      transparent: true, opacity: o.op == null ? 1 : o.op, depthWrite: o.dw == null ? true : o.dw, emissive: new THREE.Color(o.em || '#000000') })); if (o.map) { m.map = o.map; } return m; }
    // ściana: punkt (s, t) na głębokości dep pod skórą
    var LK = LAP ? 3 : 0;   // widok od tyłu: ściana uniesiona odmą (3 × BODY.lift: ok. 6 cm w pępku, w pachwinie prawie bez zmian)
    function wallP(s, t, dep, out) { var p = G.xy(s, t), q = B.at(p[0], p[1], dep, LK); return (out || V()).copy(q); }
    /* ---------- powierzchnia wewnętrzna IS(s, t, off) = P0 + off·N (liniowa w off); t ≥ R — ściana za powięzią poprzeczną, t ≤ −R — dno (w = −t) ---------- */
    // dno: bocznie dół biodrowy (mięsień biodrowo-lędźwiowy) wznosi się ku tyłowi i ku głowie; przyśrodkowo gałąź górna kości łonowej ku tyłowi, dalej miednica mniejsza
    var RC = 0.45, cornC = {}, UPL = new V3(0, 0.55, -0.85).normalize(), UPM = new V3(0, -0.15, -1).normalize(), DROP = new V3(0, -0.8, -0.35).normalize(), INV = new V3(0, 0.8, 0.6).normalize();
    function corner(s) { var k = s.toFixed(4), c = cornC[k]; if (c) return c; var p = G.xy(s, 0); c = { p: B.at(p[0], p[1], D.tf, 0), n: B.nrm(p[0], p[1], 0).negate() }; cornC[k] = c; return c; }
    var tu = V();
    function floorRaw(s, w, out) {
      var lat = sm((s - 0.32) / 0.3);
      out.copy(corner(s).p).addScaledVector(tu.copy(UPM).lerp(UPL, lat).normalize(), w);
      out.addScaledVector(DROP, 1.9 * sm((w - 1.4) / 2.2) * (1 - sm((s + 0.02) / 0.26)));                    // miednica mniejsza za spojeniem
      var h = 0.24 * Math.exp(-Math.pow((w - 0.6) / 0.45, 2)) * (1 - sm((s - 0.3) / 0.1))                  // gałąź górna kości łonowej
        + 0.5 * Math.exp(-Math.pow((s - 0.7) / 0.15, 2)) * sm(w / 1.4)                                     // mięsień biodrowo-lędźwiowy
        + 0.9 * Math.exp(-Math.pow((s + 0.22) / 0.24, 2) - Math.pow((w - 2.7) / 1.1, 2));                   // pęcherz moczowy
      return out.addScaledVector(INV, h);
    }
    var fa = V(), fb = V(), fc = V(), fd = V();
    function floorN(s, w, out) {
      var e = 0.01; floorRaw(s + e / L, w, fa); floorRaw(s - e / L, w, fb); floorRaw(s, w + e, fc); floorRaw(s, w - e, fd);
      out.copy(fa.sub(fb)).cross(fc.sub(fd)).normalize(); if (out.dot(INV) < 0) out.negate(); return out;
    }
    var t1 = V(), t2 = V(), t3 = V(), n1 = V();
    function ISpair(s, t, P, N) {   // P — punkt (off 0), N — przyrost na jednostkę off
      if (t >= RC) { wallP(s, t, D.tf, P); var p = G.xy(s, t); N.copy(B.nrm(p[0], p[1], LK)).negate(); return; }
      if (t <= -RC) { floorRaw(s, -t, P); floorN(s, -t, N); return; }
      var u = (RC - t) / (2 * RC), c = corner(s), pW = G.xy(s, RC);
      wallP(s, RC, D.tf, t1); var nW = B.nrm(pW[0], pW[1], LK).negate(); floorRaw(s, RC, t2); floorN(s, RC, n1);
      var nC = t3.copy(c.n).add(n1).normalize().multiplyScalar(1.35);
      var a = (1 - u) * (1 - u), b = 2 * u * (1 - u), cc = u * u;
      P.set(0, 0, 0).addScaledVector(t1, a).addScaledVector(c.p, b).addScaledVector(t2, cc);
      N.set(0, 0, 0).addScaledVector(nW, a).addScaledVector(nC, b).addScaledVector(n1, cc);
    }
    var IP = V(), IN = V();
    function IS(s, t, off, out) { ISpair(s, t, IP, IN); return (out || V()).copy(IP).addScaledVector(IN, off); }
    // odległość (w jednostkach) punktu (s, t) od łamanej w układzie (s, t)
    function distPL(s, t, PL) { var best = 1e9; for (var i = 0; i < PL.length - 1; i++) { var ax = PL[i][0] * L, ay = PL[i][1], bx = PL[i + 1][0] * L, by = PL[i + 1][1], px = s * L, py = t;
      var dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))), qx = ax + u * dx - px, qy = ay + u * dy - py, dd = qx * qx + qy * qy; if (dd < best) best = dd; } return Math.sqrt(best); }
    function distP(s, t, p) { return Math.hypot((s - p[0]) * L, t - p[1]); }
    // przepuklina prosta (widok przedni): powięź poprzeczna uwypuklona ku przodowi w trójkącie Hesselbacha — kopuła o promieniu DR, wysokości DH
    var DR = 0.82, DH = 0.6, SAC_AN = '#7fa3cc';
    function dome(s, t, st) { if (!st.dsac) return 0; var r = distP(s, t, G.DIR) / DR; return r >= 1 ? 0 : DH * st.dsac * Math.pow(1 - r * r, 0.6); }
    // struktury na dnie / ścianie od tyłu: [łamana, odsunięcie środka, promień]
    var COVER = [[G.EIA, 0.11, 0.2], [G.EIV, 0.14, 0.25], [G.COOPER, 0.2, 0.1], [G.VAS, 0.12, 0.08], [G.TEST, 0.12, 0.11], [G.IEV, 0.12, 0.12], [G.DCIA, 0.08, 0.06]];
    function cover(s, t) { var c = 0; COVER.forEach(function (q) { var dd = distPL(s, t, q[0]), h = (q[1] + q[2]) * Math.exp(-Math.pow(dd / (q[2] + 0.28), 2)); if (h > c) c = h; }); return c; }
    /* ---------- siatki wierzchołków ---------- */
    function gridGeo(ns, nt, vc, uv) {   // vc — liczba składowych koloru wierzchołków (0, 3 albo 4: z kryciem)
      var nv = (ns + 1) * (nt + 1), g = track(new THREE.BufferGeometry()), idx = [];
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); if (vc) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * vc), vc));
      if (uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2));
      for (var j = 0; j < nt; j++) for (var i = 0; i < ns; i++) { var a = j * (ns + 1) + i, b = a + ns + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      g.setIndex(idx); return g;
    }
    function done(g) { g.attributes.position.needsUpdate = true; if (g.attributes.color) g.attributes.color.needsUpdate = true; if (g.attributes.uv) g.attributes.uv.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }
    // powierzchnia: s ∈ sr, t ∈ tr(s) = [t0, t1]; fn(s, t, u, v, out) → punkt; col(s, t) → kolor (opcjonalnie); aFn(s, t) → krycie wierzchołka
    // (warstwy modelu powłok zanikają ku brzegom pola zamiast kończyć się krawędzią bryły; materiał z vertexColors, kolor z col)
    function surf(ns, nt, sr, tr, m, colFn, uvFn, aFn) {
      var NC = aFn ? 4 : colFn ? 3 : 0, g = gridGeo(ns, nt, NC, !!uvFn), mesh = new THREE.Mesh(g, m); grp.add(mesh);
      var o = { g: g, mesh: mesh, ns: ns, nt: nt, sr: sr, tr: tr, col: colFn, uv: uvFn, P: g.attributes.position.array };
      o.update = function (fn) {
        var P = o.P, C = NC ? g.attributes.color.array : null, U = uvFn ? g.attributes.uv.array : null, k = 0, q = V(), cc = new THREE.Color();
        for (var j = 0; j <= nt; j++) for (var i = 0; i <= ns; i++) {
          var s = sr[0] + (sr[1] - sr[0]) * i / ns, r = tr(s), t = r[0] + (r[1] - r[0]) * j / nt; fn(s, t, i / ns, j / nt, q);
          P[k * 3] = q.x; P[k * 3 + 1] = q.y; P[k * 3 + 2] = q.z;
          if (C) { cc.set(colFn(s, t)); C[k * NC] = cc.r; C[k * NC + 1] = cc.g; C[k * NC + 2] = cc.b; if (aFn) C[k * 4 + 3] = aFn(s, t); }
          if (U) { var w = uvFn(s, t); U[k * 2] = w[0]; U[k * 2 + 1] = w[1]; }
          k++;
        }
        done(g);
      };
      return o;
    }
    // pasek między dwiema łamanymi (ściana rany, brzeg bryły)
    function strip(n, m) { var g = gridGeo(n, 1, false, false), mesh = new THREE.Mesh(g, m); grp.add(mesh); return { g: g, mesh: mesh, n: n, set: function (A0, A1) { var P = g.attributes.position.array; for (var i = 0; i <= n; i++) { P.set([A0[i].x, A0[i].y, A0[i].z], i * 3); P.set([A1[i].x, A1[i].y, A1[i].z], (n + 1 + i) * 3); } done(g); } }; }
    function tubeMesh(m) { var mesh = new THREE.Mesh(track(new THREE.BufferGeometry()), m); grp.add(mesh); return mesh; }
    function setTube(mesh, pts, r, segs, closed) { if (mesh.geometry) mesh.geometry.dispose(); if (!pts || pts.length < 2) { mesh.geometry = track(new THREE.BufferGeometry()); return; } mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, !!closed, 'centripetal'), segs || Math.max(16, pts.length * 6), r, 8, !!closed); }
    // gładka łamana w układzie parametrów → punkty
    function smoothPL(PL, n) { var c = new THREE.CatmullRomCurve3(PL.map(function (p) { return new V3(p[0], p[1], p[2] || 0); }), false, 'centripetal'), out = []; for (var i = 0; i <= n; i++) out.push(c.getPoint(i / n)); return out; }
    function lerpPL(PL, u) { var c = PL._c || (PL._c = new THREE.CatmullRomCurve3(PL.map(function (p) { return new V3(p[0], p[1], p[2] || 0); }), false, 'centripetal')); return c.getPoint(Math.max(0, Math.min(1, u))); }

    /* ---------- stan zabiegu ---------- */
    function stateAt(m) {
      var s = { inc: 0, open: 0, eoInc: 0, eo: 0, crem: 0, lift: 0, sacR: 0, meshIn: 0, tails: 0, sutL: 0, sutU: 0, eoClose: 0, eoSut: 0, skinClose: 0,
        pInc: 0, pOpen: 0, flap: 0, pariet: 0, sac: 1, mesh: 0, tacks: 0, close: 0, pSut: 0, bal: 0, lat: 0, des: 0,
        dsac: 0, front: 1, tfInc: 0, tfOpen: 0, r1: 0, r2: 0, r3: 0, r4: 0, pull: 0, ret: 0 };
      // anatomia: obie przepukliny; front — widok od przodu (warstwy przednie), potem od środka (otrzewna, doły pachwinowe)
      if (AN) { s.dsac = 1; s.front = m < -1.42 ? 1 : 0; return s; }
      if (op === 'shou') {   // Shouldice: dźwigacz jądra wycięty do końca, powięź poprzeczna nacięta i zszyta czterema warstwami
        s.inc = clamp01((m - 0.05) / 0.3); s.open = sm((m - 0.35) / 0.55); s.eoInc = clamp01((m - 1.05) / 0.3); s.eo = sm((m - 1.35) / 0.5);
        s.crem = sm((m - 2.05) / 0.3); s.lift = sm((m - 1.9) / 0.3) * (1 - sm((m - 5.85) / 0.3)); s.sacR = sm((m - 2.45) / 0.5); s.sac = 1 - s.sacR;
        s.tfInc = clamp01((m - 3.05) / 0.35); s.tfOpen = sm((m - 3.4) / 0.5) * (1 - sm((m - 4.05) / 0.85));
        s.r1 = clamp01((m - 4.0) / 0.45); s.r2 = clamp01((m - 4.5) / 0.45); s.r3 = clamp01((m - 5.0) / 0.45); s.r4 = clamp01((m - 5.5) / 0.45); s.pull = sm((m - 5.0) / 0.5);
        s.ret = sm((m - 2.95) / 0.35) * (1 - sm((m - 5.85) / 0.3));   // powrózek odciągnięty dogłowowo na tasiemce — odsłania tylną ścianę
        s.eoClose = sm((m - 6.0) / 0.45); s.eoSut = clamp01((m - 6.45) / 0.25); s.skinClose = sm((m - 6.62) / 0.3);
        s.eo *= 1 - s.eoClose; s.open *= 1 - s.skinClose;
        if (PR) { s.dsac = 1 - sm((m - 3.4) / 0.5); s.sac = 0; }
        return s;
      }
      if (op === 'lich') {
        s.inc = clamp01((m - 0.05) / 0.3); s.open = sm((m - 0.35) / 0.55); s.eoInc = clamp01((m - 1.05) / 0.3); s.eo = sm((m - 1.35) / 0.5);
        s.crem = sm((m - 2.05) / 0.3) * (1 - sm((m - 3.9) / 0.3)); s.lift = sm((m - 1.9) / 0.3) * (1 - sm((m - 3.55) / 0.3)); s.sacR = sm((m - 2.45) / 0.5); s.sac = 1 - s.sacR;
        s.meshIn = sm((m - 3.0) / 0.35); s.tails = sm((m - 3.3) / 0.35); s.sutL = clamp01((m - 3.4) / 0.3); s.sutU = clamp01((m - 3.72) / 0.15);
        s.eoClose = sm((m - 4.0) / 0.45); s.eoSut = clamp01((m - 4.45) / 0.25); s.skinClose = sm((m - 4.62) / 0.3);
        s.eo *= 1 - s.eoClose; s.open *= 1 - s.skinClose;
        s.dSut = PR ? clamp01((m - 2.7) / 0.3) : 0;   // przepuklina prosta: powięź poprzeczna zebrana szwem nad wpukloną przepukliną
      } else {
        s.sac = 1 - sm((m - 2.05) / 0.45); s.pariet = sm((m - 2.45) / 0.45); s.mesh = sm((m - 3.0) / 0.55);
        if (op === 'tapp') { s.pInc = clamp01((m - 0.1) / 0.45); s.pOpen = sm((m - 0.5) / 0.4); s.flap = sm((m - 1.05) / 0.75); s.tacks = sm((m - 3.55) / 0.3); s.close = sm((m - 4.0) / 0.5); s.pSut = clamp01((m - 4.45) / 0.45); }
        else { s.bal = sm((m - 0.1) / 0.85); s.lat = sm((m - 1.05) / 0.8); s.des = sm((m - 4.05) / 0.8); if (PR) s.tacks = sm((m - 3.55) / 0.3); }
      }
      if (PR) { s.dsac = s.sac; s.sac = 0; }   // przepuklina prosta: ten sam przebieg, worek w dole przyśrodkowym
      return s;
    }

    /* =================== WIDOK PRZEDNI (Lichtenstein, Shouldice; anatomia — od przodu) =================== */
    var ant = {}, grp0 = grp, antG = null, lapG = null;
    if (AN) { antG = new THREE.Group(); lapG = new THREE.Group(); grp0.add(antG, lapG); grp = antG; }   // anatomia: warstwy przednie i tylne osobno (widok od przodu / od środka)
    if (!LAP) (function () {
      var TS = G.INC.t, TT = G.TW, TB = -G.TF, NS = 64;
      function bump(s, a, b, p) { if (s <= a || s >= b) return 0; return Math.pow(Math.sin(Math.PI * (s - a) / (b - a)), p || 0.7); }
      var sacC = G.xy(0.17, 0.5);
      function skinDisp(s, t, st, lower, bottom) {   // rozsunięcie rany (w t) i uwypuklenie przepukliny (w głąb, ujemne)
        var g = st.open * 1.5 * bump(s, G.INC.s0, G.INC.s1, 0.4) * (bottom ? 0.5 : 1), dd = lower ? TS - t : t - TS;   // ściany rany skośne (lejek) — widoczne z przodu
        return (lower ? -1 : 1) * g * Math.exp(-dd * dd / 3.2) * (1 - sm((dd - 1.0) / 1.2));   // do brzegu płata rany zanika (styk ze skórą tułowia)
      }
      function tfLineT(s) { return 0.45 + (s - 0.03) * (0.85 - 0.45) / 0.44; }
      function tfW(s, st) { return 0.3 * st.tfOpen * bump(s, 0.03, 0.47, 0.5); }
      function tfGap(s, t, st) { if (!st || !st.tfOpen) return 0; var w = tfW(s, st); return w < 0.02 ? 0 : 1 - sm((Math.abs(t - tfLineT(s)) - w + 0.05) / 0.1); }
      function bulge(s, t, st) { var p = G.xy(s, t), r2 = Math.pow(p[0] - sacC[0], 2) + Math.pow(p[1] - sacC[1], 2); return 0.32 * Math.max(st.sac, st.dsac) * Math.exp(-r2 / 1.1); }
      /* GAM — ogólny model powłok (uwaga autora 2026-12-12: „od cięcia do końca na ogólnym modelu powłok”): tułów ze slajdu „Dostęp” w całości
         (skóra, mięśnie proste, naczynia nabrzuszne, punkty orientacyjne); w okolicy rany skórę rysuje płat rany (rozsuwany w linii cięcia) z płynnym
         przejściem krycia — bez schodków i bez osobnej bryły; tkanka podskórna widoczna tylko w ścianie rany. Warstwy głębsze (rozcięgno, mięśnie,
         powięź poprzeczna) to warstwy tego samego modelu, zanikające ku brzegom pola. */
      var WS0 = -0.3, WS1 = 0.95, WT0 = TS - 2.3, WT1 = TS + 2.3, NW = 24;
      function woundF(s, t) { return sm((s - WS0) / 0.22) * sm((WS1 - s) / 0.22) * sm((t - WT0) / 0.9) * sm((WT1 - t) / 0.9); }
      function torsoA(x, y) { var uu = x / (B.W(y) * 0.985); return 0.74 * sm((1 - Math.abs(uu)) / 0.14) * sm((y - B.Y0) / 1.6) * sm((B.Y1 - y) / 1.6); }
      ant.torso = wallTorso({ res: 2, skinA: function (x, y) { var q = G.st(x, y); return 1 - woundF(q[0], q[1]); } });
      ant.body = ant.torso.grp; grp0.add(ant.body);   // tułów zawsze w grupie głównej (anatomia: widoczny od przodu i od środka)
      // krycie płata rany dopełnia skórę tułowia: 1 − (1 − a·(1 − f))·(1 − g) = a
      // po cięciu skóra wokół rany jaśniejsza (pole operacyjne: widać warstwy pod skórą) — openA(st)
      function patchA(s, t) { var f = woundF(s, t); if (f <= 0) return 0; var p = G.xy(s, t), a = torsoA(p[0], p[1]), a2 = a * (1 - ant.lit * f); return 1 - (1 - a2) / (1 - a * (1 - f)); }
      ant.lit = 0;
      var mRim = mat('#c27d69', { rough: 0.6 }), mSkin = mat('#ffffff', { vc: true, rough: 0.85, dw: false }), mFatE = mat(GR_COL.fat, { rough: 0.85, op: 0.85, dw: false });
      function slab(lower) {
        var tr = lower ? function () { return [WT0, TS]; } : function () { return [TS, WT1]; };
        return { lower: lower, tr: tr, top: surf(NS, 24, [WS0, WS1], tr, mSkin, function () { return GR_COL.skin; }, null, patchA),
          wall: strip(NW, mFatE), rim: tubeMesh(mRim) };
      }
      ant.slabs = [slab(true), slab(false)];
      ant.updSkin = function (st) {
        ant.lit = AN ? 0.92 : 0.35 * Math.max(st.open, st.eo);   // anatomia: skóra nad pachwiną prawie przezroczysta (okno)
        ant.slabs.forEach(function (sl) {
          function pt(s, t, bottom, out) { var dt = skinDisp(s, t, st, sl.lower, bottom), dep = bottom ? D.fat - 0.02 : -bulge(s, t, st); return wallP(s, t + dt, dep, out); }
          sl.top.update(function (s, t, u, v, q) { pt(s, t, false, q); });
          var a = [], b = []; for (var i = 0; i <= NW; i++) { var s = G.INC.s0 + (G.INC.s1 - G.INC.s0) * i / NW; a.push(pt(s, TS, false)); b.push(pt(s, TS, true)); }
          sl.wall.set(a, b); sl.wall.mesh.visible = st.open > 0.01;   // ściana rany: tkanka podskórna od skóry do rozcięgna
          sl.rim.visible = st.open > 0.01; if (sl.rim.visible) setTube(sl.rim, a, 0.045, 48);   // brzeg skóry
        });
      };
      // pole operacyjne: warstwy głębsze zanikają ku brzegom (bocznie, przyśrodkowo i ku górze)
      function fieldA(s, t) { return sm((s + 0.25) / 0.3) * sm((S1 - s) / 0.2) * sm((4.7 - t) / 1.7); }   // przyśrodkowo do guzka łonowego, ku górze do pochewki m. prostego
      // rozcięgno m. skośnego zewnętrznego: płat dolny (do więzadła) i górny; nacięcie wzdłuż linii split, pierścień powierzchowny = szczelina przy guzku
      // rozcięgno: włókna biegną równolegle do więzadła pachwinowego (tekstura pasków wzdłuż s)
      var eoTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); if (g) { g.fillStyle = '#e3dccd'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#b7aa92'; for (var y = 0; y < 64; y += 8) g.fillRect(0, y, 64, 2); }
        var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
      var mEO = mat('#ffffff', { vc: true, rough: 0.5, dw: false, map: eoTex }), eoC = function () { return '#ffffff'; }, eoA = function (s, t) { return 0.9 * fieldA(s, t); }, eoUV = function (s, t) { return [s * L / 2.2, t / 0.55]; };   // rozcięgno półprzezroczyste jak warstwy modelu powłok (ankieta autora 2026-12-11) — przez nie widać powrózek i m. skośny wewnętrzny
      function eoLo(s) { return G.split(Math.max(s, 0.06)) * sm((s + 0.05) / 0.11); }
      function eoGap(s, st) { var inc = st.eoInc > 0 ? bump(s, 0.12, 0.17 + 0.53 * st.eoInc, 0.5) : 0; return { ring: G.ringGap(s) * (1 - 0.5 * st.eoClose), open: st.eo * 1.15 * Math.max(inc, s < 0.2 && st.eoInc > 0 ? bump(s, 0.0, 0.4, 0.6) : 0) }; }
      ant.eoL = surf(48, 10, [0.0, S1], function (s) { return [0, Math.max(0.01, eoLo(s))]; }, mEO, eoC, eoUV, eoA);
      ant.eoU = surf(64, 30, [S0, S1], function (s) { return [eoLo(s), G.TW]; }, mEO, eoC, eoUV, eoA);
      function eoPt(s, t, st, upper, out) {
        var g = eoGap(s, st), lo = eoLo(s), dep = D.fat + 0.01;
        if (upper) { var dd = t - lo, k = Math.exp(-dd * dd / 9); t += (g.ring * 0.6 + g.open * 2.1) * k; dep -= 0.3 * g.open * k; }
        else { var f = lo > 0 ? t / lo : 0; t -= (g.ring * 0.4 + g.open * 0.5) * f; dep += 0.3 * Math.pow(1 - f, 2) + 0.18 * g.open * f; }
        return wallP(s, t, dep, out);
      }
      ant.updEO = function (st) { ant.eoU.update(function (s, t, u, v, q) { eoPt(s, t, st, true, q); }); ant.eoL.update(function (s, t, u, v, q) { eoPt(s, t, st, false, q); }); };
      // więzadło pachwinowe (zawinięty brzeg rozcięgna) i guzek łonowy
      ant.lig = tubeMesh(mat(GR_COL.lig, { rough: 0.4 })); setTube(ant.lig, smoothPL([[0.0, 0.0], [0.5, 0.0], [1.0, 0.0]], 20).map(function (p) { return wallP(p.x, p.y, D.lig); }), 0.15, 40);
      ant.pt = new THREE.Mesh(track(new THREE.SphereGeometry(0.34, 16, 12)), mat(GR_COL.bone, { rough: 0.5 })); ant.pt.position.copy(wallP(-0.01, -0.12, D.lig + 0.2)); grp.add(ant.pt);
      // m. skośny wewnętrzny (łuk) — powierzchnia przednia i pasek wolnego brzegu; przyśrodkowo rozcięgno (ścięgno łączące)
      function ioTop(s) { return D.fat + 0.12 + 0.46 * (1 - sm(s / 0.28)); }
      function ioTh(s) { return 0.14 + 0.32 * sm((s - 0.15) / 0.3); }
      function ioCol(s, t) { var p = G.xy(s, t), apo = Math.abs(p[0]) < B.rectLat(p[1]) - 0.3 || s < 0.13; return apo ? GR_COL.apo : GR_COL.io; }
      ant.io = surf(64, 26, [S0, S1], function (s) { return [G.archIO(s), G.TW]; }, mat('#ffffff', { vc: true, rough: 0.75, dw: false }), ioCol, null, function (s, t) { return 0.78 * fieldA(s, t); });
      ant.ioE = strip(64, mat(GR_COL.io, { rough: 0.8, op: 0.9, dw: false }));   // wolny brzeg łuku: od guzka łonowego do więzadła (IOE_S)
      // powięź poprzeczna (tylna ściana kanału)
      ant.tf = surf(64, 30, [S0, S1], function () { return [0.0, G.TW]; }, mat('#ffffff', { vc: true, rough: 0.8, dw: false }), function (s, t) { return ant.tfCol(s, t); }, null, function (s, t) { return 0.85 * fieldA(s, t) * (1 - tfGap(s, t, ant._st2)); });   // jak warstwy modelu powłok — półprzezroczysta
      // tkanka tłuszczowa przedotrzewnowa za powięzią poprzeczną (tło tylnej ściany kanału)
      ant.pre = surf(48, 24, [S0, S1], function () { return [0.0, G.TW]; }, mat('#ffffff', { vc: true, rough: 0.85, dw: false }), function () { return GR_COL.pre; }, null, function (s, t) { return 0.45 * fieldA(s, t); });
      // powięź poprzeczna: kopuła przepukliny prostej (kolor worka), w Shouldice szczelina nacięcia (krycie) i zakładka płatów
      var cTF = new THREE.Color(GR_COL.tf), cSac = new THREE.Color(AN ? SAC_AN : GR_COL.sacD), cTmp = new THREE.Color();
      ant.updTF = function (st) {
        ant._st2 = st;
        ant.pre.update(function (s, t, u, v, q) { wallP(s, t, D.tf + 0.18 - 0.9 * dome(s, t, st), q); });
        ant.tf.update(function (s, t, u, v, q) { wallP(s, t, D.tf - dome(s, t, st) - tfLift(s, t, st), q); });
      };
      // Shouldice: nacięcie powięzi poprzecznej od guzka łonowego (s 0,03) do pierścienia głębokiego (s 0,47); szczelina między płatami, potem zakładka (lekki wał)
      function tfLift(s, t, st) { var k = Math.max(st.r1 || 0, st.r2 ? 1 : 0); return k ? 0.1 * k * bump(s, 0.03, 0.47, 0.5) * Math.exp(-Math.pow(t - tfLineT(s), 2) / 0.08) : 0; }
      ant.tfCol = function (s, t) { var st = ant._st2, h = st ? dome(s, t, st) / DH : 0; return h > 0 ? cTmp.copy(cTF).lerp(cSac, Math.min(1, 1.6 * h)) : cTF; };
      // worek przepukliny prostej: kopuła (otrzewna w uwypuklonej powięzi poprzecznej) — wyraźny kolor worka, brzeg zanika na szyi worka
      var DS = [G.DIR[0] - DR / L, G.DIR[0] + DR / L];
      ant.dsacM = surf(28, 28, DS, function () { return [G.DIR[1] - DR, G.DIR[1] + DR]; }, mat('#ffffff', { vc: true, rough: 0.45, dw: false, em: '#0a1826' }),
        function () { return AN ? SAC_AN : GR_COL.sacD; }, null, function (s, t) { var r = distP(s, t, G.DIR) / DR; return r >= 1 ? 0 : 0.95 * sm((1 - r) / 0.25); });
      ant.updTF = (function (f) { return function (st) { f(st); ant.dsacM.mesh.visible = st.dsac > 0.02; if (ant.dsacM.mesh.visible) ant.dsacM.update(function (s, t, u, v, q) { wallP(s, t, D.tf - dome(s, t, st) - 0.03, q); }); }; })(ant.updTF);
      ant.updTF({ dsac: 0 });
      // Shouldice (warstwy 3–4): łuk m. skośnego wewnętrznego i poprzecznego (ścięgno łączące) przyszyty tuż nad więzadłem — brzeg łuku ściągnięty w dół
      function pullAmt(s, t, st) { if (!st.pull) return 0; var a = G.archIO(s); return st.pull * Math.max(0, a - 0.42) * sm((s + 0.02) / 0.06) * sm((0.56 - s) / 0.08) * (1 - sm((t - a) / 1.6)); }
      ant.updIO = function (st) {
        ant.io.update(function (s, t, u, v, q) { wallP(s, t - pullAmt(s, t, st), ioTop(s), q); });
        var a = [], b = []; for (var i = 0; i <= 64; i++) { var s = 0.0 + 1.0 * i / 64, t = G.archIO(s), t2 = t - pullAmt(s, t, st); a.push(wallP(s, t2, ioTop(s))); b.push(wallP(s, t2, ioTop(s) + ioTh(s))); } ant.ioE.set(a, b);
      };
      ant.updIO({ pull: 0 });
      // powrózek nasienny (s, t, głębokość) z uniesieniem, nasieniowód i naczynia jądrowe w środku, worek skośny przednio-przyśrodkowo
      var CORD = smoothPL(G.CORD, 60);
      function push(s, t, st) { return 0.75 * dome(s, t, st); }   // przepuklina prosta wypycha powrózek ku przodowi
      function cordAt(st, dt, dd) { return CORD.map(function (p) { var lift = st.lift * 0.38 * bump(p.x, 0.05, 0.5, 0.8) + push(p.x, p.y, st); return wallP(p.x, p.y + (dt || 0) + retT(p.x, st), p.z + (dd || 0) - lift); }); }
      ant.cord = tubeMesh(mat(GR_COL.cord, { rough: 0.7, op: 1 })); ant.vas = tubeMesh(mat(GR_COL.vas, { rough: 0.4 })); ant.ves = tubeMesh(mat(GR_COL.vein, { rough: 0.5 })); ant.art = tubeMesh(mat(GR_COL.art, { rough: 0.5 }));
      ant.sac = tubeMesh(mat(GR_COL.sac, { rough: 0.45, em: '#1c3448' })); ant.sacTip = new THREE.Mesh(track(new THREE.SphereGeometry(1, 16, 12)), ant.sac.material); grp.add(ant.sacTip);
      var SACP = smoothPL([[0.5, 0.92, 1.98], [0.46, 0.95, 1.6], [0.4, 0.96, 1.32], [0.32, 0.85, 1.2], [0.24, 0.72, 1.14], [0.17, 0.62, 1.12]], 40);
      // nerwy: biodrowo-pachwinowy (na powrózku), biodrowo-podbrzuszny (na m. skośnym wewnętrznym)
      ant.nII = tubeMesh(mat(GR_COL.nerve, { rough: 0.5 })); ant.nIH = tubeMesh(mat(GR_COL.nerve, { rough: 0.5 }));
      setTube(ant.nIH, smoothPL([[1.05, 2.95, 1.13], [0.7, 2.7, 1.13], [0.35, 2.45, 1.13], [0.14, 2.28, 1.1], [0.05, 2.16, 0.93]], 40).map(function (p) { return wallP(p.x, p.y, p.z); }), 0.055, 50);
      ant.updCord = function (st) {
        var c = cordAt(st); setTube(ant.cord, c, 0.32, 90);
        setTube(ant.vas, cordAt(st, -0.12, 0.06), 0.075, 90); setTube(ant.art, cordAt(st, 0.06, 0.1), 0.07, 90); setTube(ant.ves, cordAt(st, 0.12, 0.02), 0.085, 90);
        var ii = [wallP(0.76, 1.15, 1.14), wallP(0.62, 1.02, 1.18)].concat(CORD.filter(function (p) { return p.x < 0.47 && p.x > 0.0; }).map(function (p) { var lift = st.lift * 0.38 * bump(p.x, 0.05, 0.5, 0.8) + push(p.x, p.y, st); return wallP(p.x, p.y + 0.06 + retT(p.x, st), p.z - 0.33 - lift); }));
        setTube(ant.nII, ii, 0.05, 70);
        var u1 = Math.max(0.02, 1 - st.sacR), pts = []; for (var i = 0; i <= 30; i++) { var p = SACP[Math.round(i / 30 * u1 * (SACP.length - 1))], lift = st.lift * 0.38 * bump(p.x, 0.05, 0.5, 0.8) + push(p.x, p.y, st); pts.push(wallP(p.x, p.y, p.z - lift)); }
        ant.sac.visible = ant.sacTip.visible = st.sac > 0.03; setTube(ant.sac, pts, 0.22, 50); ant.sacTip.position.copy(pts[pts.length - 1]); ant.sacTip.scale.setScalar(0.22);
      };
      // siatka (Lichtenstein): dwie części — dolna (do szczeliny) i górna; ramiona boczne rozcięte na powrózek i skrzyżowane
      var mMesh = wallMeshMat(), mEdge = wallMeshEdgeMat(), edLo = tubeMesh(mEdge), edHi = tubeMesh(mEdge); var ML = G.MESH_L, RT = G.RING[1];   // siatka wyróżniona (12-powloki) z obramowaniem
      function slitLo(s) { return s < 0.46 ? RT : RT - 0.2 * sm((s - 0.46) / 0.05); }
      function slitHi(s, st) { return s < 0.46 ? RT : RT + 0.2 * sm((s - 0.46) / 0.05) - st.tails * 0.95 * sm((s - 0.56) / 0.1); }
      function meshTop(s, st) { var full = ML.t[1] - 0.6 * sm((s - 0.75) / 0.22); return full - st.tails * (full - 2.1) * sm((s - 0.55) / 0.12); }
      function meshDep(s, t, st, upper) { var a = G.archIO(s), d0 = t < 0.3 ? D.lig + 0.08 + (1.82 - D.lig - 0.08) * sm(t / 0.3) : 1.82; var dd = d0 + (ioTop(s) - 0.05 - d0) * sm((t - (a - 0.25)) / 0.35);
        return dd - 0.7 * (1 - st.meshIn) - (upper && s > 0.55 ? 0.05 * st.tails : 0); }
      function mUV(s, t) { return [s * L / 0.24, t / 0.24]; }   // oczka ok. 3,5 mm
      ant.meshLo = surf(46, 8, [ML.s[0], ML.s[1]], function (s) { return [ML.t[0], slitLo(s)]; }, mMesh, null, mUV);
      ant.meshHi = surf(46, 20, [ML.s[0], ML.s[1]], function (s) { return [slitHi(s, ant._st || stateAt(0)), meshTop(s, ant._st || stateAt(0))]; }, mMesh, null, mUV);
      ant.updMesh = function (st) {
        ant._st = st; var vis = st.meshIn > 0.01; ant.meshLo.mesh.visible = ant.meshHi.mesh.visible = edLo.visible = edHi.visible = vis; mMesh.opacity = mEdge.opacity = st.meshIn; if (!vis) return;
        ant.meshLo.update(function (s, t, u, v, q) { wallP(s, t, meshDep(s, t, st, false), q); }); ant.meshHi.update(function (s, t, u, v, q) { wallP(s, t, meshDep(s, t, st, true), q); });
        // obramowanie bez brzegów stykających się przy szczelinie na powrózek (dolny płat: bez górnego brzegu, górny: bez dolnego)
        var rLo = wallGridRim(ant.meshLo.P, 46, 8), rHi = wallGridRim(ant.meshHi.P, 46, 20);
        wallMeshEdgeSet(edLo, rLo.slice(1 + 46 + 8 + 46).concat(rLo.slice(0, 1 + 46 + 8)), 0.05); wallMeshEdgeSet(edHi, rHi.slice(46).concat(rHi.slice(0, 1)), 0.05);
      };
      // szwy
      var mSut = mat(GR_COL.suture, { rough: 0.5 });
      function zig(s0, s1, tA, tB, depFn, n) { var pts = []; for (var i = 0; i <= n; i++) { var s = s0 + (s1 - s0) * i / n, t = i % 2 ? tB(s) : tA(s); pts.push(wallP(s, t, depFn(s, t))); } return pts; }
      ant.sutL = tubeMesh(mSut); setTube(ant.sutL, zig(-0.12, 0.66, function () { return 0.05; }, function () { return 0.3; }, function (s, t) { return t < 0.1 ? D.lig - 0.06 : 1.72; }, 22), 0.04, 260);
      ant.sutU = new THREE.Group(); grp.add(ant.sutU);
      [[-0.12, 1.4], [0.06, 2.6], [0.24, 3.7], [0.42, 3.95]].forEach(function (p) { var m = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.035, 6, 16)), mSut); m.position.copy(wallP(p[0], p[1], ioTop(p[0]) - 0.04)); m.lookAt(wallP(p[0], p[1], ioTop(p[0]) - 1)); ant.sutU.add(m); });
      ant.sutT = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.035, 6, 16)), mSut); ant.sutT.position.copy(wallP(0.62, 0.12, D.lig - 0.1)); ant.sutT.lookAt(wallP(0.62, 0.12, 0)); grp.add(ant.sutT);
      if (op === 'shou') {
        var mRimT = mat('#c9b48e', { rough: 0.6 });
        ant.tfCut = tubeMesh(mat(A.COL.cut, { rough: 0.5 })); setTube(ant.tfCut, smoothPL([[0.03, tfLineT(0.03)], [0.25, tfLineT(0.25)], [0.47, tfLineT(0.47)]], 30).map(function (p) { return wallP(p.x, p.y, D.tf - 0.04); }), 0.045, 60);
        ant.tfRimL = tubeMesh(mRimT); ant.tfRimU = tubeMesh(mRimT);
        var R1 = zig(0.03, 0.47, function (s) { return tfLineT(s) - 0.08; }, function (s) { return tfLineT(s) + 0.2; }, function () { return D.tf - 0.07; }, 22),
          R2 = zig(0.47, 0.03, function (s) { return tfLineT(s) + 0.04; }, function (s) { return tfLineT(s) - 0.24; }, function () { return D.tf - 0.12; }, 22),
          R3 = zig(0.5, 0.02, function (s) { return G.archIO(s) - 0.55; }, function () { return 0.1; }, function (s, t) { return t < 0.2 ? D.lig - 0.1 : 1.1; }, 22),
          R4 = zig(0.02, 0.5, function (s) { return G.archIO(s) - 0.4; }, function () { return 0.2; }, function (s, t) { return t < 0.3 ? D.lig - 0.16 : 0.95; }, 22);
        ant.shR = [R1, R2, R3, R4].map(function (pts) { var m = tubeMesh(mSut); setTube(m, pts, 0.03, 240); return m; });
        ant.updShou = function (st) {
          ant.tfCut.visible = st.tfInc > 0 && st.tfOpen < 0.15 && st.r1 === 0; ant.tfCut.geometry.setDrawRange(0, Math.round(st.tfInc * 60) * 8 * 6);
          var showR = st.tfOpen > 0.04; ant.tfRimL.visible = ant.tfRimU.visible = showR;
          if (showR) [[ant.tfRimL, -1], [ant.tfRimU, 1]].forEach(function (q) { var pts = []; for (var i = 0; i <= 30; i++) { var s = 0.03 + 0.44 * i / 30; pts.push(wallP(s, tfLineT(s) + q[1] * tfW(s, st), D.tf - 0.02)); } setTube(q[0], pts, 0.04, 40); });
          [st.r1, st.r2, st.r3, st.r4].forEach(function (r, i) { var m = ant.shR[i]; m.visible = r > 0; m.geometry.setDrawRange(0, Math.round(r * 240) * 8 * 6); });
        };
      }
      if (op === 'lich' && PR) { ant.sutD = tubeMesh(mSut); setTube(ant.sutD, zig(G.DIR[0] - 0.1, G.DIR[0] + 0.1, function () { return G.DIR[1] - 0.45; }, function () { return G.DIR[1] + 0.45; }, function () { return D.tf - 0.06; }, 10), 0.035, 120); }
      ant.sutE = tubeMesh(mSut); setTube(ant.sutE, zig(0.17, 0.66, function (s) { return G.split(s) - 0.18; }, function (s) { return G.split(s) + 0.18; }, function () { return D.fat - 0.02; }, 18), 0.04, 220);
      ant.sutS = tubeMesh(mSut); setTube(ant.sutS, zig(G.INC.s0 + 0.01, G.INC.s1 - 0.01, function () { return TS - 0.16; }, function () { return TS + 0.16; }, function () { return -0.02; }, 16), 0.035, 200);
      /* kolejność rysowania warstw półprzezroczystych (bez zapisu głębi) — od najgłębszej: tkanka przedotrzewnowa, powięź poprzeczna, m. skośny wewnętrzny,
         powrózek, nerwy, siatka i szwy, rozcięgno m. skośnego zewnętrznego, tkanka podskórna i ściany rany, skóra (kamera zawsze z przodu) */
      function ro(n, list) { list.forEach(function (o) { (o.mesh || o).renderOrder = n; }); }
      ro(1, [ant.pre]); ro(2, [ant.tf]); ro(2.5, [ant.dsacM]); ro(3, [ant.io, ant.ioE]); ro(4, [ant.cord, ant.vas, ant.ves, ant.art, ant.sac, ant.sacTip, ant.nII, ant.nIH, ant.lig, ant.pt, ant.meshLo, ant.meshHi, edLo, edHi, ant.sutL, ant.sutT, ant.sutE]);
      ant.sutU.children.forEach(function (c) { c.renderOrder = 4; });
      if (ant.shR) ro(4, ant.shR.concat([ant.tfCut, ant.tfRimL, ant.tfRimU])); if (ant.sutD) ro(4, [ant.sutD]);
      ro(5, [ant.eoL, ant.eoU]); ant.slabs.forEach(function (sl) { ro(6, [sl.wall]); ro(7, [sl.top, sl.rim]); }); ro(7, [ant.torso.skin]);
      // linie na skórze: więzadło pachwinowe (przerywana) i planowane cięcie
      var mCut = mat(A.COL.cut, { rough: 0.5 });
      ant.plan = new THREE.Group(); grp.add(ant.plan);
      for (var pi = 0; pi < 8; pi++) { var b0 = G.INC.s0 + (G.INC.s1 - G.INC.s0) * pi / 8, b1 = b0 + 0.035; var sg = tubeMesh(mCut); grp.remove(sg); ant.plan.add(sg); setTube(sg, [wallP(b0, TS, -0.05), wallP(b1, TS, -0.05)], 0.05, 4); }
      ant.incL = tubeMesh(mCut); setTube(ant.incL, smoothPL([[G.INC.s0, TS], [G.INC.s1, TS]], 20).map(function (p) { return wallP(p.x, p.y, -0.04); }), 0.06, 40);
      if (AN) {   // anatomia: naczynia nabrzuszne dolne za powięzią poprzeczną; rozcięgno i powrózek półprzezroczyste (widać worek skośny w powrózku)
        var ievP = smoothPL(G.IEV.filter(function (p) { return p[1] < 4.5; }), 40);
        [[0, 0.09, GR_COL.art], [-0.016, 0.07, GR_COL.vein], [0.016, 0.07, GR_COL.vein]].forEach(function (q) { var tb = tubeMesh(mat(q[2], { rough: 0.5 })); setTube(tb, ievP.map(function (p) { return wallP(p.x + q[0], p.y, D.tf + 0.14); }), q[1], 60); });
        mEO.opacity = 0.28; ant.cord.material.opacity = 0.45; ant.cord.material.depthWrite = false; ant.cord.renderOrder = 5;
        ant.sac.material.color.set(SAC_AN); ant.sac.material.emissive.set('#10263a');   // worki wyraźniejsze niż w zabiegu (oba typy obok siebie)
      }
      ant.eoIncL = tubeMesh(mCut); setTube(ant.eoIncL, smoothPL([[0.17, G.split(0.17)], [0.45, G.split(0.45)], [0.7, G.split(0.7)]], 30).map(function (p) { return wallP(p.x, p.y, D.fat - 0.03); }), 0.05, 50);
    })();

    grp = grp0;

    /* =================== WIDOK OD TYŁU (TAPP, TEP; anatomia — od środka) =================== */
    var lap = {};
    if (AN) grp = lapG;
    if (LAP || AN) (function () {
      var NS = 80, TOPT = G.TWL, BOT = -G.TP, S0 = G.SL[0], S1 = G.SL[1];
      // tło: dno (mięsień, kość, pęcherz, tłuszcz) i powięź poprzeczna od tyłu — jedna powierzchnia IS(off 0)
      function deepCol(s, t) {
        if (t > 0.25) return GR_COL.tf;
        var w = -t, ps = Math.exp(-Math.pow((s - 0.72) / 0.18, 2)), bl = Math.exp(-Math.pow((s + 0.24) / 0.26, 2) - Math.pow((w - 2.9) / 1.3, 2)), bo = Math.exp(-Math.pow((w - 0.6) / 0.5, 2)) * (1 - sm((s - 0.3) / 0.1));
        var c = new THREE.Color(GR_COL.floor); c.lerp(new THREE.Color(GR_COL.psoas), Math.min(1, ps * sm(w / 1.0) * 1.1)); c.lerp(new THREE.Color(GR_COL.bladder), Math.min(1, bl * 1.2)); c.lerp(new THREE.Color(GR_COL.bone), Math.min(1, bo)); return '#' + c.getHexString();
      }
      lap.deep = surf(NS, 110, [S0, S1], function () { return [BOT, TOPT]; }, mat('#ffffff', { vc: true, rough: 0.75, em: '#221a14' }), deepCol);
      lap.deep.update(function (s, t, u, v, q) { IS(s, t, 0, q); });
      // struktury: tętnica i żyła biodrowa zewnętrzna, naczynia nabrzuszne dolne, nasieniowód, naczynia jądrowe, więzadło Coopera z gałęzią kości łonowej, pasmo biodrowo-łonowe, nerwy, corona mortis
      // przebiegi chowają się przy brzegach modelu: u góry za powięź poprzeczną (naczynia nabrzuszne wnikają do pochewki m. prostego), na dnie pod powięź
      function sink(t) { return 0.75 * sm((t - 2.5) / 0.9) + 0.75 * sm(((BOT + 1.8) - t) / 0.8); }   // u góry: naczynia nabrzuszne wnikają do pochewki m. prostego (kresa łukowata, 3–4 cm nad pierścieniem)
      function path(PL, off, n) { return smoothPL(PL, n || 48).filter(function (p) { return p.y <= 3.6 && p.y >= BOT + 0.05; }).map(function (p) { return IS(p.x, p.y, (typeof off === 'function' ? off(p.x, p.y) : off) - sink(p.y)); }); }
      function tubeOn(PL, off, r, col, o) {   // przewód z zaokrąglonymi końcami
        var m = tubeMesh(mat(col, o || { rough: 0.45 })), pts = path(PL, off); setTube(m, pts, r, 80);
        [pts[0], pts[pts.length - 1]].forEach(function (p) { var c = new THREE.Mesh(track(new THREE.SphereGeometry(r, 12, 8)), m.material); c.position.copy(p); grp.add(c); });
        return m; }
      lap.eia = tubeOn(G.EIA, 0.11, 0.2, GR_COL.art); lap.eiv = tubeOn(G.EIV, 0.14, 0.25, GR_COL.vein);   // pod powięzią — częściowo w podłożu
      lap.dcia = tubeOn(G.DCIA, 0.08, 0.06, GR_COL.art);   // okalające biodra głębokie (wspólny model ściany)
      lap.ieA = tubeOn(G.IEV, 0.12, 0.1, GR_COL.art); lap.ieV1 = tubeOn(G.IEV.map(function (p) { return [p[0] - 0.014, p[1]]; }), 0.1, 0.075, GR_COL.vein); lap.ieV2 = tubeOn(G.IEV.map(function (p) { return [p[0] + 0.014, p[1]]; }), 0.1, 0.075, GR_COL.vein);
      lap.ramus = tubeOn(G.COOPER, -0.05, 0.3, GR_COL.bone, { rough: 0.5 }); lap.cooper = tubeOn(G.COOPER, 0.2, 0.1, GR_COL.lig, { rough: 0.3 });
      lap.ipt = tubeOn([[0.03, 0.24], [0.5, 0.22], [1.0, 0.22]], 0.04, 0.08, GR_COL.lig, { rough: 0.35 });
      lap.corona = tubeOn(G.CORONA, 0.12, 0.06, '#6b4fa0');
      lap.lfcn = tubeOn(G.LFCN, 0.05, 0.045, GR_COL.nerve); lap.gfn = tubeOn(G.GFN, 0.05, 0.035, GR_COL.nerve); lap.femn = tubeOn(G.FEMN, -0.04, 0.09, GR_COL.nerve);
      // nasieniowód i naczynia jądrowe: przy pierścieniu głębokim wnikają w ścianę (odsunięcie ujemne); parietalizacja nie zmienia ich położenia
      function cordOff(base) { return function (s, t) { var r = distP(s, t, G.RING); return base - 0.45 * Math.exp(-r * r / 0.08); }; }
      lap.vas = tubeOn(G.VAS, cordOff(0.13), 0.09, GR_COL.vas, { rough: 0.3, em: '#3a3a36' }); lap.test = tubeOn(G.TEST, cordOff(0.12), 0.11, '#a43a4a');
      lap.ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.34, 0.06, 8, 24)), mat('#bfae92', { rough: 0.7 })); lap.ring.position.copy(IS(G.RING[0], G.RING[1], 0.03)); lap.ring.lookAt(IS(G.RING[0], G.RING[1], 1)); grp.add(lap.ring);
      // pierścień głęboki — wrota przepukliny: ciemne zagłębienie w otrzewnej
      var holeTex = (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'); var gr = g && g.createRadialGradient ? g.createRadialGradient(32, 32, 2, 32, 32, 31) : null; if (gr) {
        gr.addColorStop(0, 'rgba(18,6,5,1)'); gr.addColorStop(0.55, 'rgba(40,14,10,0.92)'); gr.addColorStop(1, 'rgba(60,24,18,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); } return new THREE.CanvasTexture(c); })();
      lap.hole = new THREE.Mesh(track(new THREE.CircleGeometry(1, 32)), track(new THREE.MeshBasicMaterial({ map: holeTex, transparent: true, depthWrite: false }))); lap.hole.renderOrder = 6; grp.add(lap.hole);
      lap.dhole = new THREE.Mesh(lap.hole.geometry, track(new THREE.MeshBasicMaterial({ map: holeTex, transparent: true, depthWrite: false, opacity: 0.7 }))); lap.dhole.renderOrder = 6; grp.add(lap.dhole);   // wrota przepukliny prostej (płytsze)   // wrota: ciemne wejście do kanału (miękki brzeg)
      // otrzewna: dwie części rozdzielone linią nacięcia (TAPP), odsunięcie od powierzchni: fałdy, wrota, płat, balon (TEP)
      var tInc = G.tInc, SA = G.TAPP_S[0], SB = G.TAPP_S[1];
      function per0(s, t) { var x = G.xy(s, t)[0], f = Math.max(D.per, cover(s, t) + 0.08);
        f += 0.2 * Math.exp(-Math.pow(distPL(s, t, G.UMBM) / 0.32, 2)) + 0.1 * Math.exp(-Math.pow(distPL(s, t, G.IEV) / 0.3, 2)) + (t > 0 ? 0.12 * Math.exp(-x * x / 0.06) : 0); return f; }
      function perOff(s, t, st, lower) {
        var off = lap.base(s, t), r = distP(s, t, G.RING), near = Math.exp(-r * r / 0.35);
        off -= st.sac * (off - 0.05) * Math.exp(-r * r / 0.28);
        if (st.dsac) { var rd = distP(s, t, G.DIR); off -= st.dsac * (off - 0.08) * Math.exp(-rd * rd / 0.5); }   // wrota przepukliny prostej: szersze, płytsze wgłębienie w dole przyśrodkowym
        var cordNear = Math.exp(-Math.pow(Math.min(distPL(s, t, G.VAS), distPL(s, t, G.TEST)) / 0.75, 2)) * sm((t + 2.8) / 0.4) * (1 - sm((t - 1.0) / 0.3));
        if (op === 'tapp') {
          var span = sm((s + 0.42) / 0.1) * (1 - sm((s - 1.06) / 0.08)), det = sm((t + 2.6) / 0.6);
          if (lower) {
            var e = sm((s - SA + 0.03) / 0.06) * (1 - sm((s - SB) / 0.06)), dt = Math.max(0, tInc(s) - t), hinge = e + (1 - e) * sm(dt / 0.8);
            off += (st.flap * span * det * hinge * (0.3 + 0.25 * sm(t / 1.5)) * (1 - st.sac * near) + st.pariet * 0.4 * cordNear) * (1 - st.close);
            off += st.pOpen * (1 - st.close) * e * 0.25 * Math.exp(-dt * dt / 0.2);
          } else { var e2 = sm((s - SA + 0.03) / 0.06) * (1 - sm((s - SB) / 0.06)); off += st.pOpen * (1 - st.close) * e2 * 0.12 * Math.exp(-Math.pow(t - tInc(s), 2) / 0.2); }
        } else {
          var E1 = Math.exp(-Math.pow((s - 0.12) * L / 3.6, 2) - Math.pow((t - 0.4) / 3.0, 2)), E2 = Math.exp(-Math.pow((s - 0.75) * L / 2.6, 2) - Math.pow((t - 0.7) / 2.6, 2));
          off += ((st.bal * 1.15 * Math.min(1, E1 * 1.6) + st.lat * 1.0 * Math.min(1, E2 * 1.6)) * (1 - st.sac * near * 0.7) + st.pariet * 0.55 * cordNear) * (1 - st.des);
        }
        return off;
      }
      var mPerU = mat(GR_COL.per, { op: 0.78, rough: 0.28, dw: false, em: '#2a1612' }), mPerL = mat(GR_COL.per, { op: 0.78, rough: 0.28, dw: false, em: '#2a1612' });
      lap.perU = surf(NS, 44, [S0, S1], function (s) { return [tInc(s), TOPT]; }, mPerU); lap.perL = surf(NS, 76, [S0, S1], function (s) { return [BOT, tInc(s)]; }, mPerL);
      lap.perU.mesh.renderOrder = lap.perL.mesh.renderOrder = 4;
      // stałe: P0, N i odsunięcie bazowe dla wierzchołków otrzewnej
      function cache(o) { var c = []; for (var j = 0; j <= o.nt; j++) for (var i = 0; i <= o.ns; i++) { var s = o.sr[0] + (o.sr[1] - o.sr[0]) * i / o.ns, r = o.tr(s), t = r[0] + (r[1] - r[0]) * j / o.nt, P = V(), N = V(); ISpair(s, t, P, N); c.push({ s: s, t: t, P: P, N: N, b: per0(s, t) }); } o.c = c; }
      var baseMap = null; lap.base = function (s, t) { return per0(s, t); };
      cache(lap.perU); cache(lap.perL);
      lap.updPer = function (st) {
        [[lap.perU, false], [lap.perL, true]].forEach(function (q) { var o = q[0], P = o.P; lap.base = null;
          o.c.forEach(function (c, k) { lap.base = function () { return c.b; }; var off = perOff(c.s, c.t, st, q[1]); P[k * 3] = c.P.x + c.N.x * off; P[k * 3 + 1] = c.P.y + c.N.y * off; P[k * 3 + 2] = c.P.z + c.N.z * off; });
          done(o.g); });
        mPerU.opacity = 0.78 - (op === 'tep' ? 0.6 * Math.max(st.bal, st.lat) * (1 - st.des) : 0);
        mPerL.opacity = 0.78 - (op === 'tapp' ? 0.68 * st.flap * (1 - st.close) : 0.62 * Math.max(st.bal, st.lat) * (1 - st.des));
        if (op === 'tapp') {   // brzegi nacięcia otrzewnej (płat dolny i górny)
          var showR = st.pOpen > 0.02 && st.flap < 0.6 && st.close < 0.98; lap.rimL.visible = lap.rimU.visible = showR; mRim.opacity = 1 - sm(st.flap / 0.6);
          if (showR) [[lap.perL, lap.perL.nt, lap.rimL], [lap.perU, 0, lap.rimU]].forEach(function (q) { var o = q[0], row = q[1], pts = [];
            for (var i = 0; i <= o.ns; i++) { var c = o.c[row * (o.ns + 1) + i]; if (c.s < SA + 0.01 || c.s > SB - 0.01) continue; var k = (row * (o.ns + 1) + i) * 3; pts.push(new V3(o.P[k], o.P[k + 1], o.P[k + 2])); }
            setTube(q[2], pts, 0.028, 90); });
        }
        var hp = IS(G.RING[0], G.RING[1], 0.3); lap.hole.position.copy(hp); lap.hole.lookAt(IS(G.RING[0], G.RING[1], 2)); lap.hole.scale.setScalar(0.62 * Math.sqrt(Math.max(0, st.sac))); lap.hole.visible = st.sac > 0.04;
        lap.dhole.position.copy(IS(G.DIR[0], G.DIR[1], 0.2)); lap.dhole.lookAt(IS(G.DIR[0], G.DIR[1], 2)); lap.dhole.scale.setScalar(0.8 * Math.sqrt(Math.max(0, st.dsac))); lap.dhole.visible = st.dsac > 0.04;
      };
      var mRim = mat('#caa196', { rough: 0.35 }); lap.rimL = tubeMesh(mRim); lap.rimU = tubeMesh(mRim); lap.rimL.renderOrder = lap.rimU.renderOrder = 5;
      // światło optyki: punktowe w miejscu kamery (jak w laparoskopii — jaśniej w środku pola)
      var scope = new THREE.PointLight('#fff4ea', 1.05, 34, 1); grp.add(scope);   // przy tym widoku światło sceny przygaszone (M.light w przebiegu orbitalnym)
      lap.deep.mesh.onBeforeRender = function (r, sc, cam) { scope.position.copy(grp.worldToLocal(cam.position.clone())); };
      // tło jamy brzusznej: ciemna kula wokół pola (widoczna tylko od środka) — brzegi modelu giną w ciemności jak poza zasięgiem światła optyki
      var cav = new THREE.Mesh(track(new THREE.SphereGeometry(26, 32, 20)), track(new THREE.MeshBasicMaterial({ color: '#24120f', side: THREE.BackSide, depthWrite: false })));
      cav.position.copy(IS(0.45, 1.0, 1.5)); cav.renderOrder = -1; grp.add(cav);   // anatomia: tylko w widoku od środka (grupa lapG)
      // tułów ze slajdu „Dostęp” od środka (ankieta autora 2026-12-11): ta sama ściana uniesiona odmą — mięśnie proste ze smugami, naczynia nabrzuszne,
      // pępek, półprzezroczysta skóra; poza polem pachwiny (tam warstwy tego widoku: otrzewna, powięź, naczynia nabrzuszne dolne)
      if (!AN) { lap.torso = wallTorso({ k: LK, op: 0.85, clip: function (x, y) { var q = G.st(x, y); return q[0] > S0 - 0.03 && q[0] < S1 + 0.03 && q[1] > BOT - 0.15 && q[1] < TOPT + 0.15; } });
        grp.add(lap.torso.grp); }   // anatomia: tułów z widoku przedniego (ant.torso)
      // nacięcie otrzewnej i szew (TAPP)
      var mCut = mat(A.COL.cut, { rough: 0.5 }), mSut = mat(GR_COL.suture, { rough: 0.5 });
      lap.incL = tubeMesh(mCut); setTube(lap.incL, smoothPL([[SA, tInc(SA)], [0.6, tInc(0.6)], [SB, tInc(SB)]], 40).map(function (p) { return IS(p.x, p.y, lap.base ? per0(p.x, p.y) + 0.03 : D.per); }), 0.05, 80);
      lap.sut = tubeMesh(mSut); (function () { var pts = []; for (var i = 0; i <= 26; i++) { var s = SA + (SB - SA) * i / 26, t = tInc(s) + (i % 2 ? 0.1 : -0.1); pts.push(IS(s, t, per0(s, t) + 0.04)); } setTube(lap.sut, pts, 0.03, 300); })();
      // siatka 15 × 10 cm na otworze mięśniowo-łonowym; pinezki (TAPP); strefy bez mocowania (trójkąt zagłady i bólu)
      var MP = G.MESH_P, mMesh = wallMeshMat(), mEdge = wallMeshEdgeMat(), edP = tubeMesh(mEdge);   // siatka wyróżniona (12-powloki) z obramowaniem
      lap.mesh = surf(60, 46, MP.s, function () { return MP.t; }, mMesh, null, function (s, t) { return [s * L / 0.32, t / 0.32]; }); lap.mesh.mesh.renderOrder = edP.renderOrder = 5;   // po otrzewnej (4) — siatka bez zamglenia
      (function () { var c = []; for (var j = 0; j <= 46; j++) for (var i = 0; i <= 60; i++) { var s = MP.s[0] + (MP.s[1] - MP.s[0]) * i / 60, t = MP.t[0] + (MP.t[1] - MP.t[0]) * j / 46, P = V(), N = V(); ISpair(s, t, P, N); c.push({ P: P, N: N, b: Math.max(0.19, cover(s, t) + 0.05) }); } lap.mesh.c = c; })();
      lap.mesh.update(function (s, t, u, v, q) { IS(s, t, 0.2, q); });   // UV
      lap.updMesh = function (st) {
        var vis = st.mesh > 0.01; lap.mesh.mesh.visible = edP.visible = vis; mMesh.opacity = mEdge.opacity = st.mesh; if (!vis) return;
        lap.mesh.mesh.renderOrder = edP.renderOrder = st.close > 0.3 ? 3 : 5;   // po zamknięciu otrzewnej siatka pod nią
        var P = lap.mesh.P; lap.mesh.c.forEach(function (c, k) { var off = c.b + 1.0 * (1 - st.mesh); P[k * 3] = c.P.x + c.N.x * off; P[k * 3 + 1] = c.P.y + c.N.y * off; P[k * 3 + 2] = c.P.z + c.N.z * off; }); done(lap.mesh.g);
        wallMeshEdgeSet(edP, wallGridRim(P, 60, 46), 0.05, true);
      };
      lap.tacks = new THREE.Group(); grp.add(lap.tacks);
      if (op === 'tapp' || PR) G.TACKS.forEach(function (p) { var m = new THREE.Mesh(track(new THREE.TorusGeometry(0.13, 0.04, 6, 16)), mat('#9aa5ae', { rough: 0.3 })), c = Math.max(0.19, cover(p[0], p[1]) + 0.05); m.position.copy(IS(p[0], p[1], c + 0.04)); m.lookAt(IS(p[0], p[1], c + 1)); lap.tacks.add(m); });
      function zone(edgeA, edgeB, col) { var g = surf(10, 16, [0, 1], function () { return [0, 1]; }, mat(col, { op: 0, dw: false, rough: 0.9 }));
        g.update(function (s, t, u, v, q) { var a = lerpPL(edgeA, v), b = lerpPL(edgeB, v); IS(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 0.23, q); }); g.mesh.renderOrder = 6; return g; }
      var vasD = [[0.47, 0.6], [0.41, -0.15], [0.34, -0.95], [0.25, -1.45]], testD = [[0.53, 0.6], [0.54, -0.2], [0.57, -1.0], [0.6, -1.9]];
      lap.doom = zone(vasD, testD, GR_COL.doom);
      lap.pain = zone([[0.56, 0.12], [0.56, -0.3], [0.58, -1.0], [0.61, -1.9]], [[0.98, 0.12], [0.97, -0.3], [0.96, -1.0], [0.95, -1.9]], GR_COL.pain);
      // światło od strony optyki
    })();
    grp = grp0;
    if (!LAP) { var fill = new THREE.DirectionalLight('#ffffff', 0.35); fill.position.copy(wallP(0.3, -3, -6)); grp.add(fill); }

    /* ---------- etykiety ---------- */
    function lab(name, sub, col, kind, fn, when) { var o = { el: mkLabel(name, sub, col, kind), fn: fn, when: when, alpha: 0 }; labels.push(o); return o; }
    var NORM = function (st, m) { return m <= 0.001; };
    function retT(x, st) { return st.ret ? st.ret * 1.0 * (x > 0.05 && x < 0.56 ? Math.pow(Math.sin(Math.PI * (x - 0.05) / 0.51), 0.7) : 0) : 0; }
    function win(a, b) { return function (st, m) { return m > a && m < b; }; }
    if (AN) {   // anatomia: od przodu (m < −1,58), od środka (m > −1,3)
      var FRT = function (st, m) { return m < -1.58; }, INS = function (st, m) { return m > -1.3; };
      lab('Przepuklina skośna', 'pośrednia: przez pierścień głęboki, w powrózku', GR_COL.sac, 'seg', function () { return wallP(0.36, 0.9, 1.05); }, FRT);
      lab('Przepuklina prosta', 'bezpośrednia: trójkąt Hesselbacha', GR_COL.sac, 'seg', function () { return wallP(G.DIR[0], G.DIR[1] + 0.2, D.tf - DH - 0.1); }, FRT);
      lab('Pierścień pachwinowy głęboki', '', '#9b8f78', 'ghost', function () { return wallP(G.RING[0] + 0.05, G.RING[1] + 0.25, D.tf - 0.1); }, FRT);
      lab('Pierścień pachwinowy powierzchowny', '', '#9b8f78', 'ghost', function () { return wallP(0.06, 0.3, D.fat - 0.1); }, FRT);
      lab('Naczynia nabrzuszne dolne', 'za powięzią poprzeczną', GR_COL.art, 'seg', function () { return wallP(0.5, 2.0, D.tf + 0.1); }, FRT);
      lab('Więzadło pachwinowe', '', '#9b8f78', 'ghost', function () { return wallP(0.75, 0.0, D.lig - 0.1); }, FRT);
      lab('Dół pachwinowy boczny', 'wrota przepukliny skośnej', GR_COL.hole, 'seg', function () { return IS(G.RING[0] + 0.04, G.RING[1], 0.1); }, INS);
      lab('Dół pachwinowy przyśrodkowy', 'wrota przepukliny prostej', GR_COL.hole, 'seg', function () { return IS(G.DIR[0], G.DIR[1], 0.12); }, INS);
      lab('Fałd pępkowy boczny', 'naczynia nabrzuszne dolne', GR_COL.art, 'seg', function () { return IS(0.52, 2.3, 0.45); }, INS);
      lab('Fałd pępkowy przyśrodkowy', 'tętnica pępkowa zarośnięta', '#7d8b96', 'ghost', function () { return IS(0.2, 1.9, 0.5); }, INS);
      lab('Nasieniowód', '', '#8f8a80', 'ghost', function () { return IS(0.3, -1.3, 0.22); }, INS);
      lab('Naczynia jądrowe', '', '#a43a4a', 'ghost', function () { return IS(0.6, -2.0, 0.22); }, INS);
    } else if (!LAP) {
      lab('Kolec biodrowy przedni górny', '', '#8a5f50', 'ghost', function () { return wallP(1.0, 0, -0.05); }, NORM);
      lab('Guzek łonowy', '', '#8a5f50', 'ghost', function (st, m) { return m < 0.5 ? wallP(0.0, -0.05, -0.05) : ant.pt.position.clone(); }, function (st, m) { return m <= 0.001 || (m > 1.5 && m < 2.05); });
      lab('Więzadło pachwinowe', 'rzut na skórę', '#5a4a40', 'ghost', function () { return wallP(0.72, 0, -0.04); }, NORM);
      lab('Przepuklina', PR ? 'uwypuklenie nad więzadłem, przyśrodkowo' : 'uwypuklenie nad pierścieniem powierzchownym', GR_COL.sac, 'seg', function () { return wallP(0.17, 0.5, -0.32); }, NORM);
      lab('Cięcie skóry', '5–6 cm, ok. 2 cm nad więzadłem', A.COL.cut, 'cut', function () { return wallP(0.36, G.INC.t, -0.05); }, function (st, m) { return m <= 0.001 || (m > 0.1 && m < 0.4); });
      lab('Rozcięgno m. skośnego zewnętrznego', '', '#9b8f78', 'seg', function (st) { return eoPtL(0.36, 1.9, st); }, win(0.8, 1.35));
      lab('Pierścień pachwinowy powierzchowny', '', '#9b8f78', 'seg', function (st) { return wallP(0.08, 0.36, D.fat - 0.1); }, win(0.8, 1.35));
      lab('Powrózek nasienny', '', GR_COL.cord, 'seg', function (st) { return cordPt(0.25, st, -0.3); }, function (st, m) { return (m > 0.8 && m < 1.35) || (m > 1.6 && m < 2.05); });
      lab('Nacięcie rozcięgna', 'wzdłuż włókien', A.COL.cut, 'cut', function () { return wallP(0.55, G.split(0.55), D.fat - 0.05); }, win(1.05, 1.4));
      lab('Nerw biodrowo-pachwinowy', 'na powrózku', GR_COL.nerve, 'seg', function (st) { return cordPt(0.3, st, -0.36, 0.06); }, win(1.6, 2.05));
      lab('Nerw biodrowo-podbrzuszny', 'na m. skośnym wewnętrznym', GR_COL.nerve, 'seg', function () { return wallP(0.3, 2.42, 1.12); }, win(1.6, 2.05));
      lab('Mięsień skośny wewnętrzny', '', GR_COL.io, 'seg', function () { return wallP(0.46, 1.75, 1.2); }, win(1.6, 2.05));
      lab('Więzadło pachwinowe', 'brzeg zagięty', '#9b8f78', 'seg', function () { return wallP(0.36, 0.0, D.lig - 0.15); }, function (st, m) { return (m > 1.6 && m < 2.05) || (m > 3.75 && m < 4.05); });
      lab('Powięź poprzeczna', 'tylna ściana kanału', '#9b8f78', 'ghost', function () { return wallP(0.3, 1.05, D.tf - 0.05); }, win(1.6, 2.05));
      if (PR) lab('Przepuklina prosta', 'uwypuklona powięź poprzeczna', GR_COL.sacD, 'seg', function () { return wallP(G.DIR[0], G.DIR[1] + 0.25, D.tf - DH); }, win(2.1, op === 'shou' ? 3.6 : 2.6));
      else lab('Worek przepuklinowy skośny', '', GR_COL.sac, 'seg', function (st) { return wallP(0.28, 0.82, 1.0 - st.lift * 0.3); }, win(2.1, 2.5));
      lab('Nasieniowód', '', '#8f8a80', 'seg', function (st) { return cordPt(0.36, st, 0.0, -0.12); }, win(2.35, 3.05));
      lab('Naczynia jądrowe', '', GR_COL.vein, 'ghost', function (st) { return cordPt(0.24, st, 0.0, 0.12); }, win(2.35, 3.05));
      lab('Pierścień głęboki', PR ? 'bez przepukliny skośnej' : 'worek odprowadzony', '#9b8f78', 'seg', function () { return wallP(0.52, 1.02, 1.6); }, win(2.85, 3.05));
      if (op === 'lich') {
        lab('Siatka', 'polipropylenowa, ok. 7 × 15 cm', GR_COL.mesh, 'seg', function (st) { return wallP(0.2, 2.6, ioTopL(0.2) - 0.08); }, win(3.3, 4.05));
        lab('Szew ciągły', 'do więzadła pachwinowego', GR_COL.suture, 'seg', function () { return wallP(0.3, 0.12, D.lig - 0.1); }, win(3.6, 3.9));
        lab('Zakład 2 cm na guzek łonowy', '', GR_COL.mesh, 'ghost', function () { return wallP(0.05, 0.3, 1.5); }, win(3.4, 4.05));
        lab('Skrzyżowane ramiona siatki', 'nowy pierścień głęboki', GR_COL.mesh, 'seg', function () { return wallP(0.56, 1.05, 1.05); }, win(3.65, 4.05));
        lab('Szew rozcięgna', 'nad powrózkiem', GR_COL.suture, 'seg', function () { return wallP(0.45, G.split(0.45), D.fat - 0.05); }, win(4.5, 4.75));
        lab('Szew skóry', '', GR_COL.suture, 'seg', function () { return wallP(0.3, G.INC.t, -0.05); }, function (st, m) { return m > 4.85; });
        if (PR) lab('Szew powięzi poprzecznej', 'zebranie nad przepukliną prostą', GR_COL.suture, 'seg', function () { return wallP(G.DIR[0], G.DIR[1] + 0.4, D.tf - 0.1); }, win(2.75, 3.25));
      } else {   // Shouldice
        var tfL = function (s) { return 0.45 + (s - 0.03) * (0.85 - 0.45) / 0.44; };
        lab('Mięsień dźwigacz jądra', 'wycięty, kikuty podwiązane', GR_COL.cord, 'seg', function (st) { return cordPt(0.32, st, -0.3); }, win(2.1, 2.45));
        lab('Nacięcie powięzi poprzecznej', 'od pierścienia głębokiego do guzka łonowego', A.COL.cut, 'cut', function () { return wallP(0.3, tfL(0.3), D.tf - 0.1); }, win(3.05, 3.45));
        lab('Płat dolny', 'z pasmem biodrowo-łonowym', '#9b8f78', 'seg', function () { return wallP(0.2, tfL(0.2) - 0.45, D.tf - 0.1); }, win(3.5, 4.05));
        lab('Płat górny', '', '#9b8f78', 'seg', function () { return wallP(0.32, tfL(0.32) + 0.5, D.tf - 0.1); }, win(3.5, 4.05));
        lab('Tkanka przedotrzewnowa', '', GR_COL.pre, 'ghost', function () { return wallP(0.26, tfL(0.26), D.tf + 0.12); }, win(3.55, 4.05));
        lab('Warstwa 1', 'płat dolny pod górnym, do pierścienia głębokiego', GR_COL.suture, 'seg', function () { return wallP(0.3, tfL(0.3) + 0.1, D.tf - 0.12); }, win(4.1, 4.55));
        lab('Warstwa 2', 'płat górny do pasma biodrowo-łonowego', GR_COL.suture, 'seg', function () { return wallP(0.2, 0.3, D.tf - 0.2); }, win(4.55, 5.05));
        lab('Warstwa 3', 'ścięgno łączące do więzadła pachwinowego', GR_COL.suture, 'seg', function () { return wallP(0.26, 0.3, 1.0); }, win(5.05, 5.55));
        lab('Warstwa 4', 'powrót bocznie, płycej', GR_COL.suture, 'seg', function () { return wallP(0.34, 0.45, 0.85); }, win(5.55, 6.05));
        lab('Szew rozcięgna', 'nad powrózkiem', GR_COL.suture, 'seg', function () { return wallP(0.45, G.split(0.45), D.fat - 0.05); }, win(6.5, 6.75));
        lab('Szew skóry', '', GR_COL.suture, 'seg', function () { return wallP(0.3, G.INC.t, -0.05); }, function (st, m) { return m > 6.85; });
      }
    } else {
      lab('Fałd pępkowy przyśrodkowy', 'tętnica pępkowa zarośnięta', '#7d8b96', 'ghost', function () { return IS(0.22, 2.2, 0.55); }, function (st, m) { return m < 0.4; });
      lab('Naczynia nabrzuszne dolne', 'fałd pępkowy boczny', GR_COL.art, 'seg', function (st) { return IS(0.46, 2.6, op === 'tapp' && st.flap > 0.5 ? 0.15 : 0.45); }, function (st, m) { return m < 0.4 || (m > 1.6 && m < 2.05); });
      if (PR) {
        lab('Wrota przepukliny prostej', 'dół pachwinowy przyśrodkowy', GR_COL.hole, 'seg', function () { return IS(G.DIR[0], G.DIR[1], 0.12); }, function (st, m) { return m < 0.4; });
        lab('Pierścień głęboki', 'bez przepukliny', '#7d8b96', 'ghost', function () { return IS(G.RING[0] + 0.04, G.RING[1], 0.3); }, NORM);
      } else {
        lab('Wrota przepukliny skośnej', 'dół pachwinowy boczny', GR_COL.hole, 'seg', function () { return IS(G.RING[0] + 0.04, G.RING[1], 0.1); }, function (st, m) { return m < 0.4; });
        lab('Dół pachwinowy przyśrodkowy', 'przepukliny proste', '#7d8b96', 'ghost', function () { return IS(0.33, 0.9, 0.45); }, NORM);
      }
      lab('Naczynia biodrowe zewnętrzne', '', GR_COL.vein, 'ghost', function () { return IS(0.43, -2.0, 0.7); }, function (st, m) { return m < 0.001 || (m > 1.6 && m < 2.05); });
      lab('Pęcherz moczowy', '', '#b07a72', 'ghost', function () { return IS(-0.24, -2.9, 0.4); }, NORM);
      lab('Nacięcie otrzewnej', '3–4 cm nad wrotami', A.COL.cut, 'cut', function () { return IS(0.72, tIncS(0.72), 0.45); }, function (st, m) { return op === 'tapp' && m > 0.15 && m < 1.05; });
      lab('Więzadło Coopera', '', '#9b8f78', 'seg', function () { return IS(0.1, -0.72, 0.3); }, function (st, m) { return m > 1.6 && m < 2.05; });
      lab('Pasmo biodrowo-łonowe', '', '#9b8f78', 'seg', function () { return IS(0.85, 0.22, 0.12); }, function (st, m) { return m > 1.6 && m < 2.05; });
      lab('Trójkąt zagłady', 'naczynia biodrowe zewnętrzne', GR_COL.doom, 'seg', function () { return IS(0.48, -0.9, 0.3); }, function (st, m) { return (m > 1.6 && m < 2.05) || (m > 3.6 && m < 4.05); });
      lab('Trójkąt bólu', 'nerwy', '#c79a00', 'seg', function () { return IS(0.8, -0.9, 0.3); }, function (st, m) { return (m > 1.6 && m < 2.05) || (m > 3.6 && m < 4.05); });
      lab('Corona mortis', 'wariant', '#6b4fa0', 'ghost', function () { return IS(0.21, -1.1, 0.15); }, function (st, m) { return m > 1.6 && m < 2.05; });
      lab('Przestrzeń Retziusa', '', '#7d8b96', 'ghost', function () { return IS(-0.2, 0.6, 0.3); }, function (st, m) { return m > 1.6 && m < 2.05; });
      lab('Przestrzeń Bogrosa', '', '#7d8b96', 'ghost', function () { return IS(0.88, 1.2, 0.3); }, function (st, m) { return m > 1.6 && m < 2.05; });
      lab('Nasieniowód', '', '#8f8a80', 'seg', function () { return IS(0.3, -1.3, 0.22); }, function (st, m) { return m < 0.001 || (m > 2.5 && m < 3.05); });
      lab('Naczynia jądrowe', '', '#a43a4a', 'seg', function () { return IS(0.6, -2.0, 0.22); }, function (st, m) { return m < 0.001 || (m > 2.5 && m < 3.05); });
      if (PR) lab('Wrota przepukliny prostej', 'worek odprowadzony, powięź poprzeczna — pseudoworek', GR_COL.hole, 'seg', function () { return IS(G.DIR[0], G.DIR[1], 0.2); }, function (st, m) { return m > 2.5 && m < 3.05; });
      else lab('Pierścień głęboki', 'worek odprowadzony', '#9b8f78', 'seg', function () { return IS(G.RING[0], G.RING[1] + 0.35, 0.1); }, function (st, m) { return m > 2.5 && m < 3.05; });
      lab('Parietalizacja', 'otrzewna odsunięta od elementów powrózka', '#7d8b96', 'ghost', function () { return IS(0.42, -1.7, 0.9); }, function (st, m) { return m > 2.7 && m < 3.05; });
      lab('Siatka 15 × 10 cm', 'otwór mięśniowo-łonowy pokryty', GR_COL.mesh, 'seg', function () { return IS(0.15, 1.8, 0.2); }, function (st, m) { return m > 3.4 && m < 4.05; });
      if (op === 'tapp' || PR) lab('Mocowanie', PR ? 'duża przepuklina prosta (M3): więzadło Coopera' : 'więzadło Coopera, przyśrodkowo', '#7d8b96', 'seg', function () { return IS(G.TACKS[0][0], G.TACKS[0][1], 0.45); }, function (st, m) { return m > 3.7 && m < 4.05; });
      if (op === 'tapp') lab('Szew otrzewnej', '', GR_COL.suture, 'seg', function () { return IS(0.6, tIncS(0.6), 0.5); }, function (st, m) { return m > 4.6; });
      else lab('Otrzewna na siatce', 'po desuflacji', '#7d8b96', 'seg', function () { return IS(0.55, 1.6, 0.4); }, function (st, m) { return m > 4.6; });
      if (op === 'tep') lab('Przestrzeń przedotrzewnowa', 'otrzewna odsunięta balonem', '#7d8b96', 'seg', function () { return IS(0.2, 1.2, 0.9); }, function (st, m) { return m > 0.6 && m < 1.05; });
    }
    function tIncS(s) { return G.tInc(s); }
    function ioTopL(s) { return D.fat + 0.12 + 0.46 * (1 - sm(s / 0.28)); }
    function eoPtL(s, t, st) { return wallP(s, t, D.fat - 0.05); }
    function cordPt(s, st, dd, dt) { var c = G.CORD, best = c[0], bd = 9; c.forEach(function (p) { var e = Math.abs(p[0] - s); if (e < bd) { bd = e; best = p; } }); var lift = st.lift * 0.38 * (s > 0.05 && s < 0.5 ? Math.pow(Math.sin(Math.PI * (s - 0.05) / 0.45), 0.8) : 0); return wallP(s, best[1] + (dt || 0) + retT(s, st), best[2] + (dd || 0) - lift); }

    /* ---------- aktualizacja ---------- */
    var lastKey = '', tool = { d: d, grp: grp, overlay: false, labels: labels, ph: -1 };
    function camOf(q) { var asp = view.w / view.h, pv = asp < 1, D0 = q.box ? fitDist(asp, q.box) : fitDist(asp); return { t: new V3().fromArray(pv && q.tp ? q.tp : q.t), az: q.az, el: q.el, d: D0 * (pv && q.kp ? q.kp : q.k) }; }
    tool.update = function (m) {
      // slajd „Dostęp” (m ∈ [−1, 0)): sam wspólny model powłok (12-dostep) — scena zabiegu ukryta, światło sceny zwykłe; m < −1 — slajd anatomii (op anat)
      grp.visible = AN ? m < -1.005 && m > -2.01 : m >= -1e-3; if (!AN) M.light = LAP && grp.visible ? LAP_LIGHT : null;
      if (!grp.visible) { labels.forEach(function (Lb) { Lb.alpha = 0; }); tool.ph = -1; return; }
      if (AN) {   // kamera: od przodu, potem obieg bocznie do widoku od środka (kadr „anat”: camP, camIn)
        var frA = FR[S.frame], ph = m < -1.55 ? 0 : 1;
        if (frA && frA.k === 'anat' && ph !== tool.ph) { tool.ph = ph; camTo(camOf(ph ? frA.camIn : frA.camP), ph ? 3.4 : 1.2); }
        M.light = m < -1.42 ? null : LAP_LIGHT;   // od środka: światło sceny przygaszone, pole oświetla światło przy kamerze (jak w widoku laparoskopowym)
      }
      var st = stateAt(m), key = m.toFixed(4);
      if (key !== lastKey) {
        lastKey = key;
        if (!LAP) {
          ant.updSkin(st); ant.updEO(st); ant.updCord(st); ant.updMesh(st); ant._st2 = st; ant.updTF(st);
          ant.incL.visible = st.inc > 0 && st.open < 0.15 && m < 1; ant.incL.geometry.setDrawRange(0, Math.round(st.inc * 40) * 8 * 6);
          ant.plan.visible = !AN && m <= 0.001;
          ant.eoIncL.visible = st.eoInc > 0 && st.eo < 0.15 && m < 2; ant.eoIncL.geometry.setDrawRange(0, Math.round(st.eoInc * 50) * 8 * 6);
          ant.cord.material.opacity = 1 - 0.6 * st.crem; ant.cord.material.depthWrite = st.crem < 0.05;
          [ant.vas, ant.art, ant.ves].forEach(function (t) { t.visible = st.crem > 0.05; });
          ant.sutL.visible = st.sutL > 0; ant.sutL.geometry.setDrawRange(0, Math.round(st.sutL * 260) * 8 * 6);
          ant.sutU.visible = st.sutU > 0.5; ant.sutT.visible = st.sutU > 0.5;
          ant.sutE.visible = st.eoSut > 0; ant.sutE.geometry.setDrawRange(0, Math.round(st.eoSut * 220) * 8 * 6);
          ant.sutS.visible = st.skinClose > 0.85;
          ant._st2 = st; ant.updIO(st); if (ant.updShou) ant.updShou(st);
          if (ant.sutD) { ant.sutD.visible = st.dSut > 0; ant.sutD.geometry.setDrawRange(0, Math.round((st.dSut || 0) * 120) * 8 * 6); }
        }
        if (LAP || AN) {
          lap.updPer(st); lap.updMesh(st);
          lap.incL.visible = op === 'tapp' && st.pInc > 0 && st.pOpen < 0.2; lap.incL.geometry.setDrawRange(0, Math.round(st.pInc * 80) * 8 * 6);
          lap.sut.visible = op === 'tapp' && st.pSut > 0; lap.sut.geometry.setDrawRange(0, Math.round(st.pSut * 300) * 8 * 6);
          lap.tacks.visible = st.tacks > 0.5;
          var zA = (m > 1.55 && m < 2.05) || (m > 3.55 && m < 4.05) ? 0.4 : 0; lap.doom.mesh.material.opacity = lap.pain.mesh.material.opacity = zA; lap.doom.mesh.visible = lap.pain.mesh.visible = zA > 0;
        }
        if (AN) { antG.visible = st.front > 0.5; lapG.visible = !antG.visible; }
      }
      grp.updateMatrixWorld(true);
      labels.forEach(function (Lb) { var p = Lb.fn(st, m); Lb.anchor = p ? grp.localToWorld(p.clone ? p.clone() : p) : null; Lb.alpha = Lb.when(st, m) ? 1 : 0; });
    };
    tool.test = { state: stateAt, IS: IS, wallP: wallP, lap: lap, ant: ant };
    var LAP_LIGHT = [0.42, 0.12, 0.08];   // światło sceny (półkula, kierunkowe, kontra) w widoku laparoskopowym — resztę daje światło optyki
    if (AN) M.groinA = tool; else M.groin = tool;   // anatomia — druga instancja (testy: M.groinA)
    if (LAP) M.light = LAP_LIGHT;
    return tool;
  }
  TOOL_EXT.groin = makeGroin;
