import { useEffect, useRef, useState } from 'react'
import { cut, first, samples, start, tokens, type Piece, type Tokenizer } from './cut'
import { Seg } from './bits'
import './tokens.css'

/** What the tokenizer says about the first text, so nothing has to be loaded to show it */
const ready: Piece[] = start

let loading: Promise<Tokenizer> | undefined
const load = () => (loading ??= import('gpt-tokenizer/encoding/o200k_base').catch((e) => { loading = undefined; throw e }))

const shown = (t: string) => t.replaceAll('\n', '↵\n').replaceAll(' ', '·')

/** Write a sentence, and see it in pieces */
export function Tokens() {
  const [text, setText] = useState(first), [pieces, setPieces] = useState(ready), [state, setState] = useState<'' | 'loading' | 'missing'>('')
  const now = useRef(first)
  useEffect(() => () => { now.current = '\0' }, [])
  const change = async (v: string) => {
    now.current = v
    setText(v)
    setState((s) => s || 'loading')
    try {
      const t = await load()
      if (now.current !== v) return
      setPieces(cut(v, t))
      setState('')
    } catch { if (now.current === v) setState('missing') }
  }
  const n = tokens(pieces), letters = [...pieces.map((p) => p.text).join('')].length
  return (
    <div className="sheet cutter">
      <Seg label="Examples" value={samples.find(([, t]) => t === text)?.[0] ?? ''} onChange={(name) => change(samples.find((s) => s[0] === name)![1])} options={samples.map(([name]) => [name, name])} />
      <label htmlFor="cut">Or write your own text</label>
      <textarea id="cut" rows={3} maxLength={2000} value={text} spellCheck={false} onChange={(e) => change(e.target.value)} />
      <p className="cutter-out" aria-hidden data-state={state}>{pieces.map((p, i) => <span key={i} className={`t${i % 4}`}>{shown(p.text)}{p.ids.length > 1 && <sub>{p.ids.length}</sub>}</span>)}</p>
      <p aria-live="polite" className="cutter-n">
        {state === 'missing' ? 'The tokenizer could not be loaded. Check your connection, then type again.'
          : state === 'loading' ? 'Getting the tokenizer. It is only loaded once.'
          : <><b>{n} {n === 1 ? 'token' : 'tokens'}</b> for {letters} {letters === 1 ? 'letter' : 'letters'}. {pieces.some((p) => p.ids.length > 1) && 'A small number shows signs that need more than one token. '}</>}
      </p>
      <p className="tested">This is a real tokenizer, the one that OpenAI made for GPT-4o. Claude cuts text in its own way, and usually counts more. Your text stays on your computer.</p>
    </div>
  )
}
