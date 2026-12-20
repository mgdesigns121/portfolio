# HANDOVER.md — przekazanie pracy

Data: **2026-12-20** · od: Claude Code · do: następny agent (Claude Code lub MAGGIE AI / ChatGPT)
Zasady stałe: `CLAUDE.md`. Pełny stan: `PROJECT_STATUS.md`.

## W skrócie (30 sekund)
- Repo `mgdesigns121/portfolio` (**publiczne**) = **SBA-K9 Business Hub** (EN, czarno-czerwona strona dla dog business, Vercel, https://business.smartbarkacademy.com) + **Mój Trening** (`/trening/`, prywatna PWA po polsku).
- Żywa strona (`main`) = wersja z 2026-12-19/20 (rebranding, subdomena).
- **Opublikowane 2026-12-20** (zaakceptowane przez Magdę): podtytuł hero, CTA „Get a free website review”, 6 problemów wg researchu MAGGIE AI, 6 dopasowanych rozwiązań, kalkulator no-show.
- Ceny usług nieustalone — nie wpisywać. Budżet 0. Nic publicznego bez zgody.

## Podział pracy (od 2026-12-20)
- **Claude Code:** technika — strona, GitHub, Vercel, domeny, bezpieczeństwo, integracje, rezerwacje, automatyzacje, Mój Trening.
- **MAGGIE AI (ChatGPT):** research, sprzedaż, marketing, branding, produkty cyfrowe (SBA-K9 Digital, Business OS), Etsy i Payhip, kampanie organiczne, lejki. Amber Solvine Studio = osobna marka MAGGIE AI.
- Wcześniejszy podział z Gemini (lejki) jest nieaktualny — lejki robi MAGGIE AI.

## Dokładny następny krok
**Faza: grafiki i demo automatyzacji — gotowe do przeglądu na gałęzi roboczej (NIE w `main`).**
- `54c703f`: sekcja `#demo` „See it work” (3 interaktywne telefony: auto-odpowiedź o 22:14, rezerwacja z zaliczką, przypomnienie) + ikony SVG przy problemach 01–06.
- Zdjęcia Magdy (12 sztuk, 2026-12-20): bez EXIF/GPS, zmniejszone do 1200–1400 px, JPG q78, płaskie ścieżki `sba-*.jpg`. Hero: `sba-hero-dobermann.jpg` (dwie kolumny na komputerze, pod tekstem na telefonie). Proof: `sba-magda-malinois.jpg` obok akapitu o SBA-K9. Galeria „Real dogs. Real training.” (10 zdjęć, 5/3/2 kolumny) na końcu sekcji Proof.
1. Magda przegląda podgląd Vercel gałęzi i **potwierdza zgodę właścicieli psów** na zdjęciach (zwłaszcza szczenięta: rottweiler, owczarek, corgi, westie, rottweiler w skrzyni oraz Malinois). Psy bez zgody — usuwamy z galerii przed publikacją.
2. Magda pisze „publikuj” → Claude Code przenosi do `main` (fast-forward) i aktualizuje dokumentację.
3. Później (integracje, do decyzji Magdy): prawdziwa automatyczna odpowiedź (Messenger instant reply / WhatsApp Business away message — bezpłatne) i prawdziwy link do rezerwacji SBA zamiast demo. Grafiki AI (Canva/Higgsfield) tylko po zgodzie na koszt.

## Audyt bezpieczeństwa (2026-12-20)
Potwierdzone przez MAGGIE AI: HANDOVER.md i CLAUDE.md dają 404 na business.smartbarkacademy.com (działa `.vercelignore`). Claude Code nie ma dostępu sieciowego do subdomeny ani do panelu Vercel.

Znalezione problemy i rozwiązania:
1. **Repozytorium GitHub jest PUBLICZNE** — każdy może przeczytać CLAUDE.md, PROJECT_STATUS.md, HANDOVER.md (zgody, plany biznesowe, plany cenowe, podział pracy) i całą historię zmian. **Rozwiązanie (robi Magda, bezpłatne):** GitHub → mgdesigns121/portfolio → Settings → General → Danger Zone → Change visibility → Private. Vercel Hobby obsługuje prywatne repo z konta osobistego; po zmianie sprawdź, czy kolejne wdrożenie przeszło. Uwaga: co już było publiczne, mogło zostać skopiowane — nie ma tam haseł ani danych klientów (sprawdzone), więc ryzyko jest biznesowe, nie techniczne.
2. **Starsze wdrożenia Vercel** (sprzed `.vercelignore`) mają własne adresy `*.vercel.app` i nadal mogą serwować pliki .md. **Rozwiązanie:** Vercel → Settings → Deployment Protection → włącz „Vercel Authentication” dla „Standard Protection” (chroni wszystko poza domenami produkcyjnymi; dostępne w Hobby). Alternatywnie usuń stare wdrożenia w zakładce Deployments.
3. **Brak sekretów w historii** — przeszukano wszystkie gałęzie (api key, token, password, secret, klucze Stripe): nic nie znaleziono.
4. **Mój Trening jest publiczny** pod `/trening/` (z `noindex`). Dane treningowe są tylko w telefonie, więc nic nie wycieka; to kwestia wizerunku (prywatna aplikacja na domenie firmowej). Do decyzji Magdy: zostawić, czy przenieść do osobnego projektu.
5. **Inne gałęzie w repo:** `claude/clever-hopper-830uv1` zawiera projekt kolorowanki KDP (pliki robocze, ID mediów). Po zmianie repo na prywatne przestanie być widoczny publicznie.
6. Publiczne pliki strony: index.html, obrazy, favicon, thumb.png, trening/* — bez danych wrażliwych. E-mail i telefon na stronie są publiczne celowo.

## Otwarte pytania do Magdy
1. Czy masz zgodę właścicieli na pokazanie psów z galerii (szczególnie psy klientów)? Które usunąć?
2. Zmienisz repo na prywatne i włączysz ochronę starych wdrożeń w Vercel?
3. E-mail na stronie: zostaje maggiemgdesigns@gmail.com czy zmienić na adres SBA?
4. Ceny pakietów i opieki miesięcznej (decyzja Magdy, nie agentów).
5. Mój Trening: zostaje pod `/trening/` czy osobno?
6. Czarno-czerwony wzór SBA-K9 z Canvy — jeśli istnieje, dopasuję odcienie.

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
- **Do MAGGIE AI (ChatGPT):** Magda wkleja zawartość HANDOVER.md (+ ewentualnie PROJECT_STATUS.md). ChatGPT oddaje gotowe teksty/decyzje; Claude Code zapisuje je w repo i aktualizuje dokumentację.
- **Do Claude Code:** wystarczy otworzyć sesję w repo — CLAUDE.md ładuje się automatycznie.
- Każdy agent na koniec fazy: aktualizuje PROJECT_STATUS.md (Zakończone + Dziennik zmian) i przepisuje sekcje „Dokładny następny krok” oraz „Otwarte pytania” w tym pliku.
