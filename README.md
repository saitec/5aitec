# 5aitec

Sai's portfolio, built as a phone and desktop OS. It is a static export: no build step.

## Run locally

```bash
python3 -m http.server 8798
```

Then open http://localhost:8798.

## Deploy on GitHub Pages

1. Push this folder to a repository (everything in it, including `.nojekyll`).
2. In the repository, open Settings, then Pages, and set the source to the `main` branch, root folder.
3. For the custom domain, add `5aitec.com` under Pages and point the DNS there. GitHub then writes a `CNAME` file.

All asset paths are relative, so the site also works from a sub-path such as `username.github.io/5aitec/`.

## What changed in this version

- The lock-screen portrait (2:3) is shown whole on landscape screens instead of being cropped into the face. Phones still fill the screen.
- The page no longer throws away and redraws itself after loading. The export had dropped the font classes from `<html>`, put head tags inside `<body>`, and baked the export date into the Calendar icon. Each of these made React re-render the whole page.
- Fonts load as Geist from the first frame, with the main font preloaded.
- Black is painted before anything else, so there is no white flash.
- Wallpaper videos show their still frame while the video loads.
- Desktop windows scale up on large monitors.
- Pinch zoom is allowed again. Reduced-motion settings are respected.
- Social preview images use absolute URLs, and the broken Apple touch icon path is fixed.

`polish.css` holds the style changes. It loads after the app's own stylesheet.

## Notes

- The Notes guestbook, the Camera "randoms" wall and meeting requests use Claude artifact storage. On GitHub Pages they show empty, and posting returns "unavailable" until they are wired to a backend.
- On phones the page is served with the desktop markup and swaps to the phone layout as the app starts. The original site chose the layout on the server.
