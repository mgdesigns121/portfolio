# CLAUDE.md — instrukcje stałe dla agentów (Claude Code, MAGGIE AI / ChatGPT)

Czytaj w tej kolejności: **CLAUDE.md** (zasady) → **PROJECT_STATUS.md** (stan) → **HANDOVER.md** (następny krok).
Po każdej zakończonej fazie zaktualizuj PROJECT_STATUS.md i HANDOVER.md (patrz „Protokół zmiany agenta” na dole).

## Zmiana z 2026-12-30: strona sprzedażowa jest gdzie indziej
- Marka oferty dla dog business to teraz **XinAutomate K9** (by Smart Bark Academy). Jej strona działa na **https://xinautomate.smartbarkacademy.com** (Netlify, projekt `xinautomatek9`), a źródło jest w osobnym, prywatnym repozytorium. Nie odtwarzaj jej tutaj.
- `vercel.json` przekierowuje `/` i `/index.html` na nowy adres (tymczasowo, bez `permanent`). `index.html` i zdjęcia zostają w repo jako stara wersja; opis „SBA-K9 Business Hub” poniżej dotyczy tej starej wersji.
- **`/trening/` zostaje na Vercelu pod dotychczasowym adresem.** Dane treningów są przypisane do adresu strony, więc nie przekierowuj tej ścieżki i nie odpinaj domeny `business.smartbarkacademy.com` od Vercela.

## Właścicielka i projekt
- Magdalena (Magda / Maggie) Zając, marka **SBA-K9** (dawniej też MG Designs). Trenerka psów (Smart Bark Academy, Bolton UK), projektuje strony i automatyzacje dla małych firm z branży psiej.
- Repozytorium `mgdesigns121/portfolio` zawiera dwie niezależne rzeczy:
  1. **SBA-K9 Business Hub** (`/index.html`, dawniej portfolio MG Designs) — strona sprzedająca rozwiązania dla dog business, po angielsku (en-GB), dla klientów w UK.
  2. **Mój Trening** (`/trening/`) — prywatna aplikacja PWA (po polsku) do prowadzenia treningu siłowego offline. Nie jest produktem na sprzedaż i nie jest linkowana z portfolio (`noindex`).

## Podział pracy (decyzja Magdy 2026-12-20)
- **Claude Code:** rozwój techniczny Business Hub; GitHub, Vercel, domeny i bezpieczeństwo; integracje, systemy rezerwacji, automatyzacje; aplikacja Mój Trening.
- **MAGGIE AI (ChatGPT):** research rynku i klientów; strategia sprzedaży, marketing, branding; produkty cyfrowe; sprzedaż Etsy i Payhip; materiały reklamowe i kampanie organiczne.
- **Model biznesowy:** SBA-K9 Digital sprzedaje gotowe produkty cyfrowe i Business OS. SBA-K9 Business Hub oferuje indywidualne strony, integracje, automatyzacje i docelowo miesięczną opiekę techniczną. Oba kierunki wspierają się nawzajem. Amber Solvine Studio to odrębna marka prowadzona przez MAGGIE AI — nie mieszać jej z SBA-K9.
- Research MAGGIE AI to badanie jakościowe, nie statystyki rynku i nie opinie klientów SBA-K9 — nie przedstawiaj go tak na stronie.

## Twarde zasady
1. **Nie duplikuj.** Zanim stworzysz stronę, artefakt, dokument, post, automatyzację lub zadanie cykliczne — sprawdź listę w PROJECT_STATUS.md („Istniejące produkty i publikacje”). Jeśli coś istnieje, edytuj to, nie twórz nowego.
2. **Zero wydatków bez wyraźnej zgody Magdy w bieżącej rozmowie.** Dotyczy m.in. kredytów Higgsfield, reklam (Google Ads, Meta), domen, płatnych planów, SMS-ów. Najpierw podaj koszt (np. `estimate_*_cost` / `balance`), potem pytaj.
3. **Nic nie wysyłaj i nie publikuj publicznie bez zgody:** maile (Gmail), wydarzenia w kalendarzu, posty, udostępnianie plików, zmiana widoczności artefaktów. Szkice są OK.
4. **Kontakt z firmami w Polsce:** żadnych maili/telefonów z ofertą bez wcześniejszej zgody odbiorcy (RODO + prawo komunikacji elektronicznej). Szczegóły w dokumencie „Portfolio – Magda”, zakładka „Oferta PL”.
5. **Git i publikacja:** pracuj na gałęzi wskazanej w sesji (obecnie `claude/upbeat-knuth-9bghnp`). **Zmiany na stronie najpierw do przeglądu** (podgląd Vercel z gałęzi roboczej); do `main` (= żywa strona) dopiero po akceptacji Magdy. Nie twórz PR, jeśli Magda nie poprosi. Repozytorium jest **publiczne** — nie zapisuj w nim danych klientów, haseł ani niczego, czego nie można pokazać światu. Nie wpisuj identyfikatorów modeli do commitów ani plików.
6. **Nie wymyślaj faktów** (cen, liczb, wyników, opinii klientów). Brakujące dane oznaczaj `[do sprawdzenia]` i dopisz do pytań w HANDOVER.md.
7. Dane osobowe (e-mail, telefon) są już publiczne w portfolio — nie przenoś ich do innych usług bez zgody.

## Branding: SBA-K9 Business Hub (decyzja 2026-12-19)
- Strona to **SBA-K9 Business Hub** — dział SBA-K9 (Smart Bark Academy), który sprzedaje rozwiązania dla dog business: strony, rezerwacje online z płatnościami, przypomnienia, automatyczne odpowiedzi, lokalne Google, lejki mailowe i posty AI. To ten sam biznes co SBA-K9, nie osobna marka. Nazwa MG Designs zniknęła ze strony (zostaje tylko w adresie e-mail).
- **Styl:** czarno-czerwony, krzykliwy, „znak ostrzegawczy”. Najpierw problemy klienta (wielkie numerowane 01–06), potem rozwiązania („Fixes: Problem 0X”), potem dowód.
- **Głos:** bezpośredni, głośny, słowami klienta, brytyjski angielski. Bez korpo-żargonu.
- **Kolory:** czarny `#0b0b0b`, prawie czarny `#161616`, linie `#2a2a2a`, czerwony `#e10600` (tekst na czarnym `#ff3b30`), biały `#ffffff`, szary `#b4b4b4`, „Live” zielony `#3ddc84`. Sekcja problemów na białym tle dla kontrastu; pasek w biało-czerwone ukośne pasy (taśma ostrzegawcza).
- **Fonty:** Anton (nagłówki, WIELKIE LITERY), Inter 400/600/800 (tekst), z Google Fonts.
- **Logo:** czerwony prostokąt z białym „SBA-K9” + „Business Hub” małymi literami; favicon czerwony kwadrat „K9”.
- Strona jest celowo tylko ciemna (`color-scheme: dark`), bez trybu jasnego.
- Uwaga: w Canvie projekty SBA-K9 są zielone (baner, miniatury). Czarno-czerwony styl strony to decyzja Magdy z 2026-12-19; jeśli przyniesie gotowy wzór, dopasuj odcienie do niego.

## Wymagania jakościowe
- Phone-first; sprawdzaj szerokości 375 px, 768 px, 1280 px. Brak poziomego przewijania.
- `prefers-reduced-motion`, widoczny `:focus-visible`, teksty alternatywne obrazów, kontrast WCAG AA.
- Bez frameworków i bez kroku budowania dla portfolio — jeden plik `index.html` + obrazy w katalogu głównym (Magda wgrywa pliki przez GitHub web, ścieżki muszą zostać płaskie).
- Każde twierdzenie na stronie musi być prawdziwe (projekty „Live” naprawdę działają, koncept oznaczony jako koncept).
- Teksty sprzedażowe: test „4 zdań” (dla kogo / co dostają / dlaczego uwierzyć / co zrobić) — patrz dokument „Cztery zdania”.
- Budujemy w Claude Code (statyczny HTML). Gemini ani motyw WordPress (Astra) nie są podpięte do tego repo; zmiana technologii tylko po decyzji Magdy.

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
