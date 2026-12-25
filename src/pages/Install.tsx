import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { heavy, install, useApp } from '../app'
import { Link } from '../ui/bits'
import '../ui/install.css'

const ways = [
  { id: 'ios', name: 'iPhone and iPad', steps: ['Open this page in Safari.', 'Tap the Share button.', 'Choose “Add to Home Screen”.'] },
  { id: 'mac', name: 'Safari on a Mac', steps: ['Open the File menu at the top of the screen.', 'Choose “Add to Dock”.'] },
  { id: 'chrome', name: 'Chrome and Edge on a computer', steps: ['Look at the right end of the address bar.', 'Press the install button, and confirm.'] },
  { id: 'android', name: 'Android', steps: ['Open the browser’s menu.', 'Choose “Install app” or “Add to Home screen”.'] },
]

function here() {
  const a = navigator.userAgent
  if (/iPhone|iPad/.test(a) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(a)) return 'android'
  if (/Chrome\//.test(a)) return 'chrome'
  return /Macintosh.*Safari/.test(a) && !/Firefox/.test(a) ? 'mac' : ''
}

export default function Install() {
  const { offer, installed } = useApp()
  const [mine] = useState(here)
  const [saved, setSaved] = useState<boolean | null>(null), [state, setState] = useState<'' | 'busy' | 'failed'>('')
  useEffect(() => { document.title = 'Install the app | Codelantern'; heavy().then(setSaved) }, [])
  const get = async () => { setState('busy'); const all = await heavy(true); setSaved(all); setState(all ? '' : 'failed') }
  const way = ways.find((w) => w.id === mine), rest = ways.filter((w) => w !== way)
  const own = mine === 'ios' || mine === 'mac'
  return (
    <main id="main" className="wrap install">
      <header>
        <h1>{installed ? 'You are in the app' : 'Keep Codelantern close'}</h1>
        <p>{installed ? 'It has its own window, and the lessons open without a connection.' : 'Install it like an app. It gets its own icon and window, and the lessons open without a connection.'}</p>
      </header>
      {!installed && <section className="sheet">
        <h2>{way ? `On this device: ${way.name}` : 'Your browser'}</h2>
        {own && <p>The app starts with empty progress. <Link to="/me#backup" viewTransition>Download a backup</Link> first, then open it in the app.</p>}
        {offer ? <button type="button" className="btn hot big" onClick={install}>Install the app</button>
          : way ? <ol>{way.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          : <p>This browser may not be able to install it. Try Chrome, Edge or Safari.</p>}
      </section>}
      {saved !== null && <section className="sheet">
        <h2>Python and SQL without a connection</h2>
        <p role="status">{saved ? <><Check aria-hidden strokeWidth={3.5} /> Saved on this device. You can run code anywhere.</>
          : state === 'busy' ? 'Downloading. You can go on reading.'
          : state === 'failed' ? 'That did not work. Check your connection and the free space on this device.'
          : 'They are saved the first time you run something. Or get both now, before a trip. It is about 20 MB.'}</p>
        {!saved && state !== 'busy' && <button type="button" className="btn big" onClick={get}>{state ? 'Try again' : 'Download both'}</button>}
      </section>}
      {!installed && <section>
        <h2>On another device</h2>
        <div className="install-ways">{rest.map((w) => <div key={w.id}><h3>{w.name}</h3><ol>{w.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>)}</div>
      </section>}
    </main>
  )
}
