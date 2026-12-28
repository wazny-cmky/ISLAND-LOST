# ISLAND: LOST — REBUILD 0.3

Nowa wersja prototypu survivalowego 3D. To pełny zestaw plików do podmiany w repozytorium GitHub Pages.

## Pliki
- `index.html` — ekran startowy, HUD, menu pauzy.
- `style.css` — interfejs i responsywne style.
- `game.js` — świat 3D, sterowanie, kolizje, drzewa, rzeki, kurczaki, narzędzia.
- `assets/island-promo.png` — wygenerowana grafika promocyjna używana jako tło menu.

## Sterowanie
- WASD — poruszanie
- Mysz — rozglądanie (kliknij Rozpocznij, aby przejąć kursor)
- SHIFT — bieg
- 1 — siekiera
- 2 — pusta ręka
- LPM — uderzenie siekierą w drzewo
- E — podnieś kłodę / zbierz kamień lub roślinę
- F — odłóż kłodę
- ESC — zwolnij kursor i otwórz pauzę

## Wgranie na GitHub
1. Rozpakuj ZIP.
2. Otwórz repozytorium `ISLAND-LOST`.
3. Prześlij `index.html`, `style.css`, `game.js`, `README.md` oraz folder `assets` z plikiem `island-promo.png`.
4. Zatwierdź zmiany (Commit changes). Zastąp poprzednie wersje plików.
5. GitHub Pages zaktualizuje stronę automatycznie. Odśwież stronę gry z pominięciem cache: Ctrl+F5.

## Uruchamianie
Projekt działa jako statyczna strona GitHub Pages i używa Three.js z CDN jsDelivr. Do pierwszego uruchomienia wymagany jest internet.

## Co zawiera prototyp
- większy proceduralny teren wyspy, plaże, morze, wzgórza i mgłę;
- trzy wijące się rzeki;
- proceduralne drzewa, skały, rośliny i wrak;
- kolizje gracza z pniami drzew i głazami;
- siekierę i pustą dłoń widoczną w widoku pierwszoosobowym;
- ścinanie drzew, animację przewracania i kłody;
- limit noszenia jednej kłody, odkładanie jej klawiszem F;
- trzy rzadkie, spacerujące kurczaki;
- podstawowe wskaźniki głodu, pragnienia i zdrowia.

## Uczciwe ograniczenia
To nadal przeglądarkowy prototyp, nie ukończona gra klasy AAA. Drzewa i zwierzęta są proceduralnymi modelami z brył, a animacja upadku drzewa jest uproszczona. Rzeki są elementem wizualnym bez fizycznego nurtu. Postęp i crafting wymagają dalszej implementacji. Nie ma backendu ani synchronizacji zapisów między urządzeniami.
