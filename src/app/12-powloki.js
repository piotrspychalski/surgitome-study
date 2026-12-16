  /* ---------- WSPÓLNY MODEL ŚCIANY (GAM) — część rysunkowa (ANAT.GAM = ANAT.BODY: warstwy, kolory, naczynia, nerwy; 03z-powloki.js). Używają go slajd „Dostęp”
     (12-dostep: tylko lod 0 — skóra, punkty orientacyjne, mięśnie proste, naczynia nabrzuszne), przekrój w herniologii (12-przepukliny), pachwina
     (12-pachwina), przeszczepienie nerki (12-nerka) i tułów esofagektomii (12-przelyk-dostep: gamTrunk). Tu: materiały w kolorach modelu, wybór struktur według poziomu szczegółu (lod), rury naczyń
     (tętnica i żyła obok siebie) w dowolnym odwzorowaniu (x, y, głębokość) → punkt, oraz wyróżniona siatka chirurgiczna (dzianina z oczkami,
     świecąca, z obramowaniem) — jedna dla wszystkich zabiegów. ---------- */
  function wallCol(id) { return A.BODY.COL[id] || id; }
  // struktury modelu do pokazania przy danym poziomie szczegółu (0 — slajd „Dostęp”, 1 — herniologia)
  function wallVesselsLod(lod, ids) { return A.BODY.VESSELS.filter(function (v) { return v.lod <= lod && (!ids || ids.indexOf(v.id) >= 0); }); }
  // punkty osi naczynia: map(x, y, d) → V3 (x ze znakiem strony); kind 'a' — tętnica, 'v' — żyła (obok, bocznie)
  function wallVesselPts(v, side, kind, map, fat) {
    var B = A.BODY, dx = kind === 'v' ? 0.16 : 0;
    return v.pts.map(function (p) { var x = p[0] + dx; return map(side * x, p[1], B.depth(p[2], x, p[1], fat)); });
  }
  function wallTubeGeo(pts, r, segs) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), segs || Math.max(16, pts.length * 8), r, 7, false); }
  function wallVesselMat(kind, op) { var m = track(new THREE.MeshStandardMaterial({ color: wallCol(kind === 'a' ? 'art' : 'vein'), roughness: 0.55, transparent: op != null && op < 1, opacity: op == null ? 1 : op, side: THREE.DoubleSide })); m.userData.op = op == null ? 1 : op; return m; }
  /* siatka chirurgiczna: dzianina (oczka rombowe) — włókna jasne z ciemnoniebieskim obrysem, oczka przezroczyste (alphaTest); świeci (emissiveMap),
     więc odróżnia się od tkanek także w przyciemnionym widoku laparoskopowym; kolor siatki nie występuje w żadnej tkance */
  var WALL_MESH_TEX = null;
  function wallMeshTex() {
    if (WALL_MESH_TEX) return WALL_MESH_TEX;
    var N = 128, c = document.createElement('canvas'); c.width = c.height = N; var g = c.getContext('2d'), C = A.BODY.COL;
    g.clearRect(0, 0, N, N); g.lineCap = 'round';
    function knit(w, col) { g.strokeStyle = col; g.lineWidth = w; for (var o = -N; o <= N; o += N) { g.beginPath(); g.moveTo(o, 0); g.lineTo(o + N, N); g.moveTo(o + N, 0); g.lineTo(o, N); g.stroke(); } }
    knit(30, C.meshEdge); knit(22, C.mesh); knit(4, C.meshCore);   // włókno: ciemny obrys, nasycony niebieski, cienki połysk
    g.fillStyle = C.mesh; [[0, 0], [N, 0], [0, N], [N, N], [N / 2, N / 2]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 12, 0, Math.PI * 2); g.fill(); });   // węzły dzianiny
    WALL_MESH_TEX = new THREE.CanvasTexture(c); WALL_MESH_TEX.wrapS = WALL_MESH_TEX.wrapT = THREE.RepeatWrapping; WALL_MESH_TEX.anisotropy = 4; return WALL_MESH_TEX;
  }
  function wallMeshMat() {
    var t = wallMeshTex(), m = track(new THREE.MeshStandardMaterial({ color: '#ffffff', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.85, roughness: 0.45, metalness: 0,
      transparent: true, opacity: 0, alphaTest: 0.18, side: THREE.DoubleSide, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return m;
  }
  // obramowanie siatki: rura wzdłuż brzegu (punkty V3); mesh.visible / opacity ustawia wywołujący
  function wallMeshEdgeMat() { return track(new THREE.MeshStandardMaterial({ color: wallCol('meshEdge'), emissive: wallCol('mesh'), emissiveIntensity: 0.35, roughness: 0.4, transparent: true, opacity: 0 })); }
  function wallMeshEdgeSet(mesh, pts, r, closed) {
    if (mesh.geometry) mesh.geometry.dispose();
    mesh.geometry = pts.length > 1 ? new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, !!closed, 'centripetal'), Math.max(24, pts.length * 3), r || 0.06, 6, !!closed) : new THREE.BufferGeometry();
  }
  // brzeg siatki wierzchołków (ns × nt, wiersze po ns + 1) z tablicy pozycji: obwód zamknięty
  function wallGridRim(P, ns, nt, row0, row1) {
    var out = [], r0 = row0 || 0, r1 = row1 == null ? nt : row1;
    function v(i, j) { var k = (j * (ns + 1) + i) * 3; return new V3(P[k], P[k + 1], P[k + 2]); }
    for (var i = 0; i <= ns; i++) out.push(v(i, r0));
    for (var j = r0 + 1; j <= r1; j++) out.push(v(ns, j));
    for (var i2 = ns - 1; i2 >= 0; i2--) out.push(v(i2, r1));
    for (var j2 = r1 - 1; j2 > r0; j2--) out.push(v(0, j2));
    return out;
  }
  /* ---------- GAM (general augment model) — WSPÓLNY MODEL POWŁOK, część rysunkowa. Dane: ANAT.GAM (= ANAT.BODY, 03z-powloki.js). Jedna funkcja rysująca
     gamWall dla wszystkich widoków: slajd „Dostęp” (12-dostep, odma — morph), herniologia (12-przepukliny, 12-pachwina), przeszczepienie nerki (12-nerka),
     znacznik powłok przy stomii (04, kind 'body': bodySkinGeo, bodyRectusGeo). Tułów jak na slajdzie „Dostęp”: skóra przezroczysta z zanikaniem przy
     brzegach, mięśnie proste ze smugami ścięgnistymi, naczynia nabrzuszne (poziom szczegółu 0), łuki żebrowe, grzebienie biodrowe, więzadła pachwinowe,
     wyrostek mieczykowaty, kolce biodrowe, spojenie, pępek (uwaga autora 2026-12-08: „punktem wyjścia powinien zawsze być ten model powłok — ewentualnie
     rozbudowany”). Każda siatka GAM ma znacznik userData.gam (część: 'skin', 'rect', 'ves', 'lm'; grupa — 'wall'): test ui_74 sprawdza, że zabiegi
     rysują powłoki tylko przez GAM.
     Opcje (o): clip(x, y, część) — miejsca pominięte (okno w ścianie, bryła zabiegu); część: 'skin', 'rect' (mięśnie proste i smugi), 'ves' (naczynia),
     'lm' (punkty orientacyjne, pępek); off(x, y) — przesunięcie skóry w głąb (ujemne — uwypuklenie przepukliny; ACCESS[…].skin); disp(y) — boczne
     odsunięcie mięśni prostych z naczyniami (ubytek w linii białej; ACCESS[…].rect); skinA(x, y) — mnożnik krycia skóry (0 — skórę w tym miejscu rysuje
     zabieg); holes — otwory [{ c: [x, y], rx, ry }] (wierzchołki w środku przesunięte na brzeg); op — mnożnik przezroczystości; k — stałe uniesienie
     powłok odmą (BODY.at; widok laparoskopowy pachwiny: 3); morph — odma zmienna (setK(0–1), slajd „Dostęp”); res — gęstość siatek (gładszy brzeg
     okna); behind — skóra cofnięta w buforze głębi (na styku wygrywa bryła zabiegu); noSkin — bez skóry (skórę rysuje tułów GAM — gamTrunk).
     Wynik: grp, mats, skin (siatka skóry), rectM ({ '1': lewy, '-1': prawy } — wyróżnienie strony dostępu), setK(k), refresh(off, disp) — nowe
     uwypuklenie i odsunięcie, setClip(fn), fade(f) — przygaszenie (część usunięta przekrojem). ---------- */
  function gamNo() { return false; }
  function gamZero() { return 0; }
  // otwór w siatce (stomia): punkt wewnątrz elipsy przesunięty na jej brzeg
  function holeSnap(x, y, holes) {
    for (var h = 0; h < (holes || []).length; h++) { var H = holes[h], dx = (x - H.c[0]) / H.rx, dy = (y - H.c[1]) / H.ry, d = Math.sqrt(dx * dx + dy * dy); if (d < 1) return { x: H.c[0] + dx / Math.max(d, 1e-4) * H.rx, y: H.c[1] + dy / Math.max(d, 1e-4) * H.ry, inside: true }; }
    return { x: x, y: y, inside: false };
  }
  /* powierzchnia GAM: siatka (v, u) → fXY(v, u) = [x, y] (fXY(v, u, true) — położenie przed odsunięciem), głębokość dep(x, y) pod skórą (BODY.at);
     czworokąty ze środkiem w miejscu pominiętym (clip) i trójkąty całkowicie w otworze (holes) — usunięte; alphaFn(v, u) — krycie (kolory RGBA, barwa skóry) */
  function gamSurf(NY, NX, fXY, dep, alphaFn, holes, part) {
    var nv = (NY + 1) * (NX + 1), UV = [], pos = new Float32Array(nv * 3), col = alphaFn ? new Float32Array(nv * 4) : null, c0 = new THREE.Color(wallCol('skin'));
    for (var i = 0; i <= NY; i++) for (var j = 0; j <= NX; j++) { UV.push([i / NY, j / NX]); if (col) col.set([c0.r, c0.g, c0.b, alphaFn(i / NY, j / NX)], (i * (NX + 1) + j) * 4); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.userData.gam = part;
    function xy(k) { var q = fXY(UV[k][0], UV[k][1]); return holes ? holeSnap(q[0], q[1], holes) : { x: q[0], y: q[1], inside: false }; }
    return { g: g,
      reidx: function (clip) {
        var idx = [], ins = holes ? UV.map(function (q, k) { return xy(k).inside; }) : null;
        for (var i2 = 0; i2 < NY; i2++) for (var j2 = 0; j2 < NX; j2++) {
          var a = i2 * (NX + 1) + j2, b = a + NX + 1, qa = fXY(UV[a][0], UV[a][1], true), qb = fXY(UV[b + 1][0], UV[b + 1][1], true);
          if (clip((qa[0] + qb[0]) / 2, (qa[1] + qb[1]) / 2, part)) continue;
          if (!ins || !(ins[a] && ins[b] && ins[a + 1])) idx.push(a, b, a + 1);
          if (!ins || !(ins[b] && ins[b + 1] && ins[a + 1])) idx.push(b, b + 1, a + 1);
        }
        g.setIndex(idx);
      },
      // położenia wierzchołków przy uniesieniu odmą k
      at: function (k) { var P = new Float32Array(nv * 3); for (var q = 0; q < nv; q++) { var h = xy(q), p = A.BODY.at(h.x, h.y, dep(h.x, h.y), k); P[q * 3] = p.x; P[q * 3 + 1] = p.y; P[q * 3 + 2] = p.z; } return P; },
      set: function (P) { pos.set(P); g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); } };
  }
  // skóra: siatka (y, u) od Y0 do Y1, do linii pachowej środkowej, z zanikaniem przy brzegach
  function gamSkinXY(v, u) { var B = A.BODY, y = B.Y0 + (B.Y1 - B.Y0) * v; return [(-1 + 2 * u) * B.W(y) * 0.985, y]; }
  function gamSkinA(v, u) { var B = A.BODY, y = B.Y0 + (B.Y1 - B.Y0) * v, uu = -1 + 2 * u; return sm((1 - Math.abs(uu)) / 0.14) * sm((y - B.Y0) / 1.6) * sm((B.Y1 - y) / 1.6); }
  // mięsień prosty (sd: 1 — lewy, −1 — prawy): od kresy białej do kresy półksiężycowatej, środek grubości ze wspólnego modelu warstw; disp(y) — odsunięcie boczne
  function gamRectXY(sd, disp) { return function (v, u, z) { var B = A.BODY, y = B.RY[0] + (B.RY[1] - B.RY[0]) * v; return [sd * (B.RECT_MED + (B.rectLat(y) - B.RECT_MED) * u + (z || !disp ? 0 : disp(y))), y]; }; }
  function gamRectDep(x, y) { return A.BODY.depth(['rect', 0.5], x, y); }
  // pojedyncze siatki GAM (znacznik powłok przy stomii, 04: kind 'body'): k — odma, holes — otwory, off — przesunięcie skóry (liczba albo funkcja), rd(y) — odsunięcie mięśnia
  function bodySkinGeo(k, holes, off) {
    var f = typeof off === 'function' ? off : function () { return off || 0; }, S = gamSurf(72, 52, gamSkinXY, f, gamSkinA, holes, 'skin');
    S.reidx(gamNo); S.set(S.at(k || 0)); return S.g;
  }
  function bodyRectusGeo(sd, k, holes, rd) { var S = gamSurf(48, 8, gamRectXY(sd, rd), gamRectDep, null, holes, 'rect'); S.reidx(gamNo); S.set(S.at(k || 0)); return S.g; }
  function gamWall(o) {
    o = o || {}; var B = A.BODY, LM = B.LM, grp = new THREE.Group(), clip = o.clip || gamNo, off = o.off || gamZero, disp = o.disp || gamZero;
    var K = o.op == null ? 1 : o.op, MORPH = !!o.morph, kNow = MORPH ? 0 : (o.k || 0), RES = o.res || 1, mats = [], surfs = [], dyn = [];
    grp.userData.gam = 'wall';
    function mat(col, op, extra) { var m = track(new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.7, transparent: true, opacity: op * K, depthWrite: false, side: THREE.DoubleSide }, extra || {}))); m.userData.op = op * K; mats.push(m); return m; }
    // odma zmienna (morph): położenia bez odmy (ma) i przy pełnej (mb), mieszane liniowo w setK
    function mix(g) { var a = g.userData.ma, b = g.userData.mb, P = g.attributes.position.array; for (var i = 0; i < P.length; i++) P[i] = a[i] + (b[i] - a[i]) * kNow; g.attributes.position.needsUpdate = true; }
    function fill(S) { if (MORPH) { S.g.userData.ma = S.at(0); S.g.userData.mb = S.at(1); mix(S.g); S.g.computeVertexNormals(); S.g.computeBoundingSphere(); } else S.set(S.at(kNow)); }
    function surf(NY, NX, fXY, dep, alphaFn, m, part) {
      var S = gamSurf(NY, NX, fXY, dep, alphaFn, o.holes, part); track(S.g); S.reidx(clip); fill(S);
      S.mesh = new THREE.Mesh(S.g, m); S.mesh.userData.gam = part; grp.add(S.mesh); surfs.push(S); return S;
    }
    var skinM = o.noSkin ? null : mat('#ffffff', 0.74, { vertexColors: true, roughness: 0.85 });
    if (o.behind && skinM) { skinM.polygonOffset = true; skinM.polygonOffsetFactor = 2; skinM.polygonOffsetUnits = 4; }
    var skin = o.noSkin ? null : surf(Math.round(72 * RES), Math.round(52 * RES), gamSkinXY, function (x, y) { return off(x, y); },
      function (v, u) { var a = gamSkinA(v, u); if (o.skinA) { var q = gamSkinXY(v, u); a *= o.skinA(q[0], q[1]); } return a; }, skinM, 'skin');
    // mięśnie proste: osobny materiał dla każdej strony (slajd „Dostęp”: wyróżniony mięsień, przez który się wchodzi)
    var rectM = { '1': mat(wallCol('rect'), 0.24), '-1': mat(wallCol('rect'), 0.24) };
    [1, -1].forEach(function (sd) { surf(Math.round(48 * RES), Math.round(8 * RES), gamRectXY(sd, function (y) { return disp(y); }), gamRectDep, null, rectM[String(sd)], 'rect'); });
    var vm = { a: mat(wallCol('art'), 0.85), v: mat(wallCol('vein'), 0.85), as: mat(wallCol('art'), 0.6), vs: mat(wallCol('vein'), 0.6) }, tendM = mat('#e7c9b8', 0.6), lmM = mat(wallCol('lm'), 0.85), umbM = mat('#8a5f50', 0.9);
    /* przewody (naczynia, smugi ścięgniste, linie orientacyjne): krzywa gładka przez punkty [x, y, głębokość] (x przed odsunięciem, ze znakiem strony),
       n + 1 próbek w równych odstępach; dx(y) — boczne odsunięcie; odcinki w miejscach pominiętych (clip) usunięte; rad — liczba ścian rury */
    function runs(pts, dx, r, rad, n, m, part) {
      var S = new THREE.CatmullRomCurve3(pts.map(function (p) { return new V3(p[0], p[1], p[2]); }), false, 'centripetal').getSpacedPoints(n), cur = [];
      function geo(c, k) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.map(function (q) { return B.at(q.x + dx(q.y), q.y, q.z, k); }), false, 'centripetal'), Math.max(6, c.length - 1), r, rad, false); }
      function flush() {
        if (cur.length > 2) {
          var g = geo(cur, MORPH ? 0 : kNow);
          if (MORPH) { var g1 = geo(cur, 1); g.userData.ma = Float32Array.from(g.attributes.position.array); g.userData.mb = Float32Array.from(g1.attributes.position.array); g1.dispose(); mix(g); g.computeBoundingSphere(); }
          g.userData.gam = part; var mesh = new THREE.Mesh(g, m); mesh.userData.gam = part; grp.add(mesh); dyn.push(mesh);
        }
        cur = [];
      }
      S.forEach(function (q) { if (clip(q.x, q.y, part)) flush(); else cur.push(q); }); flush();
    }
    var dTend = B.depth(['rect', 0, 0.03], 2, 0), dot = track(new THREE.SphereGeometry(0.16, 12, 9)), umbG = track(new THREE.TorusGeometry(0.32, 0.07, 6, 20));
    var dots = ['xiph', 'asisL', 'asisR', 'pubis'].map(function (id) { var s = new THREE.Mesh(dot, lmM); s.userData.gam = 'lm'; grp.add(s); return { s: s, p: LM[id] }; }), umb = new THREE.Mesh(umbG, umbM); umb.userData.gam = 'lm'; grp.add(umb);
    function place() {
      dots.forEach(function (d) { d.s.visible = !clip(d.p[0], d.p[1], 'lm'); d.s.position.copy(B.at(d.p[0], d.p[1], off(d.p[0], d.p[1]) - 0.04, kNow)); });
      umb.visible = !clip(LM.umb[0], LM.umb[1], 'lm'); umb.position.copy(B.at(0, -5.5, off(0, -5.5) - 0.02, kNow)); umb.quaternion.setFromUnitVectors(new V3(0, 0, 1), B.nrm(0, -5.5, kNow));
    }
    function build() {
      dyn.forEach(function (x) { grp.remove(x); x.geometry.dispose(); }); dyn = [];
      [1, -1].forEach(function (sd) {
        var dx = function (y) { return sd * disp(y); };
        B.TEND.forEach(function (ty) { runs([[sd * (B.RECT_MED + 0.1), ty, dTend], [sd * (B.rectLat(ty) - 0.1), ty + 0.15, dTend]], dx, 0.05, 6, 12, tendM, 'rect'); });
        // naczynia nabrzuszne (poziom szczegółu 0): tętnica i żyła obok (żyła bocznie), za mięśniem prostym
        wallVesselsLod(0).forEach(function (v) { ['a', 'v'].forEach(function (kd) {
          var vx = kd === 'v' ? 0.16 : 0; runs(v.pts.map(function (p) { var x = p[0] + vx; return [sd * x, p[1], B.depth(p[2], x, p[1])]; }), dx, v.r, 7, 40, vm[kd + (v.id === 'epiSup' ? 's' : '')], 'ves');
        }); });
      });
      ['costalL', 'costalR', 'crestL', 'crestR', 'ingL', 'ingR'].forEach(function (id) { runs(LM[id].map(function (p) { return [p[0], p[1], off(p[0], p[1]) - 0.03]; }), gamZero, 0.05, 6, LM[id].length * 10, lmM, 'lm'); });
      place();
    }
    build();
    track({ dispose: function () { dyn.forEach(function (x) { x.geometry.dispose(); }); } });   // przewody przebudowywane — sprzątane z modelem
    return { grp: grp, mats: mats, skin: skin && skin.mesh, rectM: rectM,
      setK: function (k) { if (!MORPH || Math.abs(k - kNow) < 1e-4) return; kNow = k; surfs.forEach(function (S) { mix(S.g); S.g.computeVertexNormals(); S.g.computeBoundingSphere(); }); dyn.forEach(function (x) { mix(x.geometry); x.geometry.computeBoundingSphere(); }); place(); },
      refresh: function (f, dp) { off = f || off; if (dp) disp = dp; surfs.forEach(fill); build(); },
      setClip: function (fn) { clip = fn; surfs.forEach(function (S) { S.reidx(clip); }); build(); },
      fade: function (f) { mats.forEach(function (m) { m.opacity = m.userData.op * f; }); } };
  }
  // dawna nazwa (herniologia, przeszczepienie nerki) — ten sam GAM
  function wallTorso(o) { return gamWall(o); }
  /* ---------- GAM — tułów (ANAT.GAM.trunk, 03zt-tulow.js; etap 2 GAM, 13.12.2026): skóra dookoła ciała od podbrzusza do szyi (siatka θ × y, zanikanie
     u góry i u dołu, odma), żebra II–XII z chrząstkami II–VI, mostek, obojczyki, łopatka prawa, mięśnie mostkowo-obojczykowo-sutkowe, wcięcie szyjne
     mostka, linie pachowe po prawej. Przednia ściana brzucha (mięśnie proste, naczynia nabrzuszne, łuki żebrowe, pępek, kolce, grzebienie, więzadła
     pachwinowe) — gamWall({ noSkin: true }) w tym samym układzie: poniżej y 9 skóra tułowia leży na skórze GAM. Używa: slajd „Dostęp” esofagektomii
     (12-przelyk-dostep). Opcje: op — mnożnik przezroczystości. Wynik: grp, mats, skin, setK(k) — odma (0–1); materiały i grupy przygaszane przez zabieg
     (ribR, ribL — żebra prawe i lewe, cartM — chrząstki, boneM — mostek i obojczyki, scmL, scmR, scapG — łopatka, axG — linie pachowe); pomocnicze:
     P([θ, y], off, k) — punkt skóry, curve(pts, off, k, n) — krzywa na skórze ({ pts, uv }), tube(pts, off, r, k, closed) — rura po skórze.
     Znaczniki userData.gam: 'skin', 'bone', 'mus', 'lm'. ---------- */
  function gamTrunk(o) {
    o = o || {}; var T = A.GAM.trunk, LMk = T.LM, grp = new THREE.Group(), K = o.op == null ? 1 : o.op, mats = [];
    grp.userData.gam = 'trunk';
    function P(q, off, k) { return T.at(q[0], q[1], off || 0, k || 0); }
    function mat(col, op, extra) { var m = track(new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.7, transparent: true, opacity: op * K, depthWrite: false, side: THREE.DoubleSide }, extra || {}))); m.userData.op = op * K; mats.push(m); return m; }
    function add(g, m, part, to) { var me = new THREE.Mesh(g, m); g.userData.gam = part; me.userData.gam = part; (to || grp).add(me); return me; }
    // krzywa na skórze z punktów [θ, y]: gładka w układzie (θ, y), próbkowana i rzutowana na skórę
    function curve(pts, off, k, n) {
      var c2 = new THREE.CatmullRomCurve3(pts.map(function (q) { return new V3(q[0], q[1], 0); }), false, 'centripetal'), out = [], uv = [];
      n = n || Math.max(16, pts.length * 12);
      for (var i = 0; i <= n; i++) { var q = c2.getPointAt(i / n); uv.push([q.x, q.y]); out.push(P([q.x, q.y], off, k)); }
      return { pts: out, uv: uv };
    }
    function tube(pts, off, r, k, closed) { var sc = curve(pts, off, k); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sc.pts, !!closed, 'centripetal'), sc.pts.length * 2, r, 6, !!closed); }
    // skóra: siatka (θ, y) od dołu skóry GAM do szyi, zanikanie u góry i u dołu; odma — położenia bez odmy (ma) i przy pełnej (mb)
    var NX = 120, NY = Math.round((T.Y1 - T.Y0) / 0.315);
    function skinGeo(k) {
      var nv = (NY + 1) * (NX + 1), pos = new Float32Array(nv * 3), col = new Float32Array(nv * 4), idx = [], c0 = new THREE.Color(wallCol('skin'));
      for (var i = 0; i <= NY; i++) for (var j = 0; j <= NX; j++) {
        var y = T.Y0 + (T.Y1 - T.Y0) * i / NY, p = P([-180 + 360 * j / NX, y], 0, k), q = i * (NX + 1) + j;
        pos.set([p.x, p.y, p.z], q * 3); col.set([c0.r, c0.g, c0.b, sm((y - T.Y0) / 1.6) * sm((T.Y1 - y) / 1.6)], q * 4);
      }
      for (var i2 = 0; i2 < NY; i2++) for (var j2 = 0; j2 < NX; j2++) { var a0 = i2 * (NX + 1) + j2, b0 = a0 + NX + 1; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
      var g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.computeVertexNormals(); return g;
    }
    var skinG = track(skinGeo(0)), g1 = skinGeo(1); skinG.userData.ma = Float32Array.from(skinG.attributes.position.array); skinG.userData.mb = Float32Array.from(g1.attributes.position.array); g1.dispose();
    var skin = add(skinG, mat('#ffffff', 0.62, { vertexColors: true, roughness: 0.85, side: THREE.FrontSide }), 'skin');
    // płat na skórze ograniczony wielokątem [θ, y] (łopatka) albo pas między dwiema krzywymi (mięsień mostkowo-obojczykowo-sutkowy)
    function inPoly(q, poly) { var ins = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins; } return ins; }
    function patchGeo(poly, off) {
      var t0 = 1e9, t1 = -1e9, y0 = 1e9, y1 = -1e9, N = 28, pos = [], idx = [], ins = [];
      poly.forEach(function (q) { t0 = Math.min(t0, q[0]); t1 = Math.max(t1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
      for (var i = 0; i <= N; i++) for (var j = 0; j <= N; j++) { var q = [t0 + (t1 - t0) * j / N, y0 + (y1 - y0) * i / N], p = P(q, off); pos.push(p.x, p.y, p.z); ins.push(inPoly(q, poly)); }
      for (var i2 = 0; i2 < N; i2++) for (var j2 = 0; j2 < N; j2++) { var a0 = i2 * (N + 1) + j2, b0 = a0 + N + 1; if (ins[a0] && ins[b0] && ins[a0 + 1]) idx.push(a0, b0, a0 + 1); if (ins[b0] && ins[b0 + 1] && ins[a0 + 1]) idx.push(b0, b0 + 1, a0 + 1); }
      var g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
    }
    function bandGeo(e1, e2, off) {
      var c1 = curve(e1, 0, 0, 40).uv, c2 = curve(e2, 0, 0, 40).uv, NU = 6, pos = [], idx = [];
      for (var i = 0; i <= 40; i++) for (var j = 0; j <= NU; j++) { var u = j / NU, w = Math.sin(Math.PI * u), p = P([c1[i][0] + (c2[i][0] - c1[i][0]) * u, c1[i][1] + (c2[i][1] - c1[i][1]) * u], off + 0.25 * w); pos.push(p.x, p.y, p.z); }
      for (var i2 = 0; i2 < 40; i2++) for (var j2 = 0; j2 < NU; j2++) { var a0 = i2 * (NU + 1) + j2, b0 = a0 + NU + 1; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
      var g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
    }
    // kości: żebra II–XII obustronnie, chrząstki II–VI, mostek (rękojeść, trzon, wyrostek mieczykowaty), obojczyki
    var boneM = mat('#e6dfcb', 0.4), ribR = mat('#e6dfcb', 0.3), ribL = mat('#e6dfcb', 0.3), cartM = mat('#cfd8de', 0.3), lmM = mat(wallCol('lm'), 0.85);
    for (var rk = 2; rk <= 12; rk++) {
      var rp = T.ribPath(rk), cp = T.cartPath(rk);
      add(track(tube(rp, 0.5, 0.13, 0)), ribR, 'bone'); add(track(tube(T.mirror(rp), 0.5, 0.13, 0)), ribL, 'bone');
      if (cp) [cp, T.mirror(cp)].forEach(function (pp) { add(track(tube(pp, 0.45, 0.1, 0)), cartM, 'bone'); });
    }
    (function () {
      var S = T.STERN, N = 30, pos = [], idx = [];
      for (var i = 0; i <= N; i++) { var y = S.tip + (S.notch - S.tip) * i / N, w = T.sternW(y); [-1, 0, 1].forEach(function (u) { var p = P([T.fx(u * w, y), y], 0.42); pos.push(p.x, p.y, p.z); }); }
      for (var i2 = 0; i2 < N; i2++) for (var j2 = 0; j2 < 2; j2++) { var a0 = i2 * 3 + j2, b0 = a0 + 3; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
      var g = track(new THREE.BufferGeometry()); g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      add(g, boneM, 'bone');
    })();
    [LMk.clavR, LMk.clavL].forEach(function (pp) { add(track(tube(pp, 0.35, 0.22, 0)), boneM, 'bone'); });
    // łopatka prawa (zarys, grzebień) — zabieg pokazuje ją tylko w widoku z boku
    var scapG = new THREE.Group(), scapM = mat('#d6c6a4', 0.42), scapLineM = mat('#7d6a4c', 0.9); grp.add(scapG);
    add(track(patchGeo(LMk.scapR, 0.4)), scapM, 'bone', scapG);
    add(track(tube(LMk.scapR, 0.3, 0.075, 0, true)), scapLineM, 'bone', scapG);
    add(track(tube(LMk.scapSpine, 0.3, 0.1, 0)), scapLineM, 'bone', scapG);
    // mięśnie mostkowo-obojczykowo-sutkowe
    var scmL = mat('#b04a42', 0.22), scmR = mat('#b04a42', 0.16);
    add(track(bandGeo(LMk.scmAnt, LMk.scmPost, 0.15)), scmL, 'mus');
    add(track(bandGeo(T.mirror(LMk.scmAnt), T.mirror(LMk.scmPost), 0.15)), scmR, 'mus');
    // wcięcie szyjne mostka (wyrostek mieczykowaty, łuki żebrowe i pępek — gamWall)
    add(track(new THREE.SphereGeometry(0.16, 12, 9)), lmM, 'lm').position.copy(P(LMk.notch, -0.04));
    // linie pachowe po prawej stronie (przerywane)
    var axG = new THREE.Group(), axM = mat('#56636f', 0.5, { depthWrite: true }); grp.add(axG);
    [LMk.axAnt, LMk.axMid, LMk.axPost].forEach(function (th) { for (var y = 19.6; y > 6.6; y -= 1.1) add(track(tube([[th, y], [th, y - 0.55]], -0.03, 0.035, 0)), axM, 'lm', axG); });
    var kNow = 0;
    return { grp: grp, mats: mats, skin: skin, ribR: ribR, ribL: ribL, cartM: cartM, boneM: boneM, scmL: scmL, scmR: scmR, scapG: scapG, axG: axG, P: P, curve: curve, tube: tube,
      setK: function (k) {
        if (Math.abs(k - kNow) < 1e-4) return; kNow = k;
        var a = skinG.userData.ma, b = skinG.userData.mb, Pp = skinG.attributes.position.array; for (var i = 0; i < Pp.length; i++) Pp[i] = a[i] + (b[i] - a[i]) * k;
        skinG.attributes.position.needsUpdate = true; skinG.computeVertexNormals(); skinG.computeBoundingSphere();
      } };
  }


