import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'

/** The box people write code in. `indent` is one step to the right, `opens` says after which line endings to add one. */
export function Editor({ id, label, value, start, rows = 9, indent, opens, onChange, onRun, onReset, children }: {
  id: string; label: ReactNode; value: string; start: string; rows?: number; indent: string; opens: RegExp; onChange: (v: string) => void; onRun: () => void; onReset: () => void; children?: ReactNode
}) {
  return (
    <div className="code">
      <div className="code-top"><label htmlFor={id}><b>{label}</b></label>{children}
        <button type="button" className="btn small" disabled={value === start} onClick={onReset}><RotateCcw />Start over</button></div>
      <textarea id={id} value={value} rows={Math.max(rows, value.split('\n').length)} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" wrap="off"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          const t = e.currentTarget
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onRun(); return }
          if (e.nativeEvent.isComposing) return
          const line = value.slice(value.lastIndexOf('\n', t.selectionStart - 1) + 1, t.selectionStart)
          // In Python, spaces at the start of a line mean something, so go back one whole step
          if (indent.length === 4 && e.key === 'Backspace' && t.selectionStart === t.selectionEnd && line.length > 1 && !line.trim()) {
            e.preventDefault()
            t.setRangeText('', t.selectionStart - (line.length % 4 || 4), t.selectionStart, 'end')
            return onChange(t.value)
          }
          if (e.key !== 'Enter') return
          // Keep the indent of this line, and add one after an opening bracket or a colon
          e.preventDefault()
          t.setRangeText(`\n${line.match(/^ */)![0]}${opens.test(line) ? indent : ''}`, t.selectionStart, t.selectionEnd, 'end')
          onChange(t.value)
        }} />
    </div>
  )
}
