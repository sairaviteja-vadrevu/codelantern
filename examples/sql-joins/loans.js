import pg from 'pg'

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

// Who has which book? One question, one answer.
export async function booksOut() {
  const { rows } = await pool.query(
    `SELECT p.name, b.title, l.taken
     FROM loans l
     JOIN pupils p ON p.id = l.pupil_id
     JOIN books  b ON b.id = l.book_id
     WHERE l.back IS NULL
     ORDER BY l.taken`,
  )
  return rows
}

// Every pupil of one tower, also those with no book
export async function tower(name) {
  const { rows } = await pool.query(
    `SELECT p.name, b.title
     FROM pupils p
     LEFT JOIN loans l ON l.pupil_id = p.id AND l.back IS NULL
     LEFT JOIN books b ON b.id = l.book_id
     WHERE p.tower = $1
     ORDER BY p.name`,
    [name],
  )
  return rows
}
