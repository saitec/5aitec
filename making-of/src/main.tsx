import { StrictMode, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { AspectScene, BootScene, CalendarScene, ClosePhone, DiffScene, HydrationScene, LoadScene, ScaleScene, ShipScene } from './scenes'
import './page.css'

const REPO = 'https://github.com/saitec/5aitec'

type Scene = { id: string; title: ReactNode; line: ReactNode; Demo: () => JSX.Element; extra?: ReactNode }

const SCENES: Scene[] = [
  { id: 'boot', title: 'A portfolio that boots like a phone.', line: '5aitec is a static Next.js export dressed as an operating system. This is how it got smooth.', Demo: BootScene },
  { id: 'hydration', title: 'Then React threw the page away.', line: '110 ms after load, error #418 fired and 180 of 219 elements were rebuilt from scratch.', Demo: HydrationScene },
  { id: 'mismatch', title: 'Three tiny lies in the HTML.', line: 'The server markup and the first client render disagreed in three places. Any one is enough.', Demo: DiffScene },
  { id: 'calendar', title: 'The calendar froze at export.', line: 'The dock said Tue 27 forever. Eight lines now run before React and set today.', Demo: CalendarScene },
  { id: 'aspect', title: 'Portrait photo, landscape screen.', line: 'Wide screens now show the whole portrait on black, instead of cropping it at the eyes.', Demo: AspectScene },
  { id: 'scale', title: 'Windows grow with big screens.', line: 'The scale cap moved from 1.25× to 1.6×. On a 2560 display, Photos opens 28% wider.', Demo: ScaleScene },
  { id: 'load', title: 'Smooth from the first frame.', line: 'The font preloads, the video starts on a still, the page is black before anything paints.', Demo: LoadScene },
  { id: 'ship', title: '183 files. No server.', line: 'Uploaded folder by folder, then checked blob by blob against git. Pages does the rest.', Demo: ShipScene },
  {
    id: 'open',
    title: 'Open it. Swipe up.',
    line: 'The live site, the full field notes and the source are one click away.',
    Demo: ClosePhone,
    extra: (
      <div className="actions">
        <a className="btn btn--primary" href="../">Open 5aitec</a>
        <a className="btn" href="notes/">Read the field notes</a>
        <a className="btn" href={REPO}>View the source</a>
      </div>
    ),
  },
]

function useReveal() {
  const ref = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen] as const
}

function SceneSection({ s, i }: { s: Scene; i: number }) {
  const [ref, seen] = useReveal()
  return (
    <section ref={ref} id={s.id} className="scene" data-side={i % 2 ? 'right' : 'left'} data-in={seen || undefined}>
      <div className="copy">
        <span className="num" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
        <h2>{s.title}</h2>
        <p>{s.line}</p>
        {s.extra}
      </div>
      <div className="pic" data-ss-fill><s.Demo /></div>
    </section>
  )
}

function Progress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      setP(max > 0 ? scrollY / max : 0)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => {
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
    }
  }, [])
  return <span className="progress" style={{ transform: `scaleX(${p})` }} />
}

function Page() {
  return (
    <>
      <header className="top">
        <a className="brand" href="#boot">
          <img src="../brand/5aitec-icon-192.png" alt="" width={22} height={22} />
          <span>5aitec</span>
          <em>The making of</em>
        </a>
        <nav>
          <a href="../">Live site</a>
          <a href="notes/">Field notes</a>
          <a href={REPO}>GitHub</a>
        </nav>
        <Progress />
      </header>
      <main>
        {SCENES.map((s, i) => (
          <SceneSection key={s.id} s={s} i={i} />
        ))}
      </main>
      <footer className="foot">
        <span>
          Scenes built with <a href="https://github.com/benjitaylor/skills/tree/main/stageshow">Stageshow</a> by Benji Taylor (MIT). Numbers measured on the live site, December 2026.
        </span>
        <a href="notes/">How every number was measured →</a>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
