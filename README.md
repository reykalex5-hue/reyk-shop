# REYK

**REYK** is a clothing brand website made as a portfolio project. It is built with plain HTML, CSS and JavaScript, with no frameworks and no build step.

> Live demo: > Live demo: https://reykalex5-hue.github.io/reyk-shop/

## What it does

- **Look carousel** (`index.html`): six outfits shown one at a time. Swipe on a touchpad or phone, use the mouse wheel or the arrow keys. Each look shows its pieces with prices and sizes.
- **Shop page** (`home.html`): category chips, filters (price, size, color), sorting and a product grid.
- **Product page** (`product.html`): one page for every item, filled from `data.js` by the id in the address (`product.html?id=3`). Description, material, fit, care, sizes and a "complete the look" suggestion.
- **Bag**: add items with a size, change quantity, remove items. The bag is saved in the browser (`localStorage`) and works on every page.
- **Glass menu**, collection and popular views, log in and register forms (front-end only), About page and a Help page with delivery, returns and a size guide.
- Responsive layout, keyboard navigation and visible focus states, `prefers-reduced-motion` support.

This is a front-end demo: there is no server, so log in, registration and checkout only show a preview message.

## Project structure

| File                                        | Purpose                                            |
| ------------------------------------------- | -------------------------------------------------- |
| `index.html`, `style.css`, `script.js`      | Look carousel, menu, collection and log in windows |
| `home.html`, `home.css`, `home.js`          | Shop page with filters                             |
| `product.html`, `product.css`, `product.js` | Product page                                       |
| `about.html`, `about.css`                   | About page                                         |
| `info.html`, `info.css`                     | Delivery, returns and size guide                   |
| `cart.js`, `cart.css`                       | Bag (shared by all pages)                          |
| `data.js`                                   | All looks and products in one place                |
| `images/`                                   | Photos of models and clothes (transparent PNG)     |

## Run locally

Open the folder in VS Code and start **Live Server**, or run:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`.

## Add or change items

Edit `data.js`: add a look to the `looks` list, then add a line with its description to `DETAILS`. The shop and product pages update by themselves.

Photos go to `images/` and are named `lookN.png` (model), `lookN-top.png` and `lookN-bottom.png` (clothes). For the 360° view, add frames named `images/360/lookN/01.png` to `24.png`. The 360° button only appears for looks that have frames.

## Publish (GitHub Pages)

1. Push the project to a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Branch**, choose `main` and the `/ (root)` folder, then save.
4. After a minute the site is available at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Tech

HTML5, CSS3 (grid, flexbox, custom properties, `backdrop-filter`), vanilla JavaScript (DOM, `localStorage`, URL parameters).
