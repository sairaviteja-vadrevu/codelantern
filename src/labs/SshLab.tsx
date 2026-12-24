import { useEffect, useRef, useState } from 'react'
import { Machine } from '../ui/art'
import { Beats, One, Row } from './kit'
import type { LabProps } from './types'

type Line = { p?: 'you' | 'srv'; t: string }
const PROMPT = { you: 'you@laptop ~ $', srv: 'deploy@server ~ $' }
const IP = '203.0.113.7'
/** The one command each step is about */
const suggest = ['whoami', 'ssh-keygen -t ed25519', `ssh-copy-id deploy@${IP}`, `ssh deploy@${IP}`, 'cat notes.txt']

const serverFiles: Record<string, string> = {
  'notes.txt': 'You made it! This file lives on another computer.\nNothing on your laptop has this text except your screen.',
  'app.js': "import http from 'node:http'\nhttp.createServer((req, res) => res.end('Hello')).listen(3000)",
}
const laptopFiles: Record<string, string> = { 'todo.txt': '1. make a key\n2. log in to the server\n3. feel clever' }

export default function SshLab(p: LabProps) {
  if (p.step < 5) return <Terminal {...p} />
  return (
    <Beats done={p.done} start="Bots are trying passwords, day and night." beats={[['Turn off password login', 'Now they can guess for ever.', 'Only a key opens this door, and a key cannot be guessed.', 'good']]}>
      {(n) => <Row>{[['root', '123456'], ['admin', 'password'], ['deploy', 'letmein']].map(([who, word]) => <One key={who} pic={<Machine k="worker" lamp="var(--pink)" />} name={who} note={n ? 'No passwords here' : `“${word}”?`} />)}<One pic={<Machine k="server" />} name="Your server" note={n ? 'Keys only' : 'Answers every guess'} on={n > 0} bad={!n} /></Row>}
    </Beats>
  )
}

function Terminal({ step, done }: LabProps) {
  const [lines, setLines] = useState<Line[]>([{ t: step === 4 ? 'You are logged in to the server.' : 'A practice terminal. Nothing here can break.' }])
  const [input, setInput] = useState('')
  const [where, setWhere] = useState<'you' | 'srv'>(step === 4 ? 'srv' : 'you')
  const [key, setKey] = useState(step > 1)
  const [copied, setCopied] = useState(step > 2)
  const met = useRef(step > 2)
  const [over, setOver] = useState(false)
  const [past, setPast] = useState<string[]>([])
  const [pi, setPi] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }) }, [lines])

  const did = (at: number) => { if (at === step) { setOver(true); done() } }
  const exec = (raw: string) => {
    const cmd = raw.trim().replace(/\s+/g, ' ')
    const [name, ...args] = cmd.split(' ')
    const files = where === 'srv' ? serverFiles : laptopFiles
    const out: string[] = []
    const say = (s: string) => out.push(s)
    let next = where
    const target = args.find((a) => a.includes('@'))
    const badHost = () => {
      if (!target) say(`${name}: add who and where, like deploy@${IP}`)
      else if (!target.endsWith('@' + IP)) say(`${name}: no answer from ${target.split('@')[1]}. This practice world has one server: ${IP}`)
      else if (!target.startsWith('deploy@')) say(`${target}: Permission denied. The user on this server is called deploy.`)
      else return false
      return true
    }

    /** Real SSH asks this the first time you meet a server */
    const meet = () => {
      if (met.current) return
      met.current = true
      say(`The authenticity of host '${IP}' can't be established.\nED25519 key fingerprint is SHA256:p1pTheP4cket...\nContinue connecting? yes\n(It asks once. On a real server, check this matches what your provider shows.)`)
    }

    switch (name) {
      case '': break
      case 'help': say(where === 'srv' ? 'You are on the server. Try: whoami, ls, cat notes.txt, uptime, free -h, exit' : `You are on your laptop. Try: ssh-keygen -t ed25519, ssh-copy-id deploy@${IP}, ssh deploy@${IP}, ls, whoami, clear`); break
      case 'clear': setLines([]); return
      case 'whoami': say(where === 'srv' ? 'deploy' : 'you'); did(0); break
      case 'hostname': say(where === 'srv' ? 'server' : 'laptop'); break
      case 'pwd': say(where === 'srv' ? '/home/deploy' : '/home/you'); break
      case 'date': say(new Date().toString()); break
      case 'echo': say(args.join(' ').replace(/^["']|["']$/g, '')); break
      case 'ls':
        if (args.some((a) => a.includes('.ssh'))) say(where === 'srv' ? (copied ? 'authorized_keys' : '') : key ? 'id_ed25519  id_ed25519.pub' : 'ls: .ssh: No such file or directory')
        else say(Object.keys(files).join('  '))
        break
      case 'cat': {
        const f = args[0] ?? ''
        if (!f) say('cat: say which file, like cat ' + Object.keys(files)[0])
        else if (files[f]) { say(files[f]); if (where === 'srv' && f === 'notes.txt') did(4) }
        else if (f.endsWith('id_ed25519.pub') && key && where === 'you') say('ssh-ed25519 AAAAC3Nza...practice...key you@laptop')
        else if (f.endsWith('id_ed25519') && key && where === 'you') say('That is your private key. Never print it, paste it or send it to anyone.')
        else if (f.endsWith('authorized_keys') && copied && where === 'srv') say('ssh-ed25519 AAAAC3Nza...practice...key you@laptop')
        else say(`cat: ${f}: No such file or directory`)
        break
      }
      case 'uptime': say(where === 'srv' ? 'up 128 days, 1 user, load average: 0.08, 0.03, 0.01' : 'up 3 hours, 1 user, load average: 1.92, 1.80, 1.71'); break
      case 'free': say(where === 'srv' ? '        total   used   free\nMem:    2.0Gi  612Mi  1.4Gi' : '        total   used   free\nMem:     16Gi   13Gi    3Gi'); break
      case 'ssh-keygen':
        if (where === 'srv') { say('You are on the server. Make keys on your laptop: type exit first.'); break }
        setKey(true); did(1)
        say('Generating public/private ed25519 key pair.\nPrivate key:  ~/.ssh/id_ed25519      keep this secret\nPublic key:   ~/.ssh/id_ed25519.pub  share this one')
        break
      case 'ssh-copy-id':
        if (where === 'srv') { say('You are already on the server. Type exit first.'); break }
        if (badHost()) break
        if (!key) { say('No key to copy yet. Run ssh-keygen -t ed25519 first.'); break }
        meet()
        setCopied(true); did(2)
        say(`Password accepted, for the last time.\nPublic key added to deploy@${IP}. Now try: ssh deploy@${IP}`)
        break
      case 'ssh':
        if (where === 'srv') { say('You are already on the server.'); break }
        if (badHost()) break
        meet()
        if (!copied) { say(`deploy@${IP}'s password:\nThe server does not know a key of yours, so it asks for a password. Passwords can be guessed, so let us use a key.${key ? ` Copy yours over: ssh-copy-id deploy@${IP}` : ' Make one first: ssh-keygen -t ed25519'}`); break }
        next = 'srv'; did(3)
        say(`Server:  prove you hold the key for this lock\nLaptop:  signed, here you go\nServer:  signature matches\n\nWelcome to Ubuntu. Your prompt has changed: you are on the server.`)
        break
      case 'exit': case 'logout':
        if (where === 'srv') { next = 'you'; say(`Connection to ${IP} closed.`) } else say('You are already home. In a real terminal this would close the window.')
        break
      case 'sudo': say('This practice server keeps sudo locked. On a real one, it runs a single command with full power.'); break
      case 'rm': say('Good instinct to be careful. This practice server does not delete anything.'); break
      default: say(`${name}: command not found. Type help for the list.`)
    }
    setLines((l) => [...l, { p: where, t: cmd }, ...out.filter(Boolean).map((t) => ({ t }))])
    if (cmd) { setPast((h) => [...h, cmd]); setPi(past.length + 1) }
    setWhere(next)
  }

  return (
    <div className="lab">
      <div className="board keys">
        <div><Machine k="user" lamp="var(--yellow)" /><div>Your laptop<br />{key ? <><span className="chip priv">private key</span><span className="chip pub">public key</span></> : <span className="cap">No keys yet</span>}</div></div>
        <div style={where === 'srv' ? { background: 'var(--pink)', color: 'var(--ink)', '--line': 'var(--ink)', '--sheet': '#fff' } as React.CSSProperties : undefined}><Machine k="server" /><div>{where === 'srv' ? 'You are here' : 'The server'}<br />{copied ? <span className="chip pub">your public key</span> : <span className="cap">Does not know you</span>}</div></div>
      </div>
      <div className="term" ref={box} onClick={() => { if (!getSelection()?.toString()) field.current?.focus({ preventScroll: true }) }}>
        <div role="log" aria-live="polite">
          {lines.map((l, i) => <pre key={i}>{l.p && <span className={l.p}>{PROMPT[l.p]} </span>}{l.t}</pre>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); exec(input); setInput('') }}>
          <span className={where}>{PROMPT[where]}</span>
          <input ref={field} value={input} aria-label="Terminal command" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
              e.preventDefault()
              const n = Math.max(0, Math.min(past.length, pi + (e.key === 'ArrowUp' ? -1 : 1)))
              setPi(n); setInput(past[n] ?? '')
            }} />
        </form>
      </div>
      {!over && <div className="lab-row"><button type="button" className="btn hot" style={{ fontFamily: 'var(--mono)', fontWeight: 600 }} onClick={() => exec(suggest[step])}>{suggest[step]}</button><span className="cap">Press it, or type it yourself.</span></div>}
    </div>
  )
}
