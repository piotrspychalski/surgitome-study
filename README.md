# SURGITOME-STUDY — expert validation of SURGITOME

Research version of **SURGITOME**, the interactive schematic 3D atlas of postoperative anatomy by Piotr Spychalski, MD, PhD (Department of Oncological, Transplant and General Surgery, Medical University of Gdańsk, Poland; ORCID [0000-0001-7111-4660](https://orcid.org/0000-0001-7111-4660)), with a built-in expert survey.

- **Study:** https://piotrspychalski.pl/surgitome/study/ — with a personal invitation link `?k=CODE`, or without an invitation using an e-mail address that the browser turns into a pseudonymous participant code (the address itself is not sent or stored).
- **Main (updated) version:** https://piotrspychalski.pl/surgitome/ · code: https://github.com/piotrspychalski/surgitome
- **How to cite SURGITOME:** Spychalski P. *SURGITOME: interactive 3D atlas of postoperative gastrointestinal anatomy* [software]. Zenodo; 2026. doi:[10.5281/zenodo.23185125](https://doi.org/10.5281/zenodo.23185125) (concept DOI). The atlas evaluated in this study is the code of SURGITOME v1.2.0 (tag v1.2.0; the version DOI is added at release); the pilot in October 2026 used SURGITOME v1.1.0 (`piotrspychalski/surgitome@063cf7c`, doi:[10.5281/zenodo.23196737](https://doi.org/10.5281/zenodo.23196737)) and is analysed separately. Every response records the atlas version and the commit SHA of this repository.

This is a **frozen copy** for the study: changes in the main version are deliberately not carried over (except a deliberate move to a new atlas release, December 2026: v1.1.0 → v1.2.0). Compared with the main version, the clinical-trial views (ETHOS, SCAR) are hidden, and since 28 December 2026 a browser without WebGL shows a message with recommended browsers instead of an empty survey screen (the models, texts and survey are unchanged). The “Report an issue” button (available again since December 2026) sends error reports to the author marked “SURGITOME-STUDY”, with the build version; the assessment itself is collected by the survey. Until December 2026 the study was served at piotrspychalski.github.io/surgitome-study/ (later piotrspychalski.pl/surgitome-study/); old links, including invitation links `?k=CODE`, redirect to the current address.

## The survey

Participants (surgeons, other physicians, medical students, other healthcare professionals and patients) choose which of the 42 items (40 operations and 2 teaching modules) they want to assess — only those are shown — and rate their anatomical accuracy on a 4-point scale (1 not accurate · 2 somewhat accurate, major revision needed · 3 quite accurate, minor revision needed · 4 highly accurate; separately “outside my expertise / cannot judge”), with optional comments, and then complete the System Usability Scale (SUS), four usefulness questions and two open questions. Analysis: item- and scale-level content validity index in the expert group (surgeons; I-CVI, S-CVI/Ave, S-CVI/UA; Lynn 1986; Polit & Beck 2006), modified kappa (Polit, Beck & Owen 2007), other roles reported separately; SUS score and item-level SUS; reporting according to CHERRIES (Eysenbach 2004). No names, e-mail addresses or IP addresses are stored in the responses. English by default, Polish available.

## For the investigator

    npm install && bash tests/uruchom_wszystkie.sh     # build and full test suite
    python3 tools/make_codes.py 25                      # 25 new access codes → codes.csv (local only) + hashes in the page
    python3 tools/analiza_ankiety.py odpowiedzi/        # .json / .eml / .mbox → wyniki/ (CSV + raport.md); --wersja v1.1.0 = pilot

Technical documentation (Polish): [docs/TECHNICAL.md](docs/TECHNICAL.md) — section “SURGITOME-STUDY”. Deployment: [WDROZENIE.md](WDROZENIE.md).

## Licence

Code: MIT ([LICENSE](LICENSE)). 3D models, illustrations and texts: CC BY 4.0 ([LICENSE-CONTENT](LICENSE-CONTENT)).

---

## SURGITOME-STUDY — wersja badawcza (PL)

Wersja badawcza atlasu SURGITOME z wbudowaną ankietą ekspercką: ocena trafności anatomicznej 42 pozycji (40 operacji i 2 moduły dydaktyczne) oraz użyteczności (SUS). Zamrożona kopia — zmiany w wersji głównej nie są tu przenoszone poza świadomym przejściem na nowe wydanie atlasu (12.2026: v1.1.0 → v1.2.0; pilotaż na v1.1.0, 31 pozycji, analizowany osobno). Od 28.12.2026 przeglądarka bez WebGL pokazuje komunikat z zalecanymi przeglądarkami zamiast pustego ekranu ankiety; modele, teksty i ankieta bez zmian. Wejście z osobistego linku `?k=KOD` albo bez zaproszenia — adresem e-mail, który przeglądarka zamienia na pseudonimowy kod (sam adres nie jest wysyłany ani zapisywany). Adres: https://piotrspychalski.pl/surgitome/study/ (stare linki, także z kodem `?k=`, przekierowują). Wersja główna: https://piotrspychalski.pl/surgitome/. Dokumentacja: [docs/TECHNICAL.md](docs/TECHNICAL.md), wdrożenie: [WDROZENIE.md](WDROZENIE.md).
