# CLAUDE.md — instrukcje stałe dla agentów (Claude Code, ChatGPT)

Czytaj w tej kolejności: **CLAUDE.md** (zasady) → **PROJECT_STATUS.md** (stan) → **HANDOVER.md** (następny krok).
Po każdej zakończonej fazie zaktualizuj PROJECT_STATUS.md i HANDOVER.md (patrz „Protokół zmiany agenta” na dole).

## Właścicielka i projekt
- Magdalena (Magda / Maggie) Zając, marka **MG Designs**. Trenerka psów (Smart Bark Academy, Bolton UK), projektuje strony i automatyzacje dla małych firm z branży psiej.
- Repozytorium `mgdesigns121/portfolio` zawiera dwie niezależne rzeczy:
  1. **Portfolio** (`/index.html`) — strona „Websites for dog businesses”, po angielsku (en-GB), dla klientów w UK.
  2. **Mój Trening** (`/trening/`) — prywatna aplikacja PWA (po polsku) do prowadzenia treningu siłowego offline. Nie jest produktem na sprzedaż i nie jest linkowana z portfolio (`noindex`).

## Twarde zasady
1. **Nie duplikuj.** Zanim stworzysz stronę, artefakt, dokument, post, automatyzację lub zadanie cykliczne — sprawdź listę w PROJECT_STATUS.md („Istniejące produkty i publikacje”). Jeśli coś istnieje, edytuj to, nie twórz nowego.
2. **Zero wydatków bez wyraźnej zgody Magdy w bieżącej rozmowie.** Dotyczy m.in. kredytów Higgsfield, reklam (Google Ads, Meta), domen, płatnych planów, SMS-ów. Najpierw podaj koszt (np. `estimate_*_cost` / `balance`), potem pytaj.
3. **Nic nie wysyłaj i nie publikuj publicznie bez zgody:** maile (Gmail), wydarzenia w kalendarzu, posty, udostępnianie plików, zmiana widoczności artefaktów. Szkice są OK.
4. **Kontakt z firmami w Polsce:** żadnych maili/telefonów z ofertą bez wcześniejszej zgody odbiorcy (RODO + prawo komunikacji elektronicznej). Szczegóły w dokumencie „Portfolio – Magda”, zakładka „Oferta PL”.
5. **Git:** pracuj na gałęzi wskazanej w sesji (obecnie `claude/upbeat-knuth-9bghnp`). Nie twórz PR, jeśli Magda nie poprosi. Nie wpisuj identyfikatorów modeli do commitów ani plików.
6. **Nie wymyślaj faktów** (cen, liczb, wyników, opinii klientów). Brakujące dane oznaczaj `[do sprawdzenia]` i dopisz do pytań w HANDOVER.md.
7. Dane osobowe (e-mail, telefon) są już publiczne w portfolio — nie przenoś ich do innych usług bez zgody.

## Branding MG Designs (portfolio)
- **Głos:** codzienny, ciepły, „lokalna projektantka rozmawia z lokalnymi ludźmi od psów”. Brytyjski angielski (colour, organise, “faff”). Bez żargonu, bez nachalnej sprzedaży.
- **Kolory (CSS vars w `index.html`):** tło `#ffffff` / dark `#17110d`; tusz `#241a14`; złoto (golden retriever) `#e9a83c`; jasne złoto `#fbe7bf`; czerwień smyczy (akcent) `#c4361f`; „Live” zielony `#1f7a4a`. Logo MG: brąz/tusz + niebieski `#1487b8` (dark `#4cc3f0`).
- **Fonty:** Gabarito 600/800 (nagłówki), Nunito Sans 400–700 (tekst), z Google Fonts.
- **Motyw:** łapy psa, „dog-show bench” — każda strona to zgłoszenie z rozetką Live / Concept.
- **Logo:** inline SVG w `index.html` (nav) + `favicon.svg`.

## Wymagania jakościowe
- Phone-first; sprawdzaj szerokości 375 px, 768 px, 1280 px. Brak poziomego przewijania.
- Tryb jasny i ciemny (`light-dark()`), `prefers-reduced-motion`, widoczny `:focus-visible`, teksty alternatywne obrazów, kontrast WCAG AA.
- Bez frameworków i bez kroku budowania dla portfolio — jeden plik `index.html` + obrazy w katalogu głównym (Magda wgrywa pliki przez GitHub web, ścieżki muszą zostać płaskie).
- Każde twierdzenie na stronie musi być prawdziwe (projekty „Live” naprawdę działają, koncept oznaczony jako koncept).
- Teksty sprzedażowe: test „4 zdań” (dla kogo / co dostają / dlaczego uwierzyć / co zrobić) — patrz dokument „Cztery zdania”.

## Mój Trening — zasady techniczne
- Czysty JS, bez frameworka. Pliki: `app.js` (logika, widoki, hash-router), `data.js` (EXERCISES, TRAINER_PLAN), `figures.js` (ilustracje 2D SVG + pozy), `fig3d.js` (zbudowany bundle), `src/fig3d.src.js` (źródło manekina 3D), `sw.js`, `manifest.webmanifest`.
- **Po każdej zmianie plików aplikacji podbij `CACHE` w `trening/sw.js`** (obecnie `trening-v7`), inaczej telefony zostaną na starej wersji.
- `fig3d.js` NIE edytuj ręcznie. Przebudowa z `src/fig3d.src.js` przez esbuild z three.js r187 (format ESM, ładowany przez `import('./fig3d.js')`):
  `npm i three@0.187 esbuild && npx esbuild trening/src/fig3d.src.js --bundle --format=esm --minify --outfile=trening/fig3d.js` (w katalogu tymczasowym; nie commituj `node_modules`). Zachowaj nagłówek licencji three.js (MIT).
- Dane tylko lokalnie: `localStorage` (klucze `tr_*`, per osoba `tr_<id>_*`) i IndexedDB `tr_videos` (filmy `v`, zdjęcia `p`). Nie zmieniaj formatu kluczy bez migracji — Magda ma tam realną historię treningów.
- UI po polsku; ciężar przy hantlach podawany dla jednej hantli (`db: true`).

## Protokół zmiany agenta (ChatGPT ⇄ Claude Code)
Po zakończeniu każdej fazy:
1. PROJECT_STATUS.md — przenieś zadanie do „Zakończone”, dopisz wpis do „Dziennika zmian” (data, agent, co, commit).
2. HANDOVER.md — przepisz sekcję „Dokładny następny krok” i „Otwarte pytania”.
3. Commit + push na gałąź roboczą. ChatGPT nie ma dostępu do repo: Magda wkleja mu HANDOVER.md, a jego wynik wkleja z powrotem Claude Code’owi, który zapisuje zmiany w repo.
