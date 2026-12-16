# making-of / src

Source for [the making-of page](https://saitec.github.io/5aitec/making-of/): nine scenes built with
[Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) (MIT, Benji Taylor).

| File | What it is |
|---|---|
| `scenes.tsx` | The nine `Stage` components and their `Act` scripts |
| `scenes.css` | Scene styles, scoped under `.mo`, wide and compact layouts |
| `main.tsx`, `page.css` | The scroll-snapped page: top bar, progress, reveal, copy |
| `notes.mjs` | Renders the repo README into `../notes/index.html` |

## Build

```bash
git clone --depth 1 https://github.com/benjitaylor/skills.git
cp -r making-of/src skills/stageshow/making-of        # scenes import ../kit
cd skills/stageshow && npm install && npm i -D vite-plugin-singlefile marked
npx vite build making-of                              # → making-of/dist/index.html, one file
```

Copy `dist/index.html` to `making-of/index.html` in this repo. The page loads its images from `./media/` and the
portfolio's Geist fonts from `../next/static/media/`, so it must sit one folder below the site root.
