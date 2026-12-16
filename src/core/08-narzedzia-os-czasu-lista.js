  /* =====================================================================
     NARZĘDZIA (stapler liniowy, stapler okrężny, szew V-Loc) i oś czasu
     m: 0-1 zakres, 1-2 przecięcie staplerem, 2-3 usunięcie, 3-4 ułożenie, 4-5 zespolenie
     ===================================================================== */
  function va(a) { return new V3(a[0], a[1], a[2]); }
  function giaAt(at, j, s, len, open, extra) {
    var o = { type: 'gia', at: at.toArray ? at.toArray() : at, j: j.toArray(), s: s.toArray(), len: len, open: open };
    for (var k in extra) o[k] = extra[k]; return o;
  }
  function cutTools(an, C0, late) {
    var tools = [];
    an.marks.forEach(function (mk, i) {
      if (mk.color !== COL.cut || mk.noStapler || !!mk.late !== !!late) return;
      if (mk.kind === 'ring') {
        var T = va(mk.tan).normalize(), at = va(mk.pos), j = new V3().crossVectors(T, new V3(0, 0, 1));
        if (j.length() < 0.3) j = new V3().crossVectors(T, new V3(1, 0, 0));
        j.normalize();
        if (at.clone().sub(C0).dot(j) > 0) j.negate(); // trzon staplera na zewnątrz
        var s = new V3().crossVectors(T, j).normalize();
        tools.push(giaAt(at, j, s, 2 * mk.r + 0.8, mk.r + 0.05, { fire: [i] }));
      } else if (mk.kind === 'line') {
        var cv = curveOf(mk.pts), L = cv.getLength(), nF = Math.max(1, Math.min(4, Math.round(L / 3.4))), seq = [];
        for (var f = 0; f < nF; f++) {
          var a = cv.getPointAt(f / nF), b = cv.getPointAt((f + 1) / nF), jj = b.clone().sub(a).normalize();
          var ss = new V3(0, 0, 1); ss.sub(jj.clone().multiplyScalar(ss.dot(jj))).normalize();
          var mid = a.clone().add(b).multiplyScalar(0.5).addScaledVector(ss, -(mk.cutDepth || 0));
          seq.push(giaAt(mid, jj.clone().negate(), ss, a.distanceTo(b) + 0.7, (mk.cutDepth ? 1.6 : 1.3), { fire: [], startAtEnd: true }));
        }
        // fireFromEnd: odpalenia od końca linii (rękaw: od antrum ku kątowi Hisa), ułożenie każdego staplera bez zmian
        if (mk.fireFromEnd) seq.reverse();
        seq[seq.length - 1].fire = [i];
        tools.push.apply(tools, seq);
      }
    });
    return tools;
  }
  function markIdx(an, name) { for (var i = 0; i < an.marks.length; i++) if (an.marks[i].name === name) return i; return -1; }
  /* Wspólny mechanizm — zespolenie koniec-do-boku staplerem okrężnym (uwaga z formularza 15.12.2026). Karta podaje tylko an.e2sEea:
     { mark: nazwa znacznika zespolenia (pierścień), anvil: id odcinka, w którego końcu jest kowadełko, body: id odcinka zespalanego bokiem,
       out: kierunek do operatora (otwór w ścianie „body”), gL: odległość otworu od zespolenia wzdłuż „body” (domyślnie 3) }.
     Z geometrii znacznika i odcinków: głowica w ścianie „body” zwrócona do kowadełka (oś = oś końca „anvil”), trzon w świetle „body” od otworu;
     po odpaleniu otwór zamyka stapler liniowy (nowy znacznik „Zamknięcie otworu po staplerze”). Odcinki półprzezroczyste w czasie zespolenia. */
  function e2sEea(an) {
    var E = an.e2sEea, mi = markIdx(an, E.mark); if (mi < 0) return [];
    function pathOf(id) { var o = an.objects.filter(function (x) { return x.id === id; })[0]; return o && ((o.post && o.post.path) || (o.pre && o.pre.path)); }
    var ap = pathOf(E.anvil), bp = pathOf(E.body); if (!ap || !bp) return [];
    var mk = an.marks[mi], P = va(mk.pos), R = mk.r || 0.8;
    var dir = va(ap[ap.length - 2]).sub(va(ap[ap.length - 1])).normalize();   // od zespolenia w głąb końca z kowadełkiem
    var bc = curveOf(bp), BL = bc.getLength(), t0 = nearestT(bc, P);
    function tAt(s) { return Math.min(0.999, t0 + s / BL); }
    // głowica (długość 1) w świetle „body”: gdy „body” nie biegnie wzdłuż osi zespolenia (np. zagięta rura zamostkowa), czoło przesunięte o pół głowicy ku kowadełku
    var H = bc.getPointAt(nearestT(bc, P.clone().addScaledVector(dir, -0.5))), F = P.clone().addScaledVector(dir, Math.max(0, H.clone().sub(P).dot(dir) + 0.5));
    var gL = E.gL || 3, G = bc.getPointAt(tAt(gL)), Tg = bc.getTangentAt(tAt(gL)).normalize();
    var out = va(E.out || [0, 0, 1]); out.sub(Tg.clone().multiplyScalar(out.dot(Tg))).normalize();
    var W = G.clone().addScaledVector(out, R);   // otwór w ścianie
    var path = [bc.getPointAt(tAt(1.2)), bc.getPointAt(tAt(gL - 0.7)), G, W, W.clone().addScaledVector(out, 3)].map(function (v) { return v.toArray(); });
    var zo = -1; an.marks.forEach(function (m, i) { if (m.e2s) zo = i; });   // prepare może być wołane ponownie — bez podwójnego znacznika
    if (zo < 0) { zo = an.marks.length; an.marks.push({ kind: 'line', e2s: true, name: 'Zamknięcie otworu po staplerze', color: STAPLE, opacity: [[0, 0]], anast: false,
      pts: [-0.8, 0, 0.8].map(function (k) { return W.clone().addScaledVector(Tg, k).toArray(); }) }); }
    if (!an.focusVar) an.focusVar = { t: P.clone().lerp(G, 0.5).toArray(), k: E.k || 0.45 };   // kadr „Rekonstrukcja” zbliżony na zespolenie i otwór
    var j = Tg.clone().addScaledVector(out, -0.5).normalize();   // szczęki wzdłuż „body”, trzon od strony zespolenia i dostępu (szyja / torakotomia), odchylony na zewnątrz
    // skala staplera: głowica (promień 0,9) i kowadełko mieszczą się w węższym z odcinków (85 % promienia), nie większa niż zwykła
    var ao = an.objects.filter(function (x) { return x.id === E.anvil; })[0], bo = an.objects.filter(function (x) { return x.id === E.body; })[0];
    function rOf(o, t) { var s = o && ((o.post && o.post.r) || (o.pre && o.pre.r)); return typeof s === 'function' ? s(t) : 1; }
    var sc = Math.min(1, 0.85 * Math.min(rOf(ao, 1), rOf(bo, tAt(gL))) / 0.9);
    return [{ type: 'eea', face: F.toArray(), dir: dir.toArray(), path: path, sc: sc, see: [E.anvil, E.body], reveal: [mi] },
      giaAt(W.clone().addScaledVector(out, 0.35), j, new V3().crossVectors(Tg, out).normalize(), 2.2, 0.75, { reveal: [zo] })];
  }
  function anastTools(an) {
    var id = an.id, t = [];
    var LZ = markIdx(an, 'Linia zszywek (stapler liniowy)'), ZO = markIdx(an, 'Zamknięcie otworu po staplerze'), TA = markIdx(an, 'Zamknięcie poprzeczne końców (TA)');
    if (id === 'sb-iso') {
      t.push(giaAt([0, -11.0, 1.6], va([-1, 0, 0]), va([0, 1, 0]), 3.8, 0.65, { side: true, reveal: [LZ] }));
      t.push({ type: 'vloc', pts: [[2.3, -9.7, 2.3], [2.3, -11.0, 2.8], [2.3, -12.3, 2.3]], n: [0.3, 0, 1], stitches: 7, hole: true, reveal: [ZO] });
    } else if (id === 'sb-anti') {
      t.push(giaAt([0.3, -11.0, 1.6], va([-1, 0, 0]), va([0, 1, 0]), 3.8, 0.65, { side: true, reveal: [LZ] }));
      t.push(giaAt([2.75, -11.0, 1.6], va([0, 1, 0]), va([0, 0, 1]), 3.8, 1.15, { reveal: [TA] }));
    } else if (id === 'sb-e2e') {
      t.push({ type: 'vloc', ring: { c: [0.6, -11.0, 1.6], axis: [1, 0, 0.02], r: 1.08 }, stitches: 14, reveal: [markIdx(an, 'Szew ręczny koniec-do-końca')] });
    } else if (id === 'rh-iso') {
      t.push(giaAt([-0.4, 3.15, 3.3], va([-0.95, 0.29, -0.07]), va([0, 0.67, -0.74]), 3.4, 0.8, { side: true, reveal: [LZ] }));
      t.push({ type: 'vloc', pts: [[1.9, 4.6, 3.7], [2.0, 3.4, 4.5], [2.1, 2.0, 4.4]], n: [0.25, 0.1, 1], stitches: 7, hole: true, reveal: [ZO] });
    } else if (id === 'rh-anti') {
      t.push(giaAt([-1.2, 3.5, 3.35], va([0.95, -0.29, 0.07]), va([0, 0.59, -0.81]), 3.4, 0.8, { side: true, reveal: [LZ] }));
      t.push(giaAt([-3.55, 4.25, 3.6], va([0, -0.91, 0.41]), va([0, 0.41, 0.91]), 3.8, 1.3, { reveal: [TA] }));
    } else if (id === 'b2br') {
      t.push(giaAt([2.75, -4.9, 3.05], va([0, 1, 0]), va([1, 0, -0.08]), 2.6, 0.62, { side: true, reveal: [markIdx(an, 'Zespolenie Brauna (bok-do-boku)')] }));
      t.push({ type: 'vloc', pts: [[2.1, -6.3, 3.95], [2.75, -6.45, 4.15], [3.4, -6.3, 3.95]], n: [0, -0.2, 1], stitches: 5, hole: true, reveal: [] });
    } else if (an.sideGia) {
      var G = an.sideGia; t.push(giaAt(G.at, va(G.j), va(G.s), 3.2, 0.8, { side: true, reveal: [LZ] }));
      if (G.ta) t.push(giaAt(G.ta.at, va(G.ta.j), va(G.ta.s), 3.6, 1.3, { reveal: [TA] }));
      if (an.sideSut) t.push({ type: 'vloc', pts: an.sideSut.pts, n: an.sideSut.n, stitches: 7, hole: true, reveal: [ZO] });
    } else if (id === 'gebp') {
      t.push(giaAt(an.gebp.at, va(an.gebp.j), va(an.gebp.s), 3.2, 0.7, { side: true, reveal: [LZ] }));
    } else if (an.e2eRing) {
      t.push({ type: 'vloc', ring: an.e2eRing, stitches: 16, reveal: [markIdx(an, 'Szew ręczny koniec-do-końca')] });
    } else if (id === 'ipaa' && !an.extract) { // zbiornik J (z wydobyciem — odpalenia poza brzuchem, an.extract.gia): trzy odpalenia staplera liniowego, każde odsłania swój odcinek linii zszywek
      an.pouchGia.forEach(function (G, i) { var mi = -1; an.marks.forEach(function (mk, j) { if (mk.pouchLine === i) mi = j; }); t.push(giaAt(G.at, va(G.j), va(G.s), G.len, 0.7, { side: true, reveal: [mi] })); });
    }
    if (an.e2sEea) t = t.concat(e2sEea(an));
    if (an.eea) {
      t.push({ type: 'eea', face: an.eea.face, dir: an.eea.dir, anvil: an.eea.anvil, path: an.eea.path, extract: an.eea.extract, reveal: [markIdx(an, 'Zespolenie okrężne staplerem (EEA)'), markIdx(an, 'Zespolenie staplerem okrężnym na przedniej ścianie odbytnicy')].filter(function (x) { return x >= 0; }) });
    }
    return t.filter(function (x) { return !x.reveal || x.reveal.every(function (r) { return r >= 0; }); });
  }
  var ANAST_TEXT = {
    'eso-il-ss': 'Branże staplera w przełyku i rurze żołądkowej — wspólne światło; otwór po staplerze zamknięty szwem. Poniżej zostaje ślepy kikut przełyku.',
    'eso-il': 'Kowadełko w kikucie przełyku; stapler okrężny wprowadzony przez otwór w rurze żołądkowej — kolec przebija jej ścianę i łączy się z kowadełkiem, stapler zakłada okrężny rząd zszywek. Otwór po staplerze zamknięty staplerem liniowym.',
    'eso-mck': 'Kowadełko w kikucie przełyku; stapler okrężny wprowadzony przez otwór w rurze żołądkowej — kolec przebija jej ścianę i łączy się z kowadełkiem, stapler zakłada okrężny rząd zszywek. Otwór po staplerze zamknięty staplerem liniowym.',
    'eso-the': 'Kowadełko w kikucie przełyku; stapler okrężny wprowadzony przez otwór w rurze żołądkowej — kolec przebija jej ścianę i łączy się z kowadełkiem, stapler zakłada okrężny rząd zszywek. Otwór po staplerze zamknięty staplerem liniowym.',
    'eso-aki': 'Kowadełko w kikucie przełyku; stapler okrężny wprowadzony przez otwór w rurze żołądkowej — kolec przebija jej ścianę i łączy się z kowadełkiem, stapler zakłada okrężny rząd zszywek. Otwór po staplerze zamknięty staplerem liniowym.',
    'eso-mck-ss': 'Branże staplera w przełyku i rurze żołądkowej — wspólne światło; otwór po staplerze zamknięty szwem. Poniżej zostaje ślepy kikut przełyku.',
    'lh-iso': 'Branże staplera w poprzecznicy i esicy — wspólne światło; otwór po staplerze zamknięty szwem ciągłym (typu V-Loc).',
    'lh-anti': 'Branże staplera w obu końcach — wspólne światło; końce zamknięte poprzecznie drugim staplerem liniowym.',
    'gebp': 'Branże staplera liniowego w żołądku i pętli jelita — wspólne światło; otwór po staplerze zamknięty szwem.',
    'ipaa': 'Kowadełko w szczycie zbiornika (od strony brzucha) połączone z kolcem staplera okrężnego wprowadzonego przez odbyt; kolec przebija środek linii zszywek kanału odbytu.',
    'sb-iso': 'Branże staplera liniowego w obu ramionach — po odpaleniu wspólne światło. Otwór po staplerze zamknięty szwem ciągłym nicią z zadziorami (typu V-Loc).',
    'sb-anti': 'Branże staplera w obu końcach — po odpaleniu wspólne światło; wspólny otwór końców zamknięty poprzecznie drugim staplerem liniowym.',
    'sb-e2e': 'Szew ciągły nicią z zadziorami (typu V-Loc) na całym obwodzie.',
    'rh-iso': 'Branże staplera w jelicie krętym i poprzecznicy — wspólne światło; otwór po staplerze zamknięty szwem ciągłym (typu V-Loc).',
    'rh-anti': 'Branże staplera w obu końcach — wspólne światło; końce zamknięte poprzecznie drugim staplerem liniowym.',
    'rh-ext': 'Branże staplera w jelicie krętym i lewej części poprzecznicy — wspólne światło; otwór po staplerze zamknięty szwem ciągłym (typu V-Loc).',
    'rh-ext-anti': 'Branże staplera w końcach jelita krętego i lewej części poprzecznicy — wspólne światło; końce zamknięte poprzecznie drugim staplerem liniowym.',
    'sf': 'Szew ciągły nicią z zadziorami (typu V-Loc) na całym obwodzie — koniec poprzecznicy do końca zstępnicy.',
    'b2br': 'Branże staplera w pętli doprowadzającej i odprowadzającej — wspólne światło; otwór zamknięty szwem ciągłym (typu V-Loc).'
  };
  // uniesienie w trakcie przenoszenia: punkt wędruje łukiem w kierunku dir, o k × długość drogi (maks. max) — omija narządy po drodze
  var LIFT = {
    'eso-il-ss': { stom: [[0.3, -1, 0.2], 0.3, 4] }, 'eso-mck': { stom: [[0, -1, 0], 0.35, 5] }, 'eso-mck-ss': { stom: [[0, -1, 0], 0.35, 5] }, 'eso-the': { stom: [[0, -1, 0], 0.35, 5] },
    'eso-aki': { stom: [[1, 0, 0], 0.4, 4] }, 'eso-col': { graft: [[1, 0, 0], 0.6, 6] },
    'rygb': { roux: [[0, 0, 1], 0.35, 3] }, 'oagb': { aff: [[0, 0, 1], 0.35, 3], eff: [[0, 0, 1], 0.35, 3] },
    'bpdds': { bp: [[0, 0, 1], 0.6, 6] }, 'pppd-pj': { bpl: [[0, 0, -1], 0.4, 4] }, 'pppd-pg': { bpl: [[0, 0, -1], 0.25, 2.5] }, 'hj': { roux: [[0, 0, 1], 0.4, 4] },
    'puestow': { roux: [[0, 0, 1], 0.35, 2] }, 'frey': { roux: [[0, 0, 1], 0.35, 2] }
  };
  function prepare(an) {
    var lf = LIFT[an.id] || {};
    function g(t) { return t > 1 ? t + 1 : t; }
    function mapKF(arr) { return arr ? arr.map(function (k) { return [g(k[0]), k[1]]; }) : arr; }
    an.objects = an.objects.map(function (o0) {
      var o = Object.assign({}, o0);
      if (o.morph) o.morph = o.morph.map(g);
      if (o.morph2) o.morph2 = o.morph2.map(g);   // trzy stany (o.mid): przed → mid w oknie morph, mid → po w oknie morph2 (wydobycie przed zespoleniem EEA)
      if (lf[o.id]) o.lift = { dir: lf[o.id][0], k: lf[o.id][1], max: lf[o.id][2] };
      o.opacity = mapKF(o.opacity); o.colors = mapKF(o.colors); o.offset = mapKF(o.offset);
      if (o.labels) o.labels = o.labels.map(function (l) { return { text: l.text, t: l.t, sub: l.sub, win: l.win.map(g) }; });
      return o;
    });
    an.marks = an.marks.map(function (m0) {
      var m = Object.assign({}, m0); m.anast = m0.opacity === ANAST_OP;
      m.opacity = mapKF(m.opacity); m.colors = mapKF(m.colors); return m;
    });
    var C0 = an.cat === 'colon' ? new V3(0, -4, 1) : new V3(0, 0, 0.5);
    var cuts = cutTools(an, C0, false), ana = anastTools(an), lates = cutTools(an, C0, true);
    lates.forEach(function (tl, i) {
      var d = 0.3 / lates.length; tl.w = [3.02 + i * d, 3.02 + (i + 1) * d]; tl.fireT = tl.w[0] + 0.6 * d;
      (tl.fire || []).forEach(function (mi) { an.marks[mi].colors = [[tl.fireT - 0.005, COL.cut], [tl.fireT, STAPLE]]; an.marks[mi].opacity = [[3.0, 0], [3.03, 1], [3.4, 1], [3.55, 0]]; });
    });
    // przecięcia: 1.05-1.95
    cuts.forEach(function (tl, i) {
      var d = 0.9 / cuts.length; tl.w = [1.05 + i * d, 1.05 + (i + 1) * d]; tl.fireT = tl.w[0] + 0.6 * d;
      (tl.fire || []).forEach(function (mi) { an.marks[mi].colors = [[tl.fireT - 0.005, COL.cut], [tl.fireT, STAPLE]]; });
    });
    // linie zamknięcia kikuta pojawiają się przy przecięciu odbytnicy
    var stumpFire = an.stumpPre ? -1 : null;   // stumpPre: kikut zamknięty już na początku (odtworzenie ciągłości po Hartmannie)
    cuts.forEach(function (tl) { (tl.fire || []).forEach(function (mi) { if (an.marks[mi].stumpCut || /odbytnic|esiczo-odbytn/.test(an.marks[mi].name || '')) stumpFire = tl.fireT; }); });
    if (stumpFire !== null) an.marks.forEach(function (m) { if (m.stump || m.fullStump) m.opacity = [[stumpFire, 0], [stumpFire + 0.01, 1]]; });
    // zespolenie: 4.0-4.8
    var wsum = ana.reduce(function (a, tl) { return a + (tl.type === 'eea' ? 1.6 : tl.type === 'vloc' ? 1.3 : 1); }, 0), acc = 4.0;
    ana.forEach(function (tl) {
      var wgt = (tl.type === 'eea' ? 1.6 : tl.type === 'vloc' ? 1.3 : 1) / wsum * 0.8;
      tl.w = [acc, acc + wgt]; acc += wgt;
      tl.fireT = tl.type === 'vloc' ? tl.w[1] : tl.w[0] + (tl.type === 'eea' ? 0.55 : 0.6) * wgt;
      (tl.reveal || []).forEach(function (mi) { an.marks[mi].opacity = [[tl.fireT - 0.005, 0], [tl.fireT, 1]]; an.marks[mi].anast = false; });
    });
    var eeaT = null; ana.forEach(function (tl) { if (tl.type === 'eea') eeaT = tl.fireT; });
    if (stumpFire !== null) an.marks.forEach(function (m) {
      if (m.fullStump && eeaT !== null) m.opacity = [[stumpFire, 0], [stumpFire + 0.01, 1], [eeaT - 0.005, 1], [eeaT, 0]];
      if (m.ringSeg && eeaT !== null) m.opacity = [[eeaT - 0.005, 0], [eeaT, 1]];
    });
    var hasRecon = !!an.frames.recon, aStart = ana.length ? 4.8 : 3.8;
    an.marks.forEach(function (m) { if (m.anast) m.opacity = [[aStart, 0], [aStart + 0.18, 1]]; });
    if (ana.length && an.eea) {
      var e = ana[0].w, tr = [[e[0], 1], [e[0] + 0.05, 0.3], [e[1] - 0.06, 0.3], [e[1], 1]];
      var see = (an.extract && an.extract.see) || ['prox'], X = an.eea.extract;
      an.objects.forEach(function (o) { if (o.id === 'rect' || see.indexOf(o.id) >= 0) o.opacity = tr; });
      // wydobycie: okrężnica (zbiornik J: obie pętle) półprzezroczysta od wprowadzania kowadełka do światła i dalej, póki kowadełko jest
      // w jej końcu (odłożenie, zespolenie) — kowadełko widoczne w świetle
      if (an.extract && X) { var xs = X.w[0] + (X.d ? X.d[0] : 0.15) - 0.03;
        an.objects.forEach(function (o) { if (see.indexOf(o.id) >= 0) o.opacity = [[xs, 1], [xs + 0.04, 0.45], [e[0], 0.45]].concat(tr.slice(1)); }); }
    }
    // e2sEea: odcinki z kowadełkiem i głowicą półprzezroczyste w czasie zespolenia (wcześniejsze klatki przezroczystości bez zmian)
    ana.forEach(function (tl) {
      if (tl.type !== 'eea' || !tl.see) return;
      var w = tl.w, tr2 = [[w[0], 1], [w[0] + 0.05, 0.45], [w[1] - 0.06, 0.45], [w[1], 1]];   // cienka rura: 0,45 — widoczna, głowica prześwituje
      an.objects.forEach(function (o) { if (tl.see.indexOf(o.id) >= 0) o.opacity = (o.opacity || []).filter(function (k) { return k[0] < w[0]; }).concat(tr2); });
    });
    an.extractTools = an.extract ? an.extract.tools : [];
    // zbiornik J budowany poza brzuchem: odpalenia staplera liniowego w oknach z danych (an.extract.gia), każde odsłania swój odcinek linii zszywek,
    // linie znikają przy odkładaniu zbiornika (w miednicy pojawiają się linie zbiornika ułożonego)
    if (an.extract && an.extract.gia) an.extractTools = an.extractTools.concat(an.extract.gia.map(function (G, i) {
      var mi = -1; an.marks.forEach(function (mk, j) { if (mk.exPouchLine === i) mi = j; });
      var tl = giaAt(G.at, va(G.j), va(G.s), G.len, 0.7, { side: true, reveal: [mi] }); tl.w = G.w; tl.fireT = G.w[0] + 0.6 * (G.w[1] - G.w[0]);
      if (mi >= 0) { an.marks[mi].opacity = [[tl.fireT - 0.005, 0], [tl.fireT, 1], [3.06, 1], [3.12, 0]]; an.marks[mi].anast = false; }
      return tl; }));
    an.cutTools = cuts.concat(lates); an.commonCuts = cuts.length; an.anastTools = ana; an.anastText = ANAST_TEXT[an.id] || null;
    // TK: zawartość światła i opisy
    an.ctMap = {}; an.ctNames = {};
    var ov = an.ctOverride || {}, nm = (an.ct && an.ct.names) || {};
    an.objects.forEach(function (o) {
      var id = o.id, k = ov[id];
      if (!k) k = o.organ ? 'organ' : id === 'eso' ? 'air' : (o.mucosa === 'haustra' || id === 'rect') ? 'air' : /^(bp|aff|duo|stom|bpl|chd|cbd|cbdLow|gb|duoCut|dist)$/.test(id) ? 'fluid' : 'contrast';
      an.ctMap[id] = k;
      an.ctNames[id] = nm[id] || String(o.postName || o.name).replace(/\s*\(.*\)/, '');
    });
    an.mEnd = ana.length ? 5 : hasRecon ? 4 : 3;
    return an;
  }

  /* osie wariantów (docs/TECHNICAL.md „Osie wariantów”): sprawdzenie karty z p.axes przy wczytaniu rdzenia; wyjątek przy błędzie danych.
     Każdy wariant ma wartość pierwszej osi; w dalszych osiach wartości może nie być (oś „nie dotyczy”, np. zespolenie tylko w części operacji),
     ale wtedy żaden wariant o tych samych wartościach osi wcześniejszych nie może jej mieć (inaczej wariantu nie dałoby się wybrać przyciskami).
     Wartości muszą być zadeklarowane w axes[].vals, a każde połączenie wartości — najwyżej raz. */
  function checkAxes(p) {
    if (!p.axes) return;
    var err = function (m) { throw new Error('Osie wariantów: ' + p.id + ' — ' + m); }, seen = {};
    if (!p.axes.length) err('pusta lista osi');
    p.variants.forEach(function (v) {
      var ax = v.ax || {};
      Object.keys(ax).forEach(function (k) { if (!p.axes.some(function (a) { return a.id === k; })) err(v.id + ': nieznana oś ' + k); });
      var key = p.axes.map(function (a, j) {
        var x = ax[a.id];
        if (x === undefined) { if (!j) err(v.id + ': brak wartości pierwszej osi ' + a.id); return '-'; }
        if (!a.vals.some(function (q) { return q.id === x; })) err(v.id + ': nieznana wartość ' + x + ' osi ' + a.id);
        return x;
      });
      if (seen[key.join('|')]) err('powtórzone połączenie ' + key.join('|')); seen[key.join('|')] = v.id;
    });
    p.variants.forEach(function (v) {
      p.axes.forEach(function (a, j) {
        if (!j || (v.ax || {})[a.id] !== undefined) return;
        var w = p.variants.find(function (u) { return u !== v && (u.ax || {})[a.id] !== undefined && p.axes.slice(0, j).every(function (b) { return (u.ax || {})[b.id] === (v.ax || {})[b.id]; }); });
        if (w) err(v.id + ': bez wartości osi ' + a.id + ', a ' + w.id + ' z tymi samymi wcześniejszymi osiami ją ma');
      });
    });
  }

  root.ANAT = {
    PROCS: (function () {
      // ax — położenie wariantu w osiach karty (np. { zakres: 'posz', zesp: 'izo' }); bez osi — zwykła lista wariantów
      // base — dawna karta wariantu w karcie scalonej (piśmiennictwo, slajd „Dostęp”, krezka, guz: klucze dawnej karty, np. lh-iso → lh)
      var P = function (v, short, ax, base) { v.vshort = short; if (ax) v.ax = ax; if (base) v.base = base; return v; };
      function one(an, short, title) { return { cat: an.cat, id: an.id, short: short || an.short, title: title || an.title, variants: [prepare(an)] }; }
      // o.refsByVariant (albo true) — piśmiennictwo wariantu i jego dawnej karty (v.base), bez pozycji karty (karta scalona z kilku dawnych, id karty = id jednej z nich; 12-bibliografia)
      // o.vdef — id wariantu otwieranego po wejściu w kartę (zakładka, wyszukanie karty); „Dalej” z poprzedniej karty zaczyna od pierwszego wariantu
      function multi(cat, id, short, title, vs, axes, o) {
        var p = { cat: cat, id: id, short: short, title: title, variants: vs.map(prepare) }; if (axes) p.axes = axes; if (o === true) o = { refsByVariant: true };
        if (o && o.refsByVariant) p.refsByVariant = true; if (o && o.vdef) p.vdef = o.vdef; return p;
      }
      /* osie wariantów (karta = jedna operacja, warianty wybierane w osiach; docs/TECHNICAL.md „Osie wariantów”): id osi, nazwa (PL, EN w DICT)
         i wartości w kolejności przycisków — { id, name, title? (podpowiedź) }; kombinacja bez wariantu jest w interfejsie wyszarzona */
      var AX_RH = [{ id: 'zakres', name: 'Zakres', vals: [{ id: 'typ', name: 'Typowa' }, { id: 'posz', name: 'Poszerzona', title: 'Z usunięciem ok. 2/3 poprzecznicy' }] },
        { id: 'zesp', name: 'Zespolenie', vals: [{ id: 'izo', name: 'Izoperystaltyczne' }, { id: 'feea', name: 'Antyperystaltyczne (FEEA)' }] }];
      var AX_KOL = [{ id: 'zakres', name: 'Zakres', vals: [{ id: 'sub', name: 'Subtotalna', title: 'Z pozostawieniem odbytnicy' }, { id: 'prokto', name: 'Proktokolektomia', title: 'Z usunięciem odbytnicy' }] },
        { id: 'zesp', name: 'Zespolenie', vals: [{ id: 'ira', name: 'IRA', title: 'Zespolenie krętniczo-odbytnicze' }, { id: 'ipaa', name: 'IPAA', title: 'Zbiornik J z zespoleniem krętniczo-odbytowym' },
          { id: 'endi', name: 'Ileostomia końcowa', title: 'Bez zespolenia' }] }];
      // trzustka i drogi żółciowe (decyzja autora 2026-12-07): pankreatoduodenektomia — zakres × zespolenie trzustkowe; zespolenie żółciowo-jelitowe — jedna oś
      var AX_PD = [{ id: 'zakres', name: 'Zakres', vals: [{ id: 'klas', name: 'Whipple', title: 'Klasyczna z antrektomią' }, { id: 'ppd', name: 'Traverso-Longmire (PPPD)', title: 'Z zachowaniem odźwiernika' }] },
        { id: 'zesp', name: 'Zespolenie trzustkowe', vals: [{ id: 'pj', name: 'PJ', title: 'Zespolenie trzustkowo-jelitowe' }, { id: 'pg', name: 'PG', title: 'Zespolenie trzustkowo-żołądkowe' }] }];
      var AX_BIL = [{ id: 'zesp', name: 'Zespolenie', vals: [{ id: 'hj', name: 'HJ (Roux-en-Y)', title: 'Hepatikojejunostomia na pętli Roux' }, { id: 'cdd', name: 'Choledochoduodenostomia', title: 'Choledochoduodenostomia bok-do-boku' }] }];
      // gastrektomia (karta scalona z dawnych dg i tg — id dawnej „dg”; układ zatwierdzony przez autora 7.12.2026): przy całkowitej tylko Roux-en-Y,
      // pozostałe odtworzenia wyszarzone. Piśmiennictwo, krezka D2 i opis — z dawnej karty wariantu (v.base: dg / tg)
      var AX_GAS = [{ id: 'zakres', name: 'Zakres', vals: [{ id: 'dyst', name: 'Dystalna', title: 'Resekcja dystalna żołądka' }, { id: 'calk', name: 'Całkowita', title: 'Gastrektomia całkowita' }] },
        { id: 'odtw', name: 'Odtworzenie', vals: [{ id: 'b1', name: 'Billroth I', title: 'Zespolenie żołądkowo-dwunastnicze' }, { id: 'b2', name: 'Billroth II', title: 'Zespolenie żołądkowo-jelitowe na pętli' },
          { id: 'b2br', name: 'Billroth II + Braun', title: 'Billroth II z zespoleniem Brauna' }, { id: 'ry', name: 'Roux-en-Y', title: 'Rekonstrukcja Roux-en-Y' }] }];
      // bariatria (7.12.2026): 3 karty zamiast 5 — „Bypass żołądkowy” (dawne rygb + oagb) i „Dywersja żółciowo-trzustkowa” (dawne ds + bpd); ANAT.ALIAS niżej
      // 16.12.2026: karta „Bypass” (bez „żołądkowy”); SADI-S przeniesiony z „Dywersji” do „Bypassu” (oś „Zespolenie”)
      var AX_BYP = [{ id: 'zesp', name: 'Zespolenie', vals: [{ id: 'ry', name: 'Roux-en-Y (RYGB)', title: 'Dwa zespolenia: żołądkowo-jelitowe i jelitowo-jelitowe' },
        { id: 'oagb', name: 'Jednozespoleniowe (OAGB)', title: 'Wyłączenie żołądkowo-jelitowe na pętli omega (OAGB / MGB)' },
        { id: 'sadis', name: 'SADI-S', title: 'Przełączenie dwunastnicze: rękaw, jedno zespolenie' }] }];
      var AX_DYW = [{ id: 'rodzaj', name: 'Rodzaj', vals: [{ id: 'scop', name: 'Scopinaro', title: 'Resekcja dystalna żołądka, pętla Roux' },
        { id: 'bpdds', name: 'BPD-DS', title: 'Przełączenie dwunastnicze: rękaw, pętla Roux' }] }];
      /* przełyk (autor 7.12.2026): jedna karta „Esofagektomia” z osiami „Operacja” × „Zespolenie”; zespolenie (koniec-do-boku / bok-do-boku)
         tylko w Ivorze Lewisie i McKeownie — przy pozostałych operacjach oś ukryta (nie dotyczy); identyfikatory wariantów bez zmian */
      var AX_ESO = [{ id: 'op', name: 'Operacja', vals: [{ id: 'il', name: 'Ivor Lewis', title: 'Zespolenie w klatce piersiowej' }, { id: 'mck', name: 'McKeown', title: 'Z trzech dostępów, zespolenie na szyi' },
          { id: 'the', name: 'Przezrozworowa (Orringer)', title: 'Bez torakotomii, zespolenie na szyi' }, { id: 'aki', name: 'Akiyama', title: 'Wąska rura żołądkowa za mostkiem' }, { id: 'col', name: 'Interpozycja okrężnicy', title: 'Graft z okrężnicy za mostkiem' }] },
        { id: 'zesp', name: 'Zespolenie', vals: [{ id: 'kdb', name: 'Koniec-do-boku' }, { id: 'bdb', name: 'Bok-do-boku', title: 'Stapler liniowy; ślepy kikut przełyku' }] }];
      var esoP = multi('eso', 'esoph', 'Esofagektomia', 'Esofagektomia — operacja i zespolenie', [P(esoAnat('il'), 'Ivor Lewis, koniec-do-boku', { op: 'il', zesp: 'kdb' }),
        P(esoAnat('il', true), 'Ivor Lewis, bok-do-boku', { op: 'il', zesp: 'bdb' }), P(esoAnat('mck'), 'McKeown, koniec-do-boku', { op: 'mck', zesp: 'kdb' }),
        P(esoAnat('mck', true), 'McKeown, bok-do-boku', { op: 'mck', zesp: 'bdb' }), P(esoAnat('the'), 'Przezrozworowa (Orringer)', { op: 'the' }),
        P(esoAnat('aki'), 'Akiyama', { op: 'aki' }), P(esoAnat('col'), 'Interpozycja okrężnicy', { op: 'col' })], AX_ESO);
      esoP.distinct = true;
      var LIST = [
        esoP,
        // jedna karta zamiast dawnych dg i tg (ANAT.ALIAS niżej, docs/TECHNICAL.md)
        multi('upper', 'dg', 'Gastrektomia', 'Gastrektomia — zakres i odtworzenie', [P(BI, 'Dystalna, Billroth I', { zakres: 'dyst', odtw: 'b1' }, 'dg'),
          P(B2, 'Dystalna, Billroth II', { zakres: 'dyst', odtw: 'b2' }, 'dg'), P(B2BR, 'Dystalna, Billroth II + Braun', { zakres: 'dyst', odtw: 'b2br' }, 'dg'),
          P(DGRY, 'Dystalna, Roux-en-Y', { zakres: 'dyst', odtw: 'ry' }, 'dg'), P(TG, 'Całkowita, Roux-en-Y', { zakres: 'calk', odtw: 'ry' }, 'tg')], AX_GAS, true),
        one(SLV, 'Rękawowa resekcja (sleeve)', 'Rękawowa resekcja żołądka (sleeve gastrectomy)'),
        multi('upper', 'rygb', 'Bypass', 'Pomostowanie (bypass) — rodzaj zespolenia', [P(RYGB, 'Roux-en-Y (RYGB)', { zesp: 'ry' }),
          P(OAGB, 'Jednozespoleniowy (OAGB)', { zesp: 'oagb' }), P(SADIS, 'SADI-S', { zesp: 'sadis' }, 'ds')], AX_BYP, true),
        one(GEBP, 'Gastroenterostomia omijająca', 'Gastroenterostomia omijająca'),
        multi('upper', 'gstom', 'Gastrostomia', 'Gastrostomia — warianty', [P(gstomAnat(true), 'PEG'), P(gstomAnat(false), 'Stamm')]),
        multi('upper', 'ds', 'Dywersja żółciowo-trzustkowa', 'Dywersja żółciowo-trzustkowa — rodzaj operacji', [P(SCOP, 'Scopinaro (BPD)', { rodzaj: 'scop' }),
          P(BPDDS, 'BPD-DS', { rodzaj: 'bpdds' }, 'ds')], AX_DYW, true),
          // piśmiennictwo: wariantu i dawnej karty „ds” (v.base — wspólne pozycje przełączenia dwunastniczego przy BPD-DS i SADI-S; Scopinaro: tylko „bpd”)
          // SADI-S od 16.12.2026 w karcie „Bypass” (standard wytycznych), v.base 'ds' zostaje
        // jedna karta zamiast dawnych whip i pppd, jedna zamiast hj i cdd (ANAT.ALIAS niżej, docs/TECHNICAL.md); 4. argument P — dawna karta wariantu (v.base)
        multi('hpb', 'whip', 'Pankreatoduodenektomia', 'Pankreatoduodenektomia — zakres i zespolenie trzustkowe', [P(whipple(false, false), 'Whipple, PJ + HJ + GJ', { zakres: 'klas', zesp: 'pj' }, 'whip'),
          P(whipple(false, true), 'Whipple, PG + HJ + GJ', { zakres: 'klas', zesp: 'pg' }, 'whip'), P(whipple(true, false), 'PPPD, PJ + HJ + DJ', { zakres: 'ppd', zesp: 'pj' }, 'pppd'),
          P(whipple(true, true), 'PPPD, PG + HJ + DJ', { zakres: 'ppd', zesp: 'pg' }, 'pppd')], AX_PD, true),
        multi('hpb', 'hj', 'Zespolenie żółciowo-jelitowe', 'Zespolenie żółciowo-jelitowe — hepatikojejunostomia albo choledochoduodenostomia', [P(HJ, 'Hepatikojejunostomia (Roux-en-Y)', { zesp: 'hj' }, 'hj'),
          P(CDD, 'Choledochoduodenostomia', { zesp: 'cdd' }, 'cdd')], AX_BIL, true),
        one(DP, 'Pankreatektomia dystalna', 'Pankreatektomia dystalna ze splenektomią'),
        multi('hpb', 'drain', 'Operacje drenujące (Puestow, Frey)', 'Przewlekłe zapalenie trzustki — operacje drenujące', [P(drainAnat(false), 'Puestow (Partington–Rochelle)'), P(drainAnat(true), 'Frey')]),
        multi('sb', 'sb', 'Resekcja jelita cienkiego', 'Resekcja jelita cienkiego — warianty zespolenia', [P(sbAnat('e2e'), 'Koniec-do-końca (szew)'), P(sbAnat('iso'), 'Izoperystaltyczne'), P(sbAnat('anti'), 'Antyperystaltyczne (FEEA)')]),
        one(WITZ),
        (function () {
          // wybór zakresu resekcji: jeden kadr, całe jelito grube z krezką i naczyniami, przesuwalny guz
          var z = prepare({ cat: 'colon', id: 'zakres', short: 'Wybór zakresu resekcji', title: 'Wybór zakresu resekcji w raku jelita grubego',
            sub: 'Przesuń guz — podświetla się typowy zakres resekcji z krezką i naczyniami do podwiązania',
            notes: ['Zakres resekcji odpowiada drenażowi chłonnemu: usuwa się odcinek jelita z krezką do odejścia naczynia zaopatrującego, z marginesem 5–7 cm od guza (ASCRS 2022).',
              'Kątnica i wstępnica: hemikolektomia prawa (IC, RC — jeśli obecna, RBMC). Zagięcie wątrobowe i poprzecznica: zakres ustalany indywidualnie — najczęściej poszerzona hemikolektomia prawa (pień MC), w środkowej części także resekcja poprzecznicy.',
              'Zagięcie śledzionowe: resekcja segmentarna (LC, LBMC) lub poszerzone hemikolektomie. Zstępnica: hemikolektomia lewa (LC, gałęzie esicze). Esica: resekcja esicy (SRA, LC).',
              'Odbytnica: górna część — przednia resekcja z częściowym wycięciem mezorektum (PME); środkowa — niska przednia resekcja z TME; dolna — ultraniska przednia resekcja (ULAR) z TME, gdy zwieracze są wolne od nacieku; guz naciekający zwieracze lub gdy nie da się ich zachować — amputacja brzuszno-kroczowa.',
              'Przycisk „Przejdź do resekcji” otwiera zabieg odpowiedni dla położenia guza; linie cięcia dopasowują się tam do guza (margines dystalny ok. 5 cm w esicy i górnej odbytnicy, 1–2 cm w dolnej odbytnicy).',
              'Schemat edukacyjny: granice między odcinkami są umowne, a zakres ustala się indywidualnie (m.in. naczynia zaopatrujące guz, stan chorego, wyniki obrazowania).'],
            text: COL_TEXT, frames: { resect: ['', '', ''], remove: ['', '', ''], post: '', endoPost: '' },
            objects: [tiObj({}), appObj({}), colObj('colon', 0, 1, { name: 'Jelito grube' })], marks: [] });
          z.single = true; z.tumour = true; z.cutTools = z.cutTools.concat([{ type: 'zakres', map: colonMap() }]);
          return { cat: 'colon', id: 'zakres', short: z.short, title: z.title, variants: [z] };
        })(),
        multi('colon', 'rh', 'Hemikolektomia prawa', 'Prawostronna hemikolektomia — zakres i zespolenie', [P(rhAnat(true), 'Typowa, izoperystaltyczne', { zakres: 'typ', zesp: 'izo' }),
          P(rhAnat(false), 'Typowa, FEEA', { zakres: 'typ', zesp: 'feea' }), P(RHX, 'Poszerzona, izoperystaltyczne', { zakres: 'posz', zesp: 'izo' }),
          P(RHXA, 'Poszerzona, FEEA', { zakres: 'posz', zesp: 'feea' })], AX_RH),
        one(sfAnat()),
        multi('colon', 'lh', 'Hemikolektomia lewa', 'Lewostronna hemikolektomia — warianty zespolenia', [P(LH, 'Koniec-do-końca (EEA)'), P(lhSide(true), 'Izoperystaltyczne'), P(lhSide(false), 'Antyperystaltyczne (FEEA)')]),
        one(sigAnat()),
        multi('colon', 'ar', 'Resekcja odbytnicy', 'Resekcja odbytnicy — warianty zespolenia EEA', [P(arVariant('center'), 'Linia przez środek'), P(arVariant('racket'), 'Rakieta tenisowa'), P(arVariant('side'), 'Przednia ściana'), P(arVariant('ular'), 'Ultraniska (ULAR)')]),
        one(APR),
        // jedna karta zamiast dawnych ira, ipaa i tcei (id karty — dawne „ira”; ANAT.ALIAS niżej, docs/TECHNICAL.md)
        multi('colon', 'ira', 'Kolektomia', 'Kolektomia — zakres i zespolenie', [P(IRA, 'Subtotalna, IRA', { zakres: 'sub', zesp: 'ira' }),
          P(STC, 'Subtotalna, ileostomia końcowa', { zakres: 'sub', zesp: 'endi' }), P(IPAA, 'Proktokolektomia, IPAA', { zakres: 'prokto', zesp: 'ipaa' }),
          P(PCE, 'Proktokolektomia, ileostomia końcowa', { zakres: 'prokto', zesp: 'endi' })], AX_KOL, true),
        one(HART),
        one(HREV),
        multi('colon', 'appy', 'Appendektomia', 'Appendektomia — warianty zamknięcia podstawy', [P(appyAnat(false), 'Pętle (endoloop)'), P(appyAnat(true), 'Stapler')]),
        one(ICLO),
        multi('colon', 'ileo', 'Ileostomia', 'Ileostomia — warianty', [P(ileoAnat(true, true), 'Pętlowa — wydzielnicza górna'), P(ileoAnat(true, false), 'Pętlowa — wydzielnicza dolna'), P(ileoAnat(false, true), 'Dwulufowa — wydzielnicza górna'), P(ileoAnat(false, false), 'Dwulufowa — wydzielnicza dolna')])];
      // krezka z naczyniami i węzłami: hemikolektomie prawe; lewostronne — krezka lewej połowy okrężnicy i mezorektum
      LIST.forEach(function (p) { if (p.id === 'rh') p.variants.forEach(function (v) { v.cutTools = v.cutTools.concat([mesoRight(/^rh-ext/.test(v.id) ? 'ext' : 'rh')]); v.tumour = true; }); });
      // access — slajd „Dostęp” przed anatomią prawidłową (ANAT.ACCESS[klucz]): wszystkie zabiegi jelitowe
      // osobny dostęp wariantu (np. rh-ext); klucz tylko dla wariantu (gstom-stamm) — pozostałe warianty bez slajdu (PEG)
      LIST.forEach(function (p) { p.variants.forEach(function (v) { var k = ACCESS[v.id] ? v.id : ACCESS[v.base] ? v.base : ACCESS[p.id] ? p.id : null; if (k) v.access = k; }); });
      // jelito cienkie: krezka z arkadami, naczyniami prostymi i węzłami
      LIST.forEach(function (p) { if (p.id === 'sb') p.variants.forEach(function (v) { v.cutTools = v.cutTools.concat([v.sbMeso]); delete v.sbMeso; }); });
      // żołądek (zabiegi onkologiczne): naczynia, sieci i stacje węzłowe JGCA (D2)
      // (karta „Gastrektomia”: zakres D2 i opis według dawnej karty wariantu — v.base dg / tg)
      LIST.forEach(function (p) { p.variants.forEach(function (v) { var k = v.base || p.id; if (k !== 'tg' && k !== 'dg') return; v.cutTools = v.cutTools.concat([gastricMeso(k, k === 'tg' ? [5, 2, 6] : [4, -1, 6])]); v.notes = v.notes.concat([UP_NOTES[k]]); addSpleen(v); }); });
      // trzustka (zabiegi onkologiczne): Whipple, PPPD, pankreatektomia dystalna — naczynia, mezopankreas, stacje JPS (ISGPS)
      LIST.forEach(function (p) { if (p.id === 'whip' || p.id === 'dp') p.variants.forEach(function (v) { v.cutTools = v.cutTools.concat([pancMeso(p.id === 'dp' ? 'dp' : v.id.split('-')[0], p.id === 'dp' ? [6, 1, 5] : [-6, -3, 6])]); v.notes = v.notes.concat([UP_NOTES[p.id === 'dp' ? 'dp' : 'pd']]); addSpleen(v); }); });   // mezopankreas wg wariantu: whip-… / pppd-… (RGA zachowana w PPPD)
      // przełyk: esofagektomie z rurą żołądkową (bez interpozycji okrężnicy) — łuk RGEA za rurą, stacje AJCC 8
      LIST.forEach(function (p) { if (p.id === 'esoph') p.variants.forEach(function (v) { var k = v.id.split('-')[1], st = v.objects.filter(function (o) { return o.id === 'stom' && o.post; })[0]; if (k !== 'col' && st) { v.cutTools = v.cutTools.concat([esoMeso(k, st, [-7, 2, 7])]); v.notes = v.notes.concat([UP_NOTES.eso, UP_NOTES[k]]); addSpleen(v); } }); });
      // krezka lewej połowy: klucz dawnej karty wariantu (ML, v.base) albo karty, albo wariantu (MLV — karta „Kolektomia”: tylko IRA i IPAA, kolektomie z ileostomią bez krezki z węzłami)
      var ML = { lh: 'lh', ar: 'ar', hartmann: 'hart', apr: 'apr', sig: 'sig', sf: 'sf' }, MLV = { ira: 'ira', ipaa: 'ipaa' };
      // ileostomie: krezka końcowego odcinka jelita krętego przechodzi z pętlą do stomii
      LIST.forEach(function (p) { if (p.id === 'ileo') p.variants.forEach(function (v) { v.cutTools = v.cutTools.concat([v.ileoMeso]); delete v.ileoMeso; }); });
      LIST.forEach(function (p) { if (p.id === 'appy') p.variants.forEach(function (v) { v.cutTools = v.cutTools.concat([v.appyMeso]); delete v.appyMeso; }); });   // krezka wyrostka
      // wydobycie przed zespoleniem EEA (v.extract): krezka usuwana i krezka odcinka przemieszczanego znikają, gdy preparat i koniec okrężnicy wychodzą przez ranę
      function exMeso(v, t) { if (v.extract && t) { t.offset = [[0, [0, 0, 0]]]; t.opacity = [[2.04, 1], [2.3, 0]]; if (t.mobOpacity) t.mobOpacity = [[2.04, 1], [2.3, 0]]; } return t; }
      LIST.forEach(function (p) { p.variants.forEach(function (v) { var k = MLV[v.id] || ML[v.base || p.id]; if (k) v.cutTools = v.cutTools.concat([exMeso(v, mesoLeft(v.id === 'ar-side' ? 'arp' : k))]); }); });
      // APR: krocze — cięcie wokół odbytu, rana i jej zamknięcie (po krezce, czasy w skali po przygotowaniu)
      LIST.forEach(function (p) { p.variants.forEach(function (v) { if (v.krocze) { v.cutTools = v.cutTools.concat([v.krocze]); delete v.krocze; } }); });   // APR, proktokolektomia
      // guz (przeciągany w kadrze „Prawidłowa”, położenie wspólne z „Wyborem zakresu resekcji”): także resekcje lewostronne i APR
      LIST.forEach(function (p) { p.variants.forEach(function (v) { if (/^(lh|ar|apr|sig|sf)$/.test(v.base || p.id)) v.tumour = true; }); });   // v.base — dawna karta wariantu w karcie scalonej
      // zabiegi lewostronne: końcowy odcinek jelita krętego tylko jako tło (przygaszony, wolny koniec zaokrąglony) — nie zasłania IMA/SB ani zespolenia
      // i nie wygląda na połączony z kolostomią (audyt 2026-11-24)
      function tiBg(v) { v.objects.forEach(function (o) { if (o.id === 'ti' && !o.opacity) { o.opacity = [[0, 0.42]]; o.capEnds = [0]; } }); }
      LIST.forEach(function (p) { if (/^(lh|ar|apr|sig|sf|hartmann)$/.test(p.id)) p.variants.forEach(tiBg); });
      // domyślne położenie guza (dopóki nie zapisano własnego): typowe dla zabiegu, na przedniej ścianie jelita
      function onWall(t) { var P = C_COL.getPointAt(t), T = C_COL.getTangentAt(t), n = new THREE.Vector3(0, 0, 1); n.addScaledVector(T, -n.dot(T)).normalize(); return P.addScaledVector(n, COL_R(t)).toArray().map(function (x) { return +x.toFixed(3); }); }
      var TDEF = { sf: 0.47, lh: 0.6, 'lh-iso': 0.6, 'lh-anti': 0.6, sig: 0.78, 'ar-center': 0.93, 'ar-racket': 0.93, 'ar-side': 0.885, 'ar-ular': 0.96, apr: 0.985 };
      LIST.forEach(function (p) { p.variants.forEach(function (v) { if (TDEF[v.id] != null) v.tumourDef = onWall(TDEF[v.id]); }); });
      // linie cięcia dopasowane do guza (t — położenie guza na jelicie grubym, z aplikacji): margines dystalny 5 cm w esicy i przy PME, 2 cm w TME, ok. 1 cm w ULAR,
      // ok. 6 cm w poprzecznicy i zagięciu śledzionowym (0,045 t ≈ 5 cm); przecięcia proksymalne wyznaczone podwiązaniem naczyń (bez zmian), poza esicą i zagięciem.
      // null — guz poza zasięgiem albo przecięcia domyślne (wtedy zostaje wariant bazowy)
      function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
      var ADAPT = {
        'ar-center': function (t) { var d = cl(t + 0.018, tL, T_LOW); return d > tL + 1e-3 ? [arVariant('center', d), mesoLeft('ar')] : null; },
        'ar-racket': function (t) { var d = cl(t + 0.018, tL, T_LOW); return d > tL + 1e-3 ? [arVariant('racket', d), mesoLeft('ar')] : null; },
        'ar-ular': function (t) { var d = cl(t + 0.011, tU, T_LOW); return d > tU + 1e-3 ? [arVariant('ular', d), mesoLeft('ar')] : null; },
        'ar-side': function (t) { var d = cl(t + 0.045, tLs, 0.95); return d > tLs + 1e-3 ? [arVariant('side', d), mesoLeft('arp', [tA, d])] : null; },
        'sig': function (t) { if (t < tA - 0.02) return null; var p = cl(t - 0.045, tPJ + 0.015, tA), d = cl(t + 0.045, tH, 0.93); return p < tA - 1e-3 || d > tH + 1e-3 ? [sigAnat(p, d), mesoLeft('sig', [p, d])] : null; },
        'sf': function (t) { if (t < 0.3 || t > 0.7) return null; var p = cl(t - 0.055, 0.33, SF_T[0]), d = cl(t + 0.055, SF_T[1], 0.66); return p < SF_T[0] - 1e-3 || d > SF_T[1] + 1e-3 ? [sfAnat(p, d), mesoLeft('sf', [p, d])] : null; },
        'rh-ext': function (t) { if (t < 0.2) return null; var d = cl(t + 0.055, RHX_T, 0.44); return d > RHX_T + 1e-3 ? [rhxAnat(d), mesoRight('ext', d)] : null; },
        'rh-ext-anti': function (t) { if (t < 0.2) return null; var d = cl(t + 0.055, RHX_T, 0.44); return d > RHX_T + 1e-3 ? [rhxAnat(d, true), mesoRight('ext', d)] : null; }
      };
      LIST.forEach(function (p) { p.variants.forEach(function (v) {
        var f = ADAPT[v.id]; if (!f) return;
        v.adapt = function (t) { var r = f(t); if (!r) return null; var a = prepare(r[0]); a.vshort = v.vshort; a.cutTools = a.cutTools.concat([exMeso(a, r[1])]); a.tumour = true; a.tumourDef = v.tumourDef; if (/^(lh|ar|apr|sig|sf)/.test(v.id)) tiBg(a); a.adapted = t; a.access = v.access; a.base = v.base; a.ax = v.ax; return a; };   // tumourDef: bez niego guz wracał na wstępnicę (GUZ_DEF); base, ax: dawna karta i położenie w osiach także po przebudowie dla guza
      }); });
      var BAR = { sleeve: 1, rygb: 1, ds: 1 }, ORDER = ['eso', 'upper', 'bar', 'hpb', 'sb', 'colon'];
      LIST.forEach(function (p) { if (BAR[p.id]) p.cat = 'bar'; });
      var SEQ = ['esoph', 'dg', 'gebp', 'gstom', 'sleeve', 'rygb', 'ds', 'whip', 'dp', 'hj', 'drain',
        'sb', 'witzel', 'zakres', 'rh', 'sf', 'lh', 'sig', 'ar', 'apr', 'ira', 'hartmann', 'hrev', 'ileo', 'iclo', 'appy'];
      LIST.forEach(checkAxes);   // osie wariantów — poprawność danych (wyżej)
      return LIST.map(function (p, i) { var s = SEQ.indexOf(p.id); return [ORDER.indexOf(p.cat) * 100 + (s < 0 ? 90 + i : s), p]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    })(),
    PANC: PANC, PANC_R: PANC_R,
    CATS: [{ id: 'eso', name: 'Przełyk' }, { id: 'upper', name: 'Żołądek' }, { id: 'bar', name: 'Bariatria' }, { id: 'hpb', name: 'Trzustka i drogi żółciowe' }, { id: 'sb', name: 'Jelito cienkie' }, { id: 'colon', name: 'Jelito grube' }],
    // podgrupy zabiegów w kategoriach z wieloma zabiegami (pasek zabiegów w jednym wierszu); zabieg spoza listy trafia do ostatniej grupy
    SUBS: { colon: [{ name: 'Kolektomie', ids: ['zakres', 'rh', 'sf', 'lh', 'sig', 'ira'] }, { name: 'Odbytnica', ids: ['ar', 'apr'] },
      { name: 'Stomie', ids: ['hartmann', 'hrev', 'ileo', 'iclo'] }, { name: 'Wyrostek', ids: ['appy'] }] },
    // dawne id kart scalonych w jedną (osie wariantów): stare id → [id karty, id wariantu] — ulubione zapisane pod starym id trafiają do nowej karty
    ALIAS: { ipaa: ['ira', 'ipaa'], tcei: ['ira', 'stc'], oagb: ['rygb', 'oagb'], bpd: ['ds', 'bpd'], tg: ['dg', 'tg'], pppd: ['whip', 'pppd-pj'], cdd: ['hj', 'cdd'] },
    checkAxes: checkAxes,
    resectionFor: resectionFor, COL: COL, BODY: BODY, GAM: BODY, ACCESS: ACCESS, curveOf: curveOf, buildTube: buildTube, nearestT: nearestT, papillaPoint: papillaPoint, V: V, endoGeometries: endoGeometries,
    // klocki dla modułu badań (09-badania.js); tylko funkcje i krzywe
    _lib: { prepare: prepare, rhAnat: rhAnat, mesoRight: mesoRight, mesoLeft: mesoLeft, colObj: colObj, tiObj: tiObj, appObj: appObj, ringOn: ringOn, L: L, sub: sub, flat: flat, profile: profile, sm01: sm01,
      C_COL: C_COL, COL_R: COL_R, colT: ct, colors: function () { return { COL: COL, COLC: COLC, MUC: MUC, MUC_C: MUC_C, STAPLE: STAPLE, SUT: SUT }; },
      windows: function () { return { PRE: PRE, POST: POST, ALL: ALL, SPEC_OP: SPEC_OP, RH_OFF: RH_OFF, COL_TEXT: COL_TEXT }; } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
