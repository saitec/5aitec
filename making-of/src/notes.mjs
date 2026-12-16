import { Marked } from 'marked'
import fs from 'node:fs'
const src = fs.readFileSync('../../README.md', 'utf8')
  .replaceAll('making-of/media/', '../media/')
  .replace('](polish.css)', '](https://github.com/saitec/5aitec/blob/main/polish.css)')
  .replace('](making-of/src)', '](https://github.com/saitec/5aitec/tree/main/making-of/src)')
  .replaceAll('https://saitec.github.io/5aitec/making-of/notes/', './')
  .replaceAll('https://saitec.github.io/5aitec/making-of/', '../')
  .replaceAll('https://saitec.github.io/5aitec/', '../../')
const slug = (t) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s/g, '-')
const marked = new Marked({ gfm: true })
marked.use({ renderer: { heading({ tokens, depth, text }) { const html = this.parser.parseInline(tokens); return `<h${depth} id="${slug(text)}">${html}</h${depth}>\n` } } })
const body = marked.parse(src)
const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>5aitec — field notes</title>
<meta name="description" content="Field notes on tuning the 5aitec portfolio: hydration, aspect ratio, window scaling, loading and shipping, with every number measured.">
<meta property="og:image" content="https://saitec.github.io/5aitec/making-of/media/aspect-before-after.jpg">
<link rel="icon" href="../../brand/5aitec-icon-192.png">
<link rel="preload" href="../../next/static/media/22a5144ee8d83bca-s.p.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face{font-family:Geist;src:url(../../next/static/media/22a5144ee8d83bca-s.p.woff2) format('woff2');font-weight:100 900;font-display:swap}
@font-face{font-family:'Geist Mono';src:url(../../next/static/media/7d4881bb7e1bf84d-s.p.woff2) format('woff2');font-weight:100 900;font-display:swap}
:root{--ink:#161512;--muted:#6f6c64;--ground:#f6f5f1;--line:#e4e2da;--accent:#b8931f;--code:#11110f}
*{box-sizing:border-box}html{background:var(--ground);scroll-padding-top:72px}
body{margin:0;color:var(--ink);font:400 17px/1.65 Geist,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.top{position:sticky;top:0;z-index:5;height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;background:rgba(246,245,241,.78);backdrop-filter:blur(16px) saturate(1.6);-webkit-backdrop-filter:blur(16px) saturate(1.6);border-bottom:1px solid rgba(0,0,0,.06)}
.top a{color:inherit;text-decoration:none}.brand{display:flex;align-items:center;gap:9px;font-weight:600;font-size:15px}.brand em{font-style:normal;font-weight:400;color:var(--muted);padding-left:9px;border-left:1px solid var(--line)}
.top nav{display:flex;gap:20px;font-size:14px}.top nav a{color:var(--muted)}.top nav a:hover{color:var(--ink)}
article{max-width:860px;margin:0 auto;padding:56px 24px 96px}
h1{font-size:64px;font-weight:300;letter-spacing:-.04em;line-height:1.02;margin:24px 0 8px}
h2{font-size:34px;font-weight:350;letter-spacing:-.025em;line-height:1.15;margin:72px 0 18px}
p,li{color:#2b2a26}p b,strong{font-weight:600;color:var(--ink)}
a{color:var(--ink);text-decoration-color:var(--accent);text-underline-offset:3px}
hr{border:0;border-top:1px solid var(--line);margin:56px 0}
img{max-width:100%;height:auto;border-radius:14px}
pre{background:var(--code);color:#e8e6df;padding:18px 20px;border-radius:14px;overflow:auto;font:13px/1.55 'Geist Mono',ui-monospace,monospace;margin:22px 0}
code{font-family:'Geist Mono',ui-monospace,monospace;font-size:.86em}
:not(pre)>code{background:#ebe9e2;padding:.12em .38em;border-radius:6px}
table{border-collapse:collapse;width:100%;margin:22px 0;font-size:15px}
th,td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}th{font-weight:600}
td img{border-radius:10px}
sub{color:var(--muted);font-size:13px}
.lang-diff .add{color:#7fd39b}
@media (max-width:700px){h1{font-size:44px}h2{font-size:27px}pre{font-size:11px;padding:14px}body{font-size:16px}.brand em{display:none}.top nav{gap:12px;font-size:13px}}
</style></head><body>
<header class="top"><a class="brand" href="../"><img src="../../brand/5aitec-icon-192.png" width="22" height="22" alt="" style="border-radius:0"><span>5aitec</span><em>Field notes</em></a>
<nav><a href="../../">Live site</a><a href="../">Making of</a><a href="https://github.com/saitec/5aitec">GitHub</a></nav></header>
<article>${body}</article>
</body></html>`
fs.mkdirSync('../notes', { recursive: true })
fs.writeFileSync('../notes/index.html', page)
console.log('notes', page.length)
