  /* ---------- slajd „Dostęp” (an.access → ANAT.ACCESS[key], model powłok ANAT.BODY): okno wyboru „Dostęp?” (otwarty / drugi otwarty open2, np. cięcie podżebrowe w gastrektomii / laparoskopowy / robotyczny),
     potem animacja na osi m −1 → −0,02: powłoki z punktami orientacyjnymi, mięśniami prostymi i naczyniami nabrzusznymi; cięcia rysowane na skórze
     i rana otwierana; trokary wprowadzane po kolei wzdłuż osi skierowanej na pole operacyjne, odma unosi powłoki; planowane cięcie do wydobycia
     preparatu (linia przerywana), miejsce stomii (okrąg przerywany), trepanacja (okrągłe wycięcie skóry). Poza osią m < 0 model powłok jest niewidoczny.
     Wybór zapamiętany (surgitome-dostep); dostęp nieoferowany w danym zabiegu (np. robot w ileostomii) — przycisk ukryty. W hemikolektomii prawej
     dostęp wybiera wariant zespolenia: otwarty → FEEA, laparoskopia i robot → izoperystaltyczne (wewnątrzbrzuszne). Jelito cienkie: powłoki przeniesione
     do układu modelu (X.xf: skala, przesunięcie grupy; kotwice etykiet przeliczane). ---------- */
  var ACC_KEY = 'surgitome-dostep', ACC = { kind: null, skip: false };
  // kolejność przycisków w oknie wyboru; open2 — drugi wariant dostępu otwartego (gastrektomia całkowita: cięcie podżebrowe obustronne);
  // hyb — dostęp hybrydowy (esofagektomia: laparoskopia + torakotomia)
  var ACC_KINDS = ['open', 'open2', 'hyb', 'lap', 'rob'];
  try { var acc0 = localStorage.getItem(ACC_KEY); if (ACC_KINDS.indexOf(acc0) >= 0) ACC.kind = acc0; } catch (e) {}
  // poszerzona: laparoskopia i robot opisane z zespoleniem wewnątrzbrzusznym (izo); dostęp otwarty opisany dla obu zespoleń — bez przełączania
  var ACC_VAR = { 'rh-iso': { open: 'rh-anti' }, 'rh-anti': { lap: 'rh-iso', rob: 'rh-iso' }, 'rh-ext-anti': { lap: 'rh-ext', rob: 'rh-ext' } };
  var ACC_SKIN = '#e2b59c';
  // podpis okna wyboru — tylko dostępy oferowane w zabiegu (np. bez robota w jelicie cienkim i ileostomii)
  function accPrompt(X) {
    if (X && X.prompt) return X.prompt;   // esofagektomia: własny podpis (także dostęp hybrydowy)
    if (X && X.open2) return X.rob ? 'Wybierz dostęp: otwarty (dwa rodzaje cięcia), laparoskopowy albo robotyczny.' : 'Wybierz dostęp: otwarty (dwa rodzaje cięcia) albo laparoskopowy.';
    if (X && !X.lap && !X.rob) return 'Jeden dostęp — kliknij „Otwarty”, aby zobaczyć cięcie.';
    if (X && !X.open && !X.rob) return 'Jeden dostęp — kliknij „Laparoskopowy”, aby zobaczyć trokary.';
    return X && !X.rob ? 'Wybierz dostęp: otwarty albo laparoskopowy.' : 'Wybierz dostęp: otwarty, laparoskopowy albo robotyczny.';
  }
  /* wspólny model powłok (slajd „Dostęp” i zabiegi ze stomią — znacznik 'body'): siatka (y, u) na powierzchni skóry ANAT.BODY z zanikaniem przy brzegach
     (kolory RGBA); holes — otwory [{ c: [x, y], rx, ry }]: wierzchołki wewnątrz przesunięte na brzeg otworu, trójkąty całkowicie w środku pominięte */
  function holeSnap(x, y, holes) {
    for (var h = 0; h < (holes || []).length; h++) { var H = holes[h], dx = (x - H.c[0]) / H.rx, dy = (y - H.c[1]) / H.ry, d = Math.sqrt(dx * dx + dy * dy); if (d < 1) return { x: H.c[0] + dx / Math.max(d, 1e-4) * H.rx, y: H.c[1] + dy / Math.max(d, 1e-4) * H.ry, inside: true }; }
    return { x: x, y: y, inside: false };
  }
  function gridGeo(NY, NX, fXY, off, k, holes, alphaFn) {
    var B = A.BODY, pos = [], col = [], idx = [], ins = [], base = new THREE.Color(ACC_SKIN);
    for (var i = 0; i <= NY; i++) for (var j = 0; j <= NX; j++) {
      var q = fXY(i / NY, j / NX), h = holeSnap(q[0], q[1], holes), p = B.at(h.x, h.y, typeof off === 'function' ? off(h.x, h.y) : off, k);
      pos.push(p.x, p.y, p.z); ins.push(h.inside); if (alphaFn) col.push(base.r, base.g, base.b, alphaFn(i / NY, j / NX));
    }
    for (var i2 = 0; i2 < NY; i2++) for (var j2 = 0; j2 < NX; j2++) {
      var a0 = i2 * (NX + 1) + j2, b0 = a0 + NX + 1;
      if (!(ins[a0] && ins[b0] && ins[a0 + 1])) idx.push(a0, b0, a0 + 1);
      if (!(ins[b0] && ins[b0 + 1] && ins[a0 + 1])) idx.push(b0, b0 + 1, a0 + 1);
    }
    var g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (alphaFn) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    g.computeVertexNormals(); return g;
  }
  function bodySkinGeo(k, holes) {
    var B = A.BODY;
    return gridGeo(72, 52, function (v, u) { var y = B.Y0 + (B.Y1 - B.Y0) * v; return [(-1 + 2 * u) * B.W(y) * 0.985, y]; }, 0, k, holes,
      function (v, u) { var y = B.Y0 + (B.Y1 - B.Y0) * v, uu = -1 + 2 * u; return sm((1 - Math.abs(uu)) / 0.14) * sm((y - B.Y0) / 1.6) * sm((B.Y1 - y) / 1.6); });
  }
  // mięsień prosty: środek jego grubości ze wspólnego modelu warstw (BODY.depth)
  function bodyRectusGeo(sd, k, holes) {
    var B = A.BODY;
    return gridGeo(48, 8, function (v, u) { var y = B.RY[0] + (B.RY[1] - B.RY[0]) * v; return [sd * (B.RECT_MED + (B.rectLat(y) - B.RECT_MED) * u), y]; }, function (x, y) { return B.depth(['rect', 0.5], x, y); }, k, holes, null);
  }
  function accessAttach(key) {
    var B = A.BODY, X = A.ACCESS[key], TGT = new V3().fromArray(X.target), grp = new THREE.Group(), morphs = [], labels = [], XF = X.xf || { s: 1, d: [0, 0, 0] };
    grp.scale.setScalar(XF.s); grp.position.fromArray(XF.d);
    function W(v) { return v.multiplyScalar(XF.s).add(new V3().fromArray(XF.d)); }   // kotwica etykiety: z układu powłok do układu modelu
    function skinP(x, y, off, k) { return B.at(x, y, off || 0, k); }
    function morphGeo(build, sheet) { var g0 = track(build(0)), g1 = build(1); morphs.push({ g: g0, a: Float32Array.from(g0.attributes.position.array), b: Float32Array.from(g1.attributes.position.array), sheet: sheet }); g1.dispose(); return g0; }
    function tubeOn(pts2, off, r, k) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2.map(function (p) { return skinP(p[0], p[1], off, k); }), false, 'centripetal'), Math.max(12, pts2.length * 10), r, 6, false); }
    function mat(col, op, extra) { var m = track(new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.7, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }, extra || {}))); m.userData.op = op; return m; }
    // skóra: siatka (y, u) z zanikaniem przy brzegach (kolory RGBA)
    var skinG = morphGeo(function (k) { return bodySkinGeo(k, null); }, true);
    var skinM = mat('#ffffff', 0.74, { vertexColors: true, roughness: 0.85 });
    grp.add(new THREE.Mesh(skinG, skinM));
    // mięśnie proste: pasma pod skórą od spojenia do łuku żebrowego; smugi ścięgniste
    // mięśnie proste: wyróżniony ten, przez który się wchodzi — laparoskopia i robot: lewy (kontralateralny, trokary), dostęp otwarty: prawy (przecinany)
    // wspólny model ściany (ANAT.BODY) na poziomie szczegółu 0: pozostałe warstwy, nerwy i drobne naczynia ukryte (12-powloki: wallVesselsLod)
    var musBy = { '1': mat(wallCol('rect'), 0.24), '-1': mat(wallCol('rect'), 0.24) }, tendM = mat('#e7c9b8', 0.6), dTend = B.depth(['rect', 0, 0.03], 2, 0);
    function sideOf() { var D = ACC.kind && X[ACC.kind]; return D ? (D.side || 0) : 0; }
    [1, -1].forEach(function (sd) {
      var musM = musBy[String(sd)];
      grp.add(new THREE.Mesh(morphGeo(function (k) { return bodyRectusGeo(sd, k, null); }, true), musM));
      B.TEND.forEach(function (ty) { grp.add(new THREE.Mesh(morphGeo(function (k) { return tubeOn([[sd * (B.RECT_MED + 0.1), ty], [sd * (B.rectLat(ty) - 0.1), ty + 0.15]], dTend, 0.05, k); }), tendM)); });
      // naczynia nabrzuszne dolne i górne (tętnica i żyła obok) — za mięśniem prostym, głębokość ze wspólnego modelu
      ['a', 'v'].forEach(function (kind) {
        wallVesselsLod(0).forEach(function (v) {
          grp.add(new THREE.Mesh(morphGeo(function (k) { return wallTubeGeo(wallVesselPts(v, sd, kind, function (x, y, d) { return skinP(x, y, d, k); }), v.r, 40); }), mat(wallCol(kind === 'a' ? 'art' : 'vein'), v.id === 'epiSup' ? 0.6 : 0.85)));
        });
      });
    });
    // punkty orientacyjne na skórze
    var lmM = mat(wallCol('lm'), 0.85), LM = B.LM;
    ['costalL', 'costalR', 'crestL', 'crestR', 'ingL', 'ingR'].forEach(function (id) { grp.add(new THREE.Mesh(morphGeo(function (k) { return tubeOn(LM[id], -0.03, 0.05, k); }), lmM)); });
    var dot = track(new THREE.SphereGeometry(0.16, 12, 9)), dots = [];
    ['xiph', 'asisL', 'asisR', 'pubis'].forEach(function (id) { var s = new THREE.Mesh(dot, lmM); grp.add(s); dots.push({ s: s, p: LM[id] }); });
    var umbM = mat('#8a5f50', 0.9), umb = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.07, 6, 20)), umbM); grp.add(umb);
    function lab(name, sub, col, kind, fn) { var L = { el: mkLabel(name, sub, col, kind), fn: fn, alpha: 0 }; labels.push(L); return L; }
    var LL = [lab('Pępek', '', '#8a5f50', 'ghost', function (k) { return skinP(LM.umb[0], LM.umb[1], -0.1, k); }),
      lab('Łuk żebrowy', '', '#7d6152', 'ghost', function (k) { return skinP(LM.costalR[4][0], LM.costalR[4][1], -0.1, k); }),
      lab('Kolec biodrowy przedni górny', '', '#7d6152', 'ghost', function (k) { return skinP(LM.asisR[0], LM.asisR[1], -0.1, k); }),
      lab('Spojenie łonowe', '', '#7d6152', 'ghost', function (k) { return skinP(LM.pubis[0], LM.pubis[1], -0.1, k); }),
      lab('Mięsień prosty brzucha', '', '#b04a42', 'ghost', function (k) { return sideOf() >= 0 ? skinP(2.2, -9.2, 0.3, k) : skinP(-2.2, -9.2, 0.3, k); }),
      lab('Prawa strona chorego', '', '#56636f', 'ghost', function (k) { return skinP(-9.6, 10.5, -0.2, k); }),
      lab('Lewa strona chorego', '', '#56636f', 'ghost', function (k) { return skinP(9.6, 10.5, -0.2, k); }),
      lab('Naczynia nabrzuszne dolne', '', '#b83227', 'ghost', function (k) { return sideOf() >= 0 ? skinP(4.7, -11.8, 1.0, k) : skinP(-4.7, -11.8, 1.0, k); })];
    // dostęp: cięcia, rany, trokary, linia wydobycia (osobny zestaw dla każdego rodzaju)
    var SETS = {};
    ACC_KINDS.forEach(function (kind) {
      var D = X[kind]; if (!D) return;
      var g = new THREE.Group(), set = { d: D, g: g, cuts: [], ports: [], ext: null, stoma: null }; g.visible = false; grp.add(g); SETS[kind] = set;
      (D.cuts || []).forEach(function (c) {
        if (c.disc) { // trepanacja: okrąg na skórze, wycięty krążek skóry (ciemny) rośnie przy otwieraniu
          var cpts = []; for (var ci = 0; ci <= 40; ci++) { var ca = ci / 40 * Math.PI * 2; cpts.push([c.c[0] + c.r * Math.cos(ca), c.c[1] + c.r * Math.sin(ca)]); }
          var dl = track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cpts.map(function (p) { return skinP(p[0], p[1], -0.05, 0); }), true), 60, 0.075, 6, true));
          var dm = new THREE.Mesh(dl, mat(A.COL.cut, 1, { emissive: A.COL.cut, emissiveIntensity: 0.25, depthWrite: true })); g.add(dm);
          var hole = new THREE.Mesh(track(new THREE.CircleGeometry(c.r * 0.92, 32)), track(new THREE.MeshBasicMaterial({ color: '#4a1010', side: THREE.DoubleSide }))); g.add(hole);
          hole.position.copy(skinP(c.c[0], c.c[1], -0.04, 0)); hole.quaternion.setFromUnitVectors(new V3(0, 0, 1), B.nrm(c.c[0], c.c[1], 0));
          var Ld = lab(c.name, c.sub, A.COL.cut, 'cut', function () { return skinP(c.c[0], c.c[1], 0, 0).add(new V3(0, c.r + 0.7, 0.3)); });
          set.cuts.push({ c: c, disc: true, line: dl, mesh: dm, wm: hole, L: Ld });
          return;
        }
        var line = tubeOn(c.pts, -0.05, 0.075, 0); track(line);
        var lm = mat(A.COL.cut, 1, { emissive: A.COL.cut, emissiveIntensity: 0.25, depthWrite: true }), lineMesh = new THREE.Mesh(line, lm); g.add(lineMesh);
        // rana: pas wokół linii cięcia, rozchylany
        var cc = new THREE.CatmullRomCurve3(c.pts.map(function (p) { return skinP(p[0], p[1], 0, 0); }), false, 'centripetal'), NW = 40, wp = new Float32Array((NW + 1) * 6), wi = [];
        for (var q = 0; q < NW; q++) { var a0 = 2 * q; wi.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
        var wg = track(new THREE.BufferGeometry()); wg.setAttribute('position', new THREE.BufferAttribute(wp, 3)); wg.setIndex(wi);
        var wm = new THREE.Mesh(wg, track(new THREE.MeshBasicMaterial({ color: '#4a1010', side: THREE.DoubleSide }))); g.add(wm);
        var L = lab(c.name, c.sub, A.COL.cut, 'cut', function () { return cc.getPointAt(0.5).clone().add(new V3(0, 0.6, 0.3)); });
        set.cuts.push({ c: c, line: line, mesh: lineMesh, cc: cc, wg: wg, wp: wp, wm: wm, NW: NW, L: L });
      });
      var n = (D.ports || []).length, order = [];
      (D.ports || []).forEach(function (p, i) { if (i !== D.first) order.push(i); });
      (D.ports || []).forEach(function (p, i) {
        var r = p.mm >= 12 ? 0.36 : p.mm >= 8 ? 0.27 : 0.2, robot = D.robot && !p.assist, tg = new THREE.Group();
        var cm = mat(robot ? '#c9ced3' : '#9aa3ab', 1, { metalness: 0.6, roughness: 0.35, depthWrite: true, side: THREE.FrontSide }), hm = mat(robot ? '#1e2327' : p.mm >= 12 ? '#2c3338' : '#3d6e8f', 1, { roughness: 0.5, depthWrite: true, side: THREE.FrontSide });
        var can = new THREE.Mesh(track(new THREE.CylinderGeometry(r, r, 4.1, 18)), cm); can.position.y = -0.35;   // od +1,7 (na zewnątrz) do −2,4 (w jamie brzusznej)
        var head = new THREE.Mesh(track(new THREE.CylinderGeometry(r * 2.3, r * 2.0, 0.9, 20)), hm); head.position.y = 2.15;
        tg.add(can, head);
        if (robot) { var ring = new THREE.Mesh(track(new THREE.TorusGeometry(r * 1.25, 0.07, 6, 18)), mat('#2f78c4', 1, { depthWrite: true })); ring.rotation.x = Math.PI / 2; ring.position.y = 1.3; tg.add(ring); }
        g.add(tg);
        var ent = new THREE.Mesh(track(new THREE.TorusGeometry(r + 0.14, 0.055, 6, 22)), mat('#3b2a24', 0.9, { depthWrite: true })); g.add(ent); // miejsce wkłucia na skórze
        var w = i === D.first ? [-0.9, -0.8] : (function () { var j = order.indexOf(i), a = -0.6, b = -0.22, s = (b - a) / Math.max(1, order.length); return [a + j * s, a + (j + 0.85) * s]; })();
        var Lp = lab(p.name, p.sub, robot ? '#2f78c4' : '#56636f', 'seg', function () { return tg.position.clone().add(p.lab ? new V3().fromArray(p.lab) : new V3(0, 0, 0)).addScaledVector(tg.userData.out || new V3(0, 0, 1), 2.8); });   // lab — przesunięcie podpisu (porty w jednej linii poziomej: podpisy naprzemiennie wyżej i niżej)
        set.ports.push({ p: p, g: tg, ent: ent, mats: [cm, hm], w: w, L: Lp });
      });
      if (D.line) { // robot: linia portów (od linii środkowo-obojczykowej na łuku żebrowym do spojenia łonowego), przerywana
        var lg = new THREE.Group(), L0 = D.line[0], L1 = D.line[1], lpts = [];
        for (var lu = 0; lu <= 24; lu++) { var fu = lu / 24; lpts.push(skinP(L0[0] + (L1[0] - L0[0]) * fu, L0[1] + (L1[1] - L0[1]) * fu, -0.04, 1)); }
        var lc = new THREE.CatmullRomCurve3(lpts), lm2 = mat('#2f78c4', 0.55, { depthWrite: true });
        for (var ls = 0; ls < 24; ls += 2) { var lp = []; for (var lt = 0; lt <= 4; lt++) lp.push(lc.getPointAt((ls + lt / 4) / 24)); lg.add(new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lp), 6, 0.045, 5, false)), lm2)); }
        g.add(lg); set.line = lg;
      }
      if (D.stoma) { // miejsce stomii oznaczone przed operacją: okrąg przerywany
        var sg = new THREE.Group(), SC = D.stoma, sm2 = mat(A.COL.cut, 0.95, { depthWrite: true });
        for (var si = 0; si < 16; si += 2) { var sp = []; for (var sk = 0; sk <= 4; sk++) { var sa = (si + sk / 4) / 16 * Math.PI * 2; sp.push(skinP(SC.at[0] + SC.r * Math.cos(sa), SC.at[1] + SC.r * Math.sin(sa), -0.05, 1)); } sg.add(new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 6, 0.06, 5, false)), sm2)); }
        g.add(sg); set.stoma = { g: sg, L: lab(SC.name, SC.sub, A.COL.cut, 'cut', function () { return skinP(SC.at[0], SC.at[1], 0, 1).add(new V3(0, -SC.r - 0.6, 0.3)); }) };
      }
      if (D.ext) {
        var eg = new THREE.Group(), segs = 9, ec = new THREE.CatmullRomCurve3(D.ext.pts.map(function (p) { return skinP(p[0], p[1], -0.05, 1); }), false, 'centripetal'), em = mat(A.COL.cut, 0.95, { depthWrite: true });
        for (var s = 0; s < segs; s++) { if (s % 2) continue; var pts = []; for (var t = 0; t <= 6; t++) pts.push(ec.getPointAt((s + t / 6) / segs)); eg.add(new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.07, 6, false)), em)); }
        g.add(eg); set.ext = { g: eg, L: lab(D.ext.name, D.ext.sub, A.COL.cut, 'cut', function () { return ec.getPointAt(0.5).clone().add(new V3(0, -0.4, 0.3)); }) };
      }
    });
    var lastK = -1;
    function setK(k) {
      if (Math.abs(k - lastK) < 1e-4) return; lastK = k;
      morphs.forEach(function (q) { var P = q.g.attributes.position.array; for (var i = 0; i < P.length; i++) P[i] = q.a[i] + (q.b[i] - q.a[i]) * k; q.g.attributes.position.needsUpdate = true; if (q.sheet) q.g.computeVertexNormals(); q.g.computeBoundingSphere(); });
      dots.forEach(function (d) { d.s.position.copy(skinP(d.p[0], d.p[1], -0.04, k)); });
      umb.position.copy(skinP(0, -5.5, -0.02, k)); umb.quaternion.setFromUnitVectors(new V3(0, 0, 1), B.nrm(0, -5.5, k));
    }
    var tool = { d: { type: 'dostep' }, grp: grp, overlay: false, labels: labels, sets: SETS,
      update: function (m) {
        var on = m < -0.001 && !SPLIT.on; grp.visible = on;
        if (!on) { labels.forEach(function (L) { L.alpha = 0; }); return; }
        var kind = ACC.kind, set = kind && SETS[kind] && $('acc').hidden ? SETS[kind] : null, D = set ? set.d : null;
        var vis = sm((m + 1) / 0.12); // powłoki pojawiają się na początku kadru
        var k = D && D.insuf ? sm((m - D.insuf[0]) / (D.insuf[1] - D.insuf[0])) : 0;
        setK(k);
        var sdA = set ? sideOf() : 0; musBy['1'].userData.op = sdA > 0 ? 0.36 : sdA < 0 ? 0.14 : 0.24; musBy['-1'].userData.op = sdA < 0 ? 0.36 : sdA > 0 ? 0.14 : 0.24;
        grp.traverse(function (o) { if (o.material && o.material.userData && o.material.userData.op != null) o.material.opacity = o.material.userData.op * vis; });
        Object.keys(SETS).forEach(function (id) { SETS[id].g.visible = !!set && SETS[id] === set; });
        LL.forEach(function (L) { L.anchor = W(L.fn(k)); L.alpha = vis > 0.5 ? 1 : 0; });
        Object.keys(SETS).forEach(function (id) { var st = SETS[id]; st.cuts.forEach(function (c) { c.L.alpha = 0; }); st.ports.forEach(function (P) { P.L.alpha = 0; }); if (st.ext) st.ext.L.alpha = 0; if (st.stoma) st.stoma.L.alpha = 0; });
        if (set) {
          set.cuts.forEach(function (c) {
            var tt = clamp01((m - c.c.t[0]) / (c.c.t[1] - c.c.t[0])), op = sm((m - c.c.open[0]) / (c.c.open[1] - c.c.open[0]));
            c.mesh.visible = tt > 0; c.line.setDrawRange(0, Math.round(tt * c.line.parameters.tubularSegments) * c.line.parameters.radialSegments * 6);
            if (c.disc) { c.wm.visible = op > 0.01; c.wm.scale.setScalar(Math.max(op, 0.01)); c.L.anchor = W(c.L.fn()); c.L.alpha = tt > 0.3 ? 1 : 0; return; }
            c.wm.visible = op > 0.01;
            if (c.wm.visible) for (var q = 0; q <= c.NW; q++) {
              var u = q / c.NW, P = c.cc.getPointAt(u), T = c.cc.getTangentAt(u), N = B.nrm(P.x, P.y, 0), sd = new V3().crossVectors(N, T).normalize(), w = c.c.w * Math.pow(Math.abs(Math.sin(Math.PI * u * (c.c.humps || 1))), 0.6) * op;   // humps 2 — cięcie z wierzchołkiem (chevron): dwie rany, wierzchołek nierozchylony
              var a = P.clone().addScaledVector(sd, w).addScaledVector(N, 0.04), b = P.clone().addScaledVector(sd, -w).addScaledVector(N, 0.04);
              c.wp.set([a.x, a.y, a.z, b.x, b.y, b.z], q * 6);
            }
            c.wg.attributes.position.needsUpdate = true; c.wg.computeBoundingSphere();
            c.L.anchor = W(c.L.fn()); c.L.alpha = tt > 0.3 ? 1 : 0;
          });
          set.ports.forEach(function (P) {
            var f = sm((m - P.w[0]) / (P.w[1] - P.w[0])), x = P.p.at[0], y = P.p.at[1], E = skinP(x, y, 0, k), Nn = B.nrm(x, y, k), ax = TGT.clone().sub(E).normalize().multiplyScalar(0.15).addScaledVector(Nn, -0.85).normalize(), out = ax.clone().negate();
            P.ent.visible = f > 0.5; P.ent.position.copy(E).addScaledVector(Nn, 0.03); P.ent.quaternion.setFromUnitVectors(new V3(0, 0, 1), Nn);
            P.g.visible = f > 0.01; P.g.userData.out = out;
            P.g.quaternion.setFromUnitVectors(new V3(0, 1, 0), out); P.g.position.copy(E).addScaledVector(out, (1 - f) * 6);
            P.mats.forEach(function (mm) { mm.opacity = f; });
            P.L.anchor = W(P.L.fn()); P.L.alpha = f > 0.6 ? 1 : 0;
          });
          if (set.line) set.line.visible = m > -0.62;
          if (set.ext) { var fe = sm((m + 0.17) / 0.12); set.ext.g.visible = fe > 0.01; set.ext.g.children.forEach(function (c, i) { c.visible = fe * set.ext.g.children.length > i; }); set.ext.L.anchor = W(set.ext.L.fn()); set.ext.L.alpha = fe > 0.5 ? 1 : 0; }
          if (set.stoma) { var fs = sm((m + 0.3) / 0.12); set.stoma.g.visible = fs > 0.01; set.stoma.g.children.forEach(function (c, i) { c.visible = fs * set.stoma.g.children.length > i; }); set.stoma.L.anchor = W(set.stoma.L.fn()); set.stoma.L.alpha = fs > 0.5 ? 1 : 0; }
        }
        if (FR[S.frame] && FR[S.frame].k === 'access') {
          var tt2 = tr(D ? D.title : 'Dostęp operacyjny'), tx2 = tr(D ? D.text : accPrompt(X));
          if ($('capTitle').textContent !== tt2) $('capTitle').textContent = tt2;
          if ($('capText').textContent !== tx2) $('capText').textContent = tx2;
        }
      } };
    M.group.add(grp); M.tools.push(tool); M.access = tool;
  }
  // okno wyboru: przy wejściu na slajd „Dostęp” (chyba że wybór właśnie zmienił wariant — skip); inne kadry chowają okno
  function accX() { var v = curVar(); return v && v.access ? A.ACCESS[v.access] : null; }
  function accShow(on) {
    $('acc').hidden = !on;
    var X = accX();
    document.querySelectorAll('#acc .accopt').forEach(function (b) {
      var D = X && X[b.dataset.acc], sm0 = b.querySelector('small'), b0 = b.querySelector('b');
      b.hidden = !D; b.setAttribute('aria-pressed', b.dataset.acc === ACC.kind && D ? 'true' : 'false');
      if (D && D.short && sm0.dataset.pl !== D.short) { sm0.dataset.pl = D.short; sm0.textContent = tr(D.short); }
      // nazwa przycisku: własna w zabiegu (esofagektomia: „Małoinwazyjny (MIE)”), inaczej domyślna
      if (!b0.dataset.def) b0.dataset.def = b0.dataset.pl;
      var nm = (X && X.labels && X.labels[b.dataset.acc]) || b0.dataset.def;
      if (b0.dataset.pl !== nm) { b0.dataset.pl = nm; b0.textContent = tr(nm); }
    });
    // klawisze 1…4 wg kolejności widocznych przycisków
    var vis = accVisible(); vis.forEach(function (b, i) { b.querySelector('kbd').textContent = String(i + 1); });
    $('acc').classList.toggle('acc4', vis.length > 3);
    if (on) { S.playing = false; var b0 = document.querySelector('#acc .accopt[aria-pressed="true"]') || document.querySelector('#acc .accopt:not([hidden])'); try { b0.focus({ preventScroll: true }); } catch (e) {} }
    poseUpdate();
  }
  function accFrame(fr) {
    if (fr.k !== 'access') { if (!$('acc').hidden) accShow(false); poseUpdate(); return; }
    if (ACC.skip) { ACC.skip = false; accShow(false); return; }
    accShow(true);
  }
  /* schemat ułożenia chorego (ACCESS[…].pose — adrenalektomia: na boku) — nakładka 2D w lewym górnym rogu modelu, tylko w kadrze „Dostęp”
     po zamknięciu okna wyboru; widok od przodu chorego, głowa po lewej, gdy leży na lewym boku (lustrzanie dla prawego) */
  function poseUpdate() {
    var fr = FR[S.frame], X = accX(), P = M && M.access && M.access.torso ? M.access.pose : X && X.pose, el = $('pose'), on = !!(P && fr && fr.k === 'access' && $('acc').hidden);   // esofagektomia: schemat tylko w etapie piersiowym
    if (on && el._key !== P.key) { el.innerHTML = P.thx ? poseSVGThx(P) : poseSVG(P); el._key = P.key; }
    el.hidden = !on;
  }
  function poseSVG(P) {
    var W = 340, mir = P.lie === 'R';
    function X(x) { return mir ? W - x : x; }
    function anc(a) { return !mir ? a : a === 'start' ? 'end' : a === 'end' ? 'start' : a; }
    function limb(d) { return '<path class="pz-limb-o" d="' + d + '"/><path class="pz-limb" d="' + d + '"/>'; }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
    function txt(x, y, s, a, cls) { return '<text class="pz-t' + (cls ? ' ' + cls : '') + '" x="' + X(x) + '" y="' + y + '" text-anchor="' + anc(a || 'start') + '" data-pl="' + esc(s) + '">' + esc(tr(s)) + '</text>'; }
    // trokary wzdłuż linii ok. 2 cm poniżej łuku żebrowego: od nadbrzusza do boku
    var pts = P.n === 4 ? [[131, 99], [145, 92], [159, 85], [171, 79]] : [[137, 96], [153, 88], [167, 81]];
    var g = '<g' + (mir ? ' transform="translate(' + W + ',0) scale(-1,1)"' : '') + '>' +
      '<path class="pz-table" d="M14 132 L170 116 L326 132"/>' +
      '<path class="pz-base" d="M158 152 L182 152 L176 122 L164 122 Z"/>' +
      '<ellipse class="pz-rest" cx="170" cy="110" rx="17" ry="6"/>' +
      '<ellipse class="pz-rest" cx="38" cy="124" rx="19" ry="5"/>' +
      limb('M248 116 L288 124 L314 117') + limb('M248 107 L326 115') +
      '<path class="pz-board" d="M64 47 L132 47 M98 47 L98 60"/>' +
      limb('M80 92 L88 62 L122 52') +
      '<path class="pz-skin" d="M60 121 Q115 113 170 104 Q208 109 247 120 Q259 106 249 90 Q208 85 170 72 Q122 80 76 88 Q58 92 60 121 Z"/>' +
      '<rect class="pz-skin" x="49" y="99" width="14" height="13" rx="3"/><circle class="pz-skin" cx="38" cy="106" r="13"/>' +
      '<path class="pz-margin" d="M106 103 Q136 93 163 73"/>' +
      pts.map(function (p) { return '<circle class="pz-port" cx="' + p[0] + '" cy="' + p[1] + '" r="4.2"/>'; }).join('') +
      '<path class="pz-lead" d="M122 97 L176 40 M' + (pts[pts.length - 1][0] + 3) + ' ' + (pts[pts.length - 1][1] - 3) + ' L212 60 M168 112 L154 136 M176 124 L190 136"/>' +
      '</g>';
    return '<div class="pz-h"><strong data-pl="' + esc(P.title) + '">' + esc(tr(P.title)) + '</strong><span data-pl="' + esc(P.sub) + '">' + esc(tr(P.sub)) + '</span></div>' +
      '<svg viewBox="0 0 ' + W + ' 160" aria-hidden="true">' + g +
      txt(180, 38, P.margin) + txt(216, 64, P.ports) + txt(152, 146, P.rest, 'end') + txt(188, 146, P.table) + '</svg>';
  }
  /* schemat ułożenia do etapu piersiowego esofagektomii (P.thx): chory na lewym boku, prawa ręka uniesiona do przodu na podpórce, wałek pod lewą pachą,
     stół zgięty pod klatką piersiową; na prawej ścianie klatki zaznaczone kąt dolny łopatki i miejsce dostępu (torakotomia albo trokary) */
  function poseSVGThx(P) {
    var W = 340;
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
    function txt(x, y, s, a) { return '<text class="pz-t" x="' + x + '" y="' + y + '" text-anchor="' + (a || 'start') + '" data-pl="' + esc(s) + '">' + esc(tr(s)) + '</text>'; }
    function limb(d) { return '<path class="pz-limb-o" d="' + d + '"/><path class="pz-limb" d="' + d + '"/>'; }
    var g = '<path class="pz-table" d="M14 128 L150 120 L326 132"/>' +
      '<path class="pz-base" d="M138 152 L162 152 L156 120 L144 120 Z"/>' +
      '<ellipse class="pz-rest" cx="96" cy="117" rx="17" ry="6"/>' +
      '<ellipse class="pz-rest" cx="38" cy="122" rx="19" ry="5"/>' +
      limb('M248 116 L288 124 L314 117') + limb('M248 107 L326 115') +
      '<path class="pz-board" d="M64 47 L132 47 M98 47 L98 60"/>' +
      limb('M80 92 L88 62 L122 52') +
      '<path class="pz-skin" d="M60 119 Q115 113 170 106 Q208 109 247 120 Q259 106 249 90 Q208 85 170 74 Q122 80 76 88 Q58 92 60 119 Z"/>' +
      '<rect class="pz-skin" x="49" y="99" width="14" height="13" rx="3"/><circle class="pz-skin" cx="38" cy="106" r="13"/>' +
      '<path class="pz-scap" d="M98 86 Q112 96 128 100"/>' +
      '<path class="pz-cut" d="M100 96 Q128 104 150 88"/>' +
      '<path class="pz-lead" d="M126 99 L176 40 M150 90 L212 62 M92 121 L72 141 M152 124 L176 140"/>';
    return '<div class="pz-h"><strong data-pl="' + esc(P.title) + '">' + esc(tr(P.title)) + '</strong><span data-pl="' + esc(P.sub) + '">' + esc(tr(P.sub)) + '</span></div>' +
      '<svg viewBox="0 0 ' + W + ' 160" aria-hidden="true">' + g + txt(180, 38, P.margin) + txt(216, 64, P.ports) + txt(16, 153, P.rest) + txt(180, 152, P.table) + '</svg>';
  }
  function accChoose(kind) {
    var X = accX(); if (X && !X[kind]) return;
    ACC.kind = kind; try { localStorage.setItem(ACC_KEY, kind); } catch (e) {}
    accShow(false);
    // hemikolektomia prawa: dostęp wybiera wariant zespolenia (otwarty → FEEA, laparoskopia i robot → izoperystaltyczne, wewnątrzbrzuszne)
    var v = curVar(), to = ACC_VAR[v.id] && ACC_VAR[v.id][kind], P = curProc();
    if (to) { var k = P.variants.map(function (x) { return x.id; }).indexOf(to); if (k >= 0) { ACC.skip = true; switchVariant(k, 'first'); return; } }
    var fr = FR[S.frame]; S.m = fr.m0; S.playing = true; applyM(); updateDock();
  }
  function accVisible() { return ACC_KINDS.map(function (k) { return document.querySelector('#acc .accopt[data-acc="' + k + '"]'); }).filter(function (b) { return b && !b.hidden; }); }
  // klawisze 1–4: kolejne widoczne przyciski (w jelicie grubym: 1 otwarty, 2 laparoskopowy, 3 robotyczny); Esc — poprzedni wybór albo pierwszy dostępny
  function accKey(e) {
    var n = /^[1-4]$/.test(e.key) ? +e.key : 0, vis = accVisible(), b = n && vis[n - 1];
    if (n) { e.preventDefault(); if (b) accChoose(b.dataset.acc); }
    else if (e.key === 'Escape') { e.preventDefault(); var X = accX(); accChoose(ACC.kind && (!X || X[ACC.kind]) ? ACC.kind : X && !X.lap && vis[0] ? vis[0].dataset.acc : 'lap'); }
  }
  document.querySelectorAll('#acc .accopt').forEach(function (b) { b.onclick = function () { accChoose(b.dataset.acc); }; });
  $('accChange').onclick = function () { accShow(true); };
