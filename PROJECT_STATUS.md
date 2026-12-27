# PROJECT_STATUS.md — stan projektu

Ostatnia aktualizacja: **2026-12-20** · agent: Claude Code · gałąź: `claude/upbeat-knuth-9bghnp` (zsynchronizowana z `main` 2026-12-19; nowa strona jest w `main`)

## 1. Cel
**Portfolio MG Designs** — zdobyć pierwszych płacących klientów na strony www (i w dalszej kolejności rezerwacje/automatyzacje) wśród małych firm psich w UK: trenerów, groomerów, dog walkerów, sitterów, daycare, boardingu i schronisk. Strona ma pokazać realne realizacje i prowadzić do kontaktu (e-mail / WhatsApp).

**Mój Trening** — prywatna aplikacja offline na telefon z Androidem: plan od trenera (4 dni), instrukcje ćwiczeń, dziennik ciężarów, progres i sugestie kg, kilka osób na jednym telefonie.

## 2. Zatwierdzone decyzje
| Obszar | Decyzja |
|---|---|
| Marka strony | **SBA-K9 Business Hub** — ten sam biznes co SBA-K9, „wszystko dla dog business”. Styl czarno-czerwony, krzykliwy, problemy na pierwszym planie (2026-12-19). MG Designs zastąpione. |
| Rynek portfolio | UK, język en-GB; adresat: małe firmy psie. Polski rynek ma osobną ofertę (dokument „Oferta PL”), nie w tym repo. |
| Pozycjonowanie | „Jestem jedną z was” — trenerka psów, nie agencja. Dowód: własna strona i rezerwacje SBA. |
| Struktura strony | Hero (problem + 4 zdania) → taśma ostrzegawcza → 6 problemów (białe tło) → 6 rozwiązań powiązanych z problemami → Proof („built in a real dog business first” + 3 realizacje) → How it works (3 kroki) → czerwona sekcja kontaktu z darmowym przeglądem. |
| Realizacje | Smart Bark Academy (Live), Greater Manchester Dobermann Rescue (Live), Suds & Pups (Concept, z działającą rezerwacją). |
| Kontakt | maggiemgdesigns@gmail.com, tel./WhatsApp 07365 537514. Bez formularza. |
| Technologia | Statyczny HTML, bez buildu, płaskie ścieżki plików; hosting Vercel (`portfolio-7yt3.vercel.app`). |
| Podgląd linków | Open Graph + Twitter card z `thumb.png` 1200×630 (FB, WhatsApp). |
| Komunikat (4 zdania) | Zatwierdzone 2026-12-19: dla kogo = trenerzy, groomerzy, walkerzy, którym zapytania giną w Messengerze; obietnica = strona, która rezerwuje za Ciebie; dowód = „I'm a dog trainer myself… Smart Bark Academy”; CTA = darmowy przegląd obecnej strony. |
| Darmowy przegląd strony | Nowa oferta na stronie (zatwierdzona): klient wysyła link do strony/FB, Magda odpisuje, co by zmieniła. Bez ceny, bez zobowiązań. |
| Podział pracy | Claude Code = technika (strona, GitHub, Vercel, domeny, bezpieczeństwo, integracje, rezerwacje, automatyzacje, Mój Trening). MAGGIE AI (ChatGPT) = research, sprzedaż, marketing, branding, produkty cyfrowe, Etsy/Payhip, kampanie (2026-12-20; zastępuje wcześniejszy podział z Gemini). |
| Model biznesowy | SBA-K9 Digital = gotowe produkty cyfrowe i Business OS; SBA-K9 Business Hub = indywidualne strony, integracje, automatyzacje, docelowo opieka miesięczna. Amber Solvine Studio = osobna marka (MAGGIE AI). |
| Hero (2026-12-20) | Nagłówek bez zmian; podtytuł „You work with dogs. Your website should work for you.”; CTA „Get a free website review”. |
| Kalkulator no-show | cena × nieobecności/tydz. × tygodnie (domyślnie £55 × 1 × 52 = £2,860), „potential annual lost revenue”, z zastrzeżeniem, że to szacunek przychodu, nie zysk ani gwarantowana oszczędność. Działa w przeglądarce, nic nie zapisuje ani nie wysyła, zero kosztów. |
| Publikacja | Zmiany najpierw na gałęzi roboczej (podgląd), do `main` po akceptacji Magdy. |
| Adres strony | Bezpłatna subdomena `business.smartbarkacademy.com` (zamiast płatnej domeny), wskazuje na projekt w Vercel. Do czasu konfiguracji: portfolio-7yt3.vercel.app. |
| Ceny na stronie | **Nie pokazujemy cen** w portfolio, dopóki Magda ich nie ustali. |
| Trening | Bez serwera i kont; dane tylko w telefonie; PWA instalowalna; ekran nie gaśnie w trakcie treningu. |

## 3. Ceny (stan wiedzy)
- **Strony / pakiety MG Designs: NIEUSTALONE.** W „Oferta PL” są 4 pakiety z `[cena]`: Start (rezerwacje online), Strona + rezerwacje, Pełny pakiet, Opieka (mies.). Zasada wyceny pilotażu: cena pilotażu ≥ godziny × stawka minimalna; cena pełna = pilotaż × 2; zaliczka 50%; 2 rundy poprawek; koszty narzędzi płaci klient na swoim koncie.
- Pilotaż: jedna firma za −50% w zamian za opinię i zgodę na portfolio — **jeszcze nie ogłoszony**.
- Odniesienie z SBA (nie dotyczy MG Designs): ocena behawioralna £75.

## 4. Zakończone
**Portfolio**
- [x] Strona portfolio (EN) z 3 realizacjami, sekcjami usług i kontaktem — `9d5d29d`
- [x] Zrzuty ekranu realizacji (`smartbark.jpg`, `gmdr.jpg`, `suds.jpg`) i `thumb.png`
- [x] Tagi Open Graph / WhatsApp — `28025fe`
- [x] Logo MG Designs w nagłówku, favicon i stopka — `17d8043`
- [x] Tryb ciemny, dostępność, reduced motion
- [x] **Opublikowane 2026-12-20 (w `main`, zaakceptowane przez Magdę):** podtytuł hero, CTA „Get a free website review”, 6 problemów wg researchu MAGGIE AI (m.in. późne płatności, rozproszone dane klientów), 6 dopasowanych rozwiązań, kalkulator no-show — 2026-12-20
- [x] Audyt bezpieczeństwa (wyniki w HANDOVER.md) + `.vercelignore` dla plików .md — 2026-12-20
- [x] Strona działa na https://business.smartbarkacademy.com (CNAME w Hostingerze → Vercel), og:url/og:image podmienione — 2026-12-20
- [x] Przebudowa na SBA-K9 Business Hub: czarno-czerwony styl, problemy → rozwiązania → dowód, nowy favicon i obraz OG — 2026-12-19
- [x] „4 zdania” w hero, meta opisach i sekcji kontaktu + CTA „Get a free look at your site” — 2026-12-19

**Mój Trening** (2026-12-14 … 12-15)
- [x] PWA offline: plan trenera 4 dni, dziennik, progres, sugestie kg (e1RM Epleya), timer przerwy — `2a3fa9f`
- [x] Wake Lock + skróty Androida do dni 1–4 — `15ab8c6`
- [x] Ilustracje ćwiczeń, serie × powtórzenia, profil ciała z pomiarami — `9b65def`
- [x] Wiele osób na jednym telefonie — `b290774`
- [x] Edytor własnego planu, własne ćwiczenia, +10 ćwiczeń w bibliotece (32 łącznie) — `020eb4c`
- [x] Film YouTube przy ćwiczeniu + udostępnianie z YouTube (share target) — `81855d7`
- [x] Animowany manekin 3D z podświetlonymi mięśniami (three.js) — `6d7cbe0`

**Dokumentacja**
- [x] Pakiet przekazania: CLAUDE.md, PROJECT_STATUS.md, HANDOVER.md — 2026-12-19

## 5. Do zrobienia (kolejność wg „Cztery zdania → Kolejność pracy”)
0. [ ] **Do przeglądu (gałąź `claude/free-check`):** darmowy test `free-check.html` + funkcja `api/check.js` (Vercel → Brevo → e-mail na contact@smartbarkacademy.com). Teksty zatwierdzone przez Magdę 2026-12-27. Wymaga zmiennych w Vercel: `BREVO_API_KEY`, `CHECK_FROM`, `CHECK_TO` (wartości nigdy w repo). Prawdziwa wysyłka jeszcze niesprawdzona. Do `main` dopiero po akceptacji.
1. [ ] **Do przeglądu (gałąź robocza):** sekcja „See it work” z 3 interaktywnymi demo automatyzacji (auto-odpowiedź 22:14, rezerwacja z zaliczką, przypomnienie) w ramkach telefonów, ikony SVG przy 6 problemach, link „See it work” w menu. Przykładowa firma = koncept Suds & Pups, ceny oznaczone jako przykładowe, nic nie jest wysyłane ani płacone.
1a. [ ] Prawdziwe zdjęcia (psy/praca SBA) — od Magdy, ze zgodą właścicieli psów (formularz Media Release).
1b. [ ] **Magda: zabezpieczenia z audytu** (repo prywatne, ochrona starych wdrożeń Vercel) — HANDOVER.md.
1c. [ ] Prawdziwe cytaty klientów — teraz zadanie MAGGIE AI.
2. [ ] Ustalić ceny 3 pakietów + opieki (decyzja Magdy) i zdecydować, czy pokazać „from £…” na stronie.
3. [ ] Dodać wyniki w liczbach i opinię klienta (SBA / GMDR) — tylko prawdziwe dane od Magdy.
4. [ ] Ogłoszenie pilotażu −50% (najpierw ceny).
5. [ ] Mój Trening: test na telefonie po wersji `trening-v7` (manekin 3D — wydajność, bateria); poprawki wg uwag Magdy. Brak zgłoszonych błędów.
6. [ ] **Lejek sprzedażowy Business Hub — robi MAGGIE AI.** Po otrzymaniu wyników: dodać na stronę element lejka (np. darmowy materiał + zapis), bez nowych płatnych narzędzi.
7. [ ] Mój Trening (opcjonalnie): eksport/import kopii danych do pliku — zabezpieczenie historii przy zmianie telefonu.

## 6. Pliki i wersje
| Ścieżka | Rola | Wersja / ostatni commit |
|---|---|---|
| `index.html` | Portfolio (cały CSS + JS inline; dane projektów w tablicy `P`, karty usług w `G`) | 2026-12-19 (SBA-K9 Business Hub) |
| `favicon.svg` | Favicon „K9” czerwony | 2026-12-19 |
| `thumb.png` | Obraz OG 1200×630 (zrzut nowego hero) | 2026-12-19 |
| `smartbark.jpg`, `gmdr.jpg`, `suds.jpg` | Zrzuty realizacji | `2c6ed11` |
| `sba-*.jpg` (12 plików) | Prawdziwe zdjęcia SBA-K9: `sba-hero-dobermann` (hero), `sba-magda-malinois` (Proof), 10 w galerii. Bez EXIF/GPS. Psy klientów tylko za zgodą właścicieli | `6c9584c` (w `main`) |
| `trening/index.html` | Szkielet PWA | `9b65def` |
| `trening/app.js` | Logika i widoki | `6d7cbe0` |
| `trening/data.js` | 32 ćwiczenia + TRAINER_PLAN (d1–d4) | `020eb4c` |
| `trening/figures.js` | Ilustracje 2D i pozy | `020eb4c` |
| `trening/src/fig3d.src.js` | Źródło manekina 3D | `6d7cbe0` |
| `trening/fig3d.js` | Bundle esbuild + three.js r187 — nie edytować ręcznie | `6d7cbe0` |
| `trening/sw.js` | Service worker, `CACHE = 'trening-v7'` | `6d7cbe0` |
| `trening/manifest.webmanifest` | Manifest, skróty, share_target | `81855d7` |
| `trening/style.css`, `trening/icons/*` | Style, ikony | `6d7cbe0` / `2a3fa9f` |
| `CLAUDE.md`, `PROJECT_STATUS.md`, `HANDOVER.md` | Dokumentacja przekazania | 2026-12-19 |

## 7. Istniejące produkty i publikacje (NIE duplikować)
**Inne gałęzie w tym repo (nie ruszać, inne projekty):** `claude/clever-hopper-830uv1` — kolorowanka KDP „Cozy Bakery Friends” (17.12.2026, produkt cyfrowy → domena MAGGIE AI); `claude/adoring-wright-lbdwzw` — bez własnych zmian.

**W repo / online**
- SBA-K9 Business Hub: **https://business.smartbarkacademy.com** (Vercel, projekt portfolio-7yt3; stary adres https://portfolio-7yt3.vercel.app/ też działa) (Mój Trening pod `/trening/`, jeśli Vercel wdraża `main` — do potwierdzenia).
- Strony klientów (poza tym repo): smartbarkacademy.com (HTML/CSS, Hostinger), gmdobermannrescue.org.uk (WordPress, 20i).

**Artefakty Claude (konto Magdy)**
- „Websites for dog businesses” — publiczny, wcześniejsza wersja portfolio (źródłem prawdy jest teraz `index.html` w repo).
- „Suds & Pups · Mobile Dog Grooming” — publiczny koncept, linkowany z portfolio: https://claude.ai/artifact/KqV2RouEwFUCipR8mbUDzu
- „Cztery zdania – wszystkie projekty” (dokument) — komunikaty i kolejność pracy dla wszystkich marek.
- „Portfolio – Magda | Usługi cyfrowe i szkolenie psów” (dokument, zakładki: opis + „Oferta PL” z pakietami, pilotażem, listą 10 firm do audytu i zasadami RODO).
- „Strony dla kobiet w biznesie”, „Smart Bark Academy”, „Mój notatnik” — strony prywatne.
- Inne (niezwiązane z tym repo): raporty behawioralne, CV, materiały kursów SBA, kosztorys i grafiki kursu pierwszej pomocy psa (16.01.2027), oferty Dobermanproject Center, research hoteli dla zwierząt, naklejki na vana SBA, ulotka SBA.

**Automatyzacje**
- W tym repo: **brak** (żadnych GitHub Actions, cronów, webhooków). Vercel wdraża stronę z GitHuba (konfiguracja po stronie Vercel, nie w repo).
- W firmie SBA (poza repo, tylko do wiedzy): YouCanBook.me + Stripe (rezerwacje), Brevo (lejek z poradnikiem PDF), Bitly, Google Ads (lokalna kampania 20 mil), agent AI do postów (Claude Code), Payhip (produkty cyfrowe), Higgsfield/CapCut (awatar kursu). Nie twórz ich odpowiedników bez prośby.
- Zadania zaplanowane Claude: brak utworzonych w ramach tego projektu.

## 8. Integracje dostępne w sesjach Claude
GitHub (`mgdesigns121/portfolio`), Canva, Gmail, Google Calendar, Google Drive, Higgsfield AI (płatne kredyty!), Claude Artifacts / Docs. Użycie — patrz zgody poniżej.

## 9. Zgody i ograniczenia finansowe
| Co | Status |
|---|---|
| Edycja plików w repo, commit i push na gałąź roboczą | ✅ dozwolone |
| Pull request / merge do `main` | ❌ tylko na wyraźną prośbę |
| Szkice (maile, dokumenty, prywatne artefakty) | ✅ dozwolone |
| Wysyłka maili, publikacja postów, udostępnianie, kalendarz | ❌ każdorazowa zgoda |
| Jakikolwiek wydatek (Higgsfield, reklamy, domena, hosting płatny, SMS) | ❌ **budżet 0 zł / £0** bez zgody w bieżącej rozmowie |
| Kontakt „na zimno” z firmami w PL | ❌ zakazany (RODO/PKE) — tylko po zgodzie odbiorcy |
| Wpisywanie cen, liczb, opinii | ❌ tylko dane potwierdzone przez Magdę |

Jeśli Magda udzieli zgody na wydatek, zapisz tu: data, na co, limit kwotowy.

## 10. Dziennik zmian
| Data | Agent | Zmiana | Commit |
|---|---|---|---|
| 2026-12-11 | Magda + Claude | Portfolio, zrzuty, OG | `9d5d29d`…`28025fe` |
| 2026-12-12 | Magda + Claude | Logo MG Designs | `17d8043` |
| 2026-12-14 | Claude Code | Mój Trening v1–v6 | `2a3fa9f`…`81855d7` |
| 2026-12-15 | Claude Code | Manekin 3D (v7) | `6d7cbe0` |
| 2026-12-19 | Claude Code | Pakiet przekazania (CLAUDE/STATUS/HANDOVER) | `d1ee04d` |
| 2026-12-19 | Claude Code | Portfolio: „4 zdania” + darmowy przegląd strony | `db1b637` |
| 2026-12-19 | Claude Code | Rebranding na SBA-K9 Business Hub (czarno-czerwony, problem-first) | `9a76b0e` |
| 2026-12-19 | Claude Code | Plan subdomeny + przeniesienie wszystkiego do `main` (za zgodą Magdy) | `efcdfb3`, `82613ee` |
| 2026-12-20 | Claude Code | Subdomena działa; og:url/og:image na business.smartbarkacademy.com | `ca0850c`…`6bfe46c` |
| 2026-12-20 | Claude Code | Aktualizacja wg MAGGIE AI: podtytuł, CTA, 6 problemów, kalkulator no-show, audyt bezpieczeństwa (tylko gałąź robocza) | `e7927d2` |
| 2026-12-20 | Claude Code | Publikacja zmian z `e7927d2` do `main` po akceptacji Magdy | `bcdce41` |
| 2026-12-20 | Claude Code | Demo automatyzacji „See it work” + ikony problemów (do przeglądu, gałąź robocza) | `54c703f` |
| 2026-12-20 | Claude Code | 12 prawdziwych zdjęć: hero, Proof, galeria „Real dogs. Real training.” (zgody właścicieli potwierdzone przez Magdę) | `6c9584c` |
| 2026-12-20 | Claude Code | Publikacja demo + zdjęć do `main` po akceptacji Magdy | `6c9584c` |
| 2026-12-27 | Claude Code | Darmowy test „free check” (do przeglądu, gałąź `claude/free-check`) | – |
