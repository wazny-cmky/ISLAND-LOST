# ISLAND: LOST — build 0.4

Nowa, rozbudowana wersja przeglądarkowej gry survivalowej 3D.

## Uruchomienie na GitHub Pages
1. Rozpakuj ZIP.
2. Otwórz repozytorium gry na GitHubie.
3. Wgraj pliki `index.html`, `style.css`, `game.js` oraz cały folder `assets`.
4. Zastąp poprzednie wersje plików i zatwierdź zmiany (Commit changes).
5. Otwórz stronę GitHub Pages. Gra pobiera Three.js z CDN, więc wymaga internetu.

## Sterowanie
- WASD — poruszanie się
- Mysz — rozglądanie
- Shift — bieg (zużywa energię)
- Spacja — skok
- 1 — siekiera
- 2 — pusta dłoń
- LPM — uderzenie siekierą w drzewo
- E — podnoszenie / zbieranie / stawianie elementu
- F — upuszczenie niesionego kloca
- C — crafting
- B — wybór elementu budowlanego
- Q — anulowanie trybu budowania
- Esc — pauza

## Co dodano w 0.4 — REALISM PASS
- Właściwy świat 3D korzysta teraz z wygenerowanej tekstury leśnego podłoża (`assets/forest-floor.png`), a nie tylko z grafiki menu.
- Bardziej rozbudowane korony drzew, korzenie, gałęzie i proceduralna tekstura kory.
- Ciepłe światło zachodu słońca, mocniejsze cienie, miękka mgła i widoczna tarcza słońca.
- Bardziej szczegółowy model dłoni, palców i siekiery w widoku FPP.
- Ścinane drzewo przechyla się i dopiero po upadku tworzy kłody.

## Co dodano w 0.4
- Nowy ekran startowy z wygenerowaną grafiką promocyjną.
- Ulepszone oświetlenie, cienie, mgła, wyspy w oddali, pagórkowaty teren, rzeki, skały i gęstsza roślinność.
- Skok, grawitacja, bieg i pasek energii.
- Głód, pragnienie i zdrowie.
- Ścinanie drzewa z paskiem postępu i kilkoma uderzeniami.
- Kłody do podnoszenia i upuszczania.
- Zbieranie kamienia i włókien.
- Crafting siekiery, ogniska, ściany i podłogi.
- Tryb budowania z wyborem elementu.
- Kolizje z drzewami i skałami.

## Uczciwe ograniczenia prototypu
To nadal rozwijany prototyp, a nie gotowa gra AAA. Budowanie stawia elementy w świecie, ale nie ma jeszcze pełnego systemu przyciągania do siatki, łączenia konstrukcji ani zapisu całej bazy. Ognisko jest na razie prostym obiektem wizualnym. Woda w rzekach jest wizualna. Grafika promocyjna jest tłem menu, a właściwy świat 3D jest generowany w kodzie. Gra nie była testowana end-to-end w każdej przeglądarce; kod JavaScript przygotowano jako kompletny zestaw plików do testów na GitHub Pages.
