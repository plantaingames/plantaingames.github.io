# Plantain Games website

Static site for GitHub Pages: https://plantaingames.github.io

**Email and store links:** change `settings.js` only. When a store link is filled in, every "Become a tester" button becomes the store button.

- `index.html`: home page
- `little-christmas-band/`: the game's page (share this link), with `privacy/` for Google Play
- `play/`: the page to share while we give the game out ourselves; `download/` (people get this link from the form) and `review/` (the stars in the game open it). The three links are in `settings.js`
- `press/`: press kit, downloads in `press/files/`
- `404.html`: page not found
- `style.css`: colours are the variables at the top
- `site.js`: buttons, plantain face, the band you can tap
- `share.jpg`: the picture shown when somebody shares a link
- `img/`, `fonts/`, `sounds/`: fonts are Kavoon and Carol Hand (a changed Gochi Hand), under the Open Font Licence beside them. Flute, piano and drum sounds come from the CC0 libraries VCSL and VSCO 2 CE

**A new game:** copy the folder `little-christmas-band`, change the texts and pictures, add it to the home page and to `sitemap.xml`.

**Look at it on your computer:** `python -m http.server 8770` in this folder, then open http://localhost:8770

The studio logo always stands on white.
