# Código Gota · Portfolio

Portfolio of Carlos Antonio Soltero Benitez (Multiplatform Software Development, Universidad Tecnológica de Tijuana).
Static site: HTML, CSS and JavaScript, with no dependencies and no build step.

## Structure

```
index.html      Cover, About me, Missions and Contact
css/estilos.css Styles (tactical case-file look, responsive)
js/main.js      Mobile menu, contour lines, recreated terminal and image viewer
img/            Optimized project images and profile picture
juego/          Operation Cristalina, the playable game prototype (in Spanish)
```

## Run it locally

```
py -m http.server 5520 --directory .
```

Then open http://localhost:5520

## GitHub Pages

Live at https://carlossssssb.github.io/expediente-gota/ from the `main` branch, `/ (root)` folder.
Every `git push` to `main` updates the site within a minute or two.

## To do

- Add GitHub, LinkedIn and the Código Gota email to the Contact section (search for `TODO` in `index.html`).
- `juego/` is a copy of the game project. If you change the original game, copy it here again.
