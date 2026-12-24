  /* ---------- zgłaszanie uwag: formularz → serwer House of EBM (repo kursy, worker/, trasa /api/uwagi) → e-mail do autora, kontekst: zabieg, wariant, kadr ----------
     SURGITOME-STUDY: temat „SURGITOME-STUDY — uwaga: …” (automat uwag poprawia wtedy repozytorium surgitome-study, nie główną wersję)
     i pole „Wersja STUDY” (sha kompilacji, jak w odpowiedziach z ankiety)
     serwer uwagi nie zapisuje; temat, nazwy pól i koniec pola „Uwaga” ustala serwer (czyta je automat uwag) */
  var FB_URL = 'https://kursy-dostep.kursy-dostep.workers.dev/api/uwagi', FB_MAIL = 'info@houseofebm.com';
  function fbContext() {
    var P = curProc(), fr = FR[S.frame] || {}, V = curVar(), multi = P.variants.length > 1 && !P.split;
    var wherePl = P.short + (multi ? ' — ' + V.vshort : '') + (fr.num ? ' · kadr ' + fr.num + ' (' + fr.short + ')' : '');
    var whereUi = tr(P.short) + (multi ? ' — ' + tr(V.vshort) : '') + (fr.num ? ' · ' + tr('Kadr ') + fr.num + ' (' + tr(fr.short) + ')' : '');
    return { wherePl: wherePl, whereUi: whereUi, ids: P.id + (multi ? ' / ' + V.id : '') + (fr.k ? ' / ' + fr.k : ''),
      lang: LANG, device: (MOBILE ? 'telefon' : 'komputer') + ', ' + window.innerWidth + '×' + window.innerHeight, url: location.href, time: new Date().toISOString(),
      ver: (typeof STUDY_BASE !== 'undefined' ? STUDY_BASE : '') + ' / ' + (typeof STUDY_SHA !== 'undefined' ? String(STUDY_SHA).slice(0, 12) : '') };
  }
  function fbStatus(text, cls, link) {
    var st = $('fbStatus'); st.className = 'fbstatus' + (cls ? ' ' + cls : ''); st.textContent = text;
    if (link) { st.appendChild(document.createTextNode(' ')); var a = document.createElement('a'); a.href = link; a.textContent = tr('Wyślij z programu pocztowego'); st.appendChild(a); }
  }
  function fbShow(on) {
    $('fb').hidden = !on;
    if (on) { $('fbCtx').textContent = fbContext().whereUi; fbStatus(''); $('fbSend').disabled = false; setTimeout(function () { $('fbMsg').focus(); }, 0); }
  }
  function fbMailto(msg, c) {
    var body = msg + '\n\n— ' + c.wherePl + '\n' + c.ids + ' · ' + c.lang + ' · ' + c.device + '\n' + c.url + '\nSURGITOME-STUDY ' + c.ver;
    return 'mailto:' + FB_MAIL + '?subject=' + encodeURIComponent('SURGITOME-STUDY — uwaga: ' + c.wherePl) + '&body=' + encodeURIComponent(body);
  }
  $('fbBtn').onclick = function () { fbShow(true); };
  $('fbClose').onclick = $('fbCancel').onclick = function () { fbShow(false); };
  $('fb').addEventListener('click', function (e) { if (e.target === this) fbShow(false); });
  $('fbForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('fbMsg').value.trim(), mail = $('fbMail').value.trim(), c = fbContext();
    if (!msg) { fbStatus(tr('Wpisz treść uwagi.'), 'err'); $('fbMsg').focus(); return; }
    if ($('fbHoney').value) { fbStatus(tr('Dziękuję — uwaga wysłana.'), 'ok'); return; } // pułapka na boty
    // w polu e-mail coś, co nie jest adresem (np. hasło autora): dopisz na końcu uwagi i nie wysyłaj jako adresu — automat uwag szuka hasła w ostatnim wyrazie uwagi
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { msg += ' ' + mail; mail = ''; }
    var data = { zrodlo: 'surgitome-study', tresc: msg, email: mail, gdzie: c.wherePl, identyfikatory: c.ids, jezyk: c.lang, urzadzenie: c.device, url: c.url, wersja: c.ver, czas: c.time, pulapka: '' };
    $('fbSend').disabled = true; fbStatus(tr('Wysyłanie…'));
    // błąd: komunikat (limit wysyłek osobno) i zapasowy link do programu pocztowego
    var fail = function (m) {
      $('fbSend').disabled = false;
      fbStatus(tr('Nie udało się wysłać.') + (m ? ' ' + m : ''), 'err', fbMailto(msg, c));
    };
    try {
      fetch(FB_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j && res.j.ok === true) {
            fbStatus(tr('Dziękuję — uwaga wysłana.'), 'ok'); $('fbMsg').value = '';
            setTimeout(function () { if (!$('fb').hidden) fbShow(false); }, 1800);
          } else fail(res.status === 429 ? tr('Za dużo uwag z tej sieci. Spróbuj ponownie za godzinę.') : '');
        }, function () { fail(); });
    } catch (err) { fail(); }
  });
