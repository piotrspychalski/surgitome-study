/* =====================================================================
   SURGITOME-STUDY (plik na końcu src/core, po wszystkich kategoriach): bez kategorii „Badania” (ETHOS, SCAR) — nie ma ich w nawigacji, wyszukiwarce, ulubionych ani w „Źródłach”.
   Ocena ekspercka obejmuje 31 pozycji z ANAT.PROCS (29 zabiegów + slajdy „Anatomia wątroby” i „Wybór zakresu resekcji”).
   ===================================================================== */
(function (root) {
  'use strict';
  var A = root.ANAT;
  A.PROCS = A.PROCS.filter(function (p) { return p.cat !== 'trials' && !p.split; });
  A.CATS = A.CATS.filter(function (c) { return c.id !== 'trials'; });
  // kolejność kart = kolejność widoczna w nawigacji (kategoria → podgrupa z ANAT.SUBS → karta), tak jak lista pozycji ankiety (ST_IDS):
  // „Dalej” po ostatniej karcie przechodzi do następnej na ekranie. W wersji głównej tablica ma inną kolejność (karty dopisywane później —
  // pierś, nerka — stoją przed jelitem cienkim; „Kolektomia” za odbytnicą), więc „Dalej” z „Przeszczepienia wątroby” prowadziłoby do
  // „Resekcji jelita cienkiego”. Indeksy kart liczy się dopiero w kodzie interfejsu, więc przestawienie tutaj jest bezpieczne.
  var CI = {}, SI = {}; A.CATS.forEach(function (c, i) { CI[c.id] = i; });
  Object.keys(A.SUBS || {}).forEach(function (cat) { var n = 0; A.SUBS[cat].forEach(function (g) { g.ids.forEach(function (id) { if (!(id in SI)) SI[id] = n++; }); }); });
  function rank(p) { return p.id in SI ? SI[p.id] : 1e6; } // karty spoza podgrup — na końcu kategorii (jak w subsOf)
  A.PROCS = A.PROCS.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return (CI[a[0].cat] - CI[b[0].cat]) || (rank(a[0]) - rank(b[0])) || (a[1] - b[1]); }).map(function (x) { return x[0]; });
  // piśmiennictwo badań (rejestry ETHOS, SCAR) — bez zabiegów, do których byłoby przypisane
  if (A.BIB && A.BIB.P) Object.keys(A.BIB.P).forEach(function (id) { if (/^(ethos|scar)(-|$)/.test(id)) delete A.BIB.P[id]; });
})(typeof window !== 'undefined' ? window : globalThis);
