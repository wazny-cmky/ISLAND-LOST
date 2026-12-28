# ISLAND: LOST — etap 1

Pierwszy prototyp przeglądarkowej gry survival 3D.

## Uruchomienie lokalnie
Najprościej uruchomić przez lokalny serwer, ponieważ projekt używa modułów JavaScript.

### Opcja A — VS Code
1. Otwórz folder `island-lost` w Visual Studio Code.
2. Zainstaluj rozszerzenie **Live Server**.
3. Kliknij prawym przyciskiem `index.html` i wybierz **Open with Live Server**.

### Opcja B — Python
W folderze projektu uruchom:
```bash
python -m http.server 8000
```
Otwórz `http://localhost:8000`.

## Sterowanie
- WASD — poruszanie
- Mysz — rozglądanie
- Shift — bieg
- E — zbieranie najbliższego zasobu
- Esc — zwolnienie kursora / pauza

## Publikacja na GitHub Pages
1. Utwórz repozytorium `island-lost`.
2. Wgraj `index.html`, `style.css`, `game.js` i `README.md` do głównego katalogu repozytorium.
3. Wejdź w **Settings → Pages**.
4. W sekcji Build and deployment wybierz **Deploy from a branch**.
5. Wybierz `main` oraz `/ (root)`, następnie Save.
6. Po publikacji gra będzie dostępna pod adresem `https://TWÓJ_LOGIN.github.io/island-lost/`.

## Ważne
Three.js jest ładowany z CDN jsDelivr, a fonty z Google Fonts — do uruchomienia potrzebny jest internet. GitHub Pages hostuje pliki, ale nie jest potrzebny żaden backend.
To etap 1: teren i obiekty są proceduralnym prototypem, a nie gotowymi, fotorealistycznymi assetami. HUD głodu/pragnienia jest wstępny; system jedzenia, picia, craftingu, zapisu i przeciwników będzie rozwijany w kolejnych etapach.
