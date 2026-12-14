// Baza ćwiczeń + plan od trenera.
// inc = najmniejszy sensowny skok ciężaru (kg). db = ciężar podajesz dla JEDNEJ hantli.
const EXERCISES = {
  smith_squat: {
    name: 'Przysiad na suwnicy Smitha', en: 'Smith machine squat', inc: 5, muscles: 'Czworogłowe, pośladki',
    setup: ['Ustaw gryf na wysokości barków (lekko poniżej).', 'Gryf na górnej części czworobocznych, nie na karku.', 'Stopy na szerokość bioder lub trochę szerzej, lekko przed linią gryfu (ok. 10–20 cm) – wtedy bardziej pracują uda.', 'Odblokuj gryf obrotem nadgarstków.'],
    steps: ['Weź wdech do brzucha i napnij brzuch jak przed ciosem.', 'Zginaj kolana i biodra jednocześnie, kolana idą w kierunku palców stóp.', 'Schodź kontrolowanie (ok. 2 s) do co najmniej równoległego ustawienia ud do podłogi.', 'Wypchnij się całą stopą od podłogi, wydech pod koniec ruchu.', 'Na górze nie przeprostowuj kolan na siłę.'],
    errors: ['Kolana uciekające do środka.', 'Odrywanie pięt.', 'Zaokrąglanie dolnego odcinka pleców na dole.', 'Odbijanie się z dołu.'],
    tip: 'Ustaw zabezpieczenia suwnicy tuż poniżej najniższej pozycji – możesz bezpiecznie „zostawić” ciężar.'
  },
  deadlift: {
    name: 'Martwy ciąg', en: 'Barbell deadlift', inc: 5, muscles: 'Tył uda, pośladki, plecy',
    setup: ['Sztanga nad środkiem stopy (ok. 3 cm od piszczeli).', 'Stopy na szerokość bioder, palce lekko na zewnątrz.', 'Chwyt nachwytem tuż poza nogami, ręce proste.', 'Zbij biodra tak, by piszczele dotknęły gryfu; klatka do przodu, plecy proste.'],
    steps: ['Wdech, napnij brzuch, „ściągnij” łopatki w dół (jak byś chował/a pachy).', 'Wyciągnij luz z gryfu – usłyszysz kliknięcie talerzy.', 'Pchaj podłogę nogami, gryf sunie po nogach.', 'Gdy gryf minie kolana – wypchnij biodra do przodu, zakończ wyprostem (bez odchylania się).', 'Opuść kontrolowanie: najpierw biodra do tyłu, potem kolana.'],
    errors: ['Okrągłe plecy.', 'Gryf odjeżdża od nóg.', 'Biodra uciekają w górę szybciej niż barki.', 'Przeprost w odcinku lędźwiowym na górze.'],
    tip: 'Każde powtórzenie zaczynaj od nowa z martwego punktu – bez odbijania od podłogi.'
  },
  reverse_lunge: {
    name: 'Wykroki w tył', en: 'Reverse lunge', inc: 2, db: true, muscles: 'Czworogłowe, pośladki',
    setup: ['Stań prosto, hantle w dłoniach wzdłuż ciała (albo sztanga na plecach).', 'Stopy na szerokość bioder.'],
    steps: ['Zrób duży krok do tyłu jedną nogą.', 'Opuszczaj tylne kolano prosto w dół, prawie do podłogi.', 'Przednie kolano nad stopą, tułów prosto lub lekko pochylony.', 'Wypchnij się przednią piętą i wróć do pozycji wyjściowej.', 'Powtórzenia rób na zmianę lub najpierw jedna noga, potem druga (6 na nogę).'],
    errors: ['Krok za krótki – kolano wychodzi daleko przed palce.', 'Kolano przedniej nogi ucieka do środka.', 'Uderzanie kolanem o podłogę.'],
    tip: 'Liczba powtórzeń dotyczy każdej nogi. Wpisujesz ciężar JEDNEJ hantli.'
  },
  leg_press: {
    name: 'Wypychanie na suwnicy (leg press)', en: 'Leg press', inc: 10, muscles: 'Czworogłowe, pośladki',
    setup: ['Plecy i pośladki całe w oparciu.', 'Stopy na środku platformy, na szerokość bioder.', 'Odbezpiecz platformę.'],
    steps: ['Opuszczaj platformę, aż kolana zegną się do ok. 90° lub nieco głębiej – dopóki pośladki nie odrywają się od siedziska.', 'Wypchnij całą stopą, nacisk na pięty i śródstopie.', 'Na górze zostaw minimalne ugięcie w kolanach.'],
    errors: ['Odrywanie pośladków / zaokrąglanie lędźwi na dole.', 'Blokowanie kolan w przeproście.', 'Kolana schodzą się do środka.'],
    tip: 'Stopy niżej na platformie = więcej czworogłowych (dobry wybór na ten dzień).'
  },
  hip_thrust: {
    name: 'Hip thrust (unoszenie bioder)', en: 'Barbell hip thrust', inc: 5, muscles: 'Pośladki',
    setup: ['Oprzyj dolną część łopatek o ławkę.', 'Sztanga w zgięciu bioder (użyj gąbki/podkładki).', 'Stopy na szerokość bioder, tak daleko, by na górze piszczele były pionowo.'],
    steps: ['Broda lekko przyciągnięta, wzrok przed siebie.', 'Wypchnij biodra w górę piętami, aż tułów i uda tworzą linię.', 'Na górze mocno ściśnij pośladki (1 s), miednica podwinięta – bez wyginania lędźwi.', 'Opuść kontrolowanie, nie kładź sztangi na podłodze między powtórzeniami.'],
    errors: ['Przeprost w lędźwiach zamiast pracy pośladków.', 'Stopy za blisko (pracuje czworogłowy) lub za daleko (pracuje dwugłowy).', 'Głowa odchylona do tyłu.'],
    tip: 'Jeśli czujesz to w plecach – podwiń miednicę i patrz przed siebie, nie w sufit.'
  },
  machine_press: {
    name: 'Wyciskanie na maszynie (płasko)', en: 'Machine chest press', inc: 5, muscles: 'Klatka, triceps, przednie barki',
    setup: ['Ustaw siedzisko tak, by uchwyty były na wysokości środka klatki.', 'Łopatki ściągnięte i wciśnięte w oparcie, stopy pewnie na podłodze.'],
    steps: ['Wypchnij uchwyty przed siebie, łokcie ok. 45–60° od tułowia.', 'Nie odrywaj łopatek od oparcia.', 'Wracaj powoli (2 s), aż poczujesz rozciągnięcie klatki.'],
    errors: ['Barki unoszą się do uszu.', 'Łokcie ustawione pod 90° (obciąża barki).', 'Szarpanie i odbijanie ciężaru.'],
    tip: 'Na maszynie skoki ciężaru są różne – wpisuj liczbę z wyświetlacza/stosu, ważne żeby zawsze tak samo.'
  },
  db_row: {
    name: 'Wiosłowanie hantlą', en: 'One arm dumbbell row', inc: 2, db: true, muscles: 'Najszerszy grzbietu, środek pleców',
    setup: ['Kolano i dłoń jednej strony na ławce, druga noga na podłodze.', 'Plecy proste, równolegle do podłogi.', 'Hantla zwisa pod barkiem.'],
    steps: ['Ciągnij hantlę w stronę biodra (nie do klatki).', 'Łokieć blisko ciała, na górze ściągnij łopatkę.', 'Opuść powoli do pełnego wyprostu ramienia, poczuj rozciągnięcie.', 'Zrób wszystkie powtórzenia jedną ręką, potem drugą.'],
    errors: ['Skręcanie tułowia i szarpanie.', 'Ciągnięcie samym bicepsem.', 'Okrągłe plecy.'],
    tip: 'Powtórzenia na każdą rękę. Wpisujesz ciężar jednej hantli.'
  },
  shoulder_press: {
    name: 'Wyciskanie nad głowę', en: 'Machine shoulder press', inc: 2.5, muscles: 'Barki, triceps',
    setup: ['Na maszynie: uchwyty na wysokości barków. Ze sztangą/hantlami: siad z oparciem.', 'Plecy dociśnięte do oparcia, brzuch napięty.'],
    steps: ['Wypchnij ciężar pionowo w górę.', 'Nie blokuj łokci na siłę na górze.', 'Opuść do wysokości brody/barków w 2 s.'],
    errors: ['Mocne wygięcie w lędźwiach.', 'Łokcie zbyt mocno do tyłu.', 'Niepełny zakres.'],
    tip: 'Jeśli trener nie mówił inaczej, rób na maszynie lub ze sztangą – w dniu 4 są hantle.'
  },
  lat_pulldown: {
    name: 'Ściąganie drążka wyciągu górnego', en: 'Lat pulldown', inc: 5, muscles: 'Najszerszy grzbietu, biceps',
    setup: ['Uda zablokowane pod wałkami.', 'Chwyt nachwytem nieco szerzej niż barki.', 'Lekko odchyl tułów (ok. 10–20°), klatka w górę.'],
    steps: ['Najpierw ściągnij łopatki w dół, potem ciągnij łokcie w stronę żeber.', 'Drążek do górnej części klatki.', 'Wracaj powoli, aż ręce się wyprostują i poczujesz rozciągnięcie.'],
    errors: ['Bujanie tułowiem.', 'Ściąganie za kark.', 'Wzruszanie barkami.'],
    tip: 'Myśl „łokcie do kieszeni” – plecy pracują mocniej niż ręce.'
  },
  plank: {
    name: 'Deska (plank)', en: 'Plank', time: true, muscles: 'Brzuch, core',
    setup: ['Przedramiona na podłodze, łokcie pod barkami.', 'Nogi proste, stopy razem lub na szerokość bioder.'],
    steps: ['Napnij brzuch i pośladki, podwiń lekko miednicę.', 'Ciało w jednej linii od głowy do pięt.', 'Oddychaj spokojnie, trzymaj podany czas.'],
    errors: ['Biodra opadają (boli lędźwie).', 'Pupa wysoko w górze.', 'Wstrzymywanie oddechu.'],
    tip: 'Wpisujesz czas w sekundach. Gdy wszystko przychodzi łatwo, aplikacja zaproponuje dłuższy czas.'
  },
  hyperext: {
    name: 'Hiperekstensje (prostowanie tułowia)', en: 'Hyperextension 45 degree', inc: 2.5, bw: true, muscles: 'Prostowniki grzbietu, pośladki',
    setup: ['Ustaw wałek tak, by górna krawędź była tuż pod kośćmi biodrowymi.', 'Stopy pewnie zaczepione, ręce skrzyżowane na klatce (lub talerz przy klatce).'],
    steps: ['Pochyl się w biodrach, plecy proste.', 'Wróć do linii prostej, ściskając pośladki.', 'Nie przechodź do przeprostu powyżej linii ciała.'],
    errors: ['Szarpanie.', 'Przeprost na górze.', 'Zaokrąglanie pleców (chyba że trener tak zaleca).'],
    tip: 'Masa ciała = wpisz 0 kg. Gdy zrobisz 3×15, dodaj talerz.'
  },
  goblet_squat: {
    name: 'Przysiad goblet', en: 'Goblet squat', inc: 2, muscles: 'Czworogłowe, pośladki',
    setup: ['Trzymaj hantlę pionowo przy klatce, za górny talerz.', 'Stopy nieco szerzej niż barki, palce lekko na zewnątrz.'],
    steps: ['Wdech, napnij brzuch.', 'Schodź między kolana, łokcie idą do środka ud.', 'Tułów jak najbardziej wyprostowany.', 'Wstań, pchając podłogę całą stopą.'],
    errors: ['Hantla odjeżdża od klatki.', 'Pięty się odrywają.', 'Kolana do środka.'],
    tip: 'Ciężar jednej hantli.'
  },
  db_deadlift: {
    name: 'Martwy ciąg z hantlami (rumuński)', en: 'Dumbbell romanian deadlift', inc: 2, db: true, muscles: 'Dwugłowe uda, pośladki',
    setup: ['Stań prosto, hantle przed udami.', 'Stopy na szerokość bioder, kolana lekko ugięte (i takie zostają).'],
    steps: ['Wypchnij biodra do tyłu, jakbyś zamykał/a drzwi pupą.', 'Hantle suną blisko nóg, plecy proste.', 'Schodź, aż poczujesz mocne rozciągnięcie z tyłu ud (zwykle połowa łydki).', 'Wróć, wypychając biodra do przodu i ściskając pośladki.'],
    errors: ['Zaokrąglone plecy.', 'Za mocne zginanie kolan (zmienia się w przysiad).', 'Hantle daleko od nóg.'],
    tip: 'W dniu pośladki/dwugłowe ważne jest czucie rozciągnięcia z tyłu ud, nie ciężar. Ciężar jednej hantli.'
  },
  bulgarian: {
    name: 'Przysiad bułgarski', en: 'Bulgarian split squat', inc: 2, db: true, muscles: 'Pośladki, czworogłowe',
    setup: ['Tylna stopa na ławce (grzbietem stopy).', 'Przednia stopa ok. 60–90 cm przed ławką.', 'Hantle w dłoniach.'],
    steps: ['Opuszczaj się pionowo w dół, aż przednie udo będzie równoległe do podłogi.', 'Lekkie pochylenie tułowia do przodu = więcej pośladka.', 'Wypchnij się piętą przedniej nogi.', 'Zrób wszystkie powtórzenia jedną nogą, potem drugą.'],
    errors: ['Stopa za blisko ławki.', 'Przednie kolano ucieka do środka.', 'Pchanie tylną nogą.'],
    tip: '12 powtórzeń na KAŻDĄ stronę. Ciężar jednej hantli.'
  },
  hack_squat: {
    name: 'Hack przysiad (maszyna)', en: 'Hack squat machine', inc: 5, muscles: 'Czworogłowe, pośladki',
    setup: ['Plecy i barki przylegają do oparć.', 'Stopy na środku platformy, na szerokość bioder.', 'Odbezpiecz maszynę.'],
    steps: ['Schodź kontrolowanie, aż uda będą co najmniej równoległe do platformy.', 'Kolana w linii palców.', 'Wypchnij całą stopą, nie blokuj kolan na górze.'],
    errors: ['Odrywanie pięt.', 'Odrywanie pleców od oparcia.', 'Płytki zakres.'],
    tip: 'Wpisuj ciężar talerzy (bez wagi sań), zawsze tak samo.'
  },
  gluteator: {
    name: 'Gluteator (odwodzenie nogi w tył na maszynie)', en: 'Glute kickback machine', inc: 5, muscles: 'Pośladki',
    setup: ['Ustaw maszynę wg instrukcji – oparcie klatki/łokci, noga pracująca na płycie/wałku.', 'Tułów stabilny, brzuch napięty.'],
    steps: ['Wypchnij nogę do tyłu i w górę siłą pośladka.', 'Na górze ściśnij pośladek.', 'Wracaj powoli – w dolnej pozycji zatrzymaj się na 1 sekundę (tak jak zalecił trener).', 'Bez wyginania lędźwi.'],
    errors: ['Wygięcie w lędźwiach zamiast pracy pośladka.', 'Bujanie i rozpęd.', 'Pominięcie pauzy na dole.'],
    tip: 'Pauza 1 s na dole jest częścią ćwiczenia – nie skracaj jej dla większego ciężaru.'
  },
  incline_db_press: {
    name: 'Wyciskanie hantli na ławce skośnej', en: 'Incline dumbbell press', inc: 2, db: true, muscles: 'Górna część klatki, barki, triceps',
    setup: ['Ławka pod kątem 30–45°.', 'Usiądź z hantlami na udach, połóż się, wypychając je kolanami na górę.', 'Łopatki ściągnięte, stopy na podłodze.'],
    steps: ['Wyciśnij hantle nad górną część klatki.', 'Opuść w 2 s do boków klatki, łokcie ok. 45–60° od tułowia.', 'Wypchnij z powrotem, hantle lekko zbliżają się na górze.'],
    errors: ['Łokcie na boki pod 90°.', 'Odrywanie łopatek.', 'Zbyt krótki zakres.'],
    tip: 'Ciężar jednej hantli.'
  },
  cable_row: {
    name: 'Wiosłowanie na wyciągu siedząc', en: 'Seated cable row', inc: 5, muscles: 'Środek pleców, najszerszy',
    setup: ['Stopy na podnóżkach, kolana lekko ugięte.', 'Uchwyt V lub drążek, plecy proste.'],
    steps: ['Przyciągnij uchwyt do brzucha, łokcie blisko ciała.', 'Na końcu ściągnij łopatki, klatka do przodu.', 'Wracaj powoli, pozwól łopatkom się rozsunąć, bez zaokrąglania lędźwi.'],
    errors: ['Bujanie tułowiem w przód i w tył.', 'Wzruszanie barkami.', 'Ciągnięcie samymi rękami.'],
    tip: 'Tułów prawie nieruchomy – ruch robią łopatki i ramiona.'
  },
  seated_db_press: {
    name: 'Wyciskanie hantli siedząc', en: 'Seated dumbbell shoulder press', inc: 2, db: true, muscles: 'Barki, triceps',
    setup: ['Ławka z oparciem ustawionym pionowo (lub prawie).', 'Hantle na wysokości barków, dłonie przodem.'],
    steps: ['Wyciśnij hantle w górę, lekko się zbliżają na górze.', 'Opuść kontrolowanie do wysokości uszu/barków.', 'Plecy dociśnięte do oparcia.'],
    errors: ['Wygięcie w lędźwiach.', 'Uderzanie hantlami o siebie.', 'Za krótki zakres.'],
    tip: 'Ciężar jednej hantli.'
  },
  db_curl: {
    name: 'Uginanie ramion z hantlami', en: 'Dumbbell bicep curl', inc: 1, db: true, muscles: 'Biceps',
    setup: ['Stań prosto, hantle w dłoniach, dłonie przodem.', 'Łokcie przy tułowiu.'],
    steps: ['Ugnij ręce, łokcie nieruchomo.', 'Na górze ściśnij biceps.', 'Opuszczaj powoli (2–3 s) do pełnego wyprostu.'],
    errors: ['Bujanie tułowiem.', 'Łokcie wędrują do przodu.', 'Rzucanie ciężaru w dół.'],
    tip: 'Ciężar jednej hantli.'
  },
  triceps_ext: {
    name: 'Prostowanie ramion (triceps)', en: 'Cable triceps pushdown', inc: 2.5, muscles: 'Triceps',
    setup: ['Najczęściej na wyciągu górnym z linką lub drążkiem (albo hantla nad głową – jak pokazał trener).', 'Łokcie przy bokach, lekko pochylony tułów.'],
    steps: ['Prostuj ręce w dół, ruch tylko w stawie łokciowym.', 'Na dole pełny wyprost i spięcie tricepsa.', 'Wracaj powoli do kąta ok. 90°.'],
    errors: ['Łokcie odjeżdżają od tułowia.', 'Pomaganie barkami i ciężarem ciała.'],
    tip: 'Zawsze rób tę samą wersję, żeby porównywać ciężary.'
  },
  abduction: {
    name: 'Odwodzenie nóg na maszynie', en: 'Hip abduction machine', inc: 5, muscles: 'Pośladek średni',
    setup: ['Usiądź, plecy przy oparciu (lub lekkie pochylenie w przód – więcej pośladka).', 'Poduszki na zewnętrznej stronie kolan.'],
    steps: ['Rozsuń nogi szeroko, kontrolowanie.', 'Na zewnątrz zatrzymaj się na chwilę.', 'Wracaj powoli, nie pozwól ciężarkom uderzyć.'],
    errors: ['Szarpanie i rozpęd.', 'Odrywanie pośladków od siedziska.'],
    tip: 'Zakres 12–15: gdy zrobisz 3×15 – zwiększ ciężar.'
  }
};

// sets, min, max (powtórzeń lub sekund), note
const TRAINER_PLAN = [
  { id: 'd1', name: 'Dzień 1', title: 'Dół – czworogłowe', items: [
    ['smith_squat', 4, 6, 6], ['deadlift', 4, 6, 6], ['reverse_lunge', 4, 6, 6, 'na nogę'], ['leg_press', 4, 6, 6], ['hip_thrust', 4, 6, 6]
  ]},
  { id: 'd2', name: 'Dzień 2', title: 'Góra', items: [
    ['machine_press', 4, 6, 6], ['db_row', 4, 6, 6, 'na rękę'], ['shoulder_press', 4, 6, 6], ['lat_pulldown', 4, 6, 6], ['plank', 4, 20, 20], ['hyperext', 3, 12, 15]
  ]},
  { id: 'd3', name: 'Dzień 3', title: 'Dół – pośladki / dwugłowe', items: [
    ['goblet_squat', 3, 12, 12], ['db_deadlift', 3, 12, 12], ['bulgarian', 3, 12, 12, 'na nogę'], ['hack_squat', 3, 12, 12], ['gluteator', 3, 12, 12, 'pauza 1 s na dole']
  ]},
  { id: 'd4', name: 'Dzień 4', title: 'Góra', items: [
    ['incline_db_press', 3, 12, 12], ['cable_row', 3, 12, 12], ['seated_db_press', 3, 12, 12], ['lat_pulldown', 3, 12, 12], ['db_curl', 2, 12, 12], ['triceps_ext', 2, 12, 12], ['abduction', 3, 12, 15]
  ]}
].map(d => ({ ...d, items: d.items.map(([ex, sets, min, max, note]) => ({ ex, sets, min, max, note })) }));

// Dodatkowa biblioteka ćwiczeń (do własnych planów)
Object.assign(EXERCISES, {
  back_squat: {
    name: 'Przysiad ze sztangą', en: 'Barbell back squat', inc: 5, muscles: 'Czworogłowe, pośladki',
    setup: ['Gryf na stojakach na wysokości barków.', 'Wejdź pod gryf, połóż go na górnej części pleców (nie na karku).', 'Zdejmij gryf, zrób 2–3 kroki w tył, stopy na szerokość barków, palce lekko na zewnątrz.'],
    steps: ['Wdech, napnij brzuch.', 'Biodra w tył i w dół jednocześnie, kolana w linii palców.', 'Zejdź co najmniej do równoległego ustawienia ud.', 'Wstań, pchając podłogę całą stopą.'],
    errors: ['Kolana uciekają do środka.', 'Pięty odrywają się od podłogi.', 'Zaokrąglone plecy na dole.'],
    tip: 'Ustaw zabezpieczenia w klatce lekko poniżej najniższej pozycji.'
  },
  bench_press: {
    name: 'Wyciskanie sztangi na ławce płaskiej', en: 'Barbell bench press', inc: 2.5, muscles: 'Klatka, triceps, barki',
    setup: ['Połóż się tak, by oczy były pod gryfem.', 'Łopatki ściągnięte i wciśnięte w ławkę, stopy na podłodze.', 'Chwyt nieco szerzej niż barki.'],
    steps: ['Zdejmij gryf nad barki.', 'Opuść kontrolowanie do dolnej części klatki, łokcie ok. 45–70° od tułowia.', 'Dotknij lekko klatki i wyciśnij w górę i lekko w stronę głowy.'],
    errors: ['Odbijanie gryfu od klatki.', 'Odrywanie pośladków od ławki.', 'Łokcie pod 90° do tułowia.'],
    tip: 'Przy ciężkich seriach poproś o asekurację.'
  },
  barbell_rdl: {
    name: 'Martwy ciąg rumuński ze sztangą', en: 'Barbell romanian deadlift', inc: 5, muscles: 'Dwugłowe uda, pośladki',
    setup: ['Stań prosto ze sztangą przy udach, chwyt na szerokość barków.', 'Kolana lekko ugięte i takie zostają.'],
    steps: ['Wypchnij biodra w tył, sztanga sunie po udach.', 'Plecy proste, schodź do mocnego rozciągnięcia tyłu ud.', 'Wróć, wypychając biodra do przodu.'],
    errors: ['Zaokrąglone plecy.', 'Sztanga odjeżdża od nóg.', 'Zamiana w przysiad.'],
    tip: 'Liczy się rozciągnięcie z tyłu ud, nie dotknięcie podłogi.'
  },
  leg_extension: {
    name: 'Prostowanie nóg na maszynie', en: 'Leg extension machine', inc: 5, muscles: 'Czworogłowe',
    setup: ['Oś maszyny na wysokości kolan.', 'Wałek nad kostkami, plecy przy oparciu.'],
    steps: ['Wyprostuj nogi do końca, na górze ściśnij uda (1 s).', 'Opuść powoli (2–3 s).'],
    errors: ['Rzucanie ciężarem.', 'Odrywanie pośladków od siedziska.'],
    tip: 'Trzymaj się uchwytów, żeby nie unosić bioder.'
  },
  leg_curl: {
    name: 'Uginanie nóg na maszynie (siedząc)', en: 'Seated leg curl', inc: 5, muscles: 'Dwugłowe uda',
    setup: ['Kolana na osi maszyny, wałek nad piętami/za kostkami.', 'Docisk ud ustawiony ciasno.'],
    steps: ['Ugnij nogi jak najmocniej pod siedzisko.', 'Wracaj powoli do prawie pełnego wyprostu.'],
    errors: ['Niepełny zakres.', 'Unoszenie bioder.'],
    tip: 'Lekkie pochylenie tułowia w przód mocniej rozciąga tył ud.'
  },
  lateral_raise: {
    name: 'Unoszenie hantli bokiem', en: 'Dumbbell lateral raise', inc: 1, db: true, muscles: 'Boczne barki',
    setup: ['Stań prosto, hantle przy udach, łokcie lekko ugięte.'],
    steps: ['Unieś ręce bokiem do wysokości barków, prowadź łokciami.', 'Opuść powoli (2–3 s).'],
    errors: ['Bujanie tułowiem.', 'Unoszenie barków do uszu.', 'Za duży ciężar.'],
    tip: 'Lekki ciężar i pełna kontrola dają tu najwięcej. Ciężar jednej hantli.'
  },
  calf_raise: {
    name: 'Wspięcia na palce', en: 'Standing calf raise', inc: 2, muscles: 'Łydki',
    setup: ['Stań przodem stóp na podwyższeniu (stopień, talerz) lub na płasko.', 'Hantla w ręce albo maszyna.'],
    steps: ['Opuść pięty jak najniżej (rozciągnięcie).', 'Wespnij się maksymalnie na palce, zatrzymaj 1 s.', 'Opuszczaj powoli.'],
    errors: ['Odbijanie się.', 'Zginanie kolan.'],
    tip: 'Pauza na górze i na dole robi największą różnicę.'
  },
  glute_bridge: {
    name: 'Mostek biodrowy (na podłodze)', en: 'Glute bridge', inc: 5, bw: true, muscles: 'Pośladki',
    setup: ['Połóż się na plecach, stopy na podłodze blisko pośladków.', 'Opcjonalnie sztanga/talerz na biodrach.'],
    steps: ['Wypchnij biodra w górę piętami.', 'Na górze ściśnij pośladki (1–2 s), bez wyginania lędźwi.', 'Opuść powoli.'],
    errors: ['Przeprost w lędźwiach.', 'Pchanie palcami zamiast piętami.'],
    tip: 'Bez obciążenia wpisz 0 kg.'
  },
  cable_kickback: {
    name: 'Odwodzenie nogi w tył na wyciągu', en: 'Cable glute kickback', inc: 2.5, muscles: 'Pośladki',
    setup: ['Opaska na kostkę podpięta do dolnego wyciągu.', 'Trzymaj się konstrukcji, tułów lekko pochylony.'],
    steps: ['Wypchnij nogę w tył siłą pośladka.', 'Na końcu ściśnij pośladek.', 'Wróć powoli.'],
    errors: ['Wyginanie lędźwi.', 'Bujanie tułowiem.'],
    tip: 'Powtórzenia na każdą nogę.'
  },
  crunch: {
    name: 'Brzuszki (spięcia)', en: 'Crunch', bw: true, inc: 2.5, muscles: 'Brzuch',
    setup: ['Leżenie na plecach, kolana ugięte, stopy na podłodze.', 'Ręce skrzyżowane na klatce lub przy skroniach.'],
    steps: ['Zwiń tułów, odrywając łopatki od podłogi.', 'Wydech na górze, spięcie brzucha.', 'Wróć powoli.'],
    errors: ['Ciągnięcie głowy rękami.', 'Szarpanie.'],
    tip: 'Ruch jest krótki – to zwijanie, nie siad.'
  }
});
