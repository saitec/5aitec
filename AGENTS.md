# For agents

A Next.js site that was **exported once**. This repo holds the finished files. There's no source for the desktop itself and no build step.

```bash
python3 -m http.server 8798
```

## Where things are

- `index.html`: the exported page, plus an inline fix for the date.
- `polish.css`: every style fix, loaded last. **Put style changes here.**
- `media/`, `brand/`, `app-logos/`: pictures and clips.
- `next/static/`: compiled code. Don't reformat it or tidy it.
- `making-of/src/`: real source, for the making-of page only. Its README has the build.

## Rules

1. The HTML and the compiled code must agree word for word. If you change text in `index.html` and not in the code under `next/static/`, React throws the page away and draws it again (error 418). README section 2 explains it.
2. Every path is relative. The site has to work at `/5aitec/`.
3. Keep `.nojekyll`.
4. If you edit the README, `making-of/notes/index.html` is a copy of it, made by `making-of/src/notes.mjs`.

## Done means

It loads at 1440 x 900 and 390 x 844, unlocks, opens Photos, and the console shows no error 418. GitHub Pages serves `main` from the root, so a push is live in a minute or two. No check runs first: you are the check.
