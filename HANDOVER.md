# HANDOVER.md — przekazanie pracy

Data: **2026-12-19** · od: Claude Code · do: następny agent (Claude Code lub ChatGPT)
Zasady stałe: `CLAUDE.md`. Pełny stan: `PROJECT_STATUS.md`.

## W skrócie (30 sekund)
- Repo `mgdesigns121/portfolio` = **portfolio MG Designs** (EN, strony dla firm psich, Vercel) + **Mój Trening** (`/trening/`, prywatna PWA po polsku).
- Portfolio działa i jest kompletne w wersji 1 (3 realizacje, kontakt, OG, logo). Ostatnia zmiana: 2026-12-12.
- Mój Trening ma wszystkie zamówione funkcje do v7 (manekin 3D). Czeka na uwagi Magdy z telefonu.
- **Ceny usług MG Designs nie są ustalone.** Nie wpisuj żadnych cen.
- **Budżet na wydatki: 0.** Nic nie wysyłaj ani nie publikuj publicznie bez zgody.

## Dokładny następny krok
**Faza: „4 zdania” na portfolio (zadanie nr 1 w PROJECT_STATUS.md).**

1. Zapytaj Magdę o potwierdzenie (jedna wiadomość, trzy punkty):
   - Zdanie 1 (oznaczone w dokumencie jako domysł): *“Dog trainers, groomers and walkers who run the whole business from their phone and lose bookings because enquiries sit in Messenger for days.”* — zostawić, zawęzić (np. tylko groomerzy), czy zmienić?
   - Czy CTA ma brzmieć *“Message me and I'll take a free look at your current page.”* (darmowy przegląd strony = nowa obietnica, której dziś na stronie nie ma)?
   - Czy zdanie 3 (*“I'm a dog trainer myself. I built my own site and booking setup for Smart Bark Academy and use it every day.”*) może iść na stronę publicznie?
2. Po potwierdzeniu edytuj tylko `index.html`:
   - `<h1>` i `p.lead` w hero → zdania 1–2 (głos ciepły, en-GB, bez żargonu).
   - Dodaj zdanie 3 jako krótki akapit „why me” (hero lub nad „Recent work”).
   - Przyciski hero i nagłówek/akapit sekcji `#contact` → zdanie 4.
   - Zaktualizuj `<meta name="description">`, `og:description`, `claude:search`, jeśli treść się zmieni.
   - Nie ruszaj struktury, kolorów, zrzutów ani danych kontaktowych.
3. Sprawdź w Chromium (Playwright jest zainstalowany) przy 375 px i 1280 px, jasny i ciemny tryb; brak poziomego scrolla.
4. Commit na gałąź roboczą, push. Zaktualizuj PROJECT_STATUS.md (zadanie 1 → Zakończone, dziennik) i ten plik (nowy następny krok = zadanie 2: słowa klientów).

Jeśli Magda woli najpierw pracować nad aplikacją Mój Trening: zbierz jej uwagi z telefonu, popraw, **podbij `CACHE` w `trening/sw.js` do `trening-v8`**, przetestuj offline.

## Otwarte pytania do Magdy
1. Zdania 1, 3 i 4 dla stron firm psich (wyżej).
2. Ceny: Start / Strona + rezerwacje / Pełny pakiet / Opieka — w £ (UK) i zł (PL)? Ile godzin zajmuje pełny pakiet i jaka jest minimalna stawka godzinowa?
3. Czy pokazywać ceny „from £…” w portfolio?
4. Wyniki w liczbach i opinie (SBA: rezerwacje przez stronę, pobrania poradnika; GMDR: liczba adopcji) — czy są i czy można je pokazać?
5. Czy Vercel wdraża automatycznie z `main`? Czy Mój Trening ma być dostępny pod `/trening/` publicznie (obecnie tak, z `noindex`), czy przenieść go do osobnego repo?
6. Własna domena dla portfolio — tak/nie, limit kosztu?

## Pułapki
- Magda wgrywa pliki przez interfejs GitHuba do katalogu głównego — nie przenoś obrazów do podkatalogów.
- `trening/fig3d.js` to bundle (≈570 KB) — edytuj `trening/src/fig3d.src.js` i przebuduj (komenda w CLAUDE.md).
- Klucze `localStorage` `tr_*` przechowują realną historię treningów — bez migracji ich nie zmieniaj.
- Artefakt „Websites for dog businesses” to stara kopia portfolio — nie aktualizuj go równolegle ani nie twórz nowej kopii; źródłem jest `index.html`.
- Higgsfield i reklamy zużywają pieniądze — tylko po zgodzie z kwotą.

## Jak przekazać pracę dalej
- **Do ChatGPT:** Magda wkleja zawartość HANDOVER.md (+ ewentualnie PROJECT_STATUS.md). ChatGPT oddaje gotowe teksty/decyzje; Claude Code zapisuje je w repo i aktualizuje dokumentację.
- **Do Claude Code:** wystarczy otworzyć sesję w repo — CLAUDE.md ładuje się automatycznie.
- Każdy agent na koniec fazy: aktualizuje PROJECT_STATUS.md (Zakończone + Dziennik zmian) i przepisuje sekcje „Dokładny następny krok” oraz „Otwarte pytania” w tym pliku.
