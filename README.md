# ISLAND: LOST — etap 2

Rozbudowany prototyp survivalu 3D w przeglądarce.

## Co dodano
- większą wyspę z bardziej szczegółowym terenem i proceduralnymi teksturami;
- trzy kręte strumienie/rzeki;
- kolizje gracza z pniami drzew i głazami (można przesuwać się wzdłuż przeszkody);
- widoczną pustą rękę w widoku pierwszoosobowym;
- siekierę trzymaną w dłoni i animację zamachu;
- ścinanie drzew po trzech trafieniach;
- animację przewracania drzewa i pojawienie się kłody;
- podnoszenie i noszenie maksymalnie jednej kłody w rękach;
- odkładanie kłody klawiszem F;
- trzy rzadkie, swobodnie spacerujące kurczaki.

## Sterowanie
- WASD — poruszanie
- Mysz — rozglądanie
- SHIFT — bieg
- 1 — wybierz siekierę
- 2 — pusta ręka
- LPM — uderz siekierą w pień (gdy siekiera jest wybrana)
- E — zbierz zasób / podnieś kłodę
- F — odłóż niesioną kłodę
- ESC — pauza / zwolnienie kursora

## Aktualizacja na GitHubie
W repozytorium `ISLAND-LOST` zastąp stare pliki nowymi:
- `index.html`
- `style.css`
- `game.js`
- `README.md`

W każdym pliku użyj **Add file → Upload files** albo otwórz plik i wybierz ikonę ołówka, wklej nową zawartość i zatwierdź przez **Commit changes**. Nazwy plików muszą pozostać dokładnie takie same.

GitHub Pages opublikuje zmiany automatycznie po zakończeniu wdrożenia. Sprawdź kartę **Actions**, jeśli aktualizacja nie pojawi się po chwili.

## Uruchamianie
Projekt używa Three.js z CDN jsDelivr i fontów Google Fonts, więc do działania potrzebny jest internet. Lokalnie uruchamiaj przez VS Code Live Server lub `python -m http.server 8000`.

## Ograniczenia prototypu
Modele drzew, siekiery, kłód i kurczaków są generowane z prostych brył 3D, a nie z profesjonalnych modeli fotogrametrycznych. Rzeki są wizualnymi pasami wody; na tym etapie nie mają jeszcze fizycznego nurtu ani pływania.
