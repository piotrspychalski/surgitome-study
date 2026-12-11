  /* ---------- okno „kolejna operacja” (wariant z v.next, np. resekcja piersi → „Operacja węzłowa?”): pokazywane przy wejściu w kadr v.next.at
     (jak okno „Dostęp?” na pierwszym kadrze); przyciski opts przenoszą na kartę v.next.to do wariantu o id opt.v, od pierwszego kadru;
     none — zamyka okno i zostawia kadr (także Esc). Na tym kadrze w pasku przycisk v.next.btn otwiera okno ponownie. Klawisze 1…n. ---------- */
  function nxtOf() { var v = curVar(), fr = FR[S.frame]; return v && v.next && fr && fr.k === v.next.at ? v.next : null; }
  function nxtShow(on) {
    var N = nxtOf(); if (on && !N) on = false;
    $('nxt').hidden = !on;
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
    var N = nxtOf(); nxtShow(false);
    if (!o || !N) { updateDock(); return; }
    var idx = A.PROCS.findIndex(function (p) { return p.id === N.to; }); if (idx < 0) return;
    var vi = A.PROCS[idx].variants.map(function (v) { return v.id; }).indexOf(o.v);
    switchAn(idx, 0, vi >= 0 ? vi : null);
  }
  function nxtFrame(fr) { nxtShow(!!nxtOf()); }
  function nxtKey(e) {
    var bs = $('nxtOpts').children, n = /^[1-9]$/.test(e.key) ? +e.key : 0;
    if (n) { e.preventDefault(); if (bs[n - 1]) bs[n - 1].click(); }
    else if (e.key === 'Escape') { e.preventDefault(); nxtChoose(null); }
  }
  $('nxtOpen').onclick = function () { nxtShow(true); };
