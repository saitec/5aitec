# Changing something

This is the finished, exported site, so some things are easy to change here and some aren't.

## Easy

| I want to | Do this |
|---|---|
| Swap a photo | Replace the file in `media/photos/` and its small copy in `media/thumbs/`. Keep both names |
| Swap the lock screen portrait | Replace `media/hero.jpg`, 2:3 |
| Change the share picture | Replace `brand/og.jpg` |
| Fix a style | Add it to `polish.css` |

You can do all of these on GitHub in the browser.

## Hard

Words on the desktop live in two places: `index.html` and the compiled code in `next/static/`. Change both to exactly the same thing or the page flickers and redraws. If you have the original Next.js project, change it there and export again.

## Look before you push

```bash
python3 -m http.server 8798
```

Open http://localhost:8798, unlock it, open a couple of apps, then try a phone-sized window. Nothing checks this for you.

A push to `main` is live in a minute or two.

## If a bad version goes live

`git revert <commit>` and push. The old version comes back the same way the bad one arrived.

## You see this, do that

| You see | Do |
|---|---|
| The page flashes once after loading | The words in the HTML and the code don't match |
| An old picture | Your browser kept it. Reload without the cache |
| Files under `next/` missing on a fork | `.nojekyll` got lost |
