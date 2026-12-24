import pg from 'pg'

// A pool keeps a few connections open and lends them out
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

export async function transfer(from, to, amount) {
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('Not a valid amount')
  const db = await pool.connect()
  try {
    await db.query('BEGIN')

    // $1 and $2 keep the values apart from the SQL, so nobody can sneak code in
    const paid = await db.query(
      'UPDATE accounts SET balance = balance - $1 WHERE id = $2 AND balance >= $1',
      [amount, from],
    )
    if (paid.rowCount === 0) throw new Error('Not enough money')

    const got = await db.query(
      'UPDATE accounts SET balance = balance + $1 WHERE id = $2',
      [amount, to],
    )
    if (got.rowCount === 0) throw new Error('No such account')

    await db.query('COMMIT') // both happen
  } catch (err) {
    await db.query('ROLLBACK') // or neither does
    throw err
  } finally {
    db.release() // always give the connection back
  }
}

// One page of orders. `before` is the last id the reader has seen.
export async function ordersPage(accountId, before = null, size = 20) {
  const { rows } = await pool.query(
    `SELECT id, item FROM orders
     WHERE account_id = $1 AND ($2::bigint IS NULL OR id < $2)
     ORDER BY id DESC
     LIMIT $3`,
    [accountId, before, size],
  )
  return { orders: rows, next: rows.length === size ? rows.at(-1).id : null }
}
