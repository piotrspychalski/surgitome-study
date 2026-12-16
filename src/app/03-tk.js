  /* ---------- TK — przekroje poprzeczne: GCM (General CT Model, ogólny model TK) — wspólne narzędzie ANAT.CT (src/core/17-tk.js; opis: docs/TECHNICAL.md „GCM — ogólny model TK”) ----------
     Tu: przygotowanie zabiegu (próbki narządów modelu przeniesione do układu powłok, otwory stomii, narządy modelu zastępujące narządy tła), rysowanie siatki
     etykiet (gęstość w skali szarości, okno brzuszne; „Kolory” — barwy narządów modelu; szum jak w TK), podpisy, płaszczyzna przekroju w widoku 3D, przewijanie:
     suwak, przeciągnięcie myszą (lewy przycisk) lub palcem — w dół = niżej, ku stopom (jak w stacji radiologicznej), kółko myszy w dół = niżej,
     strzałki ↑/↓ (10-tryb-mobilny.js), „Przejazd”. Herniologia (M.ctCustom, 12-przepukliny.js): ten sam przekrój, przednia ściana brzucha z modelu powłok
     (ctDrawWall: uwypuklenie skóry, mięśnie proste odsunięte o ubytek, worek z pętlami jelita), na nim pomiar RDR i objętości. */
  var ct = { on: false, y: 4, sweep: false, contrast: true, colors: false, labels: true, P: null, xf: null, cache: {}, nCache: 0, yMin: -15, yMax: 15 };
  var ctPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#40c4ff', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  ctPlane.rotation.x = -Math.PI / 2; ctPlane.renderOrder = 8;
  var ctEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1, 1)), new THREE.LineBasicMaterial({ color: '#40c4ff' }));
  ctEdge.rotation.x = -Math.PI / 2;
  var ctPlaneG = new THREE.Group(); ctPlaneG.add(ctPlane, ctEdge); ctPlaneG.visible = false; scene.add(ctPlaneG);
  var ctCv = $('ctCv'), ctCtx = ctCv.getContext('2d'), ctOff = document.createElement('canvas'), ctOffG = ctOff.getContext('2d'), ctImg = null;
  // przeniesienie modelu zabiegu do układu powłok: model = ciało · s + d (jelito cienkie: ACCESS.sb.xf), pozostałe — ten sam układ
  function ctXF() { return A_.GAM.xfOf(A_.ACCESS && M.an.access && A_.ACCESS[M.an.access]); }   // położenie modelu zabiegu w układzie GAM
  function ctBodyY(y) { return (y - ct.xf.d[1]) / ct.xf.s; }
  // opis zabiegu dla ANAT.CT: próbki osi narządów rurowych i litych (stan w kadrze TK), otwory stomii, narządy modelu zastępujące narządy tła
  function ctOpts() {
    var xf = ct.xf, s = xf.s, d = xf.d, cm = M.an.ctMap || {}, objs = [], has = {}, aoY = null;
    M.objs.forEach(function (o) {
      var id = o.def.id;
      if (/^panc/.test(id)) has.panc = true;
      if (id === 'spleen') has.spleen = true;
      if (id === 'gb') has.gb = true;
      if (id === 'heart') has.heart = true;
      if (id === 'azy') has.azy = true;
      if (o.def.solid || o.op < 0.5) return;
      var st = o.st, n = Math.max(40, Math.ceil(st.len / 0.07)), arr = [];
      for (var i = 0; i <= n; i++) { var t = i / n, p = st.curve.getPointAt(t); arr.push([(p.x - d[0]) / s, (p.y - d[1]) / s, (p.z - d[2]) / s, st.r(t) / s]); }
      if (id === 'aorta') { aoY = [1e9, -1e9]; arr.forEach(function (q) { aoY[0] = Math.min(aoY[0], q[1]); aoY[1] = Math.max(aoY[1], q[1]); }); }
      objs.push({ id: id, name: id, organ: !!o.def.organ, hu: o.def.hu || 105, content: cm[id] || 'fluid', col: o.cols[o.cols.length - 1][1].getStyle(), arr: arr });
    });
    if (M.an.ctNoSpleen) has.spleen = true;
    if (aoY) has.aorta = function (y) { return y > aoY[0] + 0.3 && y < aoY[1] + 1; };
    var holes = [];
    (M.marks || []).forEach(function (mk) { if (mk.def && mk.def.kind === 'body' && mk.def.holes) mk.def.holes.forEach(function (h) { holes.push({ x: h.c[0], y: h.c[1], rx: h.rx, ry: h.ry }); }); });
    return { objs: objs, holes: holes, has: has, y0: ctBodyY(ct.yMin), y1: ctBodyY(ct.yMax), cat: M.an.cat };
  }
  function ctPrepare() {
    ct.cache = {}; ct.nCache = 0; ct.P = null; ct.xf = ctXF();
    var sz, cc;
    if (M.ctCustom) { // herniologia: zakres poziomów z modelu powłok; przekrój przygotowuje ctDrawWall przy pierwszym rysowaniu (ściana z 12-przepukliny.js)
      ct.yMax = M.ctCustom.yMax; ct.yMin = M.ctCustom.yMin; ct.y = Math.max(ct.yMin, Math.min(ct.yMax, ct.y));
      sz = M.box.getSize(new V3()); cc = M.box.getCenter(new V3());
      ctPlaneG.scale.set(1, 1, 1); ctPlane.scale.set(sz.x + 2, sz.z + 2, 1); ctEdge.scale.set(sz.x + 2, sz.z + 2, 1); ctPlaneG.position.set(cc.x, ct.y, cc.z);
      $('ctLevel').min = String(-ct.yMax); $('ctLevel').max = String(-ct.yMin); return;
    }
    // poziomy: zakres modelu zabiegu, nie niżej niż krocze (−20,6 j. w układzie powłok — model sięgający niżej leży poza ciałem)
    ct.yMax = M.box.max.y - 0.4; ct.yMin = Math.max(M.box.min.y + 0.4, -20.6 * ct.xf.s + ct.xf.d[1]);
    ct.y = Math.max(ct.yMin, Math.min(ct.yMax, ct.y));
    var t0 = performance.now(); ct.P = A_.CT.prepare(ctOpts()); ct.P.ms = performance.now() - t0;
    ct.P.objs.forEach(function (ob) { var c = new THREE.Color(ob.col || '#888'); ob.rgb = [c.r * 255, c.g * 255, c.b * 255]; });
    sz = M.box.getSize(new V3()); cc = M.box.getCenter(new V3());
    ctPlaneG.scale.set(1, 1, 1); ctPlane.scale.set(sz.x + 4, sz.z + 4, 1); ctEdge.scale.set(sz.x + 4, sz.z + 4, 1);
    ctPlaneG.position.set(cc.x, ct.y, cc.z);
    $('ctLevel').min = String(-ct.yMax); $('ctLevel').max = String(-ct.yMin);
  }
  // przekrój na poziomie y (układ modelu) — z pamięci podręcznej (poziomy co 0,02)
  function ctSlice(y) {
    var key = (Math.round(y * 50) / 50).toFixed(2);
    if (ct.cache[key]) return ct.cache[key];
    if (ct.nCache > 160) { ct.cache = {}; ct.nCache = 0; }
    var sl = A_.CT.slice(ct.P, ctBodyY(+key)); ct.cache[key] = sl; ct.nCache++; return sl;
  }
  function huGray(v) { var g = (v + 160) / 400; return g < 0 ? 0 : g > 1 ? 255 : g * 255; }
  // obraz przekroju: każda komórka siatki — piksel (gęstość → szarość; tryb „Kolory”: ściany narządów modelu w ich barwie), szum tylko w ciele
  function ctImage(sl) {
    var w = sl.w, h = sl.h, lab = sl.lab, codes = sl.codes, K = A_.CT.K, LUT = [], im;
    if (ctOff.width !== w || ctOff.height !== h) { ctOff.width = w; ctOff.height = h; ctImg = null; }
    if (!ctImg) ctImg = ctOffG.createImageData(w, h);
    im = ctImg.data;
    for (var c = 0; c < codes.length; c++) {
      var e = codes[c]; if (!e) continue;
      var v = e.kind === 'lumen' ? (e.content === 'air' ? -950 : e.content === 'contrast' && ct.contrast ? 420 : 8) : e.hu, g = huGray(v), rgb = [g, g, g];
      if (ct.colors && e.kind === 'model') { var ob = ct.P.objs.filter(function (o) { return o.wc === c; })[0]; if (ob) rgb = [ob.rgb[0] * 0.8 + g * 0.2, ob.rgb[1] * 0.8 + g * 0.2, ob.rgb[2] * 0.8 + g * 0.2]; }
      LUT[c] = rgb;
    }
    for (var q = 0, k = 0; q < w * h; q++, k += 4) {
      var cd = lab[q], L = LUT[cd] || LUT[K.fat], nz = 0;
      if (cd !== K.air) { var hsh = (q * 2654435761) >>> 0; hsh ^= hsh >>> 15; nz = ((hsh & 255) - 127.5) * 0.09; }
      im[k] = L[0] + nz; im[k + 1] = L[1] + nz; im[k + 2] = L[2] + nz; im[k + 3] = 255;
    }
    ctOffG.putImageData(ctImg, 0, 0);
  }
  // podpisy: narządy modelu (każdy przekrój ciągłego odcinka, jak dotąd), narządy tła (środek ciężkości komórek)
  var CT_BG = [['liver', 'wątroba'], ['spleen', 'śledziona'], ['kidney', 'nerka'], ['panc', 'trzustka'], ['heart', 'serce'], ['aorta', 'Ao'], ['lung', 'płuco'], ['bladder', 'pęcherz'], ['gb', 'pęcherzyk żółciowy']];
  function ctTags(sl) {
    var K = A_.CT.K, out = [], names = M.an.ctNames || {}, D = sl.trunk.D.slice(), w = sl.w, cell = sl.cell;
    function at(x, z) { var i = Math.floor((x - sl.x0) / cell), j = Math.floor((sl.z1 - z) / cell); return i >= 0 && j >= 0 && i < w && j < sl.h ? sl.lab[j * w + i] : 0; }
    // jeden podpis na spójny fragment narządu modelu (krążki stykające się na przekroju), przy jego największym krążku
    var G = {};
    D.forEach(function (d) { (G[d.ob.wc] = G[d.ob.wc] || []).push(d); });
    Object.keys(G).forEach(function (k) {
      var L = G[k], n = L.length, par = L.map(function (_, i) { return i; });
      function root(i) { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z) < L[i].ro + L[j].ro + 0.25) par[root(i)] = root(j);
      var C = {};
      L.forEach(function (d, i) { var r = root(i), c = C[r] || (C[r] = { big: d, x1: -1e9 }); if (d.ro > c.big.ro) c.big = d; c.x1 = Math.max(c.x1, d.x + d.ro); });
      Object.keys(C).forEach(function (r) {
        var c = C[r], d = c.big, cd = at(d.x, d.z);
        if (cd === d.ob.wc || cd === d.ob.wc + 1) out.push({ x: c.x1 + 0.2, z: d.z + d.ro * 0.4, text: tr(names[d.ob.id] || d.ob.id), col: ct.colors ? d.ob.col : '#ffe066' });
      });
    });
    var S = {}, want = {}; CT_BG.forEach(function (q) { want[K[q[0]]] = q[0]; });
    for (var q = 0; q < sl.lab.length; q++) {
      var nm = want[sl.lab[q]]; if (!nm) continue;
      var i = q % w, x = sl.x0 + (i + 0.5) * cell, z = sl.z1 - ((q - i) / w + 0.5) * cell;
      if (nm === 'kidney' || nm === 'lung') nm += x < 0 ? 'R' : 'L';
      var a = S[nm] || (S[nm] = [0, 0, 0]); a[0] += x; a[1] += z; a[2]++;
    }
    CT_BG.forEach(function (q) {
      [q[0], q[0] + 'R', q[0] + (q[0] === 'lung' ? '' : 'L')].forEach(function (nm) {
        var a = S[nm]; if (!a || a[2] < (nm === 'aorta' ? 20 : 70)) return;
        if (q[0] === 'lung' && nm !== 'lungR') return;
        var x = a[0] / a[2], z = a[1] / a[2];
        out.push({ x: q[0] === 'aorta' ? x + 0.8 : x - 0.6, z: z, text: tr(q[1]), col: '#9fd8ff' });
      });
    });
    if (sl.tags.mostek) out.push({ x: 1.6, z: sl.tags.mostek[1], text: tr('mostek'), col: '#9fd8ff' });
    return out;
  }
  function drawCT() {
    if (!ct.on) return;
    var cw = ctCv.width, ch = ctCv.height, g = ctCtx, dpr = Math.min(window.devicePixelRatio || 1, 2), y = ct.y;
    if (M.ctCustom) {
      M.ctCustom.draw(g, cw, ch, dpr, y);
      var N0 = Math.round((ct.yMax - ct.yMin) / 0.5) + 1, n0 = Math.round((ct.yMax - y) / 0.5) + 1;
      $('ctLvlTxt').textContent = tr('Przekrój ') + n0 + ' / ' + N0 + tr(' — poziom ≈ ') + tr(A_.CT.vert(y)); $('ctLevel').value = String(-y); ctPlaneG.position.y = y; return;
    }
    if (!ct.P) return;
    ctPaint(g, cw, ch, dpr, y, 0);
    var N = Math.round((ct.yMax - ct.yMin) / 0.5) + 1, n = Math.round((ct.yMax - y) / 0.5) + 1;
    $('ctLvlTxt').textContent = tr('Przekrój ') + n + ' / ' + N + tr(' — poziom ≈ ') + tr(A_.CT.vert(ctBodyY(y)));
    $('ctLevel').value = String(-y);
    ctPlaneG.position.y = y;
  }
  // przekrój na kanwie: obraz siatki etykiet i podpisy; padB — pas u dołu kanwy na opis (herniologia); wynik: (x, z) układu powłok → piksele kanwy
  function ctPaint(g, cw, ch, dpr, y, padB) {
    var sl = ctSlice(y), Bx = ct.P.box, bw = Bx.x1 - Bx.x0, bh = Bx.z1 - Bx.z0, chA = Math.max(ch * 0.4, ch - (padB || 0));
    var s = Math.min(cw / (bw + 0.6), chA / (bh + 0.6)), ox = (cw - bw * s) / 2, oy = (chA - bh * s) / 2;
    function P(x, z) { return [ox + (x - Bx.x0) * s, oy + (Bx.z1 - z) * s]; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
    ctImage(sl);
    g.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in g) g.imageSmoothingQuality = 'high';
    g.drawImage(ctOff, ox, oy, sl.w * sl.cell * s, sl.h * sl.cell * s);
    if (ct.labels) {
      g.font = Math.round(12 * dpr) + 'px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textBaseline = 'middle';
      var boxes = [];   // podpisy nie zachodzą na siebie: kolejny przesuwany w dół (albo w górę)
      ctTags(sl).forEach(function (t) {
        var p = P(t.x, t.z), tw = g.measureText(t.text).width, bh = 16 * dpr;
        if (p[0] + tw + 8 * dpr > cw) p[0] = cw - tw - 8 * dpr; if (p[0] < 20 * dpr) p[0] = 20 * dpr;
        function hit(yy) { return boxes.some(function (b) { return p[0] - 3 * dpr < b[2] && p[0] + tw + 3 * dpr > b[0] && yy - 8 * dpr < b[3] && yy + 8 * dpr > b[1]; }); }
        var y0 = p[1]; for (var k = 1; k < 6 && hit(p[1]); k++) p[1] = y0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (bh + 2 * dpr);
        if (hit(p[1])) return;
        boxes.push([p[0] - 3 * dpr, p[1] - 8 * dpr, p[0] + tw + 3 * dpr, p[1] + 8 * dpr]);
        g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(p[0] - 3 * dpr, p[1] - 8 * dpr, tw + 6 * dpr, bh); g.fillStyle = t.col; g.fillText(t.text, p[0], p[1]);
      });
      g.fillStyle = '#9aa'; g.font = Math.round(13 * dpr) + 'px "Atkinson Hyperlegible", system-ui, sans-serif';
      g.fillText(tr('P'), 8 * dpr, chA / 2); g.fillText('L', cw - 16 * dpr, chA / 2);
    }
    return P;
  }
  // herniologia: przekrój wspólnego narzędzia z przednią ścianą z modelu powłok — wall: { skin(y), layers(y) } (12-przepukliny.js: hwCTWall); wynik jak ctPaint
  function ctDrawWall(g, cw, ch, dpr, y, wall, padB) {
    if (!ct.P || ct.P.wall !== wall) {
      ct.cache = {}; ct.nCache = 0;
      var t0 = performance.now(); ct.P = A_.CT.prepare({ objs: [], holes: [], has: {}, wall: wall, y0: ctBodyY(ct.yMin), y1: ctBodyY(ct.yMax), cat: M.an.cat }); ct.P.ms = performance.now() - t0;
    }
    return ctPaint(g, cw, ch, dpr, y, padB);
  }
  function ctResize() {
    var r = $('ctWrap').getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(50, Math.round(r.width * dpr)), h = Math.max(50, Math.round(r.height * dpr));
    if (ctCv.width !== w || ctCv.height !== h) { ctCv.width = w; ctCv.height = h; }
    drawCT();
  }
  if (window.ResizeObserver) new ResizeObserver(function () { if (ct.on) ctResize(); }).observe($('ctWrap'));
  function setCT(on) {
    ct.on = on; ct.sweep = false; ct.started = false; $('ctSweep').textContent = tr('Przejazd');
    $('ctPanel').hidden = !on; viewport.classList.toggle('ctmode', on); ctPlaneG.visible = on;
    if (on) { ctPrepare(); ct.y = M.ctCustom && M.ctCustom.y0 != null ? M.ctCustom.y0 : ct.yMax; requestAnimationFrame(ctResize); }
  }
  $('ctLevel').addEventListener('input', function () { ct.sweep = false; $('ctSweep').textContent = tr('Przejazd'); ct.y = -parseFloat(this.value); drawCT(); });
  $('ctSweep').onclick = function () { toggleSweep(); };
  function toggleSweep() { if (!ct.sweep && ct.y <= ct.yMin + 0.05) ct.y = ct.yMax; ct.sweep = !ct.sweep; ct.started = true; $('ctSweep').textContent = tr(ct.sweep ? 'Pauza' : 'Przejazd'); }
  $('ctContrast').onchange = function () { ct.contrast = this.checked; drawCT(); };
  $('ctColors').onchange = function () { ct.colors = this.checked; drawCT(); };
  $('ctLabels').onchange = function () { setLabels(this.checked); };
  // przewijanie przeciągnięciem: w dół = niżej (ku stopom, jak w stacji radiologicznej); ok. 1,2 wysokości obrazu przewija cały zakres
  function ctDrag(dy) {
    var hpx = Math.max(200, ctCv.clientHeight || 400), k = (ct.yMax - ct.yMin) / (1.2 * hpx);
    ct.sweep = false; $('ctSweep').textContent = tr('Przejazd'); ct.y = Math.max(ct.yMin, Math.min(ct.yMax, ct.y - dy * k)); drawCT();
  }
  var ctTouch = null;
  ctCv.addEventListener('touchstart', function (e) { if (e.touches.length === 1) ctTouch = e.touches[0].clientY; }, { passive: true });
  ctCv.addEventListener('touchmove', function (e) {
    if (ctTouch === null || e.touches.length !== 1) return; e.preventDefault();
    var y = e.touches[0].clientY, dy = y - ctTouch; ctTouch = y; ctDrag(dy);
  }, { passive: false });
  ctCv.addEventListener('touchend', function () { ctTouch = null; });
  // mysz i rysik (dotyk obsługują zdarzenia touch powyżej): wciśnięty lewy przycisk i ruch w pionie
  var ctPtr = null;
  function ctPtrEnd() { ctPtr = null; }
  ctCv.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    ctPtr = e.clientY; e.preventDefault(); if (ctCv.setPointerCapture) try { ctCv.setPointerCapture(e.pointerId); } catch (x) { }
  });
  ctCv.addEventListener('pointermove', function (e) { if (ctPtr === null || e.pointerType === 'touch') return; var dy = e.clientY - ctPtr; ctPtr = e.clientY; if (dy) ctDrag(dy); });
  ctCv.addEventListener('pointerup', ctPtrEnd); ctCv.addEventListener('pointercancel', ctPtrEnd); ctCv.addEventListener('lostpointercapture', ctPtrEnd);
  ctCv.addEventListener('wheel', function (e) { e.preventDefault(); ct.sweep = false; ct.y = Math.max(ct.yMin, Math.min(ct.yMax, ct.y - e.deltaY * 0.01)); drawCT(); }, { passive: false });
  // dla testów (tests/ui_71.js): stan TK, przekrój na poziomie y
  window.__sgTest.ct = function () { return ct; };
  window.__sgTest.ctSlice = function (y) { return ctSlice(y); };
  window.__sgTest.ctOpts = function () { return ctOpts(); };
