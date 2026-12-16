import { Badge, BrandMark, Check, Code, Collapse, Count, LockScreen, Notification, Phone, Prompt, Roll, Segmented, Stage, Window, Bar, type Act } from '../kit'
import './scenes.css'

// Nine scenes for the 5aitec making-of page. Every number on them was measured
// on the real site (see the field notes); every image is the real product.
// Paths: SITE is the portfolio one folder up, SHOT the stills beside this page.
const SITE = '../'
const SHOT = './media/'

// Today, as the viewer's own clock has it: the page is about a date that froze
const NOW = new Date()
const TODAY = {
  short: NOW.toLocaleDateString('en-GB', { weekday: 'short' }),
  day: String(NOW.getDate()),
  long: NOW.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''),
  time: NOW.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
}

const phoneWall = `#000 url(${SITE}media/hero.jpg) 50% 30% / cover no-repeat`

/* 1 ─ Boot: the desktop unlocks, the phone gets a notification ─────────── */

type Boot = { screen: 0 | 1 | 2; note: boolean }
async function bootScript(a: Act<Boot>) {
  await a.wait(900)
  await a.set({ note: true })
  await a.wait(1300)
  await a.set({ screen: 1 })
  await a.wait(1700)
  await a.set({ screen: 2 })
  await a.wait(1200)
}

export function BootScene() {
  return (
    <Stage<Boot> width={640} height={440} compact={{ below: 560, width: 358, height: 440 }} initial={{ screen: 0, note: false }} poster={{ screen: 2, note: true }} script={bootScript} play="once" className="mo mo-boot">
      {(s) => (
        <>
          <Window url="saitec.github.io/5aitec" urlShape="pill" className="mo-hero-win">
            <div className="mo-screen" data-screen={s.screen}>
              <img className="mo-shot mo-shot--home" src={`${SHOT}desktop-home.jpg`} alt="" />
              <img className="mo-shot mo-shot--photos" src={`${SHOT}desktop-photos.jpg`} alt="" />
              <img className="mo-shot mo-shot--lock" src={`${SHOT}desktop-lock.jpg`} alt="" />
            </div>
          </Window>
          <Phone width={236} frame="pro" dark wallpaper={phoneWall} time={TODAY.time} className="mo-boot-phone">
            <LockScreen size="satellite" stack="top" date={TODAY.long} time={TODAY.time}>
              <Collapse open={s.note} reveal="drop">
                <Notification icon={<img src={`${SITE}brand/shopos-icon.png`} alt="" width={20} height={20} style={{ borderRadius: 5 }} />} title="Meet ShopOS V5" body="AI agents plus human squads, running the whole commerce stack for D2C brands." />
              </Collapse>
            </LockScreen>
          </Phone>
        </>
      )}
    </Stage>
  )
}

/* 2 ─ The hydration failure, on a performance timeline ─────────────────── */

type Hyd = { step: number }
async function hydScript(a: Act<Hyd>) {
  for (let i = 1; i <= 4; i++) {
    await a.wait(i === 1 ? 600 : 850)
    await a.set({ step: i })
  }
  await a.wait(1400)
}
const MS = (n: number) => `${(n / 160) * 100}%`
function Span({ from, to, on, kind }: { from: number; to: number; on: boolean; kind: string }) {
  return <span className="mo-span" data-kind={kind} data-on={on || undefined} style={{ left: MS(from), width: MS(to - from) }} />
}

export function HydrationScene() {
  return (
    <Stage<Hyd> width={640} height={440} compact={{ below: 560, width: 358, height: 460 }} initial={{ step: 0 }} poster={{ step: 4 }} script={hydScript} play="once" className="mo mo-hyd">
      {(s) => (
        <>
          <Window title="Performance" className="mo-hyd-win">
            <div className="mo-hyd-body">
              <div className="mo-ruler">
                <span />
                <div className="mo-ticks">
                  {[0, 40, 80, 120, 160].map((t) => (
                    <span key={t} style={{ left: MS(t) }}>{t} ms</span>
                  ))}
                </div>
              </div>
              {[
                { label: 'HTML', span: <Span from={0} to={76} on={s.step >= 1} kind="html" /> },
                { label: 'Hydrate', span: <Span from={76} to={110} on={s.step >= 2} kind="hydrate" /> },
                { label: 'Re-render', span: <Span from={110} to={140} on={s.step >= 4} kind="rerender" /> },
              ].map((r) => (
                <div key={r.label} className="mo-track">
                  <span className="mo-track__label">{r.label}</span>
                  <div className="mo-track__lane">{r.span}</div>
                </div>
              ))}
              <div className="mo-marks">
                <span />
                <div className="mo-marks__lane">
                  <span className="mo-mark" data-on={s.step >= 1 || undefined} style={{ left: MS(76) }}>First paint</span>
                  <span className="mo-mark mo-mark--err" data-on={s.step >= 3 || undefined} style={{ left: MS(110) }}>#418</span>
                </div>
              </div>
              <div className="mo-console">
                <Collapse open={s.step >= 3}>
                  <div className="mo-console__err">
                    <Badge tone="danger">Error</Badge>
                    <span>Minified React error #418</span>
                  </div>
                </Collapse>
                {[180, 140, 210].map((w, i) => (
                  <div key={i} className="mo-console__row"><Bar w={w} h={5} tone={2} /></div>
                ))}
              </div>
            </div>
          </Window>
          <div className="mo-kpi mo-hyd-kpi" data-on={s.step >= 4 || undefined}>
            <span className="mo-kpi__label">Thrown away</span>
            <Count className="mo-kpi__value" value={s.step >= 4 ? 180 : 0} duration={900} />
            <span className="mo-kpi__meta">of 219 elements, rebuilt on the client</span>
          </div>
        </>
      )}
    </Stage>
  )
}

/* 3 ─ The three mismatches, fixed one by one ───────────────────────────── */

type Diff = { fixed: number }
async function diffScript(a: Act<Diff>) {
  await a.wait(900)
  for (let i = 1; i <= 3; i++) {
    await a.set({ fixed: i })
    await a.wait(1000)
  }
  await a.wait(1200)
}
const PAIRS = [
  ['<html lang="en">', '<html lang="en" class="__variable_8eaea4 h-full">'],
  ['<body class="h-full">↵', '<body class="h-full"><div hidden="">'],
  ['<span>Tue</span><span>27</span>', `<span>${TODAY.short}</span><span>${TODAY.day}</span>`],
]

export function DiffScene() {
  return (
    <Stage<Diff> width={640} height={440} compact={{ below: 560, width: 358, height: 440 }} initial={{ fixed: 0 }} poster={{ fixed: 3 }} script={diffScript} play="once" className="mo mo-diff">
      {(s) => (
        <Window title="index.html" className="mo-diff-win">
          <div className="mo-diff-body">
            <div className="mo-diff-head">
              <span className="mo-diff-title">Server HTML vs. first client render</span>
              <Badge tone={s.fixed === 3 ? 'success' : 'danger'}>
                <Roll>{`${3 - s.fixed} mismatch${3 - s.fixed === 1 ? '' : 'es'}`}</Roll>
              </Badge>
            </div>
            {PAIRS.map(([bad, good], i) => (
              <div key={i} className="mo-pair" data-fixed={s.fixed > i || undefined}>
                <Code numbers={false} count={s.fixed > i ? 2 : 1} lines={[{ text: bad, kind: 'del' }, { text: good, kind: 'add' }]} />
                <Check on={s.fixed > i} size={18} />
              </div>
            ))}
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* 4 ─ The dock's calendar, set by eight lines that run before React ───── */

type Cal = { lines: number; fixed: boolean }
async function calScript(a: Act<Cal>) {
  await a.wait(700)
  for (let i = 1; i <= 8; i++) {
    await a.set({ lines: i })
    await a.wait(130)
  }
  await a.wait(500)
  await a.set({ fixed: true })
  await a.wait(1800)
}
const DATE_FIX = [
  '(function () {',
  '  var d = new Date()',
  "  var w = d.toLocaleDateString(undefined, { weekday: 'short' })",
  "  document.querySelectorAll('span[style*=\"18cqw\"]').forEach(function (s) {",
  '    s.textContent = w; s.nextElementSibling.textContent = d.getDate()',
  '  })',
  '  document.currentScript.remove()',
  '})()',
]
const DOCK = ['apple-photos-dark.svg', 'apple-safari-dark.svg', 'apple-notes-dark.svg', 'apple-mail-dark.svg', 'x.webp']

export function CalendarScene() {
  return (
    <Stage<Cal> width={640} height={440} compact={{ below: 560, width: 358, height: 440 }} initial={{ lines: 0, fixed: false }} poster={{ lines: 8, fixed: true }} script={calScript} play="once" className="mo mo-cal">
      {(s) => (
        <>
          <div className="mo-cal-wall" style={{ backgroundImage: `url(${SHOT}desktop-home.jpg)` }} />
          <div className="mo-cal-code">
            <div className="mo-cal-code__head">
              <span>Inline, before the first script</span>
              <Badge tone="accent">{s.fixed ? 'Ran' : 'Waiting'}</Badge>
            </div>
            <Code lines={DATE_FIX} count={s.lines} />
          </div>
          <div className="mo-dock">
            <div className="mo-calicon" data-fixed={s.fixed || undefined}>
              <span className="mo-calicon__wd"><Roll>{s.fixed ? TODAY.short : 'Tue'}</Roll></span>
              <span className="mo-calicon__day"><Roll>{s.fixed ? TODAY.day : '27'}</Roll></span>
            </div>
            {DOCK.map((f) => (
              <img key={f} className="mo-dock__icon" src={`${SITE}app-logos/${f}`} alt="" />
            ))}
          </div>
        </>
      )}
    </Stage>
  )
}

/* 5 ─ Cover vs contain on a landscape screen ───────────────────────────── */

type Fit = { mode: 0 | 1 }
async function fitScript(a: Act<Fit>) {
  await a.wait(1100)
  await a.move('contain')
  await a.click()
  await a.set({ mode: 1 })
  await a.wait(2200)
}

export function AspectScene() {
  return (
    <Stage<Fit> width={640} height={440} compact={{ below: 560, width: 358, height: 440 }} initial={{ mode: 0 }} poster={{ mode: 1 }} script={fitScript} play="once" cursor={{ at: { x: 560, y: 420 }, style: 'real' }} className="mo mo-fit">
      {(s) => (
        <>
          <Window url="saitec.github.io/5aitec" urlShape="pill" className="mo-fit-win">
            <div className="mo-fit-screen" data-mode={s.mode}>
              <img className="mo-fit-img mo-fit-img--cover" src={`${SITE}media/hero.jpg`} alt="" />
              <img className="mo-fit-img mo-fit-img--contain" src={`${SITE}media/hero.jpg`} alt="" />
              <div className="mo-fit-clock">
                <span>{TODAY.long}</span>
                <strong>{TODAY.time}</strong>
              </div>
            </div>
          </Window>
          <div className="mo-fit-card">
            <Segmented items={['Cover', 'Contain']} value={s.mode} targets={['cover', 'contain']} cursor="pointer" />
            <code>@media (min-aspect-ratio: 4/5)</code>
          </div>
        </>
      )}
    </Stage>
  )
}

/* 6 ─ The window scale cap, 1.25 to 1.6 ───────────────────────────────── */

type Grow = { step: number }
async function growScript(a: Act<Grow>) {
  await a.wait(900)
  await a.set({ step: 1 })
  await a.wait(900)
  await a.set({ step: 2 })
  await a.wait(2200)
}
const THUMBS = ['made-001', 'made-002', 'made-003', 'made-005', 'made-006', 'made-007', 'made-008', 'made-009']

export function ScaleScene() {
  return (
    <Stage<Grow> width={640} height={440} compact={{ below: 560, width: 358, height: 460 }} initial={{ step: 0 }} poster={{ step: 2 }} script={growScript} play="once" className="mo mo-grow">
      {(s) => (
        <>
          <div className="mo-grow-wall" style={{ backgroundImage: `url(${SHOT}desktop-home.jpg)` }} />
          <div className="mo-grow-ghost" data-on={s.step >= 2 || undefined}>
            <span>950 × 589</span>
          </div>
          <div className="mo-grow-win" data-big={s.step >= 2 || undefined}>
            <Window title="Photos" className="mo-photos">
              <span className="mo-grow-size" data-on={s.step >= 2 || undefined}>1216 × 764</span>
              <div className="mo-photos__grid">
                {THUMBS.map((t) => (
                  <img key={t} src={`${SITE}media/thumbs/${t}.jpg`} alt="" />
                ))}
              </div>
            </Window>
          </div>
          <div className="mo-grow-code">
            <Code
              numbers={false}
              count={s.step >= 1 ? 3 : 2}
              lines={[
                { text: '// k = min(w / 1440, h / 900), 2560 × 1440 → 1.6' },
                { text: 'scale = Math.min(1.25, Math.max(1, 1.1 * k))', kind: 'del' },
                { text: 'scale = Math.min(1.6, Math.max(1, 1.1 * k))', kind: 'add' },
              ]}
            />
          </div>
        </>
      )}
    </Stage>
  )
}

/* 7 ─ The load waterfall, measured on GitHub Pages ────────────────────── */

type Net = { step: number }
async function netScript(a: Act<Net>) {
  await a.wait(500)
  for (let i = 1; i <= 7; i++) {
    await a.set({ step: i })
    await a.wait(260)
  }
  await a.wait(400)
  await a.set({ step: 8 })
  await a.wait(1800)
}
const REQS = [
  { name: 'index.html', from: 0, to: 115 },
  { name: 'Geist.woff2', tag: 'preload', from: 117, to: 172 },
  { name: 'polish.css', from: 117, to: 194 },
  { name: 'hero.jpg', from: 117, to: 224 },
  { name: 'page.js', from: 296, to: 336 },
  { name: 'desktop.jpg', tag: 'poster', from: 361, to: 406 },
  { name: 'desktop.mp4', from: 355, to: 621 },
]
const NMS = (n: number) => `${(n / 650) * 100}%`

export function LoadScene() {
  return (
    <Stage<Net> width={640} height={440} compact={{ below: 560, width: 358, height: 460 }} initial={{ step: 0 }} poster={{ step: 8 }} script={netScript} play="once" className="mo mo-net">
      {(s) => (
        <>
          <Window title="Network" className="mo-net-win">
            <div className="mo-net-body">
              <div className="mo-net-lanes">
                <span className="mo-net-paint" data-on={s.step >= 8 || undefined} style={{ left: NMS(280) }}>
                  <em>First paint 280 ms</em>
                </span>
              </div>
              {REQS.map((r, i) => (
                <div key={r.name} className="mo-net-row">
                  <span className="mo-net-name">
                    {r.name}
                    {r.tag && <Badge>{r.tag}</Badge>}
                  </span>
                  <div className="mo-net-lane">
                    <span className="mo-net-bar" data-on={s.step > i || undefined} data-kind={r.tag ?? (r.name.endsWith('mp4') ? 'video' : '')} style={{ left: NMS(r.from), width: NMS(r.to - r.from) }} />
                  </div>
                </div>
              ))}
            </div>
          </Window>
          <div className="mo-kpi mo-net-kpi" data-on={s.step >= 8 || undefined}>
            <span className="mo-kpi__label">Largest paint</span>
            <span className="mo-kpi__num">
              <Count className="mo-kpi__value" value={s.step >= 8 ? 296 : 0} duration={900} />
              <span className="mo-kpi__unit">ms</span>
            </span>
            <Badge tone="success">0 console errors</Badge>
          </div>
        </>
      )}
    </Stage>
  )
}

/* 8 ─ Shipping: 183 files, verified blob by blob ───────────────────────── */

type Ship = { lines: number; live: boolean }
async function shipScript(a: Act<Ship>) {
  await a.wait(600)
  for (let i = 1; i <= 5; i++) {
    await a.set({ lines: i })
    await a.wait(i === 1 ? 900 : 300)
  }
  await a.wait(500)
  await a.set({ live: true })
  await a.wait(1800)
}

export function ShipScene() {
  return (
    <Stage<Ship> width={640} height={440} compact={{ below: 560, width: 358, height: 460 }} initial={{ lines: 0, live: false }} poster={{ lines: 5, live: true }} script={shipScript} play="once" className="mo mo-ship">
      {(s) => (
        <>
          <Window chrome="terminal" title="5aitec-site — zsh" className="mo-term">
            <div className="mo-term-body">
              <div className="mo-line ctx" data-on><Prompt path="~/5aitec-site">git log --oneline</Prompt></div>
              <div className="mo-line dim ctx" data-on>6ffd5d2 Give .nojekyll content so the web uploader accepts it</div>
              <div className="mo-line dim ctx" data-on>52b2b5f 5aitec site: aspect ratio, smooth load and polish</div>
              <div className="mo-line" data-on><Prompt path="~/5aitec-site">git ls-files | wc -l</Prompt></div>
              <div className="mo-line dim" data-on>     183</div>
              <div data-on={s.lines >= 1 || undefined} className="mo-line"><Prompt path="~/5aitec-site">curl -s $TREE | python3 compare.py</Prompt></div>
              <div data-on={s.lines >= 2 || undefined} className="mo-line">remote 183  local 183  truncated False</div>
              <div data-on={s.lines >= 3 || undefined} className="mo-line ok">missing    []</div>
              <div data-on={s.lines >= 4 || undefined} className="mo-line ok">extra      []</div>
              <div data-on={s.lines >= 5 || undefined} className="mo-line ok">different  []</div>
            </div>
          </Window>
          <div className="mo-pages" data-on={s.live || undefined}>
            <div className="mo-pages__head">
              <BrandMark brand="github" size={22} />
              <span className="mo-pages__title">GitHub Pages</span>
              <Badge tone={s.live ? 'success' : 'neutral'} dot>{s.live ? 'Live' : 'Building'}</Badge>
            </div>
            <span className="mo-pages__url">saitec.github.io/5aitec</span>
            <div className="mo-pages__row">
              <span>Files</span>
              <Count value={s.lines >= 2 ? 183 : 0} duration={900} />
            </div>
            <div className="mo-pages__row">
              <span>Branch</span>
              <span>main · / (root)</span>
            </div>
          </div>
        </>
      )}
    </Stage>
  )
}

/* 9 ─ Close: the phone from the first scene, now unlocked ──────────────── */

type Open = { open: boolean }
async function openScript(a: Act<Open>) {
  await a.wait(1200)
  await a.set({ open: true })
  await a.wait(2000)
}

export function ClosePhone() {
  return (
    <Stage<Open> width={560} height={480} compact={{ below: 520, width: 358, height: 440 }} initial={{ open: false }} poster={{ open: true }} script={openScript} play="once" className="mo mo-close">
      {(s) => (
        <Phone width={300} frame="pro" dark time={TODAY.time} className="mo-close-phone">
          <div className="mo-close-screen" data-open={s.open || undefined}>
            <img className="mo-close-bg" src={`${SHOT}phone-home.jpg`} alt="" />
            <img className="mo-close-home" src={`${SHOT}phone-home.jpg`} alt="" />
            <div className="mo-close-lock" style={{ background: phoneWall }}>
              <LockScreen date={TODAY.long} time={TODAY.time} controls={false} />
            </div>
          </div>
        </Phone>
      )}
    </Stage>
  )
}
