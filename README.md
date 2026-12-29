# 👨‍🍳💻 giosci1994.github.io

**Personal site of Giovanni La Cascia — Chef by day, Dev by night.**
A split-screen landing page that tells two stories: ten years of Italian fine
dining, and a homelab full of containers and home-automation projects.

<p align="center">
  <a href="https://giosci1994.github.io"><img src="https://img.shields.io/website?url=https%3A%2F%2Fgiosci1994.github.io&label=giosci1994.github.io&up_message=online&down_message=offline" alt="Website status" /></a>
  <img src="https://img.shields.io/badge/GitHub%20Pages-live-2ea44f?logo=githubpages&logoColor=white" alt="GitHub Pages" />
  <img src="https://img.shields.io/badge/build-no%20build%20step-informational" alt="No build step" />
  <img src="https://img.shields.io/badge/i18n-IT%20%C2%B7%20EN-8a63d2" alt="Bilingual IT/EN" />
  <a href="LICENSE"><img src="https://img.shields.io/github/license/giosci1994/giosci1994.github.io" alt="License" /></a>
  <a href="https://buymeacoffee.com/giosci1994u"><img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black" alt="Buy Me a Coffee" /></a>
</p>

<p align="center">
  <a href="https://giosci1994.github.io">
    <img src="assets/social-preview.png" width="600" alt="Giovanni La Cascia — Chef &amp; Dev, split-screen landing page" />
  </a>
</p>

<p align="center"><strong>🌐 Live: <a href="https://giosci1994.github.io">giosci1994.github.io</a></strong></p>

---

## ✨ Highlights

- 🎭 **Two souls, two pages** — a split-screen chooser (`index.html`) leads to the
  **Chef** and the **Dev** side, each with its own theme.
- 🎨 **Dual theme** — warm paper/amber & serif for the kitchen, dark green/teal &
  mono for the code, from a single shared stylesheet.
- 🌍 **Bilingual IT/EN** — client-side language switch with no page reload; the
  choice is remembered in `localStorage`.
- ⚡ **Zero build step** — plain HTML + CSS + vanilla JS. Nothing to compile,
  nothing to install. The only external script is [Motion](https://motion.dev)
  (pinned, with SRI) for the scroll reveals; the page works without it.
- 📱 **Responsive & accessible** — mobile-friendly layout, `prefers-reduced-motion`
  aware reveal animations, ARIA labels on interactive controls.
- 🔍 **SEO & social ready** — per-page `<title>`/description, Open Graph + Twitter
  cards, a 1200×630 social preview and an SVG favicon.

---

## 🧱 Tech stack

| | |
|---|---|
| **Markup** | HTML5 (semantic, one file per page) |
| **Styling** | CSS3 — custom properties, flex/grid, dual-theme, no framework |
| **Behaviour** | Vanilla JS (ES/IIFE) — i18n, lang switch; scroll reveals with Motion 14.10.1 from jsDelivr (optional, `prefers-reduced-motion` respected) |
| **Fonts** | Fraunces · Inter · JetBrains Mono (Google Fonts) |
| **Hosting** | GitHub Pages (deploy from `main` branch, root) |

---

## 🧩 Project structure

```
index.html          split-screen chooser: two souls, two pages
chef.html           the kitchen journey: a 3D cutting board of order tickets (warm paper/amber theme, serif)
dev.html            3D house / homelab map, projects, GitHub numbers and a hidden terminal (dark green/teal theme, mono)
style.css           shared dual-theme stylesheet
assets/
  i18n.js           IT/EN translations (data-i18n keys) + shared boot logic
  chef-3d.js        starts the 3D cutting board on chef.html (scroll, keyboard, IT/EN, dark theme) or the CSS fallback
  chef-scene.js     generated bundle: the WebGL scene with three.js (MIT), loaded only when WebGL is available
  chef-board.js     CSS 3D version of the board: fallback without WebGL, flat with reduced motion
  wood-board.webp   wood texture of the board
  chef-plates.js    the dish gallery (zoom view) and the behind-the-scenes clips on chef.html
  dev-hero.js       packets running along the hero grid on dev.html
  dev-lab.js        the homelab steps and the flat map on dev.html (fallback without WebGL or with reduced motion)
  dev-3d.js         starts the 3D house, or leaves the flat map
  dev-scene.js      generated bundle: the WebGL house with three.js (MIT), loaded only when WebGL is available
  dev-projects.js   pointer light and tilt on project cards
  projects.js       dynamic renderer + category filters for "More projects"
  projects.json     auto-generated index of public repos tagged with `showcase`
  projects-overrides.json   optional Italian copy, titles, badges and license overrides
  dev-stats.js      GitHub numbers and the commit city, drawn from stats.json (published by the profile workflow)
  dev-terminal.js   the hidden terminal (press ~ on dev.html), it also drives the 3D house
  piatti/           dish photos (NN.webp 1080 px, NN-540.webp for the grid) and the three muted clips with posters
  favicon.svg       site icon
  giovanni-chef.webp / giovanni-dev.webp   portraits
  social-preview.png / social-preview.html   Open Graph image (+ its source)
scripts/
  update_projects.py        stdlib Python indexer generating assets/projects.json
  test_update_projects.py   offline unit tests (`python3 -m unittest`)
.github/workflows/
  update-projects.yml       daily workflow updating assets/projects.json
docs/
  CHANGELOG.md      structural change history
google*.html        Google Search Console verification file
tools/
  make-wood-texture.py   regenerates assets/wood-board.webp (needs numpy + Pillow; not used by the site)
```

---

## 🧩 Hybrid Projects (`dev.html`)

`assets/dev-scene.js` is built from `tools/dev-scene/scene.js`. To rebuild it, in an empty folder with a copy of that file:

```bash
npm i three@0.170.0 esbuild
npx esbuild scene.js --bundle --minify --format=iife --global-name=DevScene --charset=utf8 --legal-comments=eof --outfile=dev-scene.js
```

The Dev page combines a curated **Featured** section (`Arborae` full-width banner + 3 featured cards: `d2ha`, `GymMaster`, `Floor3d Card`) with an automated **More projects** catalog powered by GitHub:

1. **Tag a public repository** with the topic `showcase` on GitHub.
2. **GitHub Actions** (`.github/workflows/update-projects.yml`, daily at `03:00 UTC` + manual/dispatch triggers) runs `scripts/update_projects.py` via GitHub GraphQL API (or REST fallback without token) and commits `assets/projects.json` when changed.
3. **Optional overrides** in `assets/projects-overrides.json` provide Italian descriptions (`description_it`), custom titles, badges, or license labels without touching HTML.

To preview locally (including repositories not yet tagged with `showcase`):

```bash
GITHUB_TOKEN=$(gh auth token) python3 scripts/update_projects.py --include-repos repo1,repo2
python3 -m unittest discover -s scripts -p "test_*.py"
```

---

## 🛠️ Run locally

Nothing to install — it's a static site (Motion is loaded from a CDN and is optional). Just serve the folder over HTTP so that
relative paths and `localStorage` behave like in production:

```bash
git clone https://github.com/giosci1994/giosci1994.github.io.git
cd giosci1994.github.io

# pick any static server:
python -m http.server 8000        # → http://localhost:8000
# or
npx serve .
```

Opening the files directly with `file://` mostly works too, but a local server
is closer to how GitHub Pages serves the site.

---

## 🚀 Deploy (GitHub Pages)

The site is served straight from the repository — no pipeline, no artifacts:

1. Repo → **Settings → Pages**
2. **Source**: *Deploy from a branch*
3. **Branch**: `main` · **Folder**: `/ (root)`

Every push to `main` is published to **https://giosci1994.github.io** within a
minute or two.

---

## 🌍 Internationalization (i18n)

All copy lives in one place: [`assets/i18n.js`](assets/i18n.js). Each translatable
element carries a `data-i18n="some.key"` attribute, and the script swaps the text
for the chosen language:

```html
<h2 data-i18n="chef.s.title">Dieci anni tra i fornelli</h2>
```

The boot logic also localizes each page's `<title>` and meta description, toggles
the IT/EN buttons, persists the choice, and (for a couple of rich-text keys)
injects HTML safely from an allow-list. **To add a language**, add a new
dictionary next to `it` / `en` and a matching button — no other file changes.

---

## ☕ Support

If the site or one of my projects is useful to you, you can buy me a coffee.

<a href="https://buymeacoffee.com/giosci1994u"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" height="45" alt="Buy Me a Coffee" /></a>

## 📄 License

The **source code** (HTML/CSS/JS) is released under the [GNU GPLv3 License](LICENSE) —
feel free to reuse the structure and the i18n approach.

> ℹ️ **Not covered by GPLv3:** the personal photographs (`giovanni-*.webp`), the
> biographical/career content and the personal branding are © Giovanni La Cascia,
> all rights reserved. Please don't reuse those as your own.

---

<p align="center"><sub>made with ❤️ between stoves and containers</sub></p>
