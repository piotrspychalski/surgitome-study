  /* ---------- okno „kolejna operacja” (wariant z v.next, np. resekcja piersi → „Operacja węzłowa?”): pokazywane przy wejściu w kadr v.next.at
     (jak okno „Dostęp?” na pierwszym kadrze); przyciski opts przenoszą na kartę v.next.to do wariantu o id opt.v, od pierwszego kadru;
     none — zamyka okno i zostawia kadr (także Esc). Na tym kadrze w pasku przycisk v.next.btn otwiera okno ponownie. Klawisze 1…n. ---------- */
  /* Także pytania w obrębie karty: opcja { ax } wybiera wariant tej karty o tych wartościach osi (pozostałe osie bez zmian) i przechodzi do kadru
     o kluczu Q.go (np. „Typ przepukliny?” na końcu kadru anatomii → slajd „Dostęp”); Q.end — okno dopiero po odtworzeniu kadru; Q.pre / Q.cancel —
     wywołania przed przełączeniem / przy Esc (pytanie o technikę po wyborze dostępu, 12-dostep). */
  var NXT = { q: null };
  function nxtOf() { var v = curVar(), fr = FR[S.frame]; return v && v.next && fr && fr.k === v.next.at ? v.next : null; }
  function nxtShow(on, Q) {
    var N = Q || nxtOf(); if (on && !N) on = false;
    $('nxt').hidden = !on; NXT.q = on ? N : null;
    if (!on) return;
    S.playing = false;
    setT($('nxtTitle'), N.title); setT($('nxtText'), N.text);
    var box = $('nxtOpts'); box.innerHTML = '';
    N.opts.concat(N.none ? [N.none] : []).forEach(function (o, i) {
      var b = document.createElement('button'); b.className = 'accopt' + (o === N.none ? ' nxtnone' : ''); b.type = 'button';
      b.innerHTML = '<b></b><small></small><kbd>' + (i + 1) + '</kbd>'; setT(b.querySelector('b'), o.name); setT(b.querySelector('small'), o.sub);
      b.onclick = function () { nxtChoose(o === N.none ? null : o); };
      box.appendChild(b);
    });
    $('nxt').classList.toggle('acc4', box.children.length > 3);
    try { box.firstChild.focus({ preventScroll: true }); } catch (e) {}
  }
  function nxtChoose(o) {
    var N = NXT.q; nxtShow(false);
    if (!o || !N) { if (N && N.cancel) N.cancel(); updateDock(); return; }
    if (o.ax) {
      var P = curProc(), want = Object.assign({}, curVar().ax, o.ax), k = P.variants.findIndex(function (v) { return P.axes.every(function (a) { return (v.ax || {})[a.id] === want[a.id]; }); });
      if (k < 0) return;
      if (N.pre) N.pre();
      switchVariant(k, N.go ? { k: N.go } : undefined); return;
    }
    var idx = A.PROCS.findIndex(function (p) { return p.id === N.to; }); if (idx < 0) return;
    var vi = A.PROCS[idx].variants.map(function (v) { return v.id; }).indexOf(o.v);
    switchAn(idx, 0, vi >= 0 ? vi : null);
  }
  function nxtFrame(fr) { var N = nxtOf(); nxtShow(!!N && !N.end); }
  function nxtEnd(fr) { var N = nxtOf(); if (N && N.end && $('nxt').hidden) nxtShow(true); }
  function nxtKey(e) {
    var bs = $('nxtOpts').children, n = /^[1-9]$/.test(e.key) ? +e.key : 0;
    if (n) { e.preventDefault(); if (bs[n - 1]) bs[n - 1].click(); }
    else if (e.key === 'Escape') { e.preventDefault(); nxtChoose(null); }
  }
  $('nxtOpen').onclick = function () { nxtShow(true); };
