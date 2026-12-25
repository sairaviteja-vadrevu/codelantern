/** Cuts a text into the pieces that a model sees. No page in here, so the tests can use it too. */
export type Tokenizer = { encode: (text: string) => number[]; decode: (ids: number[]) => string }
export type Piece = { text: string; /** more than one when a single sign needs several tokens */ ids: number[] }

export function cut(text: string, { encode, decode }: Tokenizer): Piece[] {
  const out: Piece[] = []
  let ids: number[] = []
  const all = encode(text)
  all.forEach((id, i) => {
    ids.push(id)
    const said = decode(ids)
    // Half a sign cannot be shown yet, so it waits for the next token
    if (said.includes('\ufffd') && i < all.length - 1) return
    out.push({ text: said, ids })
    ids = []
  })
  return out
}
export const tokens = (pieces: Piece[]) => pieces.reduce((n, p) => n + p.ids.length, 0)

/** Shown before the tokenizer is loaded. The tests check that it is what the tokenizer says. */
export const first = 'Moonwell has a hazelwort garden.'
export const start: Piece[] = [['Moon', 1], ['well', 2], [' has', 3], [' a', 4], [' haz', 5], ['el', 6], ['wort', 7], [' garden', 8], ['.', 9]].map(([text, n]) => ({ text: String(text), ids: [Number(n)] }))
export const samples: [name: string, text: string][] = [
  ['English', first],
  ['Hindi', 'लालटेन बहुत चमकीली है।'],
  ['Code', 'for name in names:\n    print(f"Hello {name}")'],
  ['Number', '3.14159265358979'],
]
