# Wdrożenie SURGITOME-STUDY

**Od 12.2026 adres badania: https://piotrspychalski.pl/surgitome/study/** (z kodem: `…/surgitome/study/?k=KOD`).

## Jak strona trafia pod /surgitome/study/

1. Stronę badania publikuje **repozytorium głównej wersji** (`piotrspychalski/surgitome`): w jego `.github/workflows/pages.yml` krok „SURGITOME-STUDY” pobiera najnowszy `main` tego repozytorium, składa go (`node build.js` z `GITHUB_SHA` = sha tego repozytorium, więc odpowiedzi i uwagi niosą wersję STUDY, nie głównej) i kładzie jako `study/index.html` obok głównej strony. Gdy złożenie się nie uda, publikacja bierze kopię z żywej strony, żeby `/surgitome/study/` nie zniknęło.
2. **Zmiana tutaj pojawia się pod /surgitome/study/ przy najbliższej publikacji głównej wersji**: po każdej zmianie w jej `main` albo codziennie ok. 5:17. Żeby od razu: `gh workflow run pages.yml -R piotrspychalski/surgitome --ref main` (po kilku minutach sprawdzić `gh run list -R piotrspychalski/surgitome --limit 3`).
3. **Własne Pages tego repozytorium** (`.github/workflows/pages.yml`) przy każdej zmianie w `main` składają stronę i uruchamiają testy (to jest sprawdzian przed publikacją), ale publikują tylko folder `przekierowanie/`: dawny adres https://piotrspychalski.pl/surgitome-study/ (i https://piotrspychalski.github.io/surgitome-study/) przekierowuje na nowy z zachowaniem `?k=KOD` i `#…`, więc wysłane już zaproszenia działają.
4. Zenodo: NIE włączać integracji dla tego repozytorium (cytuje się SURGITOME, DOI 10.5281/zenodo.23185125).

## Kody dostępu

`python3 tools/make_codes.py N` (dopisuje; wcześniejsze zostają ważne; link w `codes.csv` ma już nowy adres), w `codes.csv` wpisać osoby, potem `node build.js`, testy, commit `src/app/12-badanie-kody.js` i push. `codes.csv` nigdy nie trafia do repozytorium (`.gitignore`).

## Uwagi z formularza

Przycisk „Zgłoś uwagę” wysyła wiadomość z tematem „SURGITOME-STUDY — uwaga: …”. Cotygodniowy automat uwag (zadanie „SURGITOME — uwagi z formularza” w aplikacji Claude) poprawia wtedy to repozytorium (osobny folder roboczy `surgitome-study-uwagi`), a po publikacji uruchamia publikację głównej wersji (pkt 2). Uwaga zakończona hasłem autora albo Ady jest publikowana bez czekania.

## Historia

Pierwotnie (10.2026) osobne Pages tego repozytorium pod https://piotrspychalski.github.io/surgitome-study/, a po zmianie domeny (11.2026) https://piotrspychalski.pl/surgitome-study/.

Do 12.2026 w katalogu głównym leżał też stary plik `index.html` (gotowa strona); usunięty przy przejściu na atlas v1.2.0.

12.2026 (decyzja autora 11.12.2026): przejście na aktualny atlas — **v1.2.0**, 42 pozycje (atlas d9e6290: TAPP, TEP i Ramirez są wariantami kart „Przepuklina pachwinowa” i „Rozdzielenie komponentów”), schemat 3 odpowiedzi; zamrożenie „po pracach w toku”. Prace na gałęzi `wersja-1.2`; na `main` (= publikacja pod /surgitome/study/) dopiero po słowie autora „gotowe”, w tej kolejności:
1. scalenie z zamrożonym `main` atlasu (procedura w docs/TECHNICAL.md, „Przejście na nowe wydanie atlasu”), poprawki `ST_IDS` i tekstów, pełne testy;
2. wydanie v1.2.0 w repozytorium głównym (CITATION.cff, package.json, JSON-LD `softwareVersion`, `gh release create` — za zgodą autora, Zenodo nadaje DOI); DOI wersji wpisać w README.md i docs/TECHNICAL.md;
3. panel autora (gałąź `study-1.2-panel` w repozytorium głównym: wybór „Wersja atlasu”) — na `main` razem z pkt 4;
4. `wersja-1.2` → `main` tego repozytorium i publikacja wersji głównej (pkt 2 wyżej), sprawdzenie /surgitome/study/;
5. automat ankiet (`zapisz.mjs` w lab-tools) przyjmuje schemat 3 od 11.12.2026.
