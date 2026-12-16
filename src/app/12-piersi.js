  /* ---------- PIERŚ (TOOL_EXT.breast): pierś prawa, chora na plecach, ramię odwiedzione — model ANAT.BREAST (src/core/16-piersi.js).
     Wszystko we współrzędnych ściany klatki piersiowej (s, y, h) → P(s, y, h). Skóra tułowia — siatka (s, y) z wysokością nad ścianą: mięsień
     piersiowy większy, gruczoł (lub implant, płat, koperta po mastektomii), tkanka podskórna; przezroczystość i barwa w wierzchołkach (rana rośnie
     od linii cięcia, wyspa skórna, pierścień deepitelializowany, wzór Wise’a). Gruczoł — bryła biegunowa (góra: wysokość gruczołu, dół: powięź
     mięśnia), w BCS z lożą (otwór w wierzchołkach + misa loży), preparat z guzem, klipsy. Mięśnie piersiowe i najszerszy grzbietu — wachlarze włókien
     (warstwa głęboka i powierzchowna); zębaty przedni i mięśnie międzyżebrowe — arkusze; żebra, chrząstki, mostek, obojczyk, kość ramienna; żyła
     i tętnica pachowa, splot, nerwy (piersiowy długi, piersiowo-grzbietowy, międzyżebrowo-ramienny, piersiowy przyśrodkowy), węzły I–III i tkanka
     tłuszczowa pachy (blok I–II); naczynia piersiowe wewnętrzne. Rekonstrukcja: implant, macierz, ekspander z zaworem, płat LD (wachlarz
     przenoszony przez pachę), płat DIEP (bryła przekształcana z soczewki podbrzusza w kopułę piersi, szypuła do naczyń piersiowych wewnętrznych).
     Oś m według faz ANAT.BREAST.OPS[op].T. ---------- */
  var BRS_C = { skin: '#dc9f80', areola: '#a8665c', nip: '#9a5850', dermis: '#dc8f86', wound: '#9c3b33', gland: '#f1cd9a', fat: '#efd27a', pec: '#b8544b', pmin: '#a3463f',
    serr: '#bf6358', ld: '#a94e46', ic: '#8c3c37', bone: '#ece2c8', cart: '#cfd8de', art: '#c8332b', vein: '#3a64b8', nerve: '#e2b62a', n1: '#4f9a6a', n2: '#2f86a3', n3: '#7b62b5',
    tum: '#7a3b5c', imp: '#cfe3ec', adm: '#d6be8e', exp: '#9fc5dd', clip: '#c9ced4', sut: '#22305c', blue: '#2346c8', hot: '#2fbf5f', drain: '#dfe7ec', plane: '#ffcf3f', cav: '#c46a5d', rect: '#b65046' };
  function makeBreast(d) {
    var B = A.BREAST, op = d.op, O = B.OPS[op], T = O.T, kind = O.kind, grp = new THREE.Group(), labels = [], C = BRS_C, dyn = [];
    var bcs = kind === 'bcs', mast = kind === 'mast', impK = kind === 'imp', ld = kind === 'ld', diep = kind === 'diep', ensm = kind === 'ensm', sln = kind === 'sln', tad = kind === 'tad', alnd = kind === 'alnd' || !!O.alnd;
    var axOp = sln || tad || kind === 'alnd';
    function ph(k, m) { var t = T[k]; return t ? sm((m - t[0]) / (t[1] - t[0])) : 0; }
    function lin(k, m) { var t = T[k]; return t ? clamp01((m - t[0]) / (t[1] - t[0])) : 0; }
    function past(k, m) { var t = T[k]; return t ? m >= t[1] - 1e-4 : false; }
    function mat(col, o, extra) { var m = track(new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.6, metalness: 0.02, transparent: true, opacity: o == null ? 1 : o }, extra || {}))); return m; }
    function setOp(mt, o) { lvSetOp(mt, o); }
    function V(p) { return new V3(p[0], p[1], p[2]); }
    function PV(s, y, h) { return V(B.P(s, y, h)); }
    function curve(pts) { return new THREE.CatmullRomCurve3(pts.map(function (p) { return p.isVector3 ? p.clone() : V(p); }), false, 'centripetal'); }
    function tube(pts, r, mt, parent, r1, rad) {
      var c = curve(pts), g = track(A.buildTube(c, function (t) { return r1 == null ? r : r + (r1 - r) * t; }, Math.max(10, Math.round(c.getLength() * 5)), rad || 10, true));
      var m = new THREE.Mesh(g, mt); (parent || grp).add(m); return { mesh: m, curve: c };
    }
    // rura przebudowywana (szypuły, dreny, nici)
    function dtube(mt, parent) { var m = new THREE.Mesh(new THREE.BufferGeometry(), mt); (parent || grp).add(m); dyn.push(m); m.userData.key = ''; return m; }
    function setTube(m, pts, r, key) { if (m.userData.key === key) return; m.userData.key = key; m.geometry.dispose(); var c = curve(pts); m.geometry = A.buildTube(c, function () { return r; }, Math.max(8, Math.round(c.getLength() * 4)), 8, true); m.userData.curve = c; }
    track({ dispose: function () { dyn.forEach(function (x) { x.geometry.dispose(); }); } });
    function lab(text, sub, col, kind2) { var L = { el: mkLabel(text, sub || '', col, kind2 || 'seg'), anchor: null, alpha: 0 }; labels.push(L); return L; }
    function put(L, p, on) { if (!L) return; L.anchor = p || L.anchor || new V3(); L.alpha = on && p ? 1 : 0; }
    var mClip = mat(C.clip, 1, { metalness: 0.7, roughness: 0.3 }), mSut = mat(C.sut, 1), mScar = mat('#7d4a42', 1), mCut = mat(A.COL.cut, 1, { emissive: A.COL.cut, emissiveIntensity: 0.25 });
    function smallBox(w, h, dd, mt, parent) { var b = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, dd)), mt); (parent || grp).add(b); return b; }
    function sphere(r, mt, parent, seg) { var b = new THREE.Mesh(track(new THREE.SphereGeometry(r, seg || 18, Math.round((seg || 18) * 0.7))), mt); (parent || grp).add(b); return b; }

    /* ================= siatka (s, y) na walcu ściany ================= */
    function sheet(o) {
      var ns = Math.max(2, Math.round((o.s1 - o.s0) / o.ds)), ny = Math.max(2, Math.round((o.y1 - o.y0) / o.dy)), nv = (ns + 1) * (ny + 1);
      var FX = new Float32Array(ns + 1), FZ = new Float32Array(ns + 1), NX = new Float32Array(ns + 1), NZ = new Float32Array(ns + 1), SS = new Float32Array(nv), YY = new Float32Array(nv), idx = [];
      for (var i = 0; i <= ns; i++) { var s = o.s0 + (o.s1 - o.s0) * i / ns, p = B.P(s, 0, 0), n = B.N(s); FX[i] = p[0]; FZ[i] = p[2]; NX[i] = n[0]; NZ[i] = n[2]; }
      for (var j = 0; j <= ny; j++) for (i = 0; i <= ns; i++) { var k = j * (ns + 1) + i; SS[k] = o.s0 + (o.s1 - o.s0) * i / ns; YY[k] = o.y0 + (o.y1 - o.y0) * j / ny; }
      for (j = 0; j < ny; j++) for (i = 0; i < ns; i++) { var a = j * (ns + 1) + i, b = a + ns + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      var g = track(new THREE.BufferGeometry()); g.setIndex(idx);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 4), 4));
      var mt = o.mt || mat('#ffffff', o.op == null ? 1 : o.op, { vertexColors: true, side: THREE.DoubleSide, depthWrite: !!o.dw, roughness: o.rough || 0.8 }), mesh = new THREE.Mesh(g, mt);
      if (o.ro) mesh.renderOrder = o.ro; (o.parent || grp).add(mesh);
      var out = [1, 1, 1, 1];
      return { g: g, mesh: mesh, mt: mt, S: SS, Y: YY, n: nv, key: '',
        upd: function (key, hF, cF) {
          if (this.key === key) return; this.key = key;
          var P0 = g.attributes.position.array, C0 = g.attributes.color.array;
          for (var q = 0; q < nv; q++) {
            var ii = q % (ns + 1), s0 = SS[q], y0 = YY[q], h = hF(s0, y0, q);
            if (o.sMap) { var pw = B.P(o.sMap(s0, y0), y0, h); P0[q * 3] = pw[0]; P0[q * 3 + 2] = pw[2]; } else { P0[q * 3] = FX[ii] + NX[ii] * h; P0[q * 3 + 2] = FZ[ii] + NZ[ii] * h; }
            P0[q * 3 + 1] = y0;
            if (o.mF && y0 > 13.5) { var pm = o.mF([P0[q * 3], y0, P0[q * 3 + 2]]); P0[q * 3] = pm[0]; P0[q * 3 + 2] = pm[2]; }
            cF(s0, y0, q, out); C0[q * 4] = out[0]; C0[q * 4 + 1] = out[1]; C0[q * 4 + 2] = out[2]; C0[q * 4 + 3] = out[3];
          }
          g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
        } };
    }
    /* ================= bryła biegunowa (gruczoł, tkanka pachy, implant, płaty) ================= */
    function slab(o) {
      var na = o.na || 64, nr = o.nr || 22, nT = (nr + 1) * na, top = !!o.topOnly, nv = top ? nT : nT * 2, idx = [];
      for (var i = 0; i < nr; i++) for (var j = 0; j < na; j++) { var a = i * na + j, b = i * na + (j + 1) % na, c = (i + 1) * na + j, e = (i + 1) * na + (j + 1) % na; idx.push(a, c, b, b, c, e); if (!top) idx.push(nT + a, nT + b, nT + c, nT + b, nT + e, nT + c); }
      if (!top) for (j = 0; j < na; j++) { var t0 = nr * na + j, t1 = nr * na + (j + 1) % na; idx.push(t0, nT + t0, t1, t1, nT + t0, nT + t1); }
      var g = track(new THREE.BufferGeometry()); g.setIndex(idx);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 4), 4));
      var mt = o.mt || mat('#ffffff', o.op == null ? 1 : o.op, { vertexColors: true, side: THREE.DoubleSide, roughness: o.rough || 0.6 }), mesh = new THREE.Mesh(g, mt);
      if (o.ro) mesh.renderOrder = o.ro; (o.parent || grp).add(mesh);
      var out = [1, 1, 1, 1], tmpA = [0, 0, 0], tmpB = [0, 0, 0];
      // f(rho, ang, isTop) → [s, y, h] lub pos(rho, ang, isTop, out3) → kartezjańsko; col(s, y, rho, ang, isTop, out4)
      return { g: g, mesh: mesh, mt: mt, na: na, nr: nr, key: '',
        upd: function (key, pos, col) {
          if (this.key === key) return; this.key = key;
          var P0 = g.attributes.position.array, C0 = g.attributes.color.array;
          for (var side = 0; side < (top ? 1 : 2); side++) for (var ii = 0; ii <= nr; ii++) for (var jj = 0; jj < na; jj++) {
            var q = side * nT + ii * na + jj, rho = ii / nr, ang = 2 * Math.PI * jj / na, r = pos(rho, ang, side === 0, tmpA);
            P0[q * 3] = r[0]; P0[q * 3 + 1] = r[1]; P0[q * 3 + 2] = r[2];
            col(rho, ang, side === 0, out); C0[q * 4] = out[0]; C0[q * 4 + 1] = out[1]; C0[q * 4 + 2] = out[2]; C0[q * 4 + 3] = out[3];
          }
          g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
        } };
    }
    /* ================= wachlarz mięśnia: włókno (t, u) → warstwa głęboka i powierzchowna ================= */
    function fan(o) {
      var nt = o.nt || 24, nu = o.nu || 30, nl = (nt + 1) * (nu + 1), nv = nl * 2, idx = [];
      function q(l, i, j) { return l * nl + i * (nu + 1) + j; }
      for (var i = 0; i < nt; i++) for (var j = 0; j < nu; j++) { idx.push(q(1, i, j), q(1, i + 1, j), q(1, i, j + 1), q(1, i, j + 1), q(1, i + 1, j), q(1, i + 1, j + 1)); idx.push(q(0, i, j), q(0, i, j + 1), q(0, i + 1, j), q(0, i, j + 1), q(0, i + 1, j + 1), q(0, i + 1, j)); }
      for (i = 0; i < nt; i++) [0, nu].forEach(function (j0) { idx.push(q(0, i, j0), q(0, i + 1, j0), q(1, i, j0), q(1, i, j0), q(0, i + 1, j0), q(1, i + 1, j0)); });
      for (j = 0; j < nu; j++) [0, nt].forEach(function (i0) { idx.push(q(0, i0, j), q(1, i0, j), q(0, i0, j + 1), q(0, i0, j + 1), q(1, i0, j), q(1, i0, j + 1)); });
      var g = track(new THREE.BufferGeometry()); g.setIndex(idx);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 4), 4));
      var mt = mat('#ffffff', o.op == null ? 1 : o.op, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.62 }), mesh = new THREE.Mesh(g, mt); (o.parent || grp).add(mesh);
      var col = new THREE.Color(o.col), dk = col.clone().multiplyScalar(0.82), tmp = new THREE.Color(), D3 = [0, 0, 0], U3 = [0, 0, 0];
      return { g: g, mesh: mesh, mt: mt, nt: nt, nu: nu, key: '',
        // fib(t, u, deep3, top3) zapisuje punkty kartezjańskie; alpha(t, u) — przezroczystość (okno)
        upd: function (key, fib, alpha) {
          if (this.key === key) return; this.key = key;
          var P0 = g.attributes.position.array, C0 = g.attributes.color.array;
          for (var i2 = 0; i2 <= nt; i2++) for (var j2 = 0; j2 <= nu; j2++) {
            var t = i2 / nt, u = j2 / nu; fib(t, u, D3, U3);
            var a = alpha ? alpha(t, u) : 1, stripe = 0.5 + 0.5 * Math.sin(t * nt * 1.7);
            tmp.copy(col).lerp(dk, 0.35 * stripe);
            [D3, U3].forEach(function (Pp, l) { var k = q(l, i2, j2); P0[k * 3] = Pp[0]; P0[k * 3 + 1] = Pp[1]; P0[k * 3 + 2] = Pp[2]; C0[k * 4] = tmp.r; C0[k * 4 + 1] = tmp.g; C0[k * 4 + 2] = tmp.b; C0[k * 4 + 3] = a; });
          }
          g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
        },
        pt: function (fib, t, u, topL) { fib(t, u, D3, U3); return V(topL ? U3 : D3); } };
    }
    function bez(a, c, b, f, out) { var f1 = 1 - f; for (var i = 0; i < 3; i++) out[i] = f1 * f1 * a[i] + 2 * f * f1 * c[i] + f * f * b[i]; return out; }

    /* ================= ściana klatki piersiowej: żebra, chrząstki, mostek, mięśnie międzyżebrowe, obojczyk ================= */
    var LOWY = diep ? -44 : ld ? -22 : -15, S0 = ld ? -46 : -34, mBone = mat(C.bone, 1, { roughness: 0.5 }), mCart = mat(C.cart, 1, { roughness: 0.4 });
    var ribG = new THREE.Group(), mBoneLow = mat(C.bone, 0.35, { roughness: 0.5, depthWrite: false }); grp.add(ribG);
    for (var k = 1; k <= B.RIB.n; k++) {
      var cc = -B.RIB.cc[k], s0 = -B.RIB.s0[k], s1 = ld ? -44 : B.RIB.s1, bp = [], cp = [];
      for (var q = 0; q <= 24; q++) { var sb = cc + (s1 - cc) * q / 24; bp.push(B.P(sb, B.ribY(k, sb), -0.5)); }
      tube(bp, 0.48, k >= 8 && !diep ? mBoneLow : mBone, ribG);
      if (s0 > cc) { for (q = 0; q <= 8; q++) { var sc = s0 + (cc - s0) * q / 8; cp.push(B.P(sc, B.ribY(k, sc), -0.5)); } tube(cp, 0.42, mCart, ribG); }
    }
    var ic = sheet({ s0: S0 + 1, s1: -1.6, y0: LOWY + 1, y1: 13.4, ds: MOBILE ? 0.9 : 0.6, dy: MOBILE ? 0.9 : 0.6, op: 1, dw: true, rough: 0.7 });
    var stern = sheet({ s0: -1.75, s1: 1.75, y0: -6.2, y1: 13.3, ds: 0.5, dy: 0.6, op: 1, dw: true, rough: 0.5 });
    var icCol = new THREE.Color(C.ic), boneCol = new THREE.Color(C.bone), icWin = null;   // okno III przestrzeni międzyżebrowej (DIEP)
    function icUpd(win) {
      ic.upd('ic' + (win || 0).toFixed(2), function () { return -0.32; }, function (s, y, q2, o) {
        var a = 1; if (win > 0.001 && Math.abs(s + 3.2) < 2.0 * win + 0.01 && y > 2.75 && y < 4.5) a = 0;
        if (y < -15 && s > -9) a = 0;   // poniżej łuku żebrowego (podbrzusze): ściana brzucha w mięśniu prostym
        if (!diep) a *= sm((y + 13.5) / 3); a *= 1 - sm((y - 12.6) / 0.8);
        o[0] = icCol.r; o[1] = icCol.g; o[2] = icCol.b; o[3] = a;
      });
    }
    icUpd(0);
    stern.upd('st', function (s, y) { return 0.05 + 0.15 * Math.cos(s / 1.75 * 1.4); }, function (s, y, q2, o) { o[0] = boneCol.r; o[1] = boneCol.g; o[2] = boneCol.b; o[3] = 1; });
    tube(B.PATH.clav, 0.55, mBone);
    var lowW = sheet({ s0: -17, s1: -1.7, y0: diep ? -16 : LOWY + 1, y1: -2.5, ds: 0.6, dy: 0.6, dw: true, rough: 0.65 }), lowC = new THREE.Color('#a95a50'), lowA = new THREE.Color('#c9a99a');
    lowW.upd('lw', function (s, y) { return 0.3; }, function (s, y, q2, o) { var c0 = lowC.clone().lerp(lowA, sm((s + 6) / 3)); o[0] = c0.r; o[1] = c0.g; o[2] = c0.b; o[3] = (1 - sm((y + 4.2) / 1.6)) * sm((s + 17) / 2) * (1 - sm((s + 3.6) / 1.8)) * (diep ? 1 - sm((-y - 13) / 2) : sm((y + 12.5) / 3.5)); });
    // kość ramienna i ramię (skóra półprzezroczysta)
    var mHum = mat(C.bone, 1, { roughness: 0.5 }); tube([B.ARM.head, [-25, 13.3, -7.0], [-38, 13.2, -6.1], [-48, 13.2, -5.4]], 1.05, mHum);
    sphere(2.2, mHum).position.fromArray(B.ARM.head);

    /* ================= mięśnie ================= */
    var PMAJ = B.PMAJ, pmI = [B.toSYH(PMAJ.i0), B.toSYH(PMAJ.i1)];
    // mięsień piersiowy mniejszy: pole wysokości (warstwa powierzchowna) — pod nim poziom II, nad nim mięsień piersiowy większy
    var PMN = B.PMIN, pmC = B.toSYH(B.PATH.coracoid), pminRet = 0;
    function pminFib(t, u, D3, U3) {
      var ot = t * 2, i0 = Math.min(1, Math.floor(ot)), f = ot - i0, os = PMN.o[i0][0] + (PMN.o[i0 + 1][0] - PMN.o[i0][0]) * f, oy = PMN.o[i0][1] + (PMN.o[i0 + 1][1] - PMN.o[i0][1]) * f;
      var w = 1 - u * 0.85, cs = pmC[0] + (t - 0.5) * 0.9 * (1 - u), s = os + (cs - os) * u, y = oy + (pmC[1] - oy) * u + 0 * w, hd = 0.08 + (pmC[2] - 0.5) * Math.pow(u, 1.6);
      s += pminRet * 2.4 * sm(u / 0.7) * (1 - 0.6 * u); hd += pminRet * 1.4 * Math.sin(Math.PI * Math.min(1, u * 1.1));
      var th = PMN.th * (1 - 0.55 * u), a = B.P(s, y, hd), b = B.P(s, y, hd + th); D3[0] = a[0]; D3[1] = a[1]; D3[2] = a[2]; U3[0] = b[0]; U3[1] = b[1]; U3[2] = b[2];
    }
    function pminTop(s, y) {   // przybliżenie: wysokość górnej warstwy mięśnia piersiowego mniejszego (0 poza nim)
      var o = PMN.o[1], dx = pmC[0] - o[0], dy = pmC[1] - o[1], L2 = dx * dx + dy * dy, u = ((s - o[0]) * dx + (y - o[1]) * dy) / L2;
      if (u < -0.15 || u > 1.02) return 0;
      var uc = Math.max(0, Math.min(1, u)), px = o[0] + dx * uc - s, py = o[1] + dy * uc - y, w = Math.hypot(px, py), half = 2.2 * (1 - uc * 0.75) + 0.25;
      if (w > half) return 0; return (0.08 + (pmC[2] - 0.5) * Math.pow(uc, 1.6) + PMN.th * (1 - 0.55 * uc) + pminRet * 1.4) * (1 - sm((w - half * 0.7) / (half * 0.3)));
    }
    var pmin = fan({ nt: 10, nu: 18, col: C.pmin, op: 0.95 });
    // mięsień piersiowy większy
    var pec = { lift: 0, rel: 0, imp: 0, win: 0, impTop: null };
    function pmajFib(t, u, D3, U3) {
      var ot = PMAJ.ot, i0 = 0; while (i0 < ot.length - 2 && t > ot[i0 + 1]) i0++;
      var f = (t - ot[i0]) / (ot[i0 + 1] - ot[i0]), os = PMAJ.o[i0][0] + (PMAJ.o[i0 + 1][0] - PMAJ.o[i0][0]) * f, oy = PMAJ.o[i0][1] + (PMAJ.o[i0 + 1][1] - PMAJ.o[i0][1]) * f;
      var is = pmI[0][0] + (pmI[1][0] - pmI[0][0]) * t, iy = pmI[0][1] + (pmI[1][1] - pmI[0][1]) * t, ih = pmI[0][2] + (pmI[1][2] - pmI[0][2]) * t;
      // przecięcie dolnych przyczepów (dual-plane): początek włókien t > 0,7 przesuwa się wzdłuż włókna ku przyczepowi końcowemu
      var rel = pec.rel * sm((t - 0.66) / 0.2) * 0.36, uu = rel + (1 - rel) * u;
      var s = os + (is - os) * uu, y = oy + (iy - oy) * uu;
      var leave = sm((-s - 14.2) / (-is - 14.2 + 1e-3)), hd = 0.06 + (ih - 0.06) * leave * leave;
      hd = Math.max(hd, pminTop(s, y) + 0.1);
      if (pec.impTop && pec.imp > 0) { var it = pec.impTop(s, y); if (it > 0) hd = Math.max(hd, hd + (it + 0.12 - hd) * pec.imp * sm((y - (-2.2)) / 1.5 + 0.5 * pec.rel)); }
      hd += pec.lift * 2.2 * sm((t - 0.45) / 0.4) * Math.sin(Math.PI * Math.min(1, uu * 1.05)) * (1 - pec.imp);
      var th = PMAJ.th * (1 - 0.65 * sm((u - 0.6) / 0.4)), a = B.P(s, y, hd), b = B.P(s, y, hd + th);
      D3[0] = a[0]; D3[1] = a[1]; D3[2] = a[2]; U3[0] = b[0]; U3[1] = b[1]; U3[2] = b[2];
    }
    var pmaj = fan({ nt: 26, nu: 34, col: C.pec, op: 1 });
    function pmajAlpha(t, u) { if (pec.win <= 0.001) return 1; var Pp = [0, 0, 0], Q = [0, 0, 0]; pmajFib(t, u, Pp, Q); var syh = B.toSYH(Pp); return Math.abs(syh[0] + 3.2) < 2.2 * pec.win && Math.abs(syh[1] - 3.6) < 2.0 * pec.win ? 0 : 1; }
    function pecUpd() { pmaj.upd('pm' + [pec.lift, pec.rel, pec.imp, pec.win].map(function (x) { return x.toFixed(3); }).join(), pmajFib, pec.win > 0.001 ? pmajAlpha : null); }
    // mięsień zębaty przedni: arkusz na bocznej ścianie, zęby na żebrach I–VIII
    var SE = B.SERR, serr = sheet({ s0: -34, s1: SE.s0 - 1.6, y0: SE.y0, y1: SE.y1, ds: MOBILE ? 0.7 : 0.5, dy: MOBILE ? 0.6 : 0.4, dw: true, rough: 0.65 }), seCol = new THREE.Color(C.serr), seDk = seCol.clone().multiplyScalar(0.8);
    function serrFront(y) { for (var kk = 1; kk <= 8; kk++) { var yr = B.ribY(kk, -16), dd = Math.abs(y - yr); if (dd < 1.25) return SE.s0 + 1.4 * (1 - dd / 1.25) - 1.6; } return SE.s0 - 1.6 - 0.4; }
    serr.upd('se', function () { return 0.48; }, function (s, y, q2, o) {
      var a = s > serrFront(y) ? 0 : 1, stp = 0.5 + 0.5 * Math.cos(y * 2.3); o[0] = seCol.r + (seDk.r - seCol.r) * stp * 0.4; o[1] = seCol.g + (seDk.g - seCol.g) * stp * 0.4; o[2] = seCol.b + (seDk.b - seCol.b) * stp * 0.4; o[3] = a;
      if (y > 12.2) o[3] *= 1 - sm((y - 12.2) / 0.8);
    });
    // mięsień najszerszy grzbietu (w wariancie LD — płat przenoszony)
    var LDd = B.LD, ldI = [B.toSYH(LDd.i0), B.toSYH(LDd.i1)], ldS = { lift: 0, tr: 0, inset: 0 };
    var CH_C = B.BR.c, ldTi = 0.62, ldUi = 0.3;   // (t, u) środka wyspy skórnej płata
    function ldBack(t, u, D3, U3) {
      var ot = t * 3, i0 = Math.min(2, Math.floor(ot)), f = ot - i0, os = LDd.o[i0][0] + (LDd.o[i0 + 1][0] - LDd.o[i0][0]) * f, oy = LDd.o[i0][1] + (LDd.o[i0 + 1][1] - LDd.o[i0][1]) * f;
      var is = ldI[0][0] + (ldI[1][0] - ldI[0][0]) * t, iy = ldI[0][1] + (ldI[1][1] - ldI[0][1]) * t, ih = ldI[0][2] + (ldI[1][2] - ldI[0][2]) * t;
      var uu = Math.pow(u, 1.15), s = os + (is - os) * uu, y = oy + (iy - oy) * uu, hd = 0.62 + (ih - 0.62) * Math.pow(sm((uu - 0.55) / 0.45), 1.3);
      hd += ldS.lift * 1.8 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - sm((u - 0.8) / 0.2));
      var th = LDd.th * (1 - 0.7 * sm((u - 0.7) / 0.3)), a = B.P(s, y, hd), b = B.P(s, y, hd + th);
      D3[0] = a[0]; D3[1] = a[1]; D3[2] = a[2]; U3[0] = b[0]; U3[1] = b[1]; U3[2] = b[2];
    }
    var impShape = null;   // implant pod płatem LD (wysokość nad mięśniem piersiowym większym)
    function ldChest(t, u, D3, U3) {
      // płat na piersi: wyspa (t_i, u_i) w miejscu otoczki, oś u ku pasze; koniec przy kości ramiennej bez zmian
      var ax = [-19.5 - CH_C[0], 10.5 - CH_C[1]], al = Math.hypot(ax[0], ax[1]); ax[0] /= al; ax[1] /= al;
      var e1 = [-ax[1], ax[0]], du = (u - ldUi) * 15, dt = (t - ldTi) * 13 * (1 - 0.5 * sm((u - 0.6) / 0.4));
      var s = CH_C[0] + ax[0] * du + e1[0] * dt, y = CH_C[1] + ax[1] * du + e1[1] * dt;
      var base = B.M_PEC + 0.05 + (impShape ? impShape(s, y) : 0), env = Math.sqrt(Math.max(0, 1 - Math.pow(Math.hypot(s - CH_C[0], y - CH_C[1]) / 9.5, 2)));
      var hd = base + 0.15 * env, th = LDd.th * (0.8 + 0.6 * env);
      var a = B.P(s, y, hd), b = B.P(s, y, hd + th);
      var Bk = [0, 0, 0], Bu = [0, 0, 0]; ldBack(t, u, Bk, Bu);
      var w = sm((u - 0.78) / 0.22);
      for (var i2 = 0; i2 < 3; i2++) { D3[i2] = a[i2] + (Bk[i2] - a[i2]) * w; U3[i2] = b[i2] + (Bu[i2] - b[i2]) * w; }
    }
    var LDCTRL = B.P(-21.5, 10.5, 7.5);
    function ldFib(t, u, D3, U3) {
      if (!ld || ldS.tr <= 0.001) { ldBack(t, u, D3, U3); return; }
      if (ldS.tr >= 0.999) { ldChest(t, u, D3, U3); return; }
      var a = [0, 0, 0], a2 = [0, 0, 0], b = [0, 0, 0], b2 = [0, 0, 0]; ldBack(t, u, a, a2); ldChest(t, u, b, b2);
      var f = ldS.tr, c = [(a[0] + b[0]) / 2 * 0.4 + LDCTRL[0] * 0.6, (a[1] + b[1]) / 2 * 0.4 + LDCTRL[1] * 0.6, (a[2] + b[2]) / 2 * 0.4 + LDCTRL[2] * 0.6];
      bez(a, c, b, f, D3); bez(a2, c, b2, f, U3);
    }
    var ldm = fan({ nt: 18, nu: 30, col: C.ld, op: 1 });
    function ldAlpha(t, u) { var D3 = [0, 0, 0], U3 = [0, 0, 0]; ldFib(t, u, D3, U3); return sm((D3[1] - LOWY - 0.5) / 2.5); }   // poniżej dolnego brzegu skóry — wygaszony
    function ldUpd() { ldm.upd('ld' + [ldS.lift, ldS.tr].map(function (x) { return x.toFixed(3); }).join() + (impShape ? 'i' : ''), ldFib, ldAlpha); }
    ldUpd();

    /* ================= naczynia i nerwy pachy, naczynia piersiowe wewnętrzne ================= */
    var PA = B.PATH, mA = mat(C.art), mV = mat(C.vein), mN = mat(C.nerve), mNh = mat(C.nerve, 1, { emissive: '#000000' }), mVh = mat(C.vein, 1, { emissive: '#000000' });
    var axv = tube(PA.axv, 0.55, mVh), axa = tube(PA.axa, 0.36, mA); PA.plex.forEach(function (pp) { tube(pp, 0.2, mN); });
    var mLtn = mat(C.nerve, 1, { emissive: '#000000' }), mTd = mat(C.nerve, 1, { emissive: '#000000' }), mIcb = mat(C.nerve, 1, { emissive: '#000000' });
    var ltn = tube(PA.ltn, 0.12, mLtn), tdN = tube(PA.tdN, 0.1, mTd), tdA = tube(PA.tdA, 0.13, mA), tdV = tube(PA.tdV, 0.16, mV);
    var icbn = tube(PA.icbn, 0.1, mIcb), icbn2 = tube(PA.icbn2, 0.075, mIcb), mpn = tube(PA.mpn, 0.085, mN); tube(PA.mpn.map(function (p) { return [p[0] - 0.12, p[1] - 0.2, p[2]]; }), 0.07, mA);
    var mIma = mat(C.art, 1, { emissive: '#000000' }), mImv = mat(C.vein, 1, { emissive: '#000000' }), ima = tube(PA.ima, 0.15, mIma), imv = tube(PA.imv, 0.2, mImv);
    if (ld) [tdN, tdA, tdV].forEach(function (x) { x.mesh.visible = false; });   // w płacie LD — szypuła rysowana osobno

    /* ================= węzły pachy i tkanka tłuszczowa (blok I–II) ================= */
    var NODES = B.NODES, axG = new THREE.Group(), blockG = new THREE.Group(); grp.add(axG); axG.add(blockG);
    var mN1 = mat(C.n1, 1, { roughness: 0.45 }), mN2 = mat(C.n2, 1, { roughness: 0.45 }), mN3 = mat(C.n3, 1, { roughness: 0.45 });
    var nodeM = NODES.map(function (n, i) {
      var spec = (sln || tad) && (B.SLN.indexOf(i) >= 0 || (tad && i === B.CLIPN)), mt = spec ? mat(C.n1, 1, { roughness: 0.4, emissive: '#000000' }) : n[4] === 'I' ? mN1 : n[4] === 'II' ? mN2 : mN3;
      var mm = sphere(n[3], mt, n[4] === 'III' ? axG : blockG, 16); mm.scale.set(1.25, 0.95, 0.8); var p = B.P(n[0], n[1], n[2]); mm.position.fromArray(p);
      var nn = V(B.N(n[0])); mm.quaternion.setFromUnitVectors(new V3(0, 0, 1), nn); mm.userData.p0 = mm.position.clone(); mm.userData.mt = mt; return mm;
    });
    var mFat = mat(C.fat, 0.55, { vertexColors: true, depthWrite: false, roughness: 0.75, side: THREE.DoubleSide }), fatCol = new THREE.Color(C.fat);
    var axFat = B.AXFAT.map(function (F) {
      var sl = slab({ na: 48, nr: 12, mt: mFat, parent: blockG, ro: 4 });
      sl.upd('f', function (rho, ang, isTop, o3) { var s = F.c[0] + rho * F.r[0] * Math.cos(ang), y = F.c[1] + rho * F.r[1] * Math.sin(ang), h = F.h0 + (isTop ? F.H * Math.pow(Math.max(0, 1 - rho * rho), 0.55) : 0); var p = B.P(s, y, h); o3[0] = p[0]; o3[1] = p[1]; o3[2] = p[2]; return o3; },
        function (rho, ang, isTop, o) { o[0] = fatCol.r; o[1] = fatCol.g; o[2] = fatCol.b; o[3] = 1; });
      return sl;
    });
    if (!(axOp || alnd)) { blockG.children.forEach(function (c) { if (c.material === mFat) c.visible = true; }); }
    // klips i znacznik w węźle (TAD)
    var clipN = null, seed = null;
    if (tad) { var cn = nodeM[B.CLIPN]; clipN = smallBox(0.42, 0.09, 0.09, mClip, blockG); clipN.position.copy(cn.position); clipN.rotation.z = 0.6; seed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 10)), mat('#8a949e', 1, { metalness: 0.8, roughness: 0.25 })); seed.position.copy(cn.position).add(new V3(0.15, 0.12, 0.1)); seed.rotation.x = 1.1; blockG.add(seed); }

    /* ================= pierś: gruczoł (bryła), guz, NAC ================= */
    var brP = Object.assign({}, B.BR), brW2 = Object.assign({}, B.BR, { c: [-10.9, 1.6], H: 3.0, rs: 6.8, ri: 6.0, rl: 7.0, rm: 7.8 });   // pierś po mammoplastyce (mniejsza, uniesiona)
    var cur = Object.assign({}, brP);
    function lerpBr(a, b, f) { var o = Object.assign({}, a); ['H', 'rs', 'ri', 'rl', 'rm'].forEach(function (k2) { o[k2] = a[k2] + (b[k2] - a[k2]) * f; }); o.c = [a.c[0] + (b.c[0] - a.c[0]) * f, a.c[1] + (b.c[1] - a.c[1]) * f]; return o; }
    var glG = new THREE.Group(), glPiv = new THREE.Group(); grp.add(glPiv); glPiv.add(glG);
    var hinge = PV(-19.0, 0.6, B.M_PEC); glPiv.position.copy(hinge); glG.position.copy(hinge).negate();
    var mGl = mat('#ffffff', 0.72, { vertexColors: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.66 }), gland = slab({ na: 72, nr: 24, mt: mGl, parent: glG, ro: 3 }), glCol = new THREE.Color(C.gland), glDeep = new THREE.Color('#e9c3a0');
    var RA = new Float32Array(72), glKey = '';
    function footR(P0) { for (var j = 0; j < 72; j++) { var a = 2 * Math.PI * j / 72, ca = Math.cos(a), sa = Math.sin(a), r = 0.5; while (r < 16 && B.glandH(P0.c[0] + r * ca, P0.c[1] + r * sa, P0) > 0.03) r += 0.12; RA[j] = r; } }
    var cav = { on: 0, c: [0, 0], r: 0 }, glHole = 0;
    function glandUpd() {
      var key = [cur.c[0], cur.c[1], cur.H, cur.rs, cur.ri, cav.r, glHole].map(function (x) { return x.toFixed(3); }).join();
      if (key === glKey) return; glKey = key; footR(cur);
      gland.upd(key, function (rho, ang, isTop, o3) {
        var j = Math.round(ang / (2 * Math.PI) * 72) % 72, r = RA[j] * rho, s = cur.c[0] + r * Math.cos(ang), y = cur.c[1] + r * Math.sin(ang), h = B.M_PEC + 0.03 + (isTop ? Math.max(0, B.glandH(s, y, cur) - 0.03) : 0);
        var p = B.P(s, y, h); o3[0] = p[0]; o3[1] = p[1]; o3[2] = p[2]; return o3;
      }, function (rho, ang, isTop, o) {
        var j = Math.round(ang / (2 * Math.PI) * 72) % 72, r = RA[j] * rho, s = cur.c[0] + r * Math.cos(ang), y = cur.c[1] + r * Math.sin(ang), c0 = isTop ? glCol : glDeep;
        o[0] = c0.r; o[1] = c0.g; o[2] = c0.b; o[3] = 1;
        if (cav.r > 0.01) { var dq = Math.hypot((s - cav.c[0]) / cav.r, (y - cav.c[1]) / (cav.r * (cav.ry || 1))); if (dq < 1) o[3] = 0; }
        if (glHole > 0.001 && wiseLow(s, y)) o[3] = 1 - glHole;
      });
    }
    // guz
    var tum = O.tum ? B.TUM[O.tum] : null, tumM = null, tumP = null;
    if (tum) { tumP = PV(tum[0], tum[1], B.M_PEC + 0.5 * B.glandH(tum[0], tum[1])); tumM = sphere(tum[2], mat(C.tum, 1, { roughness: 0.75 }), glG, 20); tumM.position.copy(tumP); tumM.scale.set(1, 0.9, 0.85); }
    // brodawka (osobna bryła na skórze; przemieszczana w mammoplastyce, usuwana w SSM)
    var mNip = mat(C.nip, 1, { roughness: 0.7 }), nip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.55, 0.95, 18)), mNip); grp.add(nip);
    var nacC = [B.BR.c[0], B.BR.c[1]];

    /* ================= skóra tułowia ================= */
    var mSkin = mat('#ffffff', 1, { vertexColors: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.82 }), mSkinL = mat('#ffffff', 1, { vertexColors: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.82 });
    var skin = sheet({ s0: S0, s1: 2.4, y0: LOWY, y1: B.NECK.top, ds: MOBILE ? 0.42 : 0.34, dy: MOBILE ? 0.42 : 0.34, mt: mSkin, ro: 6, mF: B.topMorph }), skinL = sheet({ s0: 2.0, s1: 22, y0: LOWY, y1: B.NECK.top, ds: MOBILE ? 0.7 : 0.5, dy: MOBILE ? 0.6 : 0.4, mt: mSkinL, ro: 6, mF: B.topMorph });
    function skinXYZ(s, y, h) { return B.topMorph(B.P(s, y, h)); }   // punkt skóry (z barkami i szyją)
    var SK = new THREE.Color(C.skin), AR = new THREE.Color(C.areola), DE = new THREE.Color(C.dermis), WO = new THREE.Color(C.wound), tc = new THREE.Color();
    var st = { gk: 1, env: 0, rep: 0, lift: 0, skA: 0.85, open: 0, isl: 0, rim: 1, ring: 0, ringR: 3.6, wise: 0, wiseC: 0, ldIsl: 0, ldOpen: 0, abd: 0, abdClose: 0, nac: 1 };
    var INC = B.INC[O.inc];
    // lens wzdłuż łamanej cięcia: (u, d) dla wierzchołka
    function polyUD(pts, s, y) {
      var L0 = 0, segs = [], i; for (i = 0; i < pts.length - 1; i++) { var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dy); segs.push([dx, dy, l, L0]); L0 += l; }
      var best = 1e9, bu = 0, bd = 0;
      for (i = 0; i < segs.length; i++) { var sg = segs[i], tt = ((s - pts[i][0]) * sg[0] + (y - pts[i][1]) * sg[1]) / (sg[2] * sg[2]), tc2 = Math.max(0, Math.min(1, tt)), px = pts[i][0] + sg[0] * tc2 - s, py = pts[i][1] + sg[1] * tc2 - y, dd = Math.hypot(px, py); if (dd < best) { best = dd; bu = (sg[3] + sg[2] * tt) / L0; bd = dd; } }
      return [bu, bd, L0];
    }
    function lensMask(pts, W, s, y, o) {   // 0..1 (1 — w ranie); W — połowa szerokości przy pełnym otwarciu
      if (o < 0.001) return 0; var q2 = polyUD(pts, s, y), u = q2[0], dd = q2[1]; if (u <= 0 || u >= 1) return 0;
      var w = W * o * Math.pow(Math.sin(Math.PI * u), 0.55) + 0.04; return 1 - sm((dd - w) / 0.32 + 0.5);
    }
    function ellMask(E, s, y, sc) { var a = E.rot * Math.PI / 180, ds = s - E.c[0], dy = y - E.c[1], u = ds * Math.cos(a) + dy * Math.sin(a), v = -ds * Math.sin(a) + dy * Math.cos(a); return Math.hypot(u / E.a, v / (E.b * sc)); }
    // wzór Wise’a: wielokąt dolnego bieguna (obszar wycinany) i otwór „dziurki od klucza”
    var WI = B.WISE, wisePoly = null;
    if (op === 'bcs-wise') {
      var kc = WI.nc, kl = [kc[0] - WI.key * Math.cos(250 * Math.PI / 180), kc[1] + WI.key * Math.sin(250 * Math.PI / 180)], km = [kc[0] - WI.key * Math.cos(290 * Math.PI / 180), kc[1] + WI.key * Math.sin(290 * Math.PI / 180)];
      var vl = [kl[0] - 0.9, kl[1] - WI.vl], vm = [km[0] + 0.9, km[1] - WI.vl];
      wisePoly = { lat: [kl, vl, [vl[0] - 2.8, vl[1] + 0.2], WI.lat], med: [km, vm, [vm[0] + 2.6, vm[1] + 0.2], WI.med], imf: [WI.med, [-7.5, -6.45], [-10.9, -6.7], [-14.2, -6.45], WI.lat], kl: kl, km: km, vl: vl, vm: vm };
      wisePoly.poly = [km, vm, [vm[0] + 2.6, vm[1] + 0.2], WI.med, [-7.5, -6.45], [-10.9, -6.7], [-14.2, -6.45], WI.lat, [vl[0] - 2.8, vl[1] + 0.2], vl, kl];
    }
    function inPoly(Pl, s, y) { var c = false; for (var i = 0, j = Pl.length - 1; i < Pl.length; j = i++) { if (((Pl[i][1] > y) !== (Pl[j][1] > y)) && (s < (Pl[j][0] - Pl[i][0]) * (y - Pl[i][1]) / (Pl[j][1] - Pl[i][1]) + Pl[i][0])) c = !c; } return c; }
    function wiseLow(s, y) { return !!wisePoly && inPoly(wisePoly.poly, s, y) && Math.hypot(s - B.BR.c[0], y - B.BR.c[1]) > B.BR.areola + 0.05; }
    function polyDist(Pl, s, y) { var best = 1e9; for (var i = 0, j = Pl.length - 1; i < Pl.length; j = i++) { var ax = Pl[j][0], ay = Pl[j][1], dx = Pl[i][0] - ax, dy = Pl[i][1] - ay, t = Math.max(0, Math.min(1, ((s - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), d = Math.hypot(ax + dx * t - s, ay + dy * t - y); if (d < best) best = d; } return best; }
    function wiseIn(s, y) { if (!wisePoly) return 0; var inside = inPoly(wisePoly.poly, s, y), d = polyDist(wisePoly.poly, s, y), v = inside ? sm(d / 0.35 + 0.5) : 1 - sm(d / 0.35 + 0.5); var ra = Math.hypot(s - B.BR.c[0], y - B.BR.c[1]) - B.BR.areola; return v * sm(ra / 0.3 + 0.5); }
    // wysokość skóry nad ścianą
    function repH(s, y) {   // implant / płat / koperta po mastektomii (wysokość nad mięśniem piersiowym większym)
      var r = 0;
      if (st.rep > 0 && impShape) r = impShape(s, y) * st.rep;
      if (st.env > 0) r = Math.max(r, B.glandH(s, y, brP) * st.env);
      if (st.flapH) r = Math.max(r, st.flapH(s, y));
      return r;
    }
    function axPad(s, y) { return 2.35 * Math.exp(-Math.pow((s + 19.6) / 4.6, 2) - Math.pow((y - 7.2) / 4.0, 2)); }
    function skinH(s, y) {
      var g = st.gk > 0 ? B.glandH(s, y, cur) * st.gk : 0, m = Math.max(g, repH(s, y), axPad(s, y), B.glandH(s, y, B.BRL));
      var fs = s < 0 ? B.fSub(s, y, { c: nacC, areola: B.BR.areola }) : B.fSub(s, y, B.BRL);
      var h = B.M_PEC + fs + m + 2.2 * sm((-y - 13) / 9) + 0.6 * Math.exp(-Math.pow((y - 14.0) / 1.1, 2)) * sm((Math.abs(s) - 1.5) / 2) * (1 - sm((Math.abs(s) - 20) / 3)) + (st.lift ? st.lift * liftMask(s, y) : 0);
      if (s < -24) h += 0.06 * (-s - 24);   // grzbiet: grubsza tkanka podskórna
      return h;
    }
    var liftC = [B.BR.c[0], B.BR.c[1]];
    function liftMask(s, y) { var g = B.glandH(s, y, brP); return g > 0 ? 0.6 + 0.4 * sm(g / 2) : 0.6 * Math.exp(-Math.pow(Math.hypot(s - liftC[0], y - liftC[1]) / 10, 2) * 1.5); }
    // ramię: wierzchołki skóry wewnątrz walca ramienia — ukryte
    var AXa = V(B.ARM.a0), AXd = V(B.ARM.a1).sub(AXa), AXl = AXd.length(); AXd.normalize();
    function inArm(p) { var w = new V3(p[0] - AXa.x, p[1] - AXa.y, p[2] - AXa.z), t = w.dot(AXd); if (t < -1.5) return 99; var r = B.ARM.r0 + (B.ARM.r1 - B.ARM.r0) * Math.max(0, t) / AXl; return w.addScaledVector(AXd, -t).length() - r; }
    var ARMV = new Float32Array(skin.n);
    (function () { for (var q2 = 0; q2 < skin.n; q2++) { var s = skin.S[q2], y = skin.Y[q2]; ARMV[q2] = s < -14 && y > 6 ? inArm(skinXYZ(s, y, skinH(s, y))) : 99; } })();
    function skinMask(s, y) {   // [alfa, rana (brzeg), skóra właściwa]
      var a = 1, rim = 0, der = 0, hm;
      if (INC) {
        if (INC.pts && O.inc !== 'rb' && O.inc !== 'wise') { hm = lensMask(INC.pts, INC.w, s, y, st.open); a = Math.min(a, 1 - hm); rim = Math.max(rim, lensMask(INC.pts, INC.w + 0.5, s, y, st.open > 0.001 ? Math.max(st.open, 0.25) : 0) - hm); }
        if (INC.ell) {
          var e = ellMask(INC.ell, s, y, 1); if (st.isl > 0 && e < 1 - 0.85 * st.closeE) a = Math.min(a, 1 - st.isl);

        }
        if (INC.circ) {
          var rr = Math.hypot(s - B.BR.c[0], y - B.BR.c[1]); if (st.isl > 0 && rr < INC.circ) a = Math.min(a, 1 - st.isl);

          hm = lensMask(INC.ext, 0.9, s, y, st.open); a = Math.min(a, 1 - hm);

        }
        if (O.inc === 'rb') {
          var r2 = Math.hypot(s - B.BR.c[0], y - B.BR.c[1]); if (st.ring > 0 && r2 > INC.ring[0] && r2 < st.ringR) der = Math.max(der, st.ring);
          hm = lensMask(INC.pts, INC.w, s, y, st.open); a = Math.min(a, 1 - hm); rim = Math.max(rim, lensMask(INC.pts, INC.w + 0.5, s, y, st.open > 0.001 ? Math.max(st.open, 0.25) : 0) - hm);
        }
        if (O.inc === 'wise') {
          var wl = wiseIn(s, y); if (wl > 0) { if (st.wise > 0) a = Math.min(a, 1 - st.wise * wl); der = Math.max(der, st.wiseD * (1 - st.wise) * wl); }
          var kr = Math.hypot(s - WI.nc[0], y - WI.nc[1]); if (kr < WI.key && Math.hypot(s - nacC[0], y - nacC[1]) > B.BR.areola) der = Math.max(der, st.wiseD * (1 - st.wiseC));
          var r3 = Math.hypot(s - B.BR.c[0], y - B.BR.c[1]); if (r3 > B.BR.areola && r3 < B.BR.areola + 1.2 && s > B.BR.c[0] - 1.5 && !wiseLow(s, y)) der = Math.max(der, st.wiseD * (1 - st.wiseC));
        }
      }
      if (ld && st.ldIsl > 0) { var el = Math.hypot((s - B.LDISL.c[0]) / B.LDISL.a, (y - B.LDISL.c[1]) / B.LDISL.b); if (el < 1) a = Math.min(a, 1 - st.ldIsl); else if (el < 1.12) rim = Math.max(rim, st.ldIsl * (1 - st.ldClose)); if (st.ldClose > 0 && el < 1) a = Math.max(a, st.ldClose); }
      if (diep && st.abd > 0) { var F = B.ABD.flap, ef = Math.hypot((s - F.c[0]) / F.a, (y - F.c[1]) / F.b); if (ef < 1) a = Math.min(a, 1 - st.abd * (1 - st.abdClose)); else if (ef < 1.06) rim = Math.max(rim, st.abd * (1 - st.abdClose)); }
      return [a, rim, der];
    }
    var skinKey = '', skinA = 0.9;
    function skinCol(s, y, q2, o, arm) {
        var r = Math.hypot(s - nacC[0], y - nacC[1]), rl = Math.hypot(s - B.BRL.c[0], y - B.BRL.c[1]), M = skinMask(s, y);
        tc.copy(SK); if ((r < B.BR.areola && st.nac > 0 && !st.nacGone) || rl < B.BRL.areola) { var ar = 1 - sm((Math.min(r < B.BR.areola ? r : 99, rl) - B.BR.areola + 0.25) / 0.25); tc.lerp(AR, ar * (rl < B.BRL.areola ? 1 : st.nac)); }
        if (M[2] > 0) tc.lerp(DE, M[2]);
        if (M[1] > 0) tc.lerp(WO, Math.min(0.85, M[1]));
        var a = M[0] * sm((22 - s) / 7) * sm((s - S0) / 4) * sm((B.NECK.top - y) / 3.0) * sm((y - LOWY) / 3.5);
        if (arm && arm[q2] < 0.2) a = 0;   // wewnątrz ramienia
        a *= skinA + (1 - skinA) * sm((s + 0.5) / 3);   // strona lewa nieprzezroczysta
        o[0] = tc.r; o[1] = tc.g; o[2] = tc.b; o[3] = a;
    }
    function skinUpd() {
      var key = [st.gk, st.env, st.rep, st.lift, st.open, st.isl, st.rim, st.cutE, st.closeE, st.ring, st.ringR, st.wise, st.wiseD, st.wiseC, st.ldIsl, st.ldClose, st.abd, st.abdClose, nacC[0], nacC[1], cur.H, cur.c[1], st.nac,
        st.impScale, flapS.tr, flapS.shape, ldS.tr, skinA].map(function (x) { return (+x || 0).toFixed(3); }).join();
      skinKey = key; skin.upd(key, skinH, function (s, y, q2, o) { skinCol(s, y, q2, o, ARMV); });
      skinL.upd(key, skinH, function (s, y, q2, o) { skinCol(s, y, q2, o, null); });
    }
    // skóra ramienia
    var armSk = (function () {
      var NX = 40, NT = 36, pos = [], cl = [], idx = []; var up = new V3(0, 1, 0), e1 = new V3().crossVectors(AXd, up).normalize(), e2 = new V3().crossVectors(e1, AXd).normalize();
      for (var i = 0; i <= NX; i++) for (var j = 0; j <= NT; j++) {
        var t = -2 + (AXl + 2) * i / NX, th = 2 * Math.PI * j / NT, r = B.ARM.r0 + (B.ARM.r1 - B.ARM.r0) * Math.max(0, t) / AXl, p = AXa.clone().addScaledVector(AXd, t).addScaledVector(e1, r * Math.cos(th)).addScaledVector(e2, r * Math.sin(th));
        pos.push(p.x, p.y, p.z); var syh = B.toSYH([p.x, p.y, p.z]), inside = syh[2] < skinH(syh[0], syh[1]) - 0.2 && syh[0] > -26;
        if (p.y > 13.5 && syh[0] > -26) { var qk = skinXYZ(syh[0], p.y, skinH(syh[0], p.y)); inside = Math.hypot(p.x, p.z - B.NECK.z) < Math.hypot(qk[0], qk[2] - B.NECK.z) - 0.2; } cl.push(SK.r, SK.g, SK.b, inside ? 0 : sm((AXl - t) / 3));
      }
      for (i = 0; i < NX; i++) for (j = 0; j < NT; j++) { var a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      var g = track(new THREE.BufferGeometry()); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 4)); g.computeVertexNormals();
      var mt = mat('#ffffff', 0.5, { vertexColors: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.85 }), m = new THREE.Mesh(g, mt); m.renderOrder = 6; grp.add(m); return { m: m, mt: mt };
    })();
    // linia cięcia (rysowana): łamana lub elipsa / okrąg
    function skinPt(s, y, dh) { return V(skinXYZ(s, y, skinH(s, y) + (dh || 0.04))); }
    function incLine(pts2, closed, r) {
      var P2 = pts2.map(function (p) { return skinPt(p[0], p[1], 0.05); }), c = new THREE.CatmullRomCurve3(P2, !!closed, 'centripetal'), nS = Math.max(24, Math.round(c.getLength() * 6));
      var g = track(new THREE.TubeGeometry(c, nS, r || 0.07, 6, !!closed)), m = new THREE.Mesh(g, mCut); m.renderOrder = 7; grp.add(m); m.visible = false; return { m: m, g: g, n: nS, c: c };
    }
    function drawL(L, f) { if (!L) return; L.m.visible = f > 0.001; L.g.setDrawRange(0, Math.round(clamp01(f) * L.n) * 6 * 6); }
    function circPts(c, r, n, a0, a1) { var p2 = []; for (var i = 0; i <= n; i++) { var a = (a0 == null ? 0 : a0) + ((a1 == null ? 360 : a1) - (a0 == null ? 0 : a0)) * i / n; p2.push([c[0] + r * Math.cos(a * Math.PI / 180), c[1] + r * Math.sin(a * Math.PI / 180)]); } return p2; }
    function ellPts(E, n) { var p2 = [], a = E.rot * Math.PI / 180; for (var i = 0; i < n; i++) { var t = 2 * Math.PI * i / n, u = E.a * Math.cos(t), v = E.b * Math.sin(t); p2.push([E.c[0] + u * Math.cos(a) - v * Math.sin(a), E.c[1] + u * Math.sin(a) + v * Math.cos(a)]); } return p2; }
    var incL = [], scarL = [], mRim = mat(C.wound, 1, { roughness: 0.6 });
    function polySample(pts, u) {   // punkt i normalna (2D) łamanej w części u długości
      var L0 = 0, ls = []; for (var i = 0; i < pts.length - 1; i++) { var l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); ls.push(l); L0 += l; }
      var d = u * L0; for (i = 0; i < ls.length; i++) { if (d <= ls[i] || i === ls.length - 1) { var t = Math.min(1, d / ls[i]), dx = (pts[i + 1][0] - pts[i][0]) / ls[i], dy = (pts[i + 1][1] - pts[i][1]) / ls[i]; return [pts[i][0] + dx * ls[i] * t, pts[i][1] + dy * ls[i] * t, -dy, dx]; } d -= ls[i]; }
    }
    function lensRim(m0, pts, W, o) {
      if (o < 0.02) { m0.visible = false; return; } m0.visible = true;
      var N0 = 28, loop = [];
      for (var i = 0; i <= N0; i++) { var u = i / N0, q2 = polySample(pts, u), w = W * o * Math.pow(Math.sin(Math.PI * u), 0.55) + 0.04; loop.push([q2[0] + q2[2] * w, q2[1] + q2[3] * w]); }
      for (i = N0 - 1; i > 0; i--) { u = i / N0; q2 = polySample(pts, u); w = W * o * Math.pow(Math.sin(Math.PI * u), 0.55) + 0.04; loop.push([q2[0] - q2[2] * w, q2[1] - q2[3] * w]); }
      loop.push(loop[0]);
      setTube(m0, loop.map(function (p) { return skinPt(p[0], p[1], 0.02); }), 0.1, 'r' + o.toFixed(3) + skinKey);
    }
    function loopRim(m0, loop, on) { if (!on) { m0.visible = false; return; } m0.visible = true; setTube(m0, loop.concat([loop[0]]).map(function (p) { return skinPt(p[0], p[1], 0.02); }), 0.1, 'l' + skinKey); }
    var rimM = [dtube(mRim), dtube(mRim)]; rimM.forEach(function (r0) { r0.renderOrder = 7; });
    function scar(pts2, closed) { var L2 = incLine(pts2, closed, 0.045); L2.m.material = mScar; scarL.push(L2); return L2; }
    if (INC) {
      if (INC.ell) { incL.push(incLine(ellPts(INC.ell, 48), true)); var E = INC.ell, aR = E.rot * Math.PI / 180; scar([[E.c[0] - E.a * Math.cos(aR), E.c[1] - E.a * Math.sin(aR)], [E.c[0], E.c[1]], [E.c[0] + E.a * Math.cos(aR), E.c[1] + E.a * Math.sin(aR)]]); }
      else if (INC.circ) { incL.push(incLine(circPts(B.BR.c, INC.circ, 40), true)); incL.push(incLine(INC.ext)); scar(circPts(B.BR.c, INC.circ * 0.92, 40), true); scar(INC.ext); }
      else if (O.inc === 'rb') { incL.push(incLine(circPts(B.BR.c, INC.ring[0], 40), true)); incL.push(incLine(circPts(B.BR.c, INC.ring[1], 44), true)); scar(circPts(B.BR.c, INC.ring[0] + 0.05, 40), true); }
      else if (O.inc === 'wise') { var W2 = wisePoly; incL.push(incLine(circPts(WI.nc, WI.key, 36, -70, 250))); incL.push(incLine(W2.lat)); incL.push(incLine(W2.med)); incL.push(incLine(W2.imf));
        scar(circPts(WI.nc, B.BR.areola + 0.05, 40), true); scar([[WI.nc[0], WI.nc[1] - B.BR.areola], [WI.nc[0], -6.5]]); scar(W2.imf); }
      else { incL.push(incLine(INC.pts)); scar(INC.pts); }
    }
    var ldIslL = ld ? incLine(ellPts({ c: B.LDISL.c, a: B.LDISL.a, b: B.LDISL.b, rot: 0 }, 40), true) : null;
    var abdL = diep ? incLine(ellPts({ c: B.ABD.flap.c, a: B.ABD.flap.a, b: B.ABD.flap.b, rot: 0 }, 56), true) : null;
    var abdScar = diep ? scar(ellPts({ c: B.ABD.flap.c, a: B.ABD.flap.a, b: B.ABD.flap.b, rot: 0 }, 56).filter(function (p) { return p[1] < B.ABD.flap.c[1] + 0.5; }).sort(function (a, b) { return a[0] - b[0]; })) : null;
    if (diep) { var umb = new THREE.Mesh(track(new THREE.TorusGeometry(0.5, 0.18, 8, 20)), mat('#a86a5c', 1)); umb.position.copy(skinPt(B.ABD.umb[0], B.ABD.umb[1], 0.02)); umb.lookAt(umb.position.clone().add(V(B.N(0)))); grp.add(umb); }

    /* ================= BCS: drut, preparat, loża, klipsy, nici orientacyjne ================= */
    var wire = null, specG = null, cavM = null, bedClips = [], specP = null, specR = null;
    if (bcs && tum) {
      var tn = V(B.N(tum[0])), gT = B.glandH(tum[0], tum[1]);
      if (op === 'bcs-wise') { specP = PV(-10.9, -3.6, B.M_PEC + 0.5 * B.glandH(-10.9, -3.6)); specR = [4.2, 2.6, gT * 0.55 + 0.2]; }
      else { specP = PV(tum[0], tum[1], B.M_PEC + 0.5 * gT); specR = [tum[2] + 1.15, tum[2] + 1.0, gT * 0.5 + 0.12]; }
      var tq = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), tn), tgS = V(B.P(tum[0] - 0.5, tum[1], 0)).sub(V(B.P(tum[0] + 0.5, tum[1], 0))).normalize();   // kierunek boczny (−s)
      specG = new THREE.Group(); grp.add(specG);
      var mSpec = mat(C.gland, 0.72, { roughness: 0.7, depthWrite: false }), sp = sphere(1, mSpec, specG, 28); sp.scale.set(specR[0], specR[1], specR[2]); sp.quaternion.copy(tq); sp.position.copy(specP); sp.renderOrder = 4;
      var stm = sphere(tum[2], mat(C.tum, 1, { roughness: 0.75 }), specG, 18); stm.position.copy(tumP); stm.scale.set(1, 0.9, 0.85);
      if (op === 'bcs-wise') { var capS = sphere(1, mat(C.skin, 1, { roughness: 0.8 }), specG, 24); capS.scale.set(specR[0] * 0.85, specR[1] * 0.75, 0.35); capS.quaternion.copy(tq); capS.position.copy(specP).addScaledVector(tn, specR[2] * 0.92); }
      // nici orientacyjne (konwencja ośrodka; uwaga autora 2026-12-11): 1 nić — brzeg górny, 2 — przyśrodkowy, 3 — dolny
      var upV = new V3(0, 1, 0), medV = tgS.clone().negate(), thD = [upV, medV, upV.clone().negate()];
      var thP = [specP.clone().addScaledVector(upV, specR[1]), specP.clone().addScaledVector(medV, specR[0]), specP.clone().addScaledVector(upV, -specR[1])];
      specG.userData.th = thP.map(function (p0, k) {
        var g2 = new THREE.Group(), dir = thD[k], side = new V3().crossVectors(dir, tn).normalize(); specG.add(g2); g2.visible = false;
        for (var i = 0; i <= k; i++) { var o = p0.clone().addScaledVector(side, (i - k / 2) * 0.42); tube([o, o.clone().addScaledVector(dir, 0.7).addScaledVector(tn, 0.3), o.clone().addScaledVector(dir, 1.5).addScaledVector(side, (i - k / 2) * 0.3).addScaledVector(tn, 0.15)], 0.05, mSut, g2); }
        return g2;
      });
      specG.userData.thP = thP; specG.userData.thD = thD;
      cavM = new THREE.Mesh(track(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), mat(C.cav, 1, { side: THREE.BackSide, roughness: 0.7 }));
      cavM.quaternion.setFromUnitVectors(new V3(0, 1, 0), tn); grp.add(cavM); cavM.visible = false;
      cavM.position.copy(specP).addScaledVector(tn, specR[2]);
      // klipsy: górny, dolny, przyśrodkowy, boczny (w połowie głębokości), dno (na powięzi)
      var tsv = new V3(0, 1, 0), mid = specP.clone();
      [[tsv, 1], [tsv, -1], [tgS, -1], [tgS, 1]].forEach(function (q2) { var c2 = smallBox(0.36, 0.08, 0.1, mClip); c2.position.copy(mid).addScaledVector(q2[0], q2[1] * specR[q2[0] === tsv ? 1 : 0] * 0.95).addScaledVector(tn, specR[2] * 0.25); c2.lookAt(mid); bedClips.push(c2); });
      var cb = smallBox(0.36, 0.08, 0.1, mClip); cb.position.copy(mid).addScaledVector(tn, -specR[2] * 0.85); cb.quaternion.copy(tq); bedClips.push(cb);
      bedClips.forEach(function (c2) { c2.visible = false; });
      if (op === 'bcs-wle') {
        var wTip = tumP.clone().addScaledVector(tgS, -0.5).add(new V3(0, -0.3, 0)), wEntry = skinPt(tum[0] - 3.2, tum[1] + 1.4, 0.0), wOut = wEntry.clone().addScaledVector(V(B.N(tum[0] - 3.2)), 3.2).add(new V3(-0.8, 0.8, 0));
        wire = new THREE.Group(); grp.add(wire); var mWire = mat('#8d969e', 1, { metalness: 0.75, roughness: 0.3 }), wHook = wTip.clone().addScaledVector(tgS, 0.5).add(new V3(0, 0.25, 0.1));
        tube([wOut, wEntry, wEntry.clone().lerp(wTip, 0.5), wTip], 0.055, mWire, wire);
        tube([wTip, wHook], 0.05, mWire, wire);
        // drut usunięty razem z preparatem: odcinek z haczykiem w guzie i koniec wystający z preparatu
        var wDir = wEntry.clone().sub(wTip).normalize(); tube([wTip, wTip.clone().addScaledVector(wDir, specR[0] + 2.8)], 0.055, mWire, specG); tube([wTip, wHook], 0.05, mWire, specG);
        wire.userData.out = wOut; wire.userData.tip = wTip;
      }
    }

    /* ================= BCS: mammograf śródoperacyjny — szuflada na preparat, ekran z obrazem RTG (uwaga autora 2026-12-11) ================= */
    var mmg = null;
    function xrTex() {
      // obraz RTG preparatu: szary preparat, biały guz w części środkowej, w centrum guza znacznik — sprężynka (WLE: także drut z haczykiem)
      var c = document.createElement('canvas'); c.width = 640; c.height = 406; var g = c.getContext('2d'), W = c.width, H = c.height, cx = W / 2, cy = H / 2 + 6;
      var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      var rx = op === 'bcs-wise' ? 262 : 172, ry = op === 'bcs-wise' ? 162 : 158, rT = Math.max(46, rx * tum[2] / specR[0]);
      g.fillStyle = '#040506'; g.fillRect(0, 0, W, H);
      g.save(); g.translate(cx, cy); g.scale(1, ry / rx); g.beginPath();
      for (var a = 0; a <= 64; a++) { var an = a / 64 * Math.PI * 2, rr = rx * (0.94 + 0.06 * Math.sin(an * 3 + 1) + 0.03 * Math.sin(an * 7)); if (a) g.lineTo(rr * Math.cos(an), rr * Math.sin(an)); else g.moveTo(rr * Math.cos(an), rr * Math.sin(an)); }
      g.closePath(); var gr = g.createRadialGradient(0, 0, 10, 0, 0, rx); g.fillStyle = '#7b7f84'; if (gr) { gr.addColorStop(0, '#9a9ea3'); gr.addColorStop(0.75, '#7b7f84'); gr.addColorStop(1, '#55595e'); g.fillStyle = gr; } g.fill(); g.clip();
      for (var i = 0; i < 90; i++) { var x0 = (rnd() - 0.5) * 2 * rx, y0 = (rnd() - 0.5) * 2 * rx; g.strokeStyle = 'rgba(205,210,215,' + (0.05 + 0.1 * rnd()).toFixed(2) + ')'; g.lineWidth = 2 + 6 * rnd(); g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + 60 * (rnd() - 0.5), y0 + 60 * (rnd() - 0.5), x0 + 90 * (rnd() - 0.5), y0 + 90 * (rnd() - 0.5), x0 + 120 * (rnd() - 0.5), y0 + 120 * (rnd() - 0.5)); g.stroke(); }
      g.restore();
      // guz: biała zmiana z wypustkami
      g.save(); g.translate(cx, cy); g.shadowColor = 'rgba(255,255,255,0.6)'; g.shadowBlur = 10; g.fillStyle = '#e4e7ea'; g.strokeStyle = '#e4e7ea'; g.beginPath();
      for (var b = 0; b <= 28; b++) { var ab = b / 28 * Math.PI * 2, rb2 = rT * (0.82 + 0.18 * rnd()); if (b) g.lineTo(rb2 * Math.cos(ab), rb2 * 0.9 * Math.sin(ab)); else g.moveTo(rb2 * Math.cos(ab), rb2 * 0.9 * Math.sin(ab)); }
      g.closePath(); g.fill(); g.lineWidth = 2;
      for (var sp2 = 0; sp2 < 12; sp2++) { var as = sp2 / 12 * Math.PI * 2 + rnd() * 0.3; g.beginPath(); g.moveTo(rT * 0.8 * Math.cos(as), rT * 0.72 * Math.sin(as)); g.lineTo(rT * (1.25 + 0.25 * rnd()) * Math.cos(as), rT * (1.1 + 0.2 * rnd()) * Math.sin(as)); g.stroke(); }
      g.restore();
      function bright(draw) { g.save(); g.lineCap = 'round'; g.strokeStyle = '#1b1f23'; g.lineWidth = 6; draw(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; draw(); g.restore(); }
      // drut z haczykiem: z górno-bocznego brzegu preparatu do centrum guza
      if (op === 'bcs-wle') bright(function () { g.beginPath(); g.moveTo(cx - rx * 1.25, cy - ry * 0.95); g.lineTo(cx - 5, cy - 3); g.quadraticCurveTo(cx + 14, cy + 4, cx + 10, cy + 18); g.stroke(); });
      // znacznik: sprężynka w centrum guza
      bright(function () { g.save(); g.translate(cx + 4, cy + 4); g.rotate(-0.5); g.beginPath(); for (var k = 0; k <= 60; k++) { var u = k / 60, xx = -16 + 32 * u, yy = 7 * Math.sin(u * Math.PI * 2 * 4.5); if (k) g.lineTo(xx + 3 * Math.cos(u * Math.PI * 9), yy); else g.moveTo(xx, yy); } g.stroke(); g.restore(); });
      // skala 1 cm (1 cm ≈ 0,69 jednostki modelu)
      var px = rx / specR[0] / 1.45; g.strokeStyle = '#e8ecef'; g.lineWidth = 3; g.beginPath(); g.moveTo(W - 34 - px, H - 26); g.lineTo(W - 34, H - 26); g.stroke();
      g.fillStyle = '#e8ecef'; g.font = '600 20px sans-serif'; g.textAlign = 'right'; g.fillText('1 cm', W - 34, H - 36);
      var tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; return tx;
    }
    if (bcs && specG) {
      mmg = new THREE.Group(); grp.add(mmg); mmg.position.set(-31.5, -6.0, 4.5); mmg.rotation.y = -12 * Math.PI / 180;
      var mCab = mat('#e2e6ea', 1, { roughness: 0.5 }), mDark = mat('#20262c', 1, { roughness: 0.8 }), mTrim = mat('#a4aeb6', 1, { metalness: 0.4, roughness: 0.4 });
      smallBox(10.6, 10.4, 8.0, mCab, mmg).position.set(0, 6.4, 0);
      smallBox(11.0, 0.8, 8.4, mTrim, mmg).position.set(0, 0.8, 0);
      [[-4.8, -3.6], [4.8, -3.6], [-4.8, 3.6], [4.8, 3.6]].forEach(function (q2) { sphere(0.45, mDark, mmg, 12).position.set(q2[0], 0.3, q2[1]); });
      smallBox(9.6, 3.6, 0.06, mDark, mmg).position.set(0, 7.5, 4.03);   // otwór komory
      var drw = new THREE.Group(); mmg.add(drw); drw.position.set(0, 5.7, 0);   // szuflada: tacka z niskim brzegiem
      smallBox(9.2, 0.25, 7.2, mTrim, drw); smallBox(9.8, 1.3, 0.3, mCab, drw).position.set(0, 0.5, 4.2);
      var door = new THREE.Group(); mmg.add(door); smallBox(9.8, 3.9, 0.3, mCab, door).position.set(0, 7.5, 4.25); smallBox(3.2, 0.28, 0.35, mTrim, door).position.set(0, 8.9, 4.5);
      var lamp = sphere(0.3, mat('#5a6168', 1, { emissive: '#ffb020', emissiveIntensity: 0 }), mmg, 12); lamp.position.set(4.3, 10.6, 4.05);
      // monitor na ramieniu nad lewą częścią aparatu
      var post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 12)), mTrim); post.position.set(-2.5, 12.3, -1.8); mmg.add(post);
      var mon = smallBox(13.6, 8.8, 0.5, mDark, mmg); mon.position.set(-4.2, 16.5, -1.5);
      var blk = new THREE.Mesh(track(new THREE.PlaneGeometry(13.0, 8.25)), track(new THREE.MeshBasicMaterial({ color: '#050607' }))); blk.position.set(0, 0, 0.26); mon.add(blk);
      var scrM = track(new THREE.MeshBasicMaterial({ map: track(xrTex()), transparent: true, opacity: 0 }));
      var scr = new THREE.Mesh(track(new THREE.PlaneGeometry(13.0, 8.25)), scrM); scr.position.set(0, 0, 0.28); mon.add(scr);
      mmg.visible = false; mmg.userData = { drw: drw, door: door, lamp: lamp, scr: scr, sx: 13.0 / 640, sy: 8.25 / 406 };
    }
    // punkt na ekranie mammografu (piksele obrazu) → współrzędne sceny
    function scrPt(px, py) { var u = mmg.userData; mmg.updateMatrixWorld(true); return u.scr.localToWorld(new V3((px - 320) * u.sx, (203 - py) * u.sy, 0.05)); }
    function specC() { return specP.clone().applyQuaternion(specG.quaternion).add(specG.position); }

    /* ================= mastektomia, rekonstrukcja: płaszczyzna preparowania, implant, macierz, ekspander ================= */
    var mPlane = mat('#ffffff', 0.62, { vertexColors: true, side: THREE.DoubleSide, depthWrite: false }), plane = null, planeC = new THREE.Color(C.plane), retro = null, retroC = new THREE.Color('#7fc6e8');
    var planeSrc = [B.BR.c[0], B.BR.c[1]];
    if (INC) planeSrc = INC.pts ? INC.pts[Math.floor(INC.pts.length / 2)] : INC.ell ? INC.ell.c : B.BR.c;
    function planeUpd(P0, R, hOff, colr, key) {
      if (!P0) return;
      P0.upd(key + R.toFixed(3), function (rho, ang, isTop, o3) { var r = RA0[Math.round(ang / (2 * Math.PI) * 72) % 72] * rho * 1.12, s = B.BR.c[0] + r * Math.cos(ang), y = B.BR.c[1] + r * Math.sin(ang), h = B.M_PEC + (hOff > 0 ? Math.max(0, B.glandH(s, y, brP)) + hOff : -hOff); var p = B.P(s, y, h); o3[0] = p[0]; o3[1] = p[1]; o3[2] = p[2]; return o3; },
        function (rho, ang, isTop, o) { var r = RA0[Math.round(ang / (2 * Math.PI) * 72) % 72] * rho * 1.12, s = B.BR.c[0] + r * Math.cos(ang), y = B.BR.c[1] + r * Math.sin(ang), dd = Math.hypot(s - planeSrc[0], y - planeSrc[1]); o[0] = colr.r; o[1] = colr.g; o[2] = colr.b; o[3] = 1 - sm((dd - R) / 1.2); });
    }
    var RA0 = new Float32Array(72); (function () { footR(brP); for (var j = 0; j < 72; j++) RA0[j] = RA[j]; })();
    if (mast || ensm) { plane = slab({ na: 72, nr: 18, mt: mPlane, topOnly: true, ro: 5 }); }
    if (ensm) { retro = slab({ na: 72, nr: 18, mt: mat('#ffffff', 0.55, { vertexColors: true, side: THREE.DoubleSide, depthWrite: false }), topOnly: true, ro: 5 }); }
    // implant (wysokość nad mięśniem piersiowym większym, kształt anatomiczny)
    var teNeedle = null, impG = null, impSl = null, admSl = null, expSl = null, port = null, imp0 = { c: [-10.9, -0.3], R: 6.6, P: 4.0 };
    function impProf(s, y, P0) { var dx = (s - imp0.c[0]) / imp0.R, dy = (y - imp0.c[1]) / (imp0.R * 0.98), q2 = dx * dx + dy * dy; if (q2 >= 1) return 0; var sn = q2 > 1e-8 ? dy / Math.sqrt(q2) : 0; return P0 * Math.pow(1 - q2, 0.5 + 0.4 * Math.max(0, sn)) * (1 - 0.18 * Math.max(0, dy)); }   // in situ: biegun górny łagodniejszy
    var hasImp = impK || ensm || ld || (mast && O.env);
    if (hasImp) {
      var subP = O.plane === 'sub';
      impShape = function (s, y) { return impProf(s, y, (ld ? 0.75 : 1) * imp0.P) * (st.impScale == null ? 1 : st.impScale); };
      impG = new THREE.Group(); grp.add(impG);
      var mImp = mat('#ffffff', mast ? 0.32 : 0.92, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.28, metalness: 0.05, depthWrite: !mast });
      impSl = slab({ na: 56, nr: 16, mt: mImp, parent: impG, ro: 2 });
      var impBase = subP ? 0.1 : B.M_PEC + 0.04, impCol = new THREE.Color(O.te ? C.exp : C.imp);
      impSl.draw = function (sc) {
        impSl.upd('i' + sc.toFixed(3) + (st.expC || 0).toFixed(2), function (rho, ang, isTop, o3) {
          var s = imp0.c[0] + imp0.R * rho * Math.cos(ang), y = imp0.c[1] + imp0.R * 0.98 * rho * Math.sin(ang), h = impBase + (isTop ? impProf(s, y, (ld ? 0.75 : 1) * imp0.P * sc) + 0.12 * sc : 0);
          var p = B.P(s, y, h); o3[0] = p[0]; o3[1] = p[1]; o3[2] = p[2]; return o3;
        }, function (rho, ang, isTop, o) { var c0 = st.expC ? impCol.clone().lerp(new THREE.Color(C.imp), st.expC) : impCol; o[0] = c0.r; o[1] = c0.g; o[2] = c0.b; o[3] = 1; });
      };
      impSl.draw(1);
      if (O.plane === 'pre' || O.plane === 'sub') {
        admSl = slab({ na: 56, nr: 14, mt: mat('#ffffff', 0.92, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }), parent: O.plane === 'sub' ? grp : impG, topOnly: true, ro: 3 });
        var admC = new THREE.Color(C.adm), admD = admC.clone().multiplyScalar(0.9);
        admSl.upd('a', function (rho, ang, isTop, o3) {
          var s = imp0.c[0] + imp0.R * 1.04 * rho * Math.cos(ang), y = imp0.c[1] + imp0.R * 1.02 * rho * Math.sin(ang), h = impBase + impProf(s, y, imp0.P) + 0.22 + (rho > 0.96 ? -0.3 * (rho - 0.96) / 0.04 : 0);
          var p = B.P(s, y, h); o3[0] = p[0]; o3[1] = p[1]; o3[2] = p[2]; return o3;
        }, function (rho, ang, isTop, o) { var y = imp0.R * rho * Math.sin(ang), hatch = (Math.sin(rho * 40 + ang * 6) > 0.6) ? 1 : 0, c0 = hatch ? admD : admC; o[0] = c0.r; o[1] = c0.g; o[2] = c0.b; o[3] = O.plane === 'sub' ? (y < -0.6 ? 1 : 1 - sm((y + 0.6) / 0.6)) : 1; });
      }
      if (O.te) { teNeedle = new THREE.Group(); var tnd = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 8)), mat('#aab3bb', 1, { metalness: 0.8 })), tbar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.55, 3.6, 16)), mat('#e9eef2', 0.85)), tliq = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.45, 3.0, 16)), mat('#7fb6dc', 0.85));
        tnd.position.y = 1.7; tbar.position.y = 5.2; tliq.position.y = 5.0; teNeedle.add(tnd, tbar, tliq); teNeedle.userData.liq = tliq; grp.add(teNeedle); teNeedle.visible = false;
        port = new THREE.Mesh(track(new THREE.CylinderGeometry(0.75, 0.75, 0.3, 20)), mat('#9aa3ab', 1, { metalness: 0.6, roughness: 0.3 })); impG.add(port); }
    }
    var pocketL = null;
    if (impK) { var pl = []; for (var ia = 0; ia <= 48; ia++) { var aa = 2 * Math.PI * ia / 48; pl.push(B.P(imp0.c[0] + imp0.R * 1.08 * Math.cos(aa), imp0.c[1] + imp0.R * 1.06 * Math.sin(aa), O.plane === 'sub' ? 0.12 : B.M_PEC + 0.06)); }
      pocketL = tube(pl, 0.09, mat('#3a8fc6', 1, { emissive: '#103a5a', emissiveIntensity: 0.5 })); pocketL.mesh.visible = false; }
    // dreny
    var mDrain = mat(C.drain, 0.95, { roughness: 0.35 }), drains = [];
    function drain(pts) { var t2 = tube(pts, 0.17, mDrain); t2.mesh.visible = false; drains.push(t2); return t2; }
    if (mast || impK || ensm || ld || diep) drain([B.P(-6, -1.5, B.M_PEC + 0.3), B.P(-11, -4.2, B.M_PEC + 0.3), B.P(-16.5, -5.5, 1.6), B.P(-19.8, -7.4, 2.6), B.P(-20.6, -8.6, 5.2), B.P(-20.2, -9.8, 8)]);
    if (alnd || ld) drain([B.P(-17.5, 9.0, 1.2), B.P(-20, 5.5, 1.3), B.P(-21.2, 1.0, 1.6), B.P(-21.7, -1.6, 3.2), B.P(-21.4, -2.6, 6.5)]);

    /* ================= płat LD: wyspa skórna, szypuła ================= */
    var ldIsl = null, ldPed = [];
    if (ld) {
      ldIsl = sphere(1, mat(C.skin, 1, { roughness: 0.8 }), grp, 24); ldIsl.scale.set(B.LDISL.a * 0.92, B.LDISL.b * 0.9, 0.55);
      ldPed = [dtube(mA), dtube(mV), dtube(mN)];
    }
    /* ================= płat DIEP, mięśnie proste, naczynia nabrzuszne dolne głębokie ================= */
    var flap = null, flapS = { lift: 0, tr: 0, shape: 0, cut: 0 }, rectR = null, rectL = null, diea = null, ped = [], perfT = null, rectSlit = null;
    if (diep) {
      var AB = B.ABD, mRect = mat(C.rect, 1);
      [-1, 1].forEach(function (sg) {
        // mięsień prosty (ANAT.BODY): brzeg przyśrodkowy przy kresie białej, boczny — kresa półksiężycowata zwężająca się ku spojeniu; u — 0 przyśrodkowo, 1 bocznie
        var rs = sheet({ s0: 0, s1: 1, y0: AB.rect.y0, y1: -14, ds: 1 / 14, dy: 0.6, dw: true, rough: 0.6, sMap: function (u, y) { return sg * (AB.rect.med + u * (AB.rect.lat(y) - AB.rect.med)); } });
        var rc = new THREE.Color(C.rect);
        rs.upd('r', function (u, y) { return AB.rect.th * (1 - 0.5 * Math.pow(Math.abs(2 * u - 1), 4)); }, function (s, y, q2, o) { var stp = 0.85 + 0.15 * Math.cos(y * 1.2); o[0] = rc.r * stp; o[1] = rc.g * stp; o[2] = rc.b * stp; o[3] = 1; });
        if (sg < 0) rectR = rs; else rectL = rs;
      });
      diea = tube(AB.diea, 0.16, mA); tube(AB.diea.map(function (p) { return [p[0] + 0.22, p[1], p[2] - 0.05]; }), 0.13, mV);
      perfT = tube(AB.perf, 0.08, mA);
      rectSlit = smallBox(0.25, 3.0, 0.1, mat('#5b1f1b', 1)); rectSlit.position.fromArray(B.P(AB.perfS[0], AB.perfS[1] - 1.0, AB.rect.th + 0.05)); rectSlit.quaternion.setFromUnitVectors(new V3(0, 0, 1), V(B.N(AB.perfS[0]))); rectSlit.visible = false;
      var mFl = mat('#ffffff', 1, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 }), flC = new THREE.Color(C.fat), flSk = new THREE.Color(C.skin), flDe = new THREE.Color(C.dermis);
      flap = slab({ na: 64, nr: 18, mt: mFl, ro: 3 });
      var FL = AB.flap, CHc = [B.BR.c[0], B.BR.c[1] - 0.4], pu = (AB.perfS[0] - FL.c[0]) / FL.a, pv = (AB.perfS[1] - FL.c[1]) / FL.b, PF_RHO = Math.hypot(pu, pv), PF_ANG = Math.atan2(pv, pu);   // perforator w układzie płata
      var DN = AB.diea.filter(function (p) { return p[1] < AB.perf[0][1] - 0.3; }).reverse().map(function (p) { return V(p); });   // pień poniżej perforatora — ku początkowi
      flap.pos = function (rho, ang, isTop, o3) {
        // podbrzusze: soczewka; pierś: kopuła; przejście łukiem nad tułowiem
        var sA = FL.c[0] + FL.a * rho * Math.cos(ang), yA = FL.c[1] + FL.b * rho * Math.sin(ang), hA = 1.0 + flapS.lift * 4.0 + (isTop ? AB.fat * Math.pow(Math.max(0, 1 - Math.pow(rho, 4)), 0.35) : 0);
        var rC = 7.6 * (0.55 + 0.45 * flapS.shape), sC = CHc[0] + rC * rho * Math.cos(ang) * 1.05, yC = CHc[1] + rC * rho * Math.sin(ang) * (0.95 - 0.5 * (1 - flapS.shape) * 0) , hC = B.M_PEC + 0.04 + (isTop ? (3.0 + 1.9 * flapS.shape) * Math.pow(Math.max(0, 1 - rho * rho), 0.62 - 0.1 * flapS.shape + 0.55 * flapS.shape * Math.pow(Math.max(0, Math.sin(ang)), 1.2)) : 0);   // po ukształtowaniu: łagodny biegun górny
        if (flapS.tr <= 0.001) { var a = B.P(sA, yA, hA); o3[0] = a[0]; o3[1] = a[1]; o3[2] = a[2]; return o3; }
        var pa = B.P(sA, yA, hA), pb = B.P(sC, yC, hC), cc2 = [(pa[0] + pb[0]) / 2 - 3, (pa[1] + pb[1]) / 2, Math.max(pa[2], pb[2]) + 14];
        return bez(pa, cc2, pb, flapS.tr, o3);
      };
      flap.col = function (rho, ang, isTop, o) { var c0 = isTop ? (flapS.tr > 0.5 ? (rho < 0.28 ? flSk : flDe) : flSk) : flC; o[0] = c0.r; o[1] = c0.g; o[2] = c0.b; o[3] = 1; };
      ped = [dtube(mA), dtube(mV)];
      st.flapH = function (s, y) { if (flapS.tr < 0.999) return 0; var dd = Math.hypot(s - CHc[0], y - CHc[1]), r = dd / (7.6 * 1.0), sn = dd > 1e-6 ? Math.max(0, (y - CHc[1]) / dd) : 0; return r < 1 ? (3.0 + 1.9 * flapS.shape) * Math.pow(1 - r * r, 0.6 + 0.55 * flapS.shape * Math.pow(sn, 1.2)) : 0; };
    }
    // przecięte naczynia piersiowe wewnętrzne (DIEP): odcinek górny (do zespolenia) i dolny (podwiązany)
    var imaCut = null;
    if (diep) {
      imaCut = { aU: tube(PA.ima.filter(function (p) { return p[1] > 3.9; }).concat([B.P(-3.5, 4.0, -1.25)]), 0.15, mIma), aL: tube([B.P(-3.5, 3.3, -1.25)].concat(PA.ima.filter(function (p) { return p[1] < 3.3; })), 0.15, mIma),
        vU: tube(PA.imv.filter(function (p) { return p[1] > 3.9; }).concat([B.P(-2.85, 4.0, -1.35)]), 0.2, mImv), vL: tube([B.P(-2.85, 3.3, -1.35)].concat(PA.imv.filter(function (p) { return p[1] < 3.3; })), 0.2, mImv) };
      ['aU', 'aL', 'vU', 'vL'].forEach(function (k2) { imaCut[k2].mesh.visible = false; });
      imaCut.cpl = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.1, 8, 18)), mat('#f2f2f2', 1)); grp.add(imaCut.cpl); imaCut.cpl.position.fromArray(B.P(-2.85, 3.95, -1.35)); imaCut.cpl.quaternion.setFromUnitVectors(new V3(0, 0, 1), new V3(0, 1, 0)); imaCut.cpl.visible = false;
      imaCut.lig = [B.P(-3.5, 3.2, -1.25), B.P(-2.85, 3.2, -1.35)].map(function (p) { var l = new THREE.Mesh(track(new THREE.TorusGeometry(0.22, 0.07, 6, 14)), mat('#3b4048', 1)); l.position.fromArray(p); l.quaternion.setFromUnitVectors(new V3(0, 0, 1), new V3(0, 1, 0)); grp.add(l); l.visible = false; return l; });
    }

    /* ================= narzędzia: sonda gamma, igła, port, optyka, brzeg zabrodawkowy, RTG preparatu ================= */
    function probeTool(col) {
      var g = new THREE.Group(), body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.45, 8, 18)), mat(col || '#5d6b78', 1, { metalness: 0.5, roughness: 0.35 })), tip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.32, 1.4, 18)), mat('#c9ced4', 1, { metalness: 0.7, roughness: 0.25 }));
      body.position.y = 4.7; tip.position.y = 0.7; g.add(body, tip); grp.add(g); g.visible = false; return g;
    }
    function aim(g, tipP, dir) { g.position.copy(tipP); g.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir.clone().normalize()); }
    var probe = (sln || tad) ? probeTool() : null, probe2 = tad ? probeTool('#6d5a8a') : null;
    var needle = null, dots = [];
    if (sln || tad) {
      needle = new THREE.Group(); var ndl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 8)), mat('#aab3bb', 1, { metalness: 0.8 })), bar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.4, 0.4, 3.2, 14)), mat('#e9eef2', 0.85));
      ndl.position.y = 1.6; bar.position.y = 4.8; needle.add(ndl, bar); grp.add(needle); needle.visible = false;
      // znaczniki podane w skórę nad guzem, na godzinie guza (uwaga autora 2026-12-11; dawniej 4 punkty wokół otoczki)
      var bleb = sphere(0.5, mat(C.blue, 0.85, { depthWrite: false }), grp, 14); bleb.position.copy(PV(tum[0], tum[1], skinH(tum[0], tum[1]) - 0.3)); bleb.quaternion.setFromUnitVectors(new V3(0, 0, 1), V(B.N(tum[0]))); bleb.scale.set(1, 1, 0.45); bleb.visible = false; bleb.renderOrder = 7; dots.push(bleb);
    }
    // naczynie chłonne (niebieskie) od skóry nad guzem do węzła wartowniczego
    var lymphC = null, lymphM = null;
    if (sln || tad) {
      var n0 = B.NODES[0], lp = [B.P(tum[0], tum[1], skinH(tum[0], tum[1]) - 0.35), B.P(-15.9, 4.1, skinH(-15.9, 4.1) - 0.6), B.P(-17.3, 5.0, 2.0), B.P(n0[0] + 0.4, n0[1] - 0.5, n0[2])];
      lymphC = curve(lp); var lg = track(new THREE.TubeGeometry(lymphC, 60, 0.1, 6, false)); lymphM = new THREE.Mesh(lg, mat(C.blue, 1, { emissive: '#0a1a6a', emissiveIntensity: 0.6 })); grp.add(lymphM); lymphM.visible = false; lymphM.userData.g = lg;
    }
    var lclip = null; if (sln) { lclip = smallBox(0.4, 0.09, 0.1, mClip); lclip.position.copy(lymphC.getPointAt(0.86)); lclip.lookAt(lymphC.getPointAt(0.9)); lclip.visible = false; }
    // stół ex vivo (węzły wycięte z liczbą impulsów), RTG preparatu — przed pachą, od strony kamery
    var tableP = new V3(-25.2, 4.6, -1.4), xr = null;
    if (tad) {
      xr = new THREE.Group(); grp.add(xr); xr.position.set(-25.6, 5.4, -1.2); xr.quaternion.setFromUnitVectors(new V3(0, 0, 1), new V3(-0.88, 0.17, 0.43).normalize());
      var plate = smallBox(6.4, 4.6, 0.15, mat('#111518', 1, { roughness: 0.9 }), xr), mX = mat('#9aa4ad', 1, { emissive: '#3a4450', emissiveIntensity: 0.6 }), mXc = mat('#ffffff', 1, { emissive: '#ffffff', emissiveIntensity: 0.9 });
      [[-1.6, 0.6, 0.55], [0.4, -0.9, 0.45], [1.8, 0.9, 0.42]].forEach(function (q2) { var s3 = sphere(q2[2], mX, xr, 16); s3.position.set(q2[0], q2[1], 0.25); s3.scale.set(1.25, 0.95, 0.4); });
      var xc = smallBox(0.42, 0.09, 0.05, mXc, xr); xc.position.set(-1.5, 0.65, 0.5); xc.rotation.z = 0.6; var xs = smallBox(0.12, 0.42, 0.05, mXc, xr); xs.position.set(-1.85, 0.4, 0.5); xs.rotation.z = -0.4;
      xr.visible = false; xr.userData.clip = xc;
    }
    // E-NSM: port, optyka, narzędzie energetyczne; brzeg zabrodawkowy
    var portT = null, scope = null, energy = null, retroA = null;
    if (ensm) {
      var pc = skinPt(-20.9, 4.6, 0.3), pn = V(B.N(-20.9));
      portT = new THREE.Mesh(track(new THREE.CylinderGeometry(1.35, 1.2, 2.0, 22, 1, true)), mat('#4a5560', 0.9, { side: THREE.DoubleSide, metalness: 0.3 })); portT.position.copy(pc); portT.quaternion.setFromUnitVectors(new V3(0, 1, 0), pn); grp.add(portT); portT.visible = false;
      scope = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.28, 18, 12)), mat('#2d3540', 1, { metalness: 0.6, roughness: 0.3 })); grp.add(scope); scope.visible = false;
      energy = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.2, 17, 10)), mat('#c9ced4', 1, { metalness: 0.7, roughness: 0.3 })); grp.add(energy); energy.visible = false;
    }
    var retroAr = null;
    if (O.nsm || ensm) { retroAr = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.3, 0.9, 20)), mat('#e8b48e', 1, { roughness: 0.7 })); grp.add(retroAr); retroAr.visible = false; }
    // „rekonstrukcja” w SSM/NSM (mastektomia): półprzezroczysta bryła pod kopertą
    /* ================= etykiety ================= */
    var L = {
      inc: INC ? lab(INC.name, INC.sub, A.COL.cut, 'cut') : null, scar: lab('Blizna', 'szew śródskórny', '#7d4a42'),
      nac: lab('Otoczka i brodawka', '', C.areola), imf: lab('Fałd podpiersiowy', '', '#8a6a5c', 'ghost'),
      gland: lab('Gruczoł piersiowy', '', '#d9a66a'), tail: lab('Ogon pachowy (Spence’a)', '', '#d9a66a'), tum: lab('Guz', '', C.tum),
      pec: lab('Mięsień piersiowy większy', '', C.pec), pmin: lab('Mięsień piersiowy mniejszy', '', C.pmin), serr: lab('Mięsień zębaty przedni', '', C.serr), ld: lab('Mięsień najszerszy grzbietu', '', C.ld),
      axv: lab('Żyła pachowa', 'granica górna', C.vein), ltn: lab('Nerw piersiowy długi', 'na mięśniu zębatym przednim', C.nerve), td: lab('Pęczek piersiowo-grzbietowy', 'nerw, tętnica i żyła', C.nerve),
      icbn: lab('Nerw międzyżebrowo-ramienny', 'zachowany', C.nerve), mpn: lab('Pęczek piersiowy przyśrodkowy', '', C.nerve),
      n1: lab('Węzły poziomu I', 'bocznie od mięśnia piersiowego mniejszego', C.n1), n2: lab('Węzły poziomu II', 'za mięśniem piersiowym mniejszym', C.n2), n3: lab('Węzły poziomu III', 'podobojczykowe', C.n3),
      rib: lab('Żebra i mięśnie międzyżebrowe', '', '#9a8f7a')
    };
    if (bcs) { L.wire = lab('Drut z haczykiem', 'założony przed operacją', '#7d868e'); L.spec = lab('Preparat', 'guz z marginesem prawidłowej tkanki', C.gland); L.th1 = lab('1 nić', 'brzeg górny', C.sut); L.th2 = lab('2 nici', 'brzeg przyśrodkowy', C.sut); L.th3 = lab('3 nici', 'brzeg dolny', C.sut);
      L.mmg = lab('Mammograf śródoperacyjny', 'RTG preparatu w sali operacyjnej', '#7d868e'); L.xTum = lab('Guz', 'biały, w części środkowej preparatu', '#9aa3ab'); L.xMark = lab('Znacznik w guzie', 'sprężynka w żelu, założona przy biopsji', '#9aa3ab');
      if (op === 'bcs-wle') L.xWire = lab('Drut z haczykiem', 'usunięty razem z preparatem', '#8d969e');
      L.cav = lab('Loże po wycięciu', 'od tkanki podskórnej do powięzi', C.cav); L.clips = lab('Klipsy tytanowe', 'ściany i dno loży — boost', '#8f98a2'); L.ink = lab('Margines', '„no ink on tumour”', A.COL.cut, 'cut');
      if (op === 'bcs-rb') { L.ring = lab('Pierścień deepitelializowany', 'między dwoma okręgami', C.dermis); L.purse = lab('Szew okrężny (round block)', 'niewchłanialny, do średnicy otoczki', C.sut); L.adv = lab('Przesunięte płaty gruczołu', 'ubytek zamknięty', '#d9a66a'); }
      if (op === 'bcs-wise') { L.ped = lab('Szypuła górno-przyśrodkowa', 'skóra deepitelializowana', C.dermis); L.newN = lab('Nowe położenie brodawki', 'otwór „dziurki od klucza”', '#8a6a5c', 'ghost'); L.pill = lab('Filary gruczołu zszyte', 'blizna w kształcie odwróconego T', '#d9a66a'); L.sym = lab('Pierś przeciwna', 'symetryzacja', C.skin); }
    }
    if (mast || ensm) { L.plane = lab('Płaszczyzna powięzi powierzchownej', 'płat z tkanką podskórną', '#c99a1a'); L.fasc = lab('Powięź mięśnia piersiowego większego', 'usuwana z gruczołem', '#d8c8b0'); L.drain = lab('Dren ssący', '', '#8fa1ad'); L.env = lab('Koperta skórna', O.nsm ? 'z otoczką i brodawką' : '', C.skin); L.recon = lab('Natychmiastowa rekonstrukcja', 'zakładka „Rekonstrukcja”', '#7ea9c2'); L.retro = lab('Margines zabrodawkowy', 'wysłany osobno', '#d89a70'); L.flat = lab('Płaty przyłożone do ściany', 'blizna poprzeczna', C.skin); L.isl = lab('Wyspa skórna z otoczką', 'usuwana z gruczołem', C.areola); }
    if (impK || ensm || ld) { L.imp = lab(O.te ? 'Ekspander tkankowy' : 'Implant', O.te ? 'z wbudowanym zaworem' : 'silikonowy', '#7ea9c2'); L.adm = lab(O.plane === 'sub' ? 'Macierz (ADM) — „temblak”' : 'Macierz (ADM) lub siatka', O.plane === 'sub' ? 'od brzegu mięśnia do fałdu' : 'okrywa przód implantu', '#b9ad90'); L.pocket = lab(O.plane === 'sub' ? 'Kieszeń podmięśniowa' : 'Kieszeń przedmięśniowa', O.plane === 'sub' ? 'dolne przyczepy mięśnia przecięte' : 'przed powięzią mięśnia', '#7ea9c2'); L.drain = lab('Dren ssący', '', '#8fa1ad'); L.env = lab('Koperta skórna', 'po mastektomii oszczędzającej brodawkę', C.skin); }
    if (O.te) { L.port = lab('Zawór ekspandera', 'wkłucie przez skórę', '#6d7780'); L.fill = lab('Wypełnianie', 'sól fizjologiczna co 1–2 tygodnie', '#3a8fc6'); L.exch = lab('Implant docelowy', 'w miejsce ekspandera', '#7ea9c2'); }
    if (ld) { L.ldF = lab('Płat mięśnia najszerszego grzbietu', '', C.ld); L.ldI = lab('Wyspa skórna', 'zastąpi skórę otoczki', C.skin); L.ldP = lab('Szypuła piersiowo-grzbietowa', 'zachowana', C.art); L.tun = lab('Tunel w pasze', '', '#8a6a5c', 'ghost'); L.ssm = lab('Ubytek po mastektomii (SSM)', '', C.areola); }
    if (diep) { L.flap = lab('Płat DIEP', 'skóra i tkanka podskórna podbrzusza', C.fat); L.perf = lab('Perforator', 'przez mięsień prosty brzucha', C.art); L.diea = lab('Naczynia nabrzuszne dolne głębokie', 'szypuła płata', C.art); L.rect = lab('Mięsień prosty brzucha', 'zachowany', C.rect);
      L.ima = lab('Tętnica i żyła piersiowa wewnętrzna', 'III przestrzeń międzyżebrowa', C.art); L.anA = lab('Zespolenie tętnicze', 'koniec-do-końca', C.art); L.anV = lab('Zespolenie żylne', 'sprzęgacz (coupler)', C.vein); L.umb = lab('Pępek', 'przemieszczony', '#a86a5c'); L.abdC = lab('Zamknięcie podbrzusza', 'jak plastyka powłok', '#7d4a42'); L.ssm = lab('Wyspa skórna płata', 'w miejscu otoczki', C.skin); L.win = lab('Okno w mięśniu piersiowym większym', '', C.pec); }
    if (ensm) { L.port = lab('Port jednodostępowy', 'insuflacja CO₂', '#4a5560'); L.scope = lab('Optyka', '', '#2d3540'); L.en = lab('Narzędzie energetyczne', '', '#9aa3ab'); L.rplane = lab('Przestrzeń zagruczołowa', 'na powięzi mięśnia piersiowego większego', '#4a9ac2'); L.out = lab('Gruczoł wydobyty przez pachę', '', '#d9a66a'); }
    if (sln || tad) { L.inj = lab('Wstrzyknięcie nad guzem', 'Tc-99m i barwnik niebieski — śródskórnie', C.blue); L.lymph = lab('Niebieskie naczynie chłonne', '', C.blue); L.sln = lab('Węzeł wartowniczy', 'gorący i niebieski', C.blue); L.probe = lab('Sonda gamma', '', '#5d6b78');
      L.c0 = lab('Najgorętszy węzeł', '1250 imp./10 s (100%)', C.hot); L.c1 = lab('Drugi węzeł', '180 imp./10 s (14%) — usunięty', C.hot); L.cb = lab('Loże', '40 imp./10 s (3%) — koniec', '#5d6b78'); L.tbl = lab('Pomiar ex vivo', '≥ 10% najgorętszego — usunąć', C.hot); }
    if (sln) L.lcl = lab('Klips na naczyniu chłonnym', 'doprowadzającym', '#8f98a2');
    if (tad) { L.clipN = lab('Węzeł z klipsem', 'przerzut przed leczeniem', '#8f98a2'); L.seed = lab('Znacznik', 'ziarno I-125 / magnetyczny', '#8a949e'); L.probe2 = lab('Detektor znacznika', '', '#6d5a8a'); L.x = lab('RTG preparatu', 'klips w wyciętym węźle', '#e8ecef'); L.n3x = lab('3 węzły', 'węzeł z klipsem + 2 wartownicze', C.n1); }
    if (alnd) { L.block = lab('Blok poziomów I–II', '≥ 10 węzłów', C.n1); L.ret = lab('Mięsień piersiowy mniejszy', 'odciągnięty przyśrodkowo', C.pmin); }
    var tmpV = new V3();

    /* ================= stan w chwili m ================= */
    var tool = { d: d, grp: grp, overlay: false, el: null, labels: labels,
      update: function (m) {
        var fk = FR[S.frame] ? FR[S.frame].k : '', fP = fk === 'post';
        labels.forEach(function (Lb) { Lb.alpha = 0; });
        var acc = lin('acc', m), incT = clamp01(acc / 0.3), openO = sm((acc - 0.35) / 0.45);
        // wartości domyślne
        st.gk = 1; st.env = 0; st.rep = 0; st.lift = 0; st.open = 0; st.isl = 0; st.rim = 1; st.cutE = 0; st.closeE = 0; st.ring = 0; st.ringR = 3.6; st.wise = 0; st.wiseD = 0; st.wiseC = 0; st.ldIsl = 0; st.ldClose = 0; st.abd = 0; st.abdClose = 0; st.nac = 1; st.impScale = 1; st.expC = 0; st.nacGone = 0;
        cur = Object.assign({}, brP); cav.r = 0; glHole = 0; nacC[0] = B.BR.c[0]; nacC[1] = B.BR.c[1];
        var glOp = 0.7, glVis = true, glPeel = 0, glOut = 0, glFade = 1, incOn = incT, incVis = acc < 0.75, scarOn = false, skA = 0.84, pecOp = 1, axOn = axOp || alnd;
        var blockOut = 0, blockFade = 1, fatOp = axOp || alnd ? 0.55 : 0.3, pmajOp = 0.95, hiV = 0, hiL = 0, hiT = 0, hiI = 0, retr = 0, impOn = false, impOff = new V3(), impScale = 1, admOn = false, drainOn = false, nipOn = true;
        pec.lift = 0; pec.rel = 0; pec.imp = 0; pec.win = 0; pec.impTop = null; pminRet = 0; ldS.lift = 0; ldS.tr = 0;
        /* ---- BCS ---- */
        if (bcs) {
          var lc = lin('loc', m), ex = lin('exc', m), cl = lin('clip', m), cs = lin('close', m), cso = ph('close', m);
          st.open = openO * (1 - sm((cs - 0.45) / 0.45)); scarOn = cs > 0.85 || fP; incVis = op === 'bcs-wise' ? m < T.exc[0] + 0.3 : acc < 0.8;
          skA = fk === 'acc' ? 0.94 : fk === 'post' ? 0.95 : fk === 'loc' ? 0.6 : fk === 'close' ? 0.88 : 0.72;
          var cavOn = ex > 0.25 && cs < 0.98, cr = (specR ? specR[0] * 0.95 : 2) * (1 - sm((cs - 0.1) / 0.7));
          if (op !== 'bcs-wise') { cav.c = [tum[0], tum[1]]; cav.ry = specR[1] / specR[0]; cav.r = cavOn ? cr * sm((ex - 0.25) / 0.3) : 0; }
          if (op === 'bcs-rb') { st.ring = sm((acc - 0.12) / 0.25); st.ringR = 3.6 - 1.55 * sm((cs - 0.5) / 0.4); if (cs > 0.98 || fP) st.ring = 0; cur.H = 4.4 - 0.35 * cso; }
          if (op === 'bcs-wise') {
            st.wiseD = sm((acc - 0.25) / 0.35); st.open = 0; st.wise = sm((ex - 0.2) / 0.4) * (1 - sm((cs - 0.55) / 0.4)); st.wiseC = sm((cs - 0.2) / 0.5);
            glHole = sm((ex - 0.2) / 0.4) * (1 - sm((cs - 0.3) / 0.4));
            cur = lerpBr(brP, brW2, cso); nacC[0] = B.BR.c[0] + (WI.nc[0] - B.BR.c[0]) * sm((cs - 0.05) / 0.5); nacC[1] = B.BR.c[1] + (WI.nc[1] - B.BR.c[1]) * sm((cs - 0.05) / 0.5);
            if (fP) { cur = Object.assign({}, brW2); nacC[0] = WI.nc[0]; nacC[1] = WI.nc[1]; }
          }
          glOp = fk === 'acc' ? 0.35 + 0.25 * openO : 0.62;
          // preparat: uniesienie z loży i odsunięcie; klipsy w lożu
          if (specG) {
            var so = sm((ex - 0.35) / 0.55), side2 = V(B.N(tum[0]));
            specG.visible = ex > 0.2 && !fP && fk !== 'close';
            var sOff = op === 'bcs-wise' ? new V3(-7, 5.5, 2) : new V3(-2.5, 1.5, 0);
            specG.position.copy(side2).multiplyScalar(6 * so).addScaledVector(sOff, so);
            if (fk === 'clip') { specG.position.copy(side2).multiplyScalar(6).add(sOff); }
            specG.quaternion.identity();
            specG.userData.th.forEach(function (g2, k) { g2.visible = cl > 0.08 + k * 0.12; });
            bedClips.forEach(function (c2, i) { c2.visible = (cl > 0.48 + i * 0.09 || (m > T.clip[1] && cs < 0.15)) && !fP; });
            // mammografia preparatu: preparat płasko na tacce wysuniętej szuflady (brzeg górny ku tyłowi aparatu), szuflada zamknięta, zdjęcie, obraz na ekranie
            if (mmg) {
              var mq = lin('mmg', m), U = mmg.userData; mmg.visible = fk === 'mmg';
              if (fk === 'mmg') {
                var dz = 7 * (1 - sm((mq - 0.42) / 0.14)), mv = sm((mq - 0.04) / 0.34); U.drw.position.z = dz; U.door.visible = dz < 0.15;
                var A0 = specP.clone().add(side2.clone().multiplyScalar(6)).add(sOff), B0 = new V3(0, 5.83 + specR[2], dz).applyEuler(mmg.rotation).add(mmg.position);
                var qF = new THREE.Quaternion().setFromUnitVectors(tn, new V3(0, 1, 0)), back = new V3(0, 0, -1).applyEuler(mmg.rotation), top2 = new V3(0, 1, 0).applyQuaternion(qF); top2.y = 0;
                qF.premultiply(new THREE.Quaternion().setFromUnitVectors(top2.normalize(), back));
                var qS = new THREE.Quaternion().slerp(qF, mv), cS = A0.lerp(B0, mv).add(new V3(0, 4 * Math.sin(Math.PI * mv), 0));
                specG.quaternion.copy(qS); specG.position.copy(cS).sub(specP.clone().applyQuaternion(qS));
                U.lamp.material.emissiveIntensity = mq > 0.57 && mq < 0.68 ? 1.8 : 0; U.scr.material.opacity = sm((mq - 0.64) / 0.1);
              }
            }
            if (cavM) { cavM.visible = op !== 'bcs-wise' && cav.r > 0.05; var csc = cav.r / Math.max(0.01, specR[0] * 0.95); cavM.scale.set(specR[0] * 0.95 * csc, 2 * specR[2] * 0.95 * csc + 0.05, specR[1] * 0.95 * csc); }
            if (tumM) tumM.visible = !(ex > 0.25);
          }
          if (wire) wire.visible = m < T.exc[0] + 0.3;
          if (tumM && ex > 0.25 && specG) { tumM.visible = false; }
        }
        /* ---- mastektomia ---- */
        if (mast) {
          var fl = lin('flap', m), gq = lin('gland', m), cq = lin('close', m), nq = lin('nac', m), aq = lin('alnd', m);
          st.cutE = incT; incVis = INC.ell || INC.circ ? gq < 0.45 && !past('gland', m) : acc < 0.5; st.open = O.inc === 'imf' ? openO * (O.env ? 1 : 1 - cq) : O.inc === 'ssm' ? openO : 0;
          if (INC.ell || INC.circ) { st.isl = sm((gq - 0.35) / 0.4); st.rim = 1; }
          if (INC.ell) { st.closeE = 0; if (cq > 0) { st.isl = 1 - sm((cq - 0.3) / 0.5); } }
          if (O.flat) { st.gk = 1 - sm((gq - 0.3) / 0.6); st.env = Math.max(0, (1 - sm((cq) / 0.7))) * sm((gq - 0.3) / 0.6) * 0.92; if (past('close', m)) st.env = 0; }
          else { st.gk = 1 - sm((gq - 0.3) / 0.6); st.env = sm((gq - 0.3) / 0.6) * 0.96; }
          st.lift = 0.45 * sm(fl / 0.6) * (1 - sm((cq - 0.1) / 0.5)) * (O.flat ? 1 : 0.6);
          if (O.inc === 'ssm' || INC.ell) { st.nac = 1 - st.isl; st.nacGone = past('gland', m) || gq > 0.75 ? 1 : 0; nipOn = !st.nacGone; }
          glPeel = O.flat ? sm((gq - 0.05) / 0.6) : 0; glOut = O.flat ? (O.alnd ? sm((aq - 0.7) / 0.3) : sm((gq - 0.55) / 0.45)) : sm((gq - 0.15) / 0.7);
          glVis = glOut < 0.98; glOp = fk === 'acc' ? 0.45 : 0.75; skA = fk === 'acc' ? 0.92 : fk === 'flap' ? 0.42 : 0.38; if (fP) skA = 0.95; if (fk === 'close' && O.flat) skA = 0.6 + 0.3 * cq;
          if (O.env) { impOn = gq > 0.85 || cq > 0 || fP; if (impOn) st.rep = 0.0; }
          drainOn = cq > 0.4 || fP; scarOn = O.flat ? cq > 0.75 || fP : (O.inc === 'imf' ? cq > 0.7 || fP : fP || cq > 0.7);
          if (O.inc === 'imf' && O.env) st.open = openO * (1 - sm((cq - 0.45) / 0.45));
          if (O.inc === 'ssm') st.open = openO;
          if (O.alnd) { blockOut = sm((aq - 0.6) / 0.4); fatOp = 0.55 - 0.25 * sm(aq / 0.5); retr = sm(aq / 0.3) * (1 - sm((aq - 0.85) / 0.15)); pmajOp = fk === 'alnd' ? 0.45 : 0.95; hiV = fk === 'alnd' && aq < 0.6 ? 1 : 0; }
          if (O.nsm) { nipOn = true; }
          if (plane) planeUpd(plane, (O.inc === 'imf' ? 1.5 : 1) * 16 * sm(fl / 0.85) * (gq < 0.95 ? 1 : 0), 0.1, planeC, 'p');
          if (plane) plane.mesh.visible = fl > 0.02 && gq < 0.6 && fk !== 'acc';
        }
        /* ---- rekonstrukcja implantem ---- */
        if (impK) {
          var pk = lin('pocket', m), adq = lin('adm', m), iq = lin('imp', m), clq = lin('close', m), teq = lin('te', m), fiq = lin('fill', m), exq = lin('exch', m);
          st.gk = 0; glVis = false; st.env = 0.42; st.open = O.inc === 'imf' ? 1 : 0; incVis = false; incOn = 0;
          var inPlace = O.te ? sm((teq - 0.15) / 0.5) : sm((iq - 0.1) / 0.6);
          impOn = O.te ? teq > 0.05 || past('te', m) : iq > 0.02 || past('imp', m) || fk === 'adm';
          if (fk === 'adm' && O.plane === 'pre') { impOn = true; inPlace = 0; }
          var fillS = O.te ? 0.55 + 0.5 * sm(fiq / 0.9) * (1 - 0 * exq) : 1; if (O.te && exq > 0) fillS = 1.05 - 0.05 * sm(exq);
          st.impScale = fillS; st.rep = inPlace; st.env = 0.42 * (1 - inPlace);
          impOff.set(9.5 * (1 - inPlace), -8.0 * (1 - inPlace), 7.0 * (1 - inPlace)); impScale = 0.8 + 0.2 * inPlace;
          if (O.te && exq > 0) { st.expC = sm((exq - 0.35) / 0.3); var out2 = Math.sin(Math.PI * clamp01((exq - 0.1) / 0.6)); impOff.set(0, -6 * out2, 6 * out2); st.rep = 1 - out2; }
          admOn = O.te ? m > T.pocket[1] + 0.2 : (adq > (O.plane === 'pre' ? 0.15 : 0.2) || past('adm', m));
          if (O.plane === 'sub') { pec.lift = sm(pk / 0.5) * (1 - inPlace); pec.rel = sm((pk - 0.3) / 0.6); pec.imp = inPlace; pec.impTop = function (s, y) { return impShape(s, y) + 0.1 - B.M_PEC; }; }
          st.open = 1 - sm((O.te ? Math.max(sm((teq - 0.7) / 0.3), exq > 0 ? 1 - Math.sin(Math.PI * clamp01((exq - 0.05) / 0.8)) : 0) : clq) / 1);
          if (O.te && fiq > 0 && exq === 0) st.open = 0;
          drainOn = (O.te ? teq > 0.6 && fiq === 0 : clq > 0.3) || fP; scarOn = st.open < 0.05;
          skA = fk === 'acc' ? 0.55 : fk === 'pocket' ? 0.38 : fP ? 0.86 : fk === 'close' ? 0.6 : 0.45; if (O.te && fk === 'fill') skA = 0.7;
          pmajOp = fk === 'pocket' && O.plane === 'sub' ? 1 : 0.95; if (pocketL) pocketL.mesh.visible = fk === 'pocket' && pk > 0.35;
        }
        /* ---- płat LD ---- */
        if (ld) {
          var hv = lin('harv', m), tn2 = lin('tun', m), isq = lin('inset', m);
          st.gk = 0; glVis = false; st.env = 0.4 * (1 - sm(isq / 0.8)); st.cutE = incT; st.isl = sm((acc - 0.3) / 0.25); st.nac = 1 - st.isl; st.nacGone = acc > 0.55 ? 1 : 0; st.open = openO;
          incVis = acc < 0.45; incOn = incT;
          drawL(ldIslL, sm((acc - 0.45) / 0.35) * (hv < 0.35 ? 1 : 0));
          ldS.lift = sm(hv / 0.6); ldS.tr = sm(tn2 / 0.9); if (past('tun', m)) ldS.tr = 1;
          st.ldIsl = sm((hv - 0.1) / 0.3); st.ldClose = sm((tn2 - 0.6) / 0.4);
          impOn = isq > 0.05 || fP; st.impScale = 1; st.rep = sm(isq / 0.7); impOff.set(0, -6 * (1 - sm(isq / 0.5)), 6 * (1 - sm(isq / 0.5)));
          st.flapH = function (s, y) { if (ldS.tr < 0.999) return 0; var r = Math.hypot(s - CH_C[0], y - CH_C[1]) / 9.5; return r < 1 ? 1.4 * Math.sqrt(1 - r * r) + (impShape ? impShape(s, y) * st.rep : 0) : 0; };
          st.open = openO * (1 - sm((isq - 0.5) / 0.5)); scarOn = isq > 0.9 || fP;
          skA = fk === 'acc' ? 0.6 : fk === 'harv' ? 0.55 : fk === 'tun' ? 0.4 : fP ? 0.86 : 0.5;
          drainOn = isq > 0.6 || fP;
        }
        /* ---- DIEP ---- */
        if (diep) {
          var hq = lin('harv', m), rq = lin('rec', m), anq = lin('anast', m), inq = lin('inset', m);
          st.gk = 0; glVis = false; st.env = 0.4; st.cutE = incT; st.isl = sm((acc - 0.25) / 0.2); st.nac = 1 - st.isl; st.nacGone = acc > 0.45 ? 1 : 0; st.open = 0; incVis = acc < 0.45; incOn = incT;
          drawL(abdL, sm((acc - 0.45) / 0.35) * (hq < 0.3 ? 1 : 0));
          flapS.lift = sm((hq - 0.1) / 0.5) * (1 - sm(anq / 0.1)); flapS.tr = sm((anq - 0.12) / 0.4); flapS.shape = sm((inq) / 0.8); if (fP) { flapS.tr = 1; flapS.shape = 1; }
          st.abd = sm((hq - 0.05) / 0.25); st.abdClose = sm((inq - 0.2) / 0.6); if (fP) st.abdClose = 1;
          st.env = 0.4 * (1 - flapS.tr);
          pec.win = sm(rq / 0.4) * (1 - sm((inq - 0.5) / 0.5)); if (fP) pec.win = 0;
          rectSlit.visible = hq > 0.35 && (fk === 'harv' || fk === 'anast' && anq < 0.2);
          skA = fk === 'acc' ? 0.9 : fk === 'harv' ? 0.85 : fk === 'rec' ? 0.1 : fk === 'anast' ? 0.5 : fP ? 0.94 : 0.62; if (fk === 'rec') pmajOp = 0.22;
          drainOn = inq > 0.6 || fP; scarOn = inq > 0.85 || fP;
        }
        /* ---- E-NSM ---- */
        if (ensm) {
          var rt = lin('retro', m), scq = lin('sc', m), nq2 = lin('nac', m), spq = lin('spec', m), iq2 = lin('imp', m);
          st.open = openO * (1 - sm((iq2 - 0.6) / 0.4)); incVis = acc < 0.6;
          st.gk = 1 - sm((spq - 0.2) / 0.6); st.env = sm((spq - 0.2) / 0.6) * 0.95 * (1 - sm(iq2 / 0.7)); st.lift = 0.35 * sm(scq / 0.3) * (1 - sm((spq - 0.4) / 0.4));
          glOut = sm((spq - 0.1) / 0.8); glVis = glOut < 0.98; glOp = 0.7;
          impOn = iq2 > 0.02 || fP; st.rep = sm((iq2 - 0.15) / 0.65); impOff.copy(PV(-21, 4.6, 6).sub(PV(-10.9, -0.3, 3))).multiplyScalar(1 - st.rep); impScale = 0.6 + 0.4 * st.rep;
          admOn = impOn;
          if (plane) { planeSrc = [-20.5, 4.6]; planeUpd(plane, 22 * sm(scq / 0.9), 0.1, planeC, 'p'); plane.mesh.visible = scq > 0.02 && spq < 0.3; }
          if (retro) { planeSrc = [-20.5, 4.6]; planeUpd(retro, 22 * sm(rt / 0.9), -0.05 - B.M_PEC + B.M_PEC + 0.02, retroC, 'r'); retro.mesh.visible = rt > 0.02 && spq < 0.4; }
          skA = fk === 'acc' ? 0.78 : fP ? 0.86 : 0.42; drainOn = iq2 > 0.7 || fP; scarOn = iq2 > 0.9 || fP;
        }
        /* ---- pacha: węzeł wartowniczy, TAD, limfadenektomia ---- */
        var probeOn = false, probe2On = false;
        if (axOp) {
          st.open = openO; incVis = acc < 0.85 && (sln || tad ? acc > 0.62 || acc < 0.05 : true);
          if (sln || tad) { incOn = sm((acc - 0.7) / 0.15); st.open = sm((acc - 0.82) / 0.18); }
          var cnt = lin(sln ? 'count' : 'xray', m), ex2 = lin('exc', m);
          if (fP) { st.open = 0; scarOn = true; } else if ((sln && fk === 'count' && cnt > 0.85)) { st.open = 1 - sm((cnt - 0.85) / 0.15); }
          skA = fk === 'acc' ? 0.8 : fP ? 0.86 : 0.32; pmajOp = fk === 'acc' ? 0.95 : fk === 'anat' || kind === 'alnd' ? 0.42 : 0.6; glOp = 0.32;
          fatOp = sln || tad ? 0.45 : 0.55;
          if (kind === 'alnd') {
            var lt = lin('lat', m), vq = lin('vein', m), mq = lin('med', m), rq2 = lin('rem', m);
            hiL = fk === 'lat' ? 1 : 0; hiT = fk === 'lat' ? 1 : 0; hiV = fk === 'vein' ? 1 : 0; hiI = fk === 'vein' ? 1 : 0;
            fatOp = 0.55 - 0.12 * sm(lt) - 0.12 * sm(vq) - 0.1 * sm(mq); retr = sm(mq / 0.4) * (1 - sm((rq2 - 0.7) / 0.3)); if (fk === 'med') hiL = 0;
            blockOut = sm((rq2 - 0.25) / 0.7); if (fP) blockOut = 1; drainOn = fP; if (fP) { pmajOp = 0.55; }
          }
        }
        /* ---- skóra ---- */
        skinA = skA; mSkin.transparent = mSkinL.transparent = true; skinUpd();
        if (INC && INC.pts && O.inc !== 'wise') lensRim(rimM[0], INC.pts, INC.w, st.open); else if (INC && INC.ext) lensRim(rimM[0], INC.ext, 0.9, st.open); else rimM[0].visible = false;
        if (INC && INC.ell) loopRim(rimM[1], ellPts(INC.ell, 48), st.isl > 0.5 && !(fP)); else if (wisePoly) loopRim(rimM[1], wisePoly.poly, st.wise > 0.5); else if (INC && INC.circ) loopRim(rimM[1], circPts(B.BR.c, INC.circ, 40).slice(0, 40), st.isl > 0.5 && !fP && !(ld && lin('inset', m) > 0.6) && !(diep && (lin('inset', m) > 0.6 || fP))); else rimM[1].visible = false;
        setOp(armSk.mt, axOp || alnd ? (fk === 'acc' ? 0.85 : 0.78) : ld && /^(harv|tun)$/.test(fk) ? 0.45 : 0.9);
        incL.forEach(function (L2) { drawL(L2, incOn); if (!incVis) L2.m.visible = false; });
        scarL.forEach(function (L2) { L2.m.visible = scarOn && !(diep && L2 === abdScar && !(st.abdClose > 0.9)); if (diep && L2 !== abdScar) L2.m.visible = false; if (ld) L2.m.visible = scarOn && L2 !== scarL[1]; });
        if (diep && abdScar) abdScar.m.visible = st.abdClose > 0.9;
        if (ld && scarL.length) { scarL.forEach(function (L2) { L2.m.visible = false; }); }
        // brodawka
        var nipH = skinH(nacC[0], nacC[1]), nN = V(B.N(nacC[0])); nip.position.copy(PV(nacC[0], nacC[1], nipH + 0.4)); nip.quaternion.setFromUnitVectors(new V3(0, 1, 0), nN);
        nip.visible = nipOn && st.nac > 0.5 && !st.nacGone && !ld && !diep;
        /* ---- gruczoł ---- */
        glandUpd(); glG.visible = glVis && (!axOp || true); setOp(mGl, glOp * glFade);
        glPiv.quaternion.setFromAxisAngle(new V3(0, 1, 0), -1.75 * glPeel);
        if (O.flat) glPiv.position.copy(hinge).add(new V3(-6 * glOut, 2 * glOut, 8 * glOut)); else glPiv.position.copy(hinge).add(V(B.N(-10.9)).multiplyScalar(8 * glOut)).add(ensm ? new V3(-8 * glOut, 3 * glOut, 0) : new V3(0, -3 * glOut, 0));
        if (glOut > 0) { var gs = 1 - (ensm ? 0.7 : 0.35) * glOut; glG.scale.set(gs, gs, gs); glG.position.copy(hinge).negate().multiplyScalar(gs); } else { glG.scale.set(1, 1, 1); glG.position.copy(hinge).negate(); }
        setOp(mGl, glOp * (1 - sm((glOut - 0.5) / 0.5)));
        if (O.alnd && glOut > 0) { blockG.position.copy(glPiv.position).sub(hinge); }
        /* ---- mięśnie ---- */
        pminRet = retr; pmin.upd('pn' + retr.toFixed(3), pminFib); setOp(pmin.mt, axOn ? 0.95 : 0.9);
        pecUpd(); setOp(pmaj.mt, pmajOp);
        if (ld) ldUpd();
        /* ---- pacha: blok, podświetlenia ---- */
        if (!O.alnd) blockG.position.set(-4 * blockOut, 3 * blockOut, 9 * blockOut);
        else if (glOut <= 0) blockG.position.set(-4 * blockOut, 3 * blockOut, 9 * blockOut);
        blockG.visible = blockOut < 0.98; setOp(mFat, fatOp * (1 - sm((blockOut - 0.5) / 0.5)));
        [mN1, mN2].forEach(function (mt) { setOp(mt, 1 - sm((blockOut - 0.6) / 0.4)); });
        var pulse = 0.5 + 0.5 * Math.sin(m * 18);
        mVh.emissive.setRGB(0.05 * hiV * pulse, 0.12 * hiV * pulse, 0.45 * hiV * pulse);
        mLtn.emissive.setRGB(0.6 * (fk === 'med' ? 1 : 0) * pulse, 0.45 * (fk === 'med' ? 1 : 0) * pulse, 0);
        mTd.emissive.setRGB(0.6 * hiT * pulse, 0.45 * hiT * pulse, 0); mIcb.emissive.setRGB(0.6 * hiI * pulse, 0.45 * hiI * pulse, 0);
        /* ---- implant, macierz ---- */
        if (impG) {
          impG.visible = impOn; impG.position.copy(impOff); impSl.draw(st.impScale); impG.scale.set(1, 1, 1);
          if (impScale !== 1) { var ic2 = PV(-10.9, -0.3, 2); impG.position.add(ic2.clone().multiplyScalar(1 - impScale)); impG.scale.set(impScale, impScale, impScale); }
          if (admSl) admSl.mesh.visible = admOn;
          if (port) { var pp2 = PV(imp0.c[0], imp0.c[1] + 2.6, (O.plane === 'sub' ? 0.1 : B.M_PEC) + impProf(imp0.c[0], imp0.c[1] + 2.6, imp0.P * st.impScale) + 0.25); port.position.copy(pp2); port.quaternion.setFromUnitVectors(new V3(0, 1, 0), V(B.N(imp0.c[0]))); port.visible = st.expC < 0.5;
            var fq2 = lin('fill', m), inj2 = fk === 'fill' && fq2 > 0.05 && fq2 < 0.95; teNeedle.visible = inj2;
            if (inj2) { var cyc = (fq2 * 4) % 1, dn = V(B.N(imp0.c[0])); aim(teNeedle, pp2.clone().addScaledVector(dn, 0.15 + 1.2 * sm((cyc - 0.6) / 0.4)), dn); teNeedle.userData.liq.scale.y = 1 - 0.8 * sm((cyc - 0.15) / 0.45); teNeedle.userData.liq.position.y = 3.5 + 1.5 * teNeedle.userData.liq.scale.y; } }
          if (mast) { impG.visible = O.env && (lin('close', m) > 0.2 || fP); impOff.set(0, 0, 0); }
        }
        drains.forEach(function (dr, i) { dr.mesh.visible = drainOn && !(O.te && lin('exch', m) > 0); if (i === 1 && !(alnd || ld)) dr.mesh.visible = false; });
        /* ---- płat LD: wyspa, szypuła ---- */
        if (ld) {
          var D3 = [0, 0, 0], U3 = [0, 0, 0]; ldFib(ldTi, ldUi, D3, U3); var Dn = V(U3).sub(V(D3)).normalize();
          ldIsl.position.copy(V(U3)).addScaledVector(Dn, 0.25); ldIsl.quaternion.setFromUnitVectors(new V3(0, 0, 1), Dn);
          ldIsl.visible = st.ldIsl > 0.5 || ldS.tr > 0;
          var hil = [0, 0, 0], hil2 = [0, 0, 0]; ldFib(0.55, 0.82, hil, hil2); var p0 = B.PATH.tdA[0], pm2 = V(hil).lerp(V(p0), 0.5).add(new V3(-0.5, 0, 0.8));
          var key2 = hil.map(function (x) { return x.toFixed(2); }).join();
          setTube(ldPed[0], [V(p0), pm2, V(hil)], 0.14, key2 + 'a'); setTube(ldPed[1], [V(p0).add(new V3(0, -0.3, 0.1)), pm2.clone().add(new V3(0, -0.3, 0.1)), V(hil).add(new V3(0, -0.3, 0))], 0.17, key2 + 'v');
          setTube(ldPed[2], [V(B.PATH.tdN[0]), pm2.clone().add(new V3(0.2, 0.3, 0)), V(hil).add(new V3(0.2, 0.3, 0))], 0.1, key2 + 'n');
          setOp(ldm.mt, 1);
        } else { setOp(ldm.mt, axOn ? 0.9 : 0.85); }
        /* ---- płat DIEP: bryła, szypuła, naczynia biorcze ---- */
        if (diep) {
          flap.upd('f' + [flapS.lift, flapS.tr, flapS.shape].map(function (x) { return x.toFixed(3); }).join(), flap.pos, flap.col);
          flap.mesh.visible = !(fk === 'acc') || false;
          if (fk === 'acc') flap.mesh.visible = false;
          var pf = [0, 0, 0]; flap.pos(PF_RHO, PF_ANG, false, pf); var pfV = V(pf);
          var cutQ = sm((anq - 0.02) / 0.1), endA = V(B.ABD.diea[0]), endIM = PV(-3.5, 3.6, -1.25), endP = endA.clone().lerp(endIM, flapS.tr);
          var mid2 = pfV.clone().lerp(endP, 0.5).add(new V3(0, 0, flapS.tr > 0 && flapS.tr < 1 ? 1.5 : -0.5));
          var pts = flapS.tr > 0.001 ? [pfV, mid2, endP] : [pfV, V(B.ABD.perf[2]), V(B.ABD.perf[1]), V(B.ABD.perf[0])].concat(DN);
          var kk2 = pts.map(function (p) { return p.toArray().map(function (x) { return x.toFixed(2); }).join(); }).join();
          setTube(ped[0], pts, 0.16, kk2 + 'a'); setTube(ped[1], pts.map(function (p, i) { return i === 0 || i === pts.length - 1 ? p.clone().add(new V3(0.25, 0, 0)) : p.clone().add(new V3(0.28, 0, -0.05)); }), 0.15, kk2 + 'v');
          ped.forEach(function (p) { p.visible = hq > 0.3 || anq > 0 || inq > 0 || fP; });
          diea.mesh.visible = cutQ < 0.5; perfT.mesh.visible = flapS.lift < 0.05;
          var anas = anq > 0.55 || inq > 0 || fP; imaCut.aU.mesh.visible = imaCut.aL.mesh.visible = imaCut.vU.mesh.visible = imaCut.vL.mesh.visible = anas || (rq > 0.6 && false);
          ima.mesh.visible = imv.mesh.visible = !anas; imaCut.cpl.visible = anas; imaCut.lig.forEach(function (l) { l.visible = anas; });
          icUpd(pec.win > 0.01 ? Math.min(1, pec.win * 1.2) : 0); setOp(ic.mt, fk === 'rec' ? 0.55 : 1);
          mIma.emissive.setRGB(0.35 * (fk === 'rec' ? pulse : 0), 0, 0); mImv.emissive.setRGB(0, 0.05 * (fk === 'rec' ? pulse : 0), 0.35 * (fk === 'rec' ? pulse : 0));
        }
        /* ---- E-NSM: port, optyka, margines zabrodawkowy ---- */
        if (ensm) {
          var sc2 = lin('sc', m), nq3 = lin('nac', m), spq2 = lin('spec', m); portT.visible = (fk === 'sc' && sc2 > 0.05) || fk === 'nac' || (fk === 'spec' && spq2 < 0.3);
          var tgt = PV(-10.9 + 3 * Math.cos(m * 3), 0.2 + 2 * Math.sin(m * 2.4), B.M_PEC + B.glandH(-10.9, 0.2) + 0.4), pin = portT.position.clone(), dir = tgt.clone().sub(pin).normalize();
          scope.visible = energy.visible = portT.visible && fk !== 'retro';
          if (fk === 'nac') tgt = PV(-10.9, 0.2, B.M_PEC + B.glandH(-10.9, 0.2) + 0.2), dir = tgt.clone().sub(pin).normalize();
          scope.position.copy(pin).addScaledVector(dir, 6); scope.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir);
          var tgt2 = tgt.clone().add(new V3(0.8, -1.2, 0)), dir2 = tgt2.clone().sub(pin).normalize(); energy.position.copy(pin).add(new V3(0, -0.4, 0.3)).addScaledVector(dir2, 7.2); energy.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir2);
        }
        if (retroAr) {
          var rq3 = ensm ? lin('nac', m) : lin('nac', m), rn = V(B.N(B.BR.c[0])), rb = PV(B.BR.c[0], B.BR.c[1], B.M_PEC + B.glandH(B.BR.c[0], B.BR.c[1]) - 0.3);
          retroAr.visible = (fk === 'nac') && rq3 > 0.1; retroAr.position.copy(rb).addScaledVector(rn, 7 * sm((rq3 - 0.45) / 0.5)).add(new V3(ensm ? -6 * sm((rq3 - 0.45) / 0.5) : 0, 0, 0)); retroAr.quaternion.setFromUnitVectors(new V3(0, 1, 0), rn);
        }
        /* ---- węzeł wartowniczy / TAD: znaczniki, sonda, wycięcie, pomiar ---- */
        if (sln || tad) {
          var inj = sm((acc - 0.02) / 0.2), mig = sm((acc - 0.22) / 0.3), ly = lin('lymph', m), pq = lin('probe', m), ex3 = lin('exc', m), cn2 = lin('count', m), lq = lin('loc', m), sq = lin('sln', m), xq = lin('xray', m);
          // dwa wkłucia w to samo miejsce nad guzem: Tc-99m, potem barwnik niebieski; igła prawie równolegle do skóry (śródskórnie)
          var nu = clamp01((acc - 0.02) / 0.24), nIn = Math.abs(Math.sin(nu * Math.PI * 2)); needle.visible = fk === 'acc' && acc > 0.02 && acc < 0.26;
          aim(needle, skinPt(tum[0] + 0.35, tum[1] - 0.45, 0.3 - 0.6 * nIn), V(B.N(tum[0])).multiplyScalar(0.55).add(new V3(0.35, -0.8, 0)));
          dots.forEach(function (dd, i) { dd.visible = (fk === 'acc' && inj > i * 0.22 && acc < 0.7); });
          var lyOn = (fk === 'acc' && mig > 0) || fk === 'lymph' || (fk === 'probe') || (tad && (fk === 'sln' || fk === 'loc')); lymphM.visible = lyOn;
          lymphM.userData.g.setDrawRange(0, Math.round((fk === 'acc' ? mig : 1) * 60) * 6 * 6);
          // węzły: niebieski i gorący; usunięcie
          var out3 = sln ? sm((ex3 - 0.2) / 0.6) : sm((ex3 - 0.1) / 0.7), hotGlow = (fk === 'probe' || fk === 'count' || (tad && fk === 'sln')) ? pulse : (fk === 'acc' && acc > 0.5 && acc < 0.75 ? pulse : 0);
          var rmv = sln ? [0, 1] : [B.CLIPN, 0, 1];
          rmv.forEach(function (ni, j) {
            var nm = nodeM[ni], tbl = tableP.clone().add(new V3(0, 2.2 - j * 2.0, 0));
            var o2 = sln && ni === 1 ? sm((cn2 - 0.2) / 0.4) : out3, onTbl = (sln && (fk === 'count' || (fk === 'exc' && ni === 0))) || (tad && (fk === 'exc' || fk === 'xray'));
            if (fk === 'post') { nm.visible = false; return; }
            nm.visible = !(tad && fk === 'xray');
            if (onTbl) nm.position.copy(nm.userData.p0).lerp(tbl, sln && ni === 1 ? o2 : (sln && fk === 'count') ? 1 : out3); else nm.position.copy(nm.userData.p0);
            var blue = ni !== B.CLIPN ? 1 : 0; nm.userData.mt.color.set(blue ? '#3150b8' : C.n1).lerp(new THREE.Color(C.n1), ni === 1 ? 0.45 : 0);
            nm.userData.mt.emissive.setRGB(0.05 * hotGlow, 0.55 * hotGlow * (ni === B.CLIPN ? 0 : 1), 0.15 * hotGlow);
          });
          if (tad) { clipN.position.copy(nodeM[B.CLIPN].position).add(new V3(0.05, 0.05, 0.2)); seed.position.copy(nodeM[B.CLIPN].position).add(new V3(0.2, 0.15, 0.25)); clipN.visible = seed.visible = nodeM[B.CLIPN].visible; }
          // sonda: przez skórę (dostęp), w ranie (sonda), nad stołem (pomiar), nad lożem
          probeOn = (fk === 'acc' && acc > 0.48 && acc < 0.78) || fk === 'probe' || (sln && fk === 'count') || (tad && fk === 'sln');
          if (probeOn) {
            var n0p = nodeM[0].userData.p0, tgP;
            if (fk === 'acc') tgP = skinPt(-19.2, 6.3, 0.1); else if (fk === 'count') tgP = cn2 < 0.55 ? tableP.clone().add(new V3(0, 2.2 - (cn2 < 0.25 ? 0 : 2.0), 0.6)) : n0p.clone(); else tgP = n0p.clone().add(new V3(-0.3, 0.2, 0.5));
            aim(probe, tgP, new V3(-0.85, 0.25, 0.55));
          }
          probe.visible = probeOn;
          if (tad) { probe2On = fk === 'loc' || (fk === 'acc' && acc > 0.62 && acc < 0.8); if (probe2On) aim(probe2, fk === 'acc' ? skinPt(-21.0, 5.6, 0.1) : nodeM[B.CLIPN].userData.p0.clone().add(new V3(-0.3, 0.1, 0.5)), new V3(-0.8, 0.35, 0.5)); probe2.visible = probe2On; }
          if (lclip) lclip.visible = (fk === 'exc' && lin('exc', m) > 0.3) || fk === 'count';
          if (xr) { xr.visible = fk === 'xray'; xr.userData.clip.material.emissiveIntensity = 0.6 + 0.4 * pulse; }
        }
        // poziom III i pozostałe węzły w TAD/SLNB: zostają
        /* ---- etykiety ---- */
        var anchorS = function (s, y, dh) { return skinPt(s, y, dh || 0.3); };
        var fA = fk === 'acc';
        if (L.inc && INC) { var mp = INC.pts ? INC.pts[Math.floor(INC.pts.length * 0.62)] : INC.ell ? [INC.ell.c[0] - INC.ell.a * 0.4, INC.ell.c[1] - INC.ell.b * 0.85] : [B.BR.c[0] - INC.circ, B.BR.c[1] - 0.3]; if (O.inc === 'rb') mp = [B.BR.c[0] - 2.6, B.BR.c[1] - 2.6]; if (O.inc === 'wise') mp = WI.lat;
          put(L.inc, anchorS(mp[0], mp[1]), (fA && !(sln || tad) && !impK) || ((sln || tad) && fA && acc > 0.72));
          put(L.scar, anchorS(mp[0], mp[1]), scarOn && (fP || fk === 'close' || (fk === 'rem' && false)) && !impK && !ld && !diep && !(mast && O.flat) && !ensm); }
        put(L.nac, anchorS(nacC[0] + 1.4, nacC[1] + 1.4), fA && acc < 0.3 && !axOp && st.nac > 0.5 && !ld && !diep);
        put(L.imf, anchorS(-12.4, -6.9), fA && acc < 0.3 && (bcs || mast));
        var glOnLab = glVis && glOut < 0.2 && glPeel < 0.2;
        put(L.gland, PV(-8.0, 2.6, B.M_PEC + B.glandH(-8.0, 2.6) - 0.3), glOnLab && ((bcs && fk === 'loc') || (mast && fk === 'flap') || (ensm && fk === 'retro')));
        put(L.tail, PV(-17.2, 6.0, B.M_PEC + 0.6), glOnLab && ((mast && fk === 'gland' && lin('gland', m) < 0.1) || (fk === 'flap' && !MOBILE && mast)));
        put(L.tum, tumM ? tumM.getWorldPosition(tmpV).clone() : null, !!tumM && tumM.visible && ((bcs && (fk === 'loc' || (fA && acc < 0.3))) || (mast && fk === 'flap')));
        var pecA = PV(-6.2, 5.5, 1.3);
        put(L.pec, pecA, (mast && fk === 'gland' && lin('gland', m) > 0.6) || (mast && fk === 'close' && !O.env) || (impK && fk === 'pocket') || (diep && fk === 'rec') || (fk === 'anat') || (ensm && fk === 'retro' && lin('retro', m) > 0.5));
        put(L.pmin, PV(-12.6, 8.4, 1.6), fk === 'anat' || (kind === 'alnd' && fk === 'med' && lin('med', m) < 0.3));
        put(L.ret, PV(-11.8, 9.0, 2.4), (kind === 'alnd' && fk === 'med' && lin('med', m) >= 0.3) || (O.alnd && fk === 'alnd' && lin('alnd', m) > 0.2 && lin('alnd', m) < 0.6));
        put(L.serr, PV(-21.5, -2.0, 0.6), fk === 'anat' || (kind === 'alnd' && fk === 'med') || (mast && fk === 'gland' && lin('gland', m) > 0.85 && !MOBILE));
        put(L.ld, ld ? null : PV(-25.6, 1.0, 1.4), fk === 'anat' || (kind === 'alnd' && fk === 'lat') || (O.alnd && fk === 'alnd' && lin('alnd', m) < 0.3));
        put(L.axv, axv.curve.getPointAt(0.42), fk === 'anat' || (kind === 'alnd' && fk === 'vein') || (O.alnd && fk === 'alnd' && lin('alnd', m) < 0.6) || (kind === 'alnd' && fP));
        put(L.ltn, ltn.curve.getPointAt(0.42), fk === 'anat' || (kind === 'alnd' && (fk === 'med' || fP || (fk === 'rem' && lin('rem', m) > 0.7))) || (O.alnd && fk === 'alnd' && lin('alnd', m) > 0.6) || (sln && fP && !MOBILE));
        put(L.td, tdN.curve.getPointAt(0.55), !ld && (fk === 'anat' || (kind === 'alnd' && (fk === 'lat' || fP || (fk === 'rem' && lin('rem', m) > 0.7))) || (O.alnd && fk === 'alnd' && lin('alnd', m) > 0.6)));
        put(L.icbn, icbn.curve.getPointAt(0.3), (kind === 'alnd' && (fk === 'vein' || fP)) || (sln && fk === 'lymph'));
        put(L.mpn, mpn.curve.getPointAt(0.6), kind === 'alnd' && fk === 'med' && lin('med', m) > 0.5 && !MOBILE);
        var lvl = fk === 'anat';
        put(L.n1, nodeM[5].getWorldPosition(new V3()), lvl || (kind === 'alnd' && fk === 'lat' && lin('lat', m) < 0.4)); put(L.n2, nodeM[11].getWorldPosition(new V3()), lvl || (kind === 'alnd' && fk === 'med' && lin('med', m) > 0.6)); put(L.n3, nodeM[15].getWorldPosition(new V3()), lvl);
        put(L.rib, PV(-5.6, -1.2, 0.0), diep && fk === 'rec' && false);
        if (L.block) put(L.block, nodeM[1].getWorldPosition(new V3()).add(new V3(0, 0.5, 0.6)), (kind === 'alnd' && fk === 'rem' && lin('rem', m) < 0.7 && lin('rem', m) > 0.1) || (O.alnd && fk === 'alnd' && lin('alnd', m) > 0.6));
        if (bcs) {
          put(L.wire, wire ? wire.userData.out : null, !!wire && wire.visible && (fA && acc > 0.1 || fk === 'loc'));
          put(L.spec, specG && specG.visible ? specC() : null, fk === 'exc' && lin('exc', m) > 0.6 || (fk === 'clip' && lin('clip', m) < 0.2) || (fk === 'mmg' && lin('mmg', m) > 0.08 && lin('mmg', m) < 0.4));
          put(L.ink, specG && specG.visible ? specC().add(new V3(0, -specR[1], 0)) : null, fk === 'exc' && lin('exc', m) > 0.85);
          [L.th1, L.th2, L.th3].forEach(function (Lt, k) { put(Lt, specG ? specG.userData.thP[k].clone().addScaledVector(specG.userData.thD[k], 1.6).add(specG.position) : null, fk === 'clip' && lin('clip', m) > 0.14 + k * 0.12); });
          if (mmg) {
            var mq2 = lin('mmg', m), mOn = fk === 'mmg';
            put(L.mmg, mOn ? new V3(-5.3, 11.6, 4.0).applyEuler(mmg.rotation).add(mmg.position) : null, mOn && mq2 < 0.62);
            put(L.xTum, mOn ? scrPt(395, 235) : null, mOn && mq2 > 0.74);
            put(L.xMark, mOn ? scrPt(326, 212) : null, mOn && mq2 > 0.8);
            if (L.xWire) put(L.xWire, mOn ? scrPt(170, 112) : null, mOn && mq2 > 0.86 && !MOBILE);
          }
          put(L.cav, cavM ? cavM.position.clone() : (specP ? specP.clone() : null), (fk === 'exc' && lin('exc', m) > 0.7 && op !== 'bcs-wise') || (fk === 'clip' && lin('clip', m) < 0.35 && op !== 'bcs-wise'));
          put(L.clips, bedClips.length ? bedClips[3].position.clone() : null, fk === 'clip' && lin('clip', m) > 0.6);
          if (op === 'bcs-rb') { put(L.ring, anchorS(B.BR.c[0] + 1.2, B.BR.c[1] - 2.6), (fA && acc > 0.3 && acc < 0.8) || fk === 'loc' && false); put(L.purse, anchorS(B.BR.c[0] - 1.6, B.BR.c[1] + 1.6), fk === 'close' && lin('close', m) > 0.55 || fP); put(L.adv, specP ? specP.clone() : null, fk === 'close' && lin('close', m) > 0.15 && lin('close', m) < 0.6); }
          if (op === 'bcs-wise') { put(L.ped, anchorS(B.BR.c[0] + 2.4, B.BR.c[1] + 1.4), (fA && acc > 0.55) || fk === 'loc'); put(L.newN, anchorS(WI.nc[0] - 0.8, WI.nc[1] + 2.3), fA && acc > 0.35 && acc < 0.8); put(L.pill, anchorS(-10.9, -4.4), fk === 'close' && lin('close', m) > 0.5 || fP); put(L.sym, anchorS(14.2, 3.0), fP); }
        }
        if (mast) {
          var gq2 = lin('gland', m);
          put(L.isl, INC.ell || INC.circ ? anchorS(B.BR.c[0] - 1.6, B.BR.c[1] + 0.8) : null, (INC.ell || INC.circ) && fA && acc > 0.6);
          put(L.plane, PV(-7.0, -2.6, B.M_PEC + B.glandH(-7, -2.6) + 0.15), fk === 'flap' && lin('flap', m) > 0.35);
          put(L.fasc, glPiv.position.clone().add(new V3(0, -1.5, 0.5)), fk === 'gland' && gq2 > 0.3 && gq2 < 0.7 && O.flat);
          if (!O.flat) put(L.fasc, PV(-9, -3.5, B.M_PEC + 0.2), fk === 'gland' && gq2 > 0.1 && gq2 < 0.5);
          put(L.retro, retroAr ? retroAr.position.clone() : null, fk === 'nac' && lin('nac', m) > 0.5);
          put(L.drain, drains[0].curve.getPointAt(0.75), (fk === 'close' && lin('close', m) > 0.5) || fP);
          put(L.env, anchorS(-6.8, 3.6), O.env && (fk === 'close' || (fk === 'gland' && gq2 > 0.85)));
          put(L.recon, PV(-12.5, -1.2, B.M_PEC + 2.0), O.env && (fk === 'close' && lin('close', m) > 0.4 || fP));
          put(L.flat, anchorS(-6.5, -2.5), O.flat && fP);
          if (O.alnd) { put(L.n1, nodeM[5].getWorldPosition(new V3()), fk === 'alnd' && lin('alnd', m) < 0.45); }
        }
        if (impK || ensm || ld) {
          var iP = PV(imp0.c[0] + 1.5, imp0.c[1] - 1.5, (O.plane === 'sub' ? 0.1 : B.M_PEC) + 3.2).add(impOff);
          put(L.imp, iP, impOn && !(fk === 'pocket') && ((impK && (fk === 'imp' || fk === 'te' || fk === 'adm' && O.plane === 'pre' || (fP && !O.te))) || (ensm && (fk === 'imp' || fP)) || (ld && fk === 'inset' && lin('inset', m) < 0.5)));
          put(L.adm, PV(imp0.c[0] - 0.5, imp0.c[1] - 4.6, (O.plane === 'sub' ? 0.1 : B.M_PEC) + 1.6).add(impOff), admOn && (fk === 'adm' || (fk === 'imp' && lin('imp', m) > 0.6) || (ensm && fk === 'imp' && lin('imp', m) > 0.7)));
          put(L.pocket, PV(-12.5, 2.5, O.plane === 'sub' ? 2.6 : B.M_PEC + 0.4), impK && fk === 'pocket' && lin('pocket', m) > 0.45);
          put(L.drain, drains[0].curve.getPointAt(0.75), (fk === 'close' && lin('close', m) > 0.4) || (O.te && fk === 'te' && lin('te', m) > 0.7) || (fP && !MOBILE));
          put(L.env, anchorS(-6.8, 3.6), impK && fA);
          put(L.nac, anchorS(nacC[0] + 1.4, nacC[1] + 1.4), impK && fA && acc > 0.5);
          if (O.te) { put(L.port, port ? port.position.clone() : null, (fk === 'te' && lin('te', m) > 0.5) || (fk === 'fill' && lin('fill', m) < 0.4)); put(L.fill, iP, fk === 'fill' && lin('fill', m) > 0.35); put(L.exch, iP, fk === 'exch' && lin('exch', m) > 0.7 || fP); }
        }
        if (ld) {
          var lq2 = [0, 0, 0], lq3 = [0, 0, 0]; ldFib(0.45, 0.5, lq2, lq3);
          put(L.ldF, V(lq3), fk === 'harv' || fk === 'tun' || (fk === 'inset' && lin('inset', m) > 0.5) || fP);
          put(L.ldI, ldIsl.position.clone(), (fk === 'harv' && lin('harv', m) > 0.4) || (fk === 'inset' && lin('inset', m) > 0.6));
          put(L.ldP, ldPed[0].userData.curve ? ldPed[0].userData.curve.getPointAt(0.5) : null, fk === 'tun' || (fk === 'harv' && lin('harv', m) > 0.6));
          put(L.tun, PV(-21.0, 10.0, 5.5), fk === 'tun' && lin('tun', m) > 0.2 && lin('tun', m) < 0.8);
          put(L.ssm, anchorS(B.BR.c[0] + 2.4, B.BR.c[1] + 1.2), fA && acc > 0.55);

        }
        if (diep) {
          put(L.flap, flap.mesh.visible ? (function () { var o4 = [0, 0, 0]; flap.pos(0.2, 0.6, true, o4); return V(o4); })() : null, (fk === 'harv' && lin('harv', m) > 0.5) || (fk === 'anast' && anq < 0.6) || (fk === 'inset' && lin('inset', m) < 0.5));
          put(L.perf, ped[0].userData.curve && fk === 'harv' ? ped[0].userData.curve.getPointAt(0.25) : null, fk === 'harv' && lin('harv', m) > 0.35);
          put(L.diea, V(B.ABD.diea[2]), fk === 'harv' && lin('harv', m) > 0.6 || (fA && acc > 0.7 && false));
          put(L.rect, PV(-(B.ABD.rect.med + B.ABD.rect.lat(-38.5)) / 2, -38.5, 1.2), fk === 'harv' && lin('harv', m) < 0.4);
          put(L.win, PV(-4.8, 5.6, 1.6), fk === 'rec' && lin('rec', m) > 0.3 && lin('rec', m) < 0.7);
          put(L.ima, PV(-3.4, 7.2, -1.0), (fk === 'rec' && lin('rec', m) > 0.55) || (fA && false));
          put(L.anA, PV(-3.6, 4.3, -0.9), fk === 'anast' && anq > 0.6);
          put(L.anV, PV(-2.6, 4.0, -0.9).add(new V3(0.6, -0.6, 0)), fk === 'anast' && anq > 0.7);
          put(L.umb, anchorS(B.ABD.umb[0] + 1.0, B.ABD.umb[1] + 0.5), (fA && acc > 0.6) || fP);
          put(L.abdC, anchorS(-6.0, B.ABD.flap.c[1] - B.ABD.flap.b + 0.4), fk === 'inset' && lin('inset', m) > 0.85 || fP);
          put(L.ssm, anchorS(B.BR.c[0] + 0.2, B.BR.c[1] + 0.3), (fA && acc > 0.4 && acc < 0.7) || (fk === 'inset' && lin('inset', m) > 0.6));
          put(L.nac, null, false);
        }
        if (ensm) {
          put(L.port, portT.visible ? portT.position.clone() : null, fk === 'sc' && lin('sc', m) < 0.6);
          put(L.scope, scope.visible ? scope.position.clone() : null, fk === 'sc' && lin('sc', m) > 0.3);
          put(L.en, energy.visible ? energy.position.clone().add(new V3(0, -0.5, 0)) : null, fk === 'sc' && lin('sc', m) > 0.6 && !MOBILE);
          put(L.plane, PV(-8.0, -2.6, B.M_PEC + B.glandH(-8, -2.6) + 0.15), fk === 'sc' && lin('sc', m) > 0.5);
          put(L.rplane, PV(-7.5, -3.5, B.M_PEC + 0.1), fk === 'retro' && lin('retro', m) > 0.5);
          put(L.retro, retroAr && retroAr.visible ? retroAr.position.clone() : null, fk === 'nac' && lin('nac', m) > 0.5);
          put(L.out, glVis ? glPiv.position.clone().add(new V3(-8, 1, 0)) : null, fk === 'spec' && lin('spec', m) > 0.4 && lin('spec', m) < 0.9);
          put(L.env, anchorS(-6.8, 3.6), fk === 'spec' && lin('spec', m) > 0.85);
          put(L.drain, drains[0].curve.getPointAt(0.75), fk === 'imp' && lin('imp', m) > 0.75 && !MOBILE);
          put(L.nac, anchorS(nacC[0] + 1.4, nacC[1] + 1.4), fP || (fk === 'sc' && lin('sc', m) > 0.8));
          put(L.inc, anchorS(-21.0, 6.6), fA);
        }
        if (sln || tad) {
          put(L.inj, anchorS(tum[0] + 0.9, tum[1] - 1.5), fA && acc > 0.05 && acc < 0.45);
          put(L.lymph, lymphC.getPointAt(0.45), (fA && acc > 0.3 && acc < 0.6) || fk === 'lymph' || (tad && fk === 'sln' && lin('sln', m) < 0.4));
          put(L.sln, nodeM[0].position.clone(), fk === 'lymph' && lin('lymph', m) > 0.35 || (tad && fk === 'sln' && lin('sln', m) > 0.4) || (sln && fk === 'probe' && lin('probe', m) > 0.6) || (sln && fk === 'exc'));
          put(L.lcl, lclip ? lclip.position.clone() : null, sln && fk === 'exc' && lin('exc', m) > 0.3);
          put(L.probe, probe.visible ? probe.position.clone().add(new V3(-3.4, 1.0, 2.0)) : null, probe.visible && (fk === 'probe' || (fA && acc > 0.5)));
          put(L.c0, nodeM[0].position.clone(), sln && fk === 'count' && lin('count', m) < 0.95);
          put(L.c1, nodeM[1].position.clone(), sln && fk === 'count' && lin('count', m) > 0.3 && lin('count', m) < 0.95);
          put(L.cb, nodeM[0].userData.p0.clone(), sln && fk === 'count' && lin('count', m) > 0.6);
          put(L.tbl, tableP.clone().add(new V3(0, 3.6, 0)), sln && fk === 'count' && lin('count', m) < 0.3);
          if (tad) {
            put(L.clipN, nodeM[B.CLIPN].position.clone(), fA && acc < 0.4 || (fk === 'loc') || (fk === 'exc' && lin('exc', m) < 0.4));
            put(L.seed, seed.position.clone().add(new V3(0, 0.4, 0)), (fA && acc > 0.05 && acc < 0.4) || (fk === 'loc' && lin('loc', m) > 0.5));
            put(L.probe2, probe2.visible ? probe2.position.clone().add(new V3(-3.0, 1.2, 1.8)) : null, probe2.visible && fk === 'loc' && lin('loc', m) < 0.5);
            put(L.x, xr ? xr.position.clone().add(new V3(0, 2.6, 0)) : null, fk === 'xray');
            put(L.n3x, tableP.clone().add(new V3(0, 3.2, 0)), fk === 'exc' && lin('exc', m) > 0.75);
            put(L.ltn, ltn.curve.getPointAt(0.42), fP);
            put(L.c0, null, false); put(L.c1, null, false);
            put(L.sln, nodeM[0].position.clone(), fk === 'sln' && lin('sln', m) > 0.4);
          }
        }
      } };
    return tool;
  }
  TOOL_EXT.breast = makeBreast;
