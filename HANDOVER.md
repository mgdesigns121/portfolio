# HANDOVER.md — przekazanie pracy

Data: **2026-12-20** · od: Claude Code · do: następny agent (Claude Code lub ChatGPT)
Zasady stałe: `CLAUDE.md`. Pełny stan: `PROJECT_STATUS.md`.

## W skrócie (30 sekund)
- Repo `mgdesigns121/portfolio` = **SBA-K9 Business Hub** (EN, czarno-czerwona strona sprzedająca rozwiązania dla dog business, Vercel) + **Mój Trening** (`/trening/`, prywatna PWA po polsku).
- 2026-12-19: strona przebudowana z MG Designs na SBA-K9 Business Hub (czarno-czerwony, krzykliwy styl, 6 problemów → 6 rozwiązań → dowód, CTA darmowy przegląd). W `main` od 2026-12-19.
- Mój Trening ma wszystkie zamówione funkcje do v7 (manekin 3D). Czeka na uwagi Magdy z telefonu.
- **Ceny usług MG Designs nie są ustalone.** Nie wpisuj żadnych cen.
- **Budżet na wydatki: 0.** Nic nie wysyłaj ani nie publikuj publicznie bez zgody.

## Podział pracy (decyzja Magdy 2026-12-20)
- **Claude Code (ta sesja):** strona SBA-K9 Business Hub — teksty, słowa klientów, zmiany w repo, publikacja.
- **Gemini:** lejki sprzedażowe dla SBA-K9 Business Hub (darmowy materiał → lista mailowa → oferta / darmowy przegląd strony). Wyniki Gemini Magda wkleja tutaj; Claude Code wdraża tylko to, co dotyczy strony.
- Uwaga: istnieje już lejek SBA (poradnik PDF + Brevo) dla właścicieli psów — to inny odbiorca. Lejek Business Hub ma być osobny, dla firm psich, ale może użyć tych samych narzędzi (Brevo) bez zakładania nowych płatnych kont.

## Wynik researchu słów klientów (2026-12-20)
- Reddit i fora (petforums, champdogs, horseandhound, ukclimbing) są zablokowane w środowisku Claude Code: brak dosłownych cytatów.
- Tematy z wyszukiwania (głównie strony dostawców oprogramowania, więc to ich wersja zdarzeń): powrót o 22:00 do setek wiadomości na WhatsAppie (tuftapp.com); admin i faktury wieczorami (pawloop.co.uk, tregovia.com, flawlesspaws.co.uk); wolna odpowiedź = utracony klient (singlefoundercompany.com); „how much?” i cisza (petforums.co.uk); no-show przy £55 za strzyżenie, raz w tygodniu = £2 860 rocznie (wyliczenie tuftapp.com); ok. 90% nowych klientów z internetu wg jednej właścicielki (beyourown.org).
- Propozycje nowych tekstów hero i 6 problemów są w czacie z 2026-12-20 i czekają na akceptację Magdy.
- Prawdziwe cytaty: Magda albo Gemini (który ma dostęp do Reddita) mogą je zebrać i wkleić tutaj.
- Pliki .md i trening/src są wyłączone z publicznej strony przez `.vercelignore` (2026-12-20).

## Dokładny następny krok
**Faza: słowa klientów (zadanie nr 1 w PROJECT_STATUS.md).** Poprzednie fazy (4 zdania, rebranding na SBA-K9 Business Hub) zakończone 2026-12-19.

Cel: zastąpić w hero i sekcji „What you get” słowa Magdy prawdziwymi słowami właścicieli firm psich w UK, tak żeby czytelnik pomyślał „to o mnie”.

1. Zbierz 15–25 cytatów (bez danych osobowych, tylko treść + źródło) o tym, co frustruje trenerów, groomerów i walkerów w obsłudze klientów: zapytania w Messengerze/WhatsAppie, no-show, odpisywanie wieczorami, brak strony, ręczne rezerwacje. Źródła: Reddit (r/doggrooming, r/Dogtraining, r/smallbusinessuk), recenzje 1–2★ narzędzi rezerwacyjnych dla groomerów (np. na Trustpilot/Capterra), publiczne wątki w grupach. Na tym etapie tylko czytamy, nic nie publikujemy ani nie kontaktujemy nikogo.
2. Zapisz cytaty jako prywatny szkic (np. sekcja w dokumencie „Cztery zdania – wszystkie projekty”; nie twórz nowego dokumentu, jeśli ten wystarczy) i pogrupuj w 3–5 tematów.
3. Zaproponuj Magdzie poprawione zdanie 1 i 2 oraz nagłówki kart „What you get” ułożone z tych słów. Wdrażaj w `index.html` dopiero po jej akceptacji.
4. Test z dokumentu: osoba spoza branży po przeczytaniu mówi, dla kogo to jest i co ma zrobić.
5. Po zakończeniu: aktualizacja PROJECT_STATUS.md i tego pliku, commit + push.

Robi to Claude Code (decyzja 2026-12-20); Gemini w tym czasie pracuje nad lejkami.

Jeśli Magda woli najpierw pracować nad aplikacją Mój Trening: zbierz jej uwagi z telefonu, popraw, **podbij `CACHE` w `trening/sw.js` do `trening-v8`**, przetestuj offline.

## Otwarte pytania do Magdy
0. Czy masz gotowy czarno-czerwony wzór SBA-K9 (Canva/plik)? W Canvie znalazłam tylko zielone projekty SBA-K9. Jeśli tak, dopasuję odcienie.
0b. Adres e-mail na stronie to nadal maggiemgdesigns@gmail.com — zmienić na adres SBA (np. contact@smartbarkacademy.com)?
1. Ceny: Start / Strona + rezerwacje / Pełny pakiet / Opieka — w £ (UK) i zł (PL)? Ile godzin zajmuje pełny pakiet i jaka jest minimalna stawka godzinowa?
2. Czy pokazywać ceny „from £…” w portfolio?
3. Wyniki w liczbach i opinie (SBA: rezerwacje przez stronę, pobrania poradnika; GMDR: liczba adopcji) — czy są i czy można je pokazać?
4. Czy Vercel wdraża automatycznie z `main`? Kiedy połączyć gałąź roboczą z `main` (zmiany „4 zdań” są na razie tylko na gałęzi, więc nie są jeszcze na żywej stronie)?
5. Czy Mój Trening ma być dostępny pod `/trening/` publicznie (obecnie tak, z `noindex`), czy przenieść go do osobnego repo?
7. Ile czasu na tydzień możesz dać na darmowe przeglądy stron (żeby oferta nie zjadła Ci tygodnia)?

## Subdomena business.smartbarkacademy.com — ✅ DZIAŁA (2026-12-20)
Poniżej zapis, jak to zrobiono (CNAME `business` → `5fb52e3d0e870185.vercel-dns-017.com`).
1. ✅ Nowa strona jest w `main` (2026-12-19).
2. Vercel → projekt `portfolio-7yt3` → Settings → Domains → Add → `business.smartbarkacademy.com`. Vercel pokaże rekord CNAME do wpisania.
3. Hostinger → Domeny → smartbarkacademy.com → DNS / Nameservers → Dodaj rekord: typ **CNAME**, nazwa **business**, cel = dokładnie to, co pokazał Vercel (zwykle `cname.vercel-dns.com`), TTL domyślny. **Nie ruszaj** rekordów `@` i `www` — na nich działa strona SBA.
4. Poczekaj (od kilku minut do kilku godzin), aż Vercel pokaże „Valid Configuration”; certyfikat HTTPS włączy się sam.
5. Agent: podmienia `og:url` i `og:image` w `index.html` na `https://business.smartbarkacademy.com/`, commit, aktualizacja dokumentacji. Opcjonalnie link „For dog businesses” na smartbarkacademy.com (osobna strona, poza tym repo).

## Pułapki
- Magda wgrywa pliki przez interfejs GitHuba do katalogu głównego — nie przenoś obrazów do podkatalogów.
- `trening/fig3d.js` to bundle (≈570 KB) — edytuj `trening/src/fig3d.src.js` i przebuduj (komenda w CLAUDE.md).
- Klucze `localStorage` `tr_*` przechowują realną historię treningów — bez migracji ich nie zmieniaj.
- Artefakt „Websites for dog businesses” to stara kopia portfolio (styl złoty, MG Designs) — nie aktualizuj go równolegle ani nie twórz nowej kopii; źródłem jest `index.html`.
- Higgsfield i reklamy zużywają pieniądze — tylko po zgodzie z kwotą.

## Jak przekazać pracę dalej
- **Do ChatGPT:** Magda wkleja zawartość HANDOVER.md (+ ewentualnie PROJECT_STATUS.md). ChatGPT oddaje gotowe teksty/decyzje; Claude Code zapisuje je w repo i aktualizuje dokumentację.
- **Do Claude Code:** wystarczy otworzyć sesję w repo — CLAUDE.md ładuje się automatycznie.
- Każdy agent na koniec fazy: aktualizuje PROJECT_STATUS.md (Zakończone + Dziennik zmian) i przepisuje sekcje „Dokładny następny krok” oraz „Otwarte pytania” w tym pliku.
