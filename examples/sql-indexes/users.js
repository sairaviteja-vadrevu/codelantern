import pg from 'pg'

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

export async function find(email) {
  // The same lower(email) as in the index, or it cannot help
  const { rows } = await pool.query('SELECT id, email FROM users WHERE lower(email) = lower($1)', [email])
  return rows[0] ?? null
}

export async function signUp(email) {
  try {
    const { rows } = await pool.query('INSERT INTO users (email) VALUES ($1) RETURNING id, email', [email])
    return rows[0]
  } catch (err) {
    // 23505 is what PostgreSQL says when a unique index is broken
    if (err.code === '23505') throw new Error('There is already an account with this email')
    throw err
  }
}
