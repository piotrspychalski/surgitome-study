  /* =====================================================================
     PRZEŁYK — dostęp operacyjny w esofagektomii: zestawy dostępów na tułowiu GAM (ANAT.GAM.trunk, 03zt-tulow.js — szyja, klatka piersiowa, brzuch;
     do 13.12.2026 tułów był tutaj jako TORSO). Punkty na skórze: [θ, y] (θ: 0 — linia pośrodkowa przednia, −90 — prawa linia pachowa środkowa,
     ±180 — tył), w jamie brzusznej [x, y] przeliczane przez fx.
     Zestawy dostępów (ACCESS['eso-…'].torso = tułów GAM; decyzja autora 2026-11-25): Ivor Lewis i McKeown (oraz Akiyama) — otwarty (laparotomia
     + torakotomia tylno-boczna prawa: Ivor Lewis V, McKeown IV przestrzeń międzyżebrowa), hybrydowy (laparoskopia + torakotomia), małoinwazyjny
     (laparoskopia + torakoskopia; chory na lewym boku), robotyczny (RAMIE, da Vinci Xi; część piersiowa na lewym boku); McKeown i Akiyama — także
     cięcie na szyi po lewej; przezrozworowa — otwarty i laparoskopowy (+ szyja); interpozycja okrężnicy — otwarty (laparotomia + szyja).
     Zestaw: phases — etapy po kolei (part: abd | thx | neck), każdy z cięciami (cuts), trokarami (ports), wejściem przez przestrzeń międzyżebrową
     (ics), planowanym cięciem do wydobycia preparatu (ext) i schematem ułożenia (pose). Ujęcia kamery dla etapów: cams.
     ===================================================================== */
  var TORSO = BODY.trunk;   // tułów: wspólny model powłok (GAM)

  (function () {
    var T = TORSO, F = T.F;
    // etapy: kolejność ujęć i czas (oś m slajdu „Dostęp” dzielona równo między etapy)
    var CAMS = {
      all: { t: [-2.5, 9.5, 0.5], tp: [-2.5, 9.5, 0.5], az: -32, el: 10, k: 1.38, kp: 1.9 },
      abd: { t: [-5.0, -0.6, 2.0], tp: [-0.6, 1.0, 2.0], az: -8, el: 14, k: 0.86, kp: 1.25 },
      thx: { t: [-9.0, 12.0, -8.6], tp: [-7.4, 13.6, -2.4], az: -104, el: 8, k: 0.84, kp: 1.2 },
      neck: { t: [-1.2, 23.6, 2.2], tp: [2.6, 24.4, 0.6], az: 42, el: 10, k: 0.54, kp: 0.7 }
    };
    // ---------- jama brzuszna ----------
    var LAP_TXT = 'Cztery trokary w nadbrzuszu: optyka 12 mm nad pępkiem, nieco w lewo od linii pośrodkowej (technika otwarta, potem odma otrzewnowa), 12 mm w lewym górnym kwadrancie (narzędzie, stapler — formowanie rury żołądkowej), 5 mm w prawym górnym kwadrancie i 5 mm w lewym boku (asystent); wątroba odsunięta hakiem wprowadzonym pod wyrostkiem mieczykowatym. Mobilizacja żołądka z zachowaniem naczyń żołądkowo-sieciowych prawych, limfadenektomia wokół pnia trzewnego, rozwór przełykowy poszerzony.';
    function lapPh(end) {
      return { part: 'abd', name: 'etap brzuszny', title: 'laparoskopia', pose: POSE_SUP_LAP, text: LAP_TXT + (end ? ' ' + end : ''), first: 0, insuf: true,
        ports: [{ at: [1.4, -2.8], mm: 12, name: '12 mm — optyka (kamera)', sub: 'nad pępkiem, nieco w lewo' },
          { at: [6.2, 1.2], mm: 12, name: '12 mm — narzędzie, stapler', sub: 'lewy górny kwadrant' },
          { at: [-5.6, 2.6], mm: 5, name: '5 mm — narzędzie', sub: 'prawy górny kwadrant' },
          { at: [9.4, -2.4], mm: 5, name: '5 mm — asystent', sub: 'lewy bok' }] };
    }
    function openAbd(long) {
      var c = long ? midCut(8.4, -14.4, 'Laparotomia pośrodkowa', 'od wyrostka mieczykowatego do spojenia łonowego', 0.9) : midCut(8.4, -4.6, 'Laparotomia pośrodkowa górna', 'od wyrostka mieczykowatego do pępka', 0.9);
      return { part: 'abd', name: 'etap brzuszny', title: long ? 'laparotomia pośrodkowa' : 'laparotomia pośrodkowa górna', pose: POSE_SUP,
        text: long ? 'Laparotomia pośrodkowa od wyrostka mieczykowatego do spojenia łonowego (pępek omijany łukiem): mobilizacja okrężnicy poprzecznej i zagięcia śledzionowego na szypule naczyniowej, dostęp do żołądka i rozworu przełykowego.'
          : 'Laparotomia pośrodkowa górna, od wyrostka mieczykowatego do pępka: mobilizacja żołądka z zachowaniem naczyń żołądkowo-sieciowych prawych, limfadenektomia wokół pnia trzewnego, rozwór przełykowy poszerzony.',
        cuts: [{ pts: F(c.pts), name: c.name, sub: c.sub, w: c.w }] };
    }
    function robAbd() {
      return { part: 'abd', name: 'etap brzuszny', title: 'robot (da Vinci Xi)', pose: POSE_SUP_LAP, robot: true, first: 1, insuf: true,
        text: 'Cztery porty robota w linii poprzecznej nad pępkiem, co 6–8 cm: od prawego boku do lewego górnego kwadrantu, optyka nieco w lewo od linii pośrodkowej, 12 mm pod stapler po lewej; port asystenta 12 mm w lewym dolnym kwadrancie i 5 mm pod wyrostkiem mieczykowatym (retraktor wątroby). Mobilizacja żołądka, limfadenektomia, rura żołądkowa.',
        line: F([[-10.6, -1.6], [10.4, -1.6]]),
        ports: [{ at: [-8.4, -1.6], mm: 8, name: '8 mm — ramię robota', sub: 'prawy bok' },
          { at: [2.4, -1.6], mm: 8, name: '8 mm — optyka (kamera)', sub: 'nad pępkiem, nieco w lewo' },
          { at: [-3.0, -1.6], mm: 8, name: '8 mm — ramię robota', sub: '' },
          { at: [7.8, -1.6], mm: 12, name: '12 mm — ramię robota, stapler', sub: 'lewy górny kwadrant' },
          { at: [5.6, -8.0], mm: 12, name: '12 mm — port asystenta', sub: 'lewy dolny kwadrant', assist: true },
          { at: [0, 7.3], mm: 5, name: '5 mm — retraktor wątroby', sub: 'pod wyrostkiem mieczykowatym', assist: true }] };
    }
    // ---------- klatka piersiowa (strona prawa; chory na lewym boku) ----------
    // ułożenie chorego (schemat w rogu slajdu „Dostęp”, #pose — 12-dostep.js): etap brzuszny i szyjny na plecach, piersiowy na lewym boku. Przy przejściu
    // między etapami o innym ułożeniu schemat pokazuje „Zmiana ułożenia…”, a pasek pod nim — kolejność ułożeń w zestawie (uwaga z formularza 16.12.2026,
    // decyzja autora „Wyraźniej pozycje”). POSE_INFO: napisy paska i zmiany (lie: S — na plecach, L — na lewym boku)
    var POSE_INFO = { lie: { S: 'na plecach', L: 'na lewym boku' }, part: { abd: 'Brzuch', thx: 'Klatka piersiowa', neck: 'Szyja' },
      chg: { SL: 'Zmiana ułożenia: z pleców na lewy bok', LS: 'Zmiana ułożenia: z lewego boku na plecy' } };
    var POSE_SUP = { key: 'eso-sup', lie: 'S', sup: true, title: 'Ułożenie: na plecach', sub: 'etap brzuszny — dostęp od przodu',
      field: 'Przednia ściana brzucha', back: 'Plecy na stole' };
    var POSE_SUP_LAP = Object.assign({}, POSE_SUP, { key: 'eso-sup-lap', tilt: true, sub: 'etap brzuszny — głowa wyżej (odwrócony Trendelenburg)' });
    var POSE_NECK = Object.assign({}, POSE_SUP, { key: 'eso-neck', neck: true, sub: 'etap szyjny — głowa zwrócona w prawo', field: 'Lewa strona szyi' });
    var POSE_THX = { key: 'eso-thx', lie: 'L', thx: true, title: 'Ułożenie: na lewym boku', sub: 'etap piersiowy — dostęp z prawej strony',
      margin: 'Kąt dolny łopatki', ports: 'Prawa klatka piersiowa', rest: 'Wałek pod lewą pachą', table: 'Zgięcie stołu pod klatką' };
    // torakotomia tylno-boczna prawa: od linii pachowej przedniej, ok. 2 cm poniżej kąta dolnego łopatki, w górę między łopatką a kręgosłupem
    var THOR_CUT = [[-60, 12.7], [-90, 12.1], [-120, 12.2], [-142, 12.7], [-157, 14.4], [-165, 16.8]];
    var ROM = { 4: 'IV', 5: 'V' };
    function thorPh(k) {
      return { part: 'thx', name: 'etap piersiowy', title: 'torakotomia tylno-boczna prawa', pose: POSE_THX,
        text: 'Chory na lewym boku. Cięcie od linii pachowej przedniej, ok. 2 cm poniżej kąta dolnego łopatki, ku górze między łopatką a kręgosłupem; mięsień najszerszy grzbietu przecięty, zębaty przedni odsunięty. Wejście do klatki piersiowej przez ' + ROM[k] + ' przestrzeń międzyżebrową (rozwieracz żeber); wentylacja jednego płuca (lewego).',
        cuts: [{ pts: THOR_CUT, name: 'Torakotomia tylno-boczna prawa', sub: 'poniżej kąta dolnego łopatki', w: 0.7 }],
        ics: { k: k, pts: T.icsLine(k, -150, -64), name: ROM[k] + ' przestrzeń międzyżebrowa', sub: 'wejście do prawej jamy opłucnej' } };
    }
    function P(k, th) { return T.ics(k, th); }
    // punkt linii portów robota (A → B, [θ, y]) leżący w przestrzeni międzyżebrowej k (bisekcja)
    function onLine(k, A, B) { var lo = 0, hi = 1, q = function (s) { return [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s]; }, d = function (s) { var p = q(s); return p[1] - T.ics(k, p[0])[1]; };
      for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if ((d(lo) > 0) === (d(m) > 0)) lo = m; else hi = m; } return q((lo + hi) / 2); }
    function vatsPh(il) {
      return { part: 'thx', name: 'etap piersiowy', title: 'torakoskopia prawostronna', pose: POSE_THX, first: 0,
        text: 'Chory na lewym boku, wentylacja jednego płuca (lewego). Optyka 10 mm w VIII przestrzeni międzyżebrowej w linii pachowej środkowej, 10 mm w IX przestrzeni za linią pachową tylną (nożyce ultradźwiękowe), 10 mm w IV przestrzeni w linii pachowej przedniej (retraktor płuca), 5 mm tuż za kątem dolnym łopatki i 5 mm w VI przestrzeni w linii pachowej przedniej (ssak). ' +
          (il ? 'Otwór w IV przestrzeni poszerzony do ok. 4 cm: przez niego zespolenie w klatce piersiowej i wydobycie preparatu.' : 'Przełyk wypreparowany do otworu górnego klatki piersiowej; zespolenie później na szyi.'),
        ports: [{ at: P(8, -88), mm: 10, name: '10 mm — optyka (kamera)', sub: 'VIII przestrzeń, linia pachowa środkowa' },
          { at: P(9, -122), mm: 10, name: '10 mm — narzędzie', sub: 'IX przestrzeń, za linią pachową tylną' },
          { at: P(4, -62), mm: 10, name: '10 mm — retraktor płuca', sub: 'IV przestrzeń, linia pachowa przednia' },
          { at: P(7, -152), mm: 5, name: '5 mm — narzędzie', sub: 'tuż za kątem dolnym łopatki' },
          { at: P(6, -68), mm: 5, name: '5 mm — ssak', sub: 'VI przestrzeń, linia pachowa przednia' }],
        ext: il ? { pts: T.icsLine(4, -68, -55, 6), name: 'Poszerzenie otworu w IV przestrzeni', sub: 'zespolenie i wydobycie preparatu' } : null };
    }
    var RL = [T.ics(3, -110), T.ics(10, -126)];   // linia portów robota w klatce piersiowej: III → X przestrzeń, w okolicy linii pachowej tylnej
    function robThx(il) {
      return { part: 'thx', name: 'etap piersiowy', title: 'robot (da Vinci Xi)', pose: POSE_THX, robot: true, first: 1,
        text: 'Chory na lewym boku, wentylacja jednego płuca (lewego), odma w klatce piersiowej (ok. 8 mm Hg). Cztery porty robota w jednej linii w okolicy linii pachowej tylnej: III, VI (optyka), VIII i X przestrzeń międzyżebrowa; port asystenta 12 mm w VII przestrzeni w linii pachowej przedniej. ' +
          (il ? 'Zespolenie w klatce piersiowej; preparat wydobyty przez poszerzone cięcie (ok. 4 cm) w IV przestrzeni.' : 'Przełyk wypreparowany do otworu górnego klatki piersiowej; zespolenie później na szyi.'),
        line: [RL[0], RL[1]],
        ports: [{ at: RL[0], mm: 8, name: '8 mm — ramię robota', sub: 'III przestrzeń międzyżebrowa' },
          { at: onLine(6, RL[0], RL[1]), mm: 8, name: '8 mm — optyka (kamera)', sub: 'VI przestrzeń międzyżebrowa' },
          { at: onLine(8, RL[0], RL[1]), mm: 8, name: '8 mm — ramię robota', sub: 'VIII przestrzeń międzyżebrowa' },
          { at: RL[1], mm: 8, name: '8 mm — ramię robota', sub: 'X przestrzeń międzyżebrowa' },
          { at: P(7, -68), mm: 12, name: '12 mm — port asystenta', sub: 'VII przestrzeń, linia pachowa przednia', assist: true }],
        ext: il ? { pts: T.icsLine(4, -68, -55, 6), name: 'Cięcie w IV przestrzeni (ok. 4 cm)', sub: 'wydobycie preparatu' } : null };
    }
    // ---------- szyja ----------
    var NECK = { part: 'neck', name: 'etap szyjny', title: 'cięcie na szyi po lewej', pose: POSE_NECK,
      text: 'Cięcie ok. 6 cm wzdłuż przedniego brzegu lewego mięśnia mostkowo-obojczykowo-sutkowego, od wcięcia szyjnego mostka ku górze. Mięsień i naczynia szyjne odsunięte bocznie, tchawica przyśrodkowo; nerw krtaniowy wsteczny w bruździe tchawiczo-przełykowej oszczędzony. Przez to cięcie podciągnięta rura (przeszczep) i zespolenie szyjne.',
      cuts: [{ pts: [[11, 22.9], [19, 23.8], [29, 24.8], [40, 25.9]], name: 'Cięcie na szyi po lewej', sub: 'wzdłuż przedniego brzegu mięśnia mostkowo-obojczykowo-sutkowego', w: 0.6 }] };
    function set(title, short, phases) { return { title: title, short: short, phases: phases }; }
    var ILE = 'Zespolenie w klatce piersiowej, powyżej żyły nieparzystej.';
    function base3(o) { return Object.assign({ torso: T, cams: CAMS, cam: CAMS.all, poseInfo: POSE_INFO, dur: 0, prompt: 'Wybierz dostęp: otwarty, hybrydowy, małoinwazyjny albo robotyczny.', labels: { lap: 'Małoinwazyjny (MIE)', hyb: 'Hybrydowy' } }, o); }
    function durOf(X) { var n = 1; ['open', 'hyb', 'lap', 'rob'].forEach(function (k) { if (X[k]) n = Math.max(n, X[k].phases.length); }); X.dur = 4 + 8 * n; return X; }
    // Ivor Lewis (także zespolenie bok-do-boku): najpierw jama brzuszna, potem prawa klatka piersiowa
    ACCESS['eso-il'] = durOf(base3({
      open: set('Dostęp otwarty', 'laparotomia i torakotomia prawostronna (V przestrzeń)', [openAbd(), thorPh(5)]),
      hyb: set('Dostęp hybrydowy', 'laparoskopia i torakotomia prawostronna', [lapPh(), thorPh(5)]),
      lap: set('Dostęp małoinwazyjny (MIE)', 'laparoskopia i torakoskopia prawostronna', [lapPh(), vatsPh(true)]),
      rob: set('Dostęp robotyczny (RAMIE)', 'da Vinci Xi: jama brzuszna i klatka piersiowa', [robAbd(), robThx(true)])
    }));
    // McKeown (z trzech dostępów) i Akiyama: najpierw prawa klatka piersiowa (chory na lewym boku), potem jama brzuszna i szyja (na plecach)
    function mck(name) {
      return durOf(base3({
        open: set('Dostęp otwarty', 'torakotomia prawostronna (IV przestrzeń), laparotomia, szyja', [thorPh(4), openAbd(), NECK]),
        hyb: set('Dostęp hybrydowy', 'torakotomia prawostronna, laparoskopia, szyja', [thorPh(4), lapPh(), NECK]),
        lap: set('Dostęp małoinwazyjny (MIE)', 'torakoskopia prawostronna, laparoskopia, szyja', [vatsPh(false), lapPh(), NECK]),
        rob: set('Dostęp robotyczny (RAMIE)', 'da Vinci Xi: klatka piersiowa i jama brzuszna; szyja', [robThx(false), robAbd(), NECK]),
        note: name }));
    }
    ACCESS['eso-mck'] = mck('McKeown'); ACCESS['eso-aki'] = mck('Akiyama');
    // przezrozworowa (bez torakotomii): jama brzuszna i szyja; laparoskopowo — także preparowanie przełyku przez rozwór
    ACCESS['eso-the'] = durOf(base3({ prompt: 'Wybierz dostęp: otwarty albo laparoskopowy.', labels: { lap: 'Laparoskopowy' },
      open: set('Dostęp otwarty (bez torakotomii)', 'laparotomia górna i cięcie na szyi', [Object.assign(openAbd(), { text: 'Laparotomia pośrodkowa górna, od wyrostka mieczykowatego do pępka: mobilizacja żołądka, rozwór przełykowy poszerzony; przełyk wypreparowany na tępo przez rozwór, ręką wprowadzoną do tylnego śródpiersia.' }), NECK]),
      lap: set('Dostęp laparoskopowy (bez torakotomii)', 'laparoskopia i cięcie na szyi', [lapPh('Przełyk wypreparowany przez poszerzony rozwór pod kontrolą kamery, możliwie wysoko w tylnym śródpiersiu; dalej od strony szyi.'), NECK])
    }));
    // interpozycja okrężnicy: tylko dostęp otwarty — dłuższa laparotomia i szyja
    ACCESS['eso-col'] = durOf(base3({ prompt: 'Jeden dostęp — kliknij „Otwarty”, aby zobaczyć cięcia.', labels: {},
      open: set('Dostęp otwarty', 'laparotomia pośrodkowa i cięcie na szyi', [openAbd(true), NECK])
    }));
    ACCESS['eso-il-ss'] = ACCESS['eso-il']; ACCESS['eso-mck-ss'] = ACCESS['eso-mck'];
    ACCESS.esoph = ACCESS['eso-il'];
  })();
