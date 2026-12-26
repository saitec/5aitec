<p align="center">
  <img src="making-of/media/scene-boot.gif" width="640" alt="The 5aitec desktop unlocking while a phone beside it receives a notification" />
</p>

<h1 align="center">5aitec</h1>

<p align="center"><b>Hosted version:</b> <a href="https://saitec.github.io/5aitec/">saitec.github.io/5aitec</a></p>

<p align="center">
  <b>A portfolio that boots like a phone.</b><br/>
  A static Next.js export dressed as an operating system: lock screen, desktop, dock, apps.<br/><br/>
  <a href="https://saitec.github.io/5aitec/">Live site</a> ·
  <a href="https://saitec.github.io/5aitec/making-of/">The making of</a> ·
  <a href="https://saitec.github.io/5aitec/making-of/notes/">Field notes</a>
</p>

```
 ███████╗ █████╗ ██╗████████╗███████╗ ██████╗
 ██╔════╝██╔══██╗██║╚══██╔══╝██╔════╝██╔════╝      static export · 183 files
 ██████╗ ███████║██║   ██║   █████╗  ██║           0 servers · 0 build steps
 ╚════██╗██╔══██║██║   ██║   ██╔══╝  ██║           React 19 · Geist · Pages
 ██████╔╝██║  ██║██║   ██║   ███████╗╚██████╗
 ╚═════╝ ╚═╝  ╚═╝╚═╝   ╚═╝   ╚══════╝ ╚═════╝      swipe up to unlock ↑
```

These are the field notes from one tuning pass. The site already looked good. This pass made it *behave*: no
redraw after load, the right crop on every screen, windows that use a big monitor, and a first frame that is
already black. Every number below was measured. The method is in [How the numbers were measured](#9-how-the-numbers-were-measured).

---

## Contents

| | |
|---|---|
| [0. The tour](#0-the-tour) | [6. Windows that grow](#6-windows-that-grow-with-big-screens) |
| [1. Anatomy of a static OS](#1-anatomy-of-a-static-os) | [7. Smooth from the first frame](#7-smooth-from-the-first-frame) |
| [2. React threw the page away](#2-react-threw-the-page-away) | [8. Shipping with no CLI](#8-shipping-183-files-with-no-cli) |
| [3. Three tiny lies in the HTML](#3-three-tiny-lies-in-the-html) | [9. How the numbers were measured](#9-how-the-numbers-were-measured) |
| [4. The calendar that froze](#4-the-calendar-that-froze-at-export) | [10. Known limits](#10-known-limits) |
| [5. Portrait photo, landscape screen](#5-portrait-photo-landscape-screen) | [11. Run it, deploy it, read the tree](#11-run-it-deploy-it-read-the-tree) |
| | [12. How the making-of page works](#12-how-the-making-of-page-works) |

---

## 0. The tour

<table>
<tr>
<td width="68%"><img src="making-of/media/desktop-tour.gif" alt="Desktop: lock screen, swipe up, desktop, Photos opens" /></td>
<td width="32%"><img src="making-of/media/phone-tour.gif" alt="Phone: lock screen with notifications, swipe up to the home screen" /></td>
</tr>
<tr>
<td><sub>Desktop at 1440 × 900: the lock screen, a swipe up, the desktop, then Photos from the dock.</sub></td>
<td><sub>Phone at 390 × 844: notifications land, a swipe up, the home screen.</sub></td>
</tr>
</table>

Both recordings are the live GitHub Pages build, captured frame by frame with the Chrome DevTools screencast,
not a screen recorder. More on that in section 9.

---

## 1. Anatomy of a static OS

The whole site is a Next.js App Router page, exported once and then served as plain files. There is no server
and no build step in this repo. The HTML holds a server-rendered snapshot of the desktop. The JavaScript then
*hydrates* it: React walks the existing DOM, attaches its event handlers, and from then on owns the page.

```
  request ─▶ index.html ──────────────────────────────────────────────────────────────┐
               │  <head>   fonts · polish.css · meta                                   │
               │  <body>   SSR snapshot of the desktop shell        (what you see)     │
               │           self.__next_f.push([...])  RSC payload   (what React reads)  │
               ▼                                                                       │
          main-app.js ─▶ React 19 hydrateRoot(document)                                │
               │                                                                       │
               ├─ DOM == what React would render?  ── yes ─▶  attach handlers. done.   │
               │                                                                       │
               └─ no ─▶ error #418 ─▶ throw the DOM away ─▶ render again on the client ─┘
                                        (a full redraw, after first paint)
```

That last branch is the one that matters. Hydration is a contract: the bytes the server wrote must match, node for
node, what React renders on its first pass in the browser. Break it anywhere and React 19 does not patch the
difference. It discards the server HTML for that boundary and renders from scratch. For a page whose root is one
big client component, "that boundary" is the whole desktop.

---

## 2. React threw the page away

<p align="center"><img src="making-of/media/scene-hydration.gif" width="560" alt="A performance timeline: HTML, hydrate, then a red re-render bar after error #418" /></p>

Here is the original export loading at 1440 × 900, median of five cold loads:

```
 0 ms        40          80          120         160
 ├───────────┼───────────┼───────────┼───────────┤
 HTML     ███████████████████████▌                         first paint at 76 ms
 Hydrate                         ██████████▌               
 #418                                      ▲  110 ms       "Minified React error #418"
 Re-render                                 █████████▌      largest paint at 140 ms
```

| Original export, desktop | Value |
|---|---|
| First contentful paint | 76 ms |
| React error #418 | 110 ms after navigation |
| Largest contentful paint | 140 ms |
| Elements removed from the DOM after load | **180 of 219** |

180 of 219 elements were thrown away and rebuilt, about 30 ms after the page had already painted. On a fast Mac
you see a flicker. On a slow phone you see the lock screen arrive twice. Animations restart too, because the nodes
they were running on no longer exist.

After the fix, same machine, same method:

| Fixed build, desktop | Value |
|---|---|
| First contentful paint | 84 ms |
| Largest contentful paint | 84 ms, the same frame |
| Console errors | **0** |
| Elements removed after load | 1, the date script removing itself (section 4) |

The largest paint now *is* the first paint. Nothing is redrawn.

---

## 3. Three tiny lies in the HTML

React's error #418 means "the server HTML didn't match". It does not tell you where. To find out, I put a
`MutationObserver` on the document before any script ran, and added a temporary log inside React's hydration
mismatch path (the minified function that throws #418), printing the DOM node it was looking at. Three culprits
came out, each enough on its own to fail the page.

**Lie 1: the `<html>` tag lost its classes.** Next.js puts the font variables and base classes on `<html>`.
The export had dropped them, so the root element differed before React reached a single child.

```diff
- <html lang="en">
+ <html lang="en" class="__variable_8eaea4 __variable_8c25df h-full antialiased">
```

**Lie 2: a newline.** The export left whitespace between `<body>` and the first element. In the DOM that is a
text node, `"\n"`. React expected an element there and got text.

```diff
- <body class="h-full">⏎
-   <div hidden="">
+ <body class="h-full"><div hidden="">
```

Head tags (`<meta>`, `<link>`) had also ended up inside `<body>`, so the shell was rebuilt as a proper
`<!DOCTYPE html><html><head>…</head><body>` with nothing stray between the tags.

**Lie 3: the date.** The dock's Calendar icon is rendered on the server. The server rendered it on export day,
so the HTML said `Tue 27` forever, and React in the browser rendered *today*.

```diff
- <span>Tue</span><span>27</span>
+ <span>Wed</span><span>16</span>        ← whatever today is, on the reader's clock
```

That one gets its own section, because you can't fix a date by editing the HTML once.

```
   server HTML              first client render           result
  ┌──────────────────┐     ┌──────────────────┐
  │ <html lang=en>   │  ≠  │ <html class=…>   │   ─┐
  │ <body>⏎<div>     │  ≠  │ <body><div>      │   ─┼─▶  any one ≠  ─▶  #418  ─▶  redraw
  │ Tue 27           │  ≠  │ Wed 16           │   ─┘
  └──────────────────┘     └──────────────────┘
```

---

## 4. The calendar that froze at export

<p align="center"><img src="making-of/media/scene-calendar.gif" width="560" alt="A code card streams in eight lines, then the dock's calendar icon rolls from Tue 27 to today" /></p>

The fix is a tiny inline script placed *before* the first Next.js script tag. It runs while the parser is still
reading the HTML, after the dock exists in the DOM and before React starts. It writes today's weekday and date into
the icon's two spans, so by the time React compares, the server HTML already says today:

```js
(function () {
  try {
    var d = new Date(),
        w = d.toLocaleDateString(void 0, { weekday: "short" }),
        n = String(d.getDate());
    document.querySelectorAll('span[style*="18cqw"]').forEach(function (s) {
      s.textContent = w;
      var x = s.nextElementSibling;
      if (x) x.textContent = n;
    });
  } catch (e) {}
  var c = document.currentScript;
  c && c.remove();                       // leave no trace for hydration to trip on
})();
```

Three details make it work:

- **Selector.** The weekday span is the only one sized with `18cqw` (container-query width) in an inline style,
  so `span[style*="18cqw"]` finds every Calendar icon, on the desktop dock and the phone home screen, without
  touching the bundle.
- **Same locale call.** It uses the same `toLocaleDateString` options the component uses, so the text is
  byte-identical to what React will render.
- **It deletes itself.** A `<script>` left in `<body>` is one more node React doesn't expect. So it removes
  itself. That is the one removed element in the "after" table.

---

## 5. Portrait photo, landscape screen

The lock screen hero is a 2:3 portrait. The app drew it with `object-fit: cover`, which is right on a phone and
wrong on a 16:10 laptop. There, cover scales the photo to the full width and crops away two thirds of its height,
cutting through the face.

<p align="center"><img src="making-of/media/aspect-before-after.jpg" width="820" alt="Before: the portrait is cropped at the face. After: the whole portrait on black" /></p>
<p align="center"><sub>Left: the original at 1440 × 900. Right: the fixed build.</sub></p>

```
  phone 390 × 844 (≈ 0.46)            laptop 1440 × 900 (1.6)
  ┌───────────┐                      ┌───────────────────────────────┐
  │ ┌───────┐ │  cover: fills,       │            ┌───────┐          │  contain: whole
  │ │  2:3  │ │  trims the sides     │   black    │  2:3  │  black   │  portrait, anchored
  │ │ photo │ │                      │            │ photo │          │  to the bottom edge
  │ └───────┘ │                      └────────────┴───────┴──────────┘
  └───────────┘
              aspect < 4/5  ─────────────▶  aspect ≥ 4/5
```

The switch is one media query on the viewport's aspect ratio, not its width, because what matters is the shape
of the screen:

```css
img[src$="media/hero.jpg"] { background: #000; object-position: 50% 30%; }

@media (min-aspect-ratio: 4/5) {
  img[src$="media/hero.jpg"] { object-fit: contain; object-position: 50% 100%; }
}
```

Why 4/5? Below it (phones, a narrow window) cover only trims a little from the sides. Above it, cover starts
eating the head. Anchoring to `50% 100%` sits the shoulders on the bottom edge, the way the photo was shot, and
the black bars blend into the photo's own black background. The attribute selector targets the image from
outside the bundle, so the compiled app code didn't change for this.

---

## 6. Windows that grow with big screens

<p align="center"><img src="making-of/media/scene-scale.gif" width="560" alt="The Photos window grows from 950 by 589 to 1216 by 764, with the code change below it" /></p>

App windows are sized for a 1440 × 900 desktop and then scaled. The page chunk computes the factor like this:

```js
k     = Math.min(innerWidth / 1440, innerHeight / 900)
scale = Math.min(1.25, Math.max(1, 1.1 * k))     // before
scale = Math.min(1.6,  Math.max(1, 1.1 * k))     // after: one constant in page-f1f8514f23d6de34.js
```

The 1.25 cap meant every screen bigger than about 1640 × 1020 got the same window. On a 27-inch display, Photos was a
postcard in the middle of a billboard.

| Screen | k | 1.1 × k | Scale before | Scale after |
|---|---|---|---|---|
| 1280 × 800 | 0.89 | 0.98 | 1.00 | 1.00 |
| 1440 × 900 | 1.00 | 1.10 | 1.10 | 1.10 |
| 1920 × 1080 | 1.20 | 1.32 | **1.25** | 1.32 |
| 2560 × 1440 | 1.60 | 1.76 | **1.25** | **1.60** |
| 3840 × 2160 | 2.40 | 2.64 | **1.25** | **1.60** |

Laptops are unchanged. Measured on a 2560 × 1440 viewport, the Photos window went from **950 × 589 to
1216 × 764**, 28% wider. That's exactly 1.6 ÷ 1.25.

<p align="center"><img src="making-of/media/scale-before-after.jpg" width="820" alt="Photos window on a 2560 by 1440 screen, before and after" /></p>

The cap still exists on purpose. Past 1.6, a 1440-designed window starts to look like a zoomed screenshot rather
than an app.

---

## 7. Smooth from the first frame

Hydration was the big one. The rest is a handful of small things that each remove one ugly frame. They all live
in [`polish.css`](polish.css), which loads *after* the app's stylesheet, so it wins without touching the bundle.

```
 live waterfall, saitec.github.io/5aitec, desktop, median of 5 cold loads (ms)

 0         100        200        300        400        500        600
 ├──────────┼──────────┼──────────┼──────────┼──────────┼──────────┼───
 index.html ███████████▌                                                 0 – 115
 Geist.woff2           █████▌               preload in <head>            117 – 172
 polish.css            ███████▊                                          117 – 194
 hero.jpg              ██████████▊                                       117 – 224
                                  ┆ first paint 280 · largest paint 296
 page.js                          ┆ ████                                 296 – 336
 desktop.mp4                      ┆      ██████████████████████████▌     355 – 621
 desktop.jpg  (poster)            ┆       ████▌                          361 – 406
```

| Fix | What it removes |
|---|---|
| `html, body { background: #000 }` and `color-scheme: dark` | The white frame between navigation and the first stylesheet. The page is black from byte one. |
| `<link rel="preload">` for the Geist woff2 | A fallback-font flash. The font arrives by 172 ms, before first paint at 280 ms. |
| Video wallpapers get their own still as a CSS background | A black rectangle while the MP4 buffers. The still covers it until frames decode. |
| `hero-in`: scale 1.04 → 1, no opacity | A hard pop-in of the portrait, without ghosting (below). |
| `max-width: 100%` on media | Sideways scroll from one oversized image on small screens. |
| `prefers-reduced-motion` block | Motion for people who asked the OS for less of it. |
| Viewport meta without `maximum-scale=1, user-scalable=no` | Blocked pinch zoom, an accessibility failure. |

**The fade that wasn't.** The first version of `hero-in` faded the portrait in from transparent. On phones that
was a bug: the lock screen sits *over* the home screen, so for 900 ms you could see the app icons through
Sai's face. The final animation is scale only. The portrait is opaque from its first frame and just settles.

Live, on GitHub Pages, desktop: **first paint 280 ms, largest paint 296 ms, 0 console errors**. That's measured
from this Mac over the network, so it includes the round trips that the local numbers in section 2 don't.

---

## 8. Shipping 183 files with no CLI

The machine this was built on had no `gh` CLI, no stored Git credentials and no SSH key on GitHub. So the
repository was filled the slow way, through GitHub's own web uploader, driven in the browser one folder at a
time:

```
  local git (main, 183 files)
        │
        ├─▶ /upload/main            index.html · polish.css · README · .nojekyll · …   ─┐
        ├─▶ /upload/main/brand      5 files                                             │
        ├─▶ /upload/main/media/…    photos 52 · thumbs 52 · reels 32 · tours 10 · …     ├─ 13 commits
        └─▶ /upload/main/next/…     chunks 11 · app 1 · css 1 · media 2                 │
                                                                                         ─┘
        ▼
  GitHub API: git/trees/main?recursive=1  ──▶  compare blob SHAs with `git ls-files -s`
        ▼
  Settings ▸ Pages ▸ main / (root)  ──▶  https://saitec.github.io/5aitec/   (live within a minute)
```

The uploader has rules you only learn by hitting them:

- **Empty files are rejected.** `.nojekyll` (which tells Pages to serve `_`-prefixed paths and skip Jekyll) had
  to get a one-line comment.
- **Fewer than 100 files per drop.** Fine here: the largest folder has 52.
- **One folder per upload page.** Subfolders mean separate commits, so the history reads "Add files via upload"
  thirteen times.

Uploading in a browser is easy to get subtly wrong: a dropped file, a stale copy. So the last step checks it.
Git names every file by the SHA-1 of its contents, and GitHub's tree API returns those same SHAs. Comparing the
two lists proves the remote matches the local files byte for byte:

```python
remote = {e["path"]: e["sha"] for e in tree["tree"] if e["type"] == "blob"}

local = {}
for line in subprocess.check_output(["git", "ls-files", "-s"]).decode().splitlines():
    meta, path = line.split("\t")              # "100644 <blob sha> 0\t<path>"
    local[path] = meta.split()[1]

print("remote", len(remote), "local", len(local), "truncated", tree.get("truncated"))
print("missing", [p for p in local if p not in remote])
print("extra", [p for p in remote if p not in local])
print("different", [p for p in local if p in remote and remote[p] != local[p]])
```

```
remote 183 local 183 truncated False
missing []
extra []
different []
```

---

## 9. How the numbers were measured

No number on this page is an estimate. Each comes from a script driving headless Chromium (Chrome for Testing,
through `playwright-core`):

- **Before vs after.** The original artifact HTML and the original page chunk were served from one folder, the
  fixed build from another, both by `python3 -m http.server` on the same Mac. Five cold loads each at 1440 × 900.
  Medians reported.
- **Removed elements.** An init script installed a `MutationObserver` on `document.documentElement` before any
  page script ran, and counted every removed element plus its descendants.
- **Errors.** `console.error` was wrapped in the same init script, with a `performance.now()` timestamp.
- **Paints.** `PerformanceObserver` for `paint` (first contentful paint) and `largest-contentful-paint`.
- **Waterfall.** `performance.getEntriesByType('resource')` on the live site, five cold loads, medians of start
  and `responseEnd`.
- **Window sizes.** The Photos window's `getBoundingClientRect()` at a 2560 × 1440 viewport, both builds.
- **GIFs.** `Page.startScreencast` over the Chrome DevTools Protocol, which emits a JPEG for every frame the
  compositor produces, with a timestamp. Those become an ffmpeg concat list with per-frame durations, then a GIF
  through `palettegen` / `paletteuse`. The timing in the GIFs is the page's own timing.

---

## 10. Known limits

Honest list. None of these is hidden by the numbers above.

- **Phones still redraw once.** The export contains only the desktop shell. A phone (iPhone user agent,
  390 × 844) gets the desktop HTML, then React renders the phone shell, and #418 fires. Measured live: 180
  elements replaced, largest paint 424 ms. The real fix is to choose the shell in CSS from the same markup, or to
  export a phone variant. Both need the app's source, which this repo doesn't have.
- **Backends are off.** The Notes guestbook, the Camera "randoms" wall and meeting requests used Claude artifact
  storage. On Pages they show empty, and posting says "unavailable" until they're wired to a real backend.
- **No custom domain yet.** 5aitec.com doesn't point here. Add it under Settings ▸ Pages and set the DNS. GitHub
  then writes the `CNAME` file.

---

## 11. Run it, deploy it, read the tree

```bash
python3 -m http.server 8798     # then open http://localhost:8798
```

All asset paths are relative, so the site works at a domain root or under a sub-path like `/5aitec/`. To deploy a
fork: push everything (including `.nojekyll`), then Settings ▸ Pages ▸ `main` / root.

```
5aitec/
├── index.html            the exported page: SSR shell + RSC payload + the inline date fix
├── polish.css            every style fix in this pass, loaded last
├── manifest.webmanifest  install metadata
├── app-logos/ brand/     dock icons, app icon, social image
├── media/
│   ├── hero.jpg          the 2:3 lock screen portrait
│   ├── photos/ thumbs/   Photos app, full size and grid
│   ├── reels/ tours/     short MP4s with JPEG posters
│   └── wallpapers/       desktop and phone video wallpapers + stills
├── next/static/          the compiled Next.js app (chunks, css, Geist fonts)
└── making-of/            the scroll-through story of this pass
    ├── index.html        one self-contained file, built with Stageshow
    ├── notes/            these notes as a web page
    ├── src/              the scene source (React + the Stageshow kit)
    └── media/            stills and GIFs used here
```

## 12. How the making-of page works

The [making-of page](https://saitec.github.io/5aitec/making-of/) tells this same story as nine full-screen
scenes, one claim per screen, each proven inside a miniature product UI rather than a paragraph. It's built with
[Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow), a React kit for faux product demos.

```
  ┌─ scene (100svh, scroll-snap-align: start) ───────────────────────────────────────┐
  │                                                                                   │
  │   02                         ┌─ <Stage width=640 height=440 play="once"> ──────┐  │
  │   Then React threw           │  ┌─ <Window title="Performance"> ────────────┐  │  │
  │   the page away.             │  │  HTML      ██████                     │  │  │
  │                              │  │  Hydrate         ███      ┌──────────┐│  │  │
  │   110 ms after load,         │  │  Re-render          ███   │ 180      ││  │  │  ◀ satellite
  │   error #418 fired…          │  │  Error #418               │ thrown   ││  │  │    straddles
  │                              │  └───────────────────────────│ away     │┘  │  │    the edge
  │   headline + one line        │      script: a.set({step}) ×4 └──────────┘   │  │
  │                              └────────────────────────────────────────────────┘  │
  └───────────────────────────────────────────────────────────────────────────────────┘
```

**A stage is a design-size canvas.** Each scene is drawn at 640 × 440 and scaled to its column, up to 2× with
`data-ss-fill`, so type and spacing are designed once at true size. Under 560 px wide, each stage swaps to a
*compact* design at 358 px. That's a second composition with tighter crops and moved satellites, not the wide one
squeezed.

**The story is a script, not CSS keyframes.** Every scene's motion is an async function over an `Act`:

```ts
async function hydScript(a: Act<{ step: number }>) {
  for (let i = 1; i <= 4; i++) {
    await a.wait(i === 1 ? 600 : 850)   // reading time between beats
    await a.set({ step: i })            // HTML → hydrate → #418 → re-render + count
  }
}
```

`set` changes scene state, React re-renders, and the kit's motion parts handle the frames. `Count` rolls 0 → 180
digit by digit, `Roll` animates only the changed span of `Tue → Wed`, `Collapse` opens the console row so the
rows below move with it, and `Code` streams lines in without reflowing. The one cursor (scene 5) moves to a
measured target, `a.move('contain')`, never a hard-coded coordinate. So it still lands on the button in the
compact layout.

**Every scene has a poster.** `play="once"` runs the script the first time the stage scrolls into view and then
holds the ending. With `prefers-reduced-motion`, or before scripts run, the stage shows its `poster` state
instead: the finished frame, with the result on screen (the 180, the green checks, the rolled date). A screenshot
of the page tells the whole story without motion.

**Real pixels inside fake chrome.** The windows, phone frames, status bars and notifications come from the kit's
geometry. What's *inside* them is the product: stills of the live site captured with the same screencast
pipeline, the real hero photo, real dock icons, real thumbnails, and every number from section 9. The calendar
scene rolls to the *reader's* date, computed when the page loads, which is the whole point of section 4.

**One file.** Vite plus `vite-plugin-singlefile` inline the React app, the kit and all CSS into a single
`index.html` (about 450 KB, 118 KB gzipped). Images stay external, and fonts come from the portfolio's own Geist
files one folder up. Nothing to build on the server, same as the site it describes.

---

## Credits

The [making-of page](https://saitec.github.io/5aitec/making-of/) is nine scroll-snapped scenes of miniature
product UI. It was built with **[Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow)** by Benji
Taylor (MIT): a React kit for faux product demos with real window and phone geometry, a scripted `Act` timeline,
and a cursor that only moves when something causes it to. The scene source is in
[`making-of/src`](making-of/src). Every image inside the scenes is the real site, captured from the live build.

<p align="center"><sub>Built by Sai · <a href="https://x.com/5aitec">@5aitec</a></sub></p>
