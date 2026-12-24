// Before: every new wish added another switch, and one long file.
// <Card title="Cloak" showImage showPrice isSale hideButton bigTitle />

// After: small pieces with one job each. You put together what you need.
export function Card({ children }) {
  return <article className="card">{children}</article>
}
Card.Title = ({ children }) => <h3>{children}</h3>
Card.Price = ({ value, currency = 'EUR' }) => (
  <p>{new Intl.NumberFormat('en', { style: 'currency', currency }).format(value)}</p>
)

// A sale is a new piece. The old ones did not change.
export function Sale({ before, now }) {
  return <><s><Card.Price value={before} /></s><Card.Price value={now} /></>
}

export function CloakCard({ onBuy }) {
  return (
    <Card>
      <Card.Title>Blue cloak</Card.Title>
      <Sale before={40} now={30} />
      <button onClick={onBuy}>Put it in my basket</button>
    </Card>
  )
}
